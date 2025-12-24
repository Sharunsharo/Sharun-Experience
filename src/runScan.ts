import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import { runA11yScan } from '../tests/accessibility.spec';
import { printReport, exportToJson } from './reportFormatter';
import type { ScanOptions, ScanResult, ReportOptions, MultiScanResult } from './types';

/**
 * Main scanning function with enhanced error handling and options
 */
async function scanUrl(options: ScanOptions): Promise<ScanResult> {
  const {
    url,
    timeout = 30000,
    waitFor = 'domcontentloaded'
  } = options;

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    console.log(`\n🔍 Starting accessibility scan...`);
    console.log(`   URL: ${url}`);
    console.log(`   Timeout: ${timeout}ms`);
    console.log(`   Wait for: ${waitFor}\n`);

    // Launch browser
    browser = await chromium.launch({
      headless: true
    });

    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      userAgent: 'Mozilla/5.0 (compatible; a11y-checker/1.0)'
    });

    page = await context.newPage();

    // Navigate to URL with error handling
    try {
      await page.goto(url, {
        waitUntil: waitFor,
        timeout
      });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to load URL: ${error.message}`);
      }
      throw error;
    }

    // Wait for page to be ready
    await page.waitForLoadState('domcontentloaded');

    // Run accessibility scan
    console.log('⏳ Running accessibility analysis...\n');
    const violations = await runA11yScan(page);

    // Calculate statistics
    const stats = calculateStats(violations);

    const result: ScanResult = {
      url,
      timestamp: new Date(),
      violations,
      totalIssues: violations.length,
      ...stats
    };

    return result;

  } catch (error) {
    if (error instanceof Error) {
      console.error(`\n❌ Error during scan: ${error.message}`);
      console.error(`   Stack: ${error.stack}`);
    } else {
      console.error(`\n❌ Unknown error during scan:`, error);
    }
    throw error;
  } finally {
    // Cleanup
    if (page) await page.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}

/**
 * Calculates statistics from violations
 */
function calculateStats(violations: any[]) {
  return violations.reduce((acc, v) => {
    acc[`${v.impact}Issues`] = (acc[`${v.impact}Issues`] || 0) + 1;
    return acc;
  }, {
    criticalIssues: 0,
    seriousIssues: 0,
    moderateIssues: 0,
    minorIssues: 0
  });
}

/**
 * Parses command line arguments
 */
function parseArgs(): { 
  scanOptions: ScanOptions | ScanOptions[]; 
  reportOptions: ReportOptions;
  urls: string[];
} {
  const args = process.argv.slice(2);
  
  const urls: string[] = [];
  const scanOptions: ScanOptions = {
    url: 'https://www.experience.com/', 
    timeout: 50000,
    waitFor: 'domcontentloaded'
  };

  const reportOptions: ReportOptions = {
    verbose: false,
    showExamples: true,
    maxExamples: 3,
    format: 'console',
    groupBy: 'impact'
  };

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--url' || arg === '-u') {
      const url = args[++i];
      if (url) urls.push(url);
    } else if (arg === '--urls') {
      // Multiple URLs separated by comma
      const urlList = args[++i];
      if (urlList) {
        urls.push(...urlList.split(',').map(u => u.trim()).filter(u => u));
      }
    } else if (arg === '--file' || arg === '-f') {
      // Read URLs from file (one per line)
      const filePath = args[++i];
      if (filePath) {
        try {
          const fs = require('fs');
          const content = fs.readFileSync(filePath, 'utf-8');
          const fileUrls = content.split('\n')
            .map((line: string) => line.trim())
            .filter((line: string) => line && !line.startsWith('#') && (line.startsWith('http://') || line.startsWith('https://')));
          urls.push(...fileUrls);
        } catch (error) {
          console.error(`❌ Failed to read file ${filePath}:`, error);
        }
      }
    } else if (arg === '--timeout' || arg === '-t') {
      scanOptions.timeout = parseInt(args[++i] || '30000', 10);
    } else if (arg === '--wait-for') {
      const waitFor = args[++i];
      if (['load', 'domcontentloaded', 'networkidle'].includes(waitFor)) {
        scanOptions.waitFor = waitFor as any;
      }
    } else if (arg === '--verbose' || arg === '-v') {
      reportOptions.verbose = true;
    } else if (arg === '--no-examples') {
      reportOptions.showExamples = false;
    } else if (arg === '--max-examples') {
      reportOptions.maxExamples = parseInt(args[++i] || '3', 10);
    } else if (arg === '--format') {
      const format = args[++i];
      if (['console', 'json', 'markdown'].includes(format)) {
        reportOptions.format = format as any;
      }
    } else if (arg === '--output' || arg === '-o') {
      reportOptions.outputFile = args[++i];
    } else if (arg === '--group-by') {
      const groupBy = args[++i];
      if (['impact', 'rule', 'none'].includes(groupBy)) {
        reportOptions.groupBy = groupBy as any;
      }
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (!arg.startsWith('--') && !arg.startsWith('-')) {
      // Treat as URL if it looks like one
      if (arg.startsWith('http://') || arg.startsWith('https://')) {
        // Check if the argument contains multiple URLs separated by commas
        if (arg.includes(',') && arg.split(',').some(u => u.trim().startsWith('http'))) {
          // Split by comma and add each URL
          const splitUrls = arg.split(',').map(u => u.trim()).filter(u => u && (u.startsWith('http://') || u.startsWith('https://')));
          urls.push(...splitUrls);
        } else {
          urls.push(arg);
        }
      }
    }
  }

  // If no URLs specified, use default
  if (urls.length === 0) {
    urls.push(scanOptions.url);
  }

  return { scanOptions, reportOptions, urls };
}

/**
 * Prints help message
 */
function printHelp(): void {
  console.log(`
🔍 Accessibility Quick Checker

Usage:
  npm run a11y-check [options] [url]

Options:
  -u, --url <url>              URL to scan (default: https://www.experience.com/)
  -t, --timeout <ms>           Page load timeout in milliseconds (default: 30000)
  --wait-for <state>           Wait for: load, domcontentloaded, networkidle (default: domcontentloaded)
  -v, --verbose                Show verbose output
  --no-examples                Don't show example affected elements
  --max-examples <n>           Maximum examples to show per violation (default: 3)
  -f, --format <format>        Output format: console, json, markdown (default: console)
  -o, --output <file>          Export report to file (JSON format)
  --group-by <type>            Group by: impact, rule, none (default: impact)
  -h, --help                   Show this help message

Examples:
  npm run a11y-check https://example.com
  npm run a11y-check --url https://example.com --format json --output report.json
  npm run a11y-check --verbose --max-examples 5
`);
}

/**
 * Scans multiple URLs and aggregates results
 */
async function scanMultipleUrls(
  urls: string[],
  baseOptions: ScanOptions,
  reportOptions: ReportOptions
): Promise<MultiScanResult> {
  const results: ScanResult[] = [];
  let totalIssues = 0;
  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;
  const allRuleIds = new Set<string>();
  let totalAffectedElements = 0;

  console.log(`\n🌐 Starting batch scan of ${urls.length} URL(s)...\n`);

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    console.log(`\n${'═'.repeat(70)}`);
    console.log(`📄 Scanning ${i + 1}/${urls.length}: ${url}`);
    console.log(`${'═'.repeat(70)}`);

    try {
      const result = await scanUrl({ ...baseOptions, url });
      results.push(result);

      // Aggregate statistics
      totalIssues += result.totalIssues;
      totalCritical += result.criticalIssues;
      totalSerious += result.seriousIssues;
      totalModerate += result.moderateIssues;
      totalMinor += result.minorIssues;

      result.violations.forEach(v => {
        allRuleIds.add(v.id);
        totalAffectedElements += v.nodes.length;
      });

      console.log(`✅ Completed: ${result.totalIssues} issues found`);
    } catch (error) {
      console.error(`❌ Failed to scan ${url}:`, error instanceof Error ? error.message : error);
      // Continue with other URLs
    }
  }

  const multiResult: MultiScanResult = {
    scans: results,
    totalScans: results.length,
    totalIssues,
    aggregatedStats: {
      criticalIssues: totalCritical,
      seriousIssues: totalSerious,
      moderateIssues: totalModerate,
      minorIssues: totalMinor,
      uniqueRules: allRuleIds.size,
      totalAffectedElements
    },
    timestamp: new Date()
  };

  return multiResult;
}

/**
 * Prints summary for multiple scans
 */
function printMultiScanSummary(multiResult: MultiScanResult): void {
  console.log(`\n${'═'.repeat(70)}`);
  console.log('📊 BATCH SCAN SUMMARY');
  console.log(`${'═'.repeat(70)}`);
  console.log(`🌐 URLs Scanned: ${multiResult.totalScans}`);
  console.log(`❌ Total Issues: ${multiResult.totalIssues}`);
  console.log(`\n📈 Aggregated Statistics:`);
  console.log(`   🔴 Critical: ${multiResult.aggregatedStats.criticalIssues}`);
  console.log(`   🟠 Serious: ${multiResult.aggregatedStats.seriousIssues}`);
  console.log(`   🟡 Moderate: ${multiResult.aggregatedStats.moderateIssues}`);
  console.log(`   🟢 Minor: ${multiResult.aggregatedStats.minorIssues}`);
  console.log(`   🔧 Unique Rules: ${multiResult.aggregatedStats.uniqueRules}`);
  console.log(`   🎯 Affected Elements: ${multiResult.aggregatedStats.totalAffectedElements}`);

  console.log(`\n📋 Per-URL Breakdown:`);
  multiResult.scans.forEach((scan: ScanResult, i: number) => {
    console.log(`\n   ${i + 1}. ${scan.url}`);
    console.log(`      Issues: ${scan.totalIssues} | Critical: ${scan.criticalIssues} | Serious: ${scan.seriousIssues}`);
  });
  console.log(`\n${'═'.repeat(70)}\n`);
}

/**
 * Main execution function
 */
(async () => {
  try {
    const { scanOptions, reportOptions, urls } = parseArgs();

    // Single URL scan
    if (urls.length === 1) {
      const result = await scanUrl({ ...scanOptions as ScanOptions, url: urls[0] });

      // Print report
      printReport(result.violations, reportOptions);

      // Convert timestamp to ISO string for JSON serialization
      const resultForJson = {
        ...result,
        timestamp: result.timestamp.toISOString()
      };

      // Export if requested
      if (reportOptions.outputFile) {
        await exportToJson(result, reportOptions.outputFile);
      } else {
        // Auto-save to dashboard public folder if it exists
        const dashboardPath = './dashboard/public/scan-results.json';
        try {
          const fs = await import('fs/promises');
          try {
            await fs.access('./dashboard/public');
            await fs.writeFile(dashboardPath, JSON.stringify(resultForJson, null, 2), 'utf-8');
            console.log(`\n💾 Results saved to ${dashboardPath} (accessible by dashboard)`);
          } catch {
            // Dashboard directory doesn't exist, skip silently
          }
        } catch {
          // fs import failed, skip silently
        }
      }

      // Exit with appropriate code
      const exitCode = result.totalIssues > 0 ? 1 : 0;
      
      if (result.totalIssues > 0) {
        console.log(`\n⚠️  Found ${result.totalIssues} accessibility issue(s)`);
      } else {
        console.log(`\n✅ No accessibility issues found!`);
      }

      process.exit(exitCode);
    } 
    // Multiple URL scan
    else {
      const multiResult = await scanMultipleUrls(
        urls,
        scanOptions as ScanOptions,
        reportOptions
      );

      // Print summary
      printMultiScanSummary(multiResult);

      // Print individual reports if not JSON format
      if (reportOptions.format !== 'json') {
        multiResult.scans.forEach((result: ScanResult, i: number) => {
          console.log(`\n${'═'.repeat(70)}`);
          console.log(`📄 DETAILED REPORT: ${result.url}`);
          console.log(`${'═'.repeat(70)}`);
          printReport(result.violations, reportOptions);
        });
      }

      // Convert for JSON export
      const multiResultForJson = {
        ...multiResult,
        timestamp: multiResult.timestamp.toISOString(),
        scans: multiResult.scans.map((s: ScanResult) => ({
          ...s,
          timestamp: s.timestamp.toISOString()
        }))
      };

      // Export if requested
      if (reportOptions.outputFile) {
        const fs = await import('fs/promises');
        await fs.writeFile(
          reportOptions.outputFile,
          JSON.stringify(multiResultForJson, null, 2),
          'utf-8'
        );
        console.log(`\n💾 Multi-scan results saved to ${reportOptions.outputFile}`);
      } else {
        // Auto-save to dashboard - save full multi-scan result
        const dashboardPath = './dashboard/public/scan-results.json';
        try {
          const fs = await import('fs/promises');
          try {
            await fs.access('./dashboard/public');
            // Save full multi-scan result so dashboard can display all URLs
            await fs.writeFile(
              dashboardPath,
              JSON.stringify(multiResultForJson, null, 2),
              'utf-8'
            );
            console.log(`\n💾 Multi-scan results saved to ${dashboardPath} (${multiResult.totalScans} URL(s))`);
          } catch {
            // Dashboard directory doesn't exist, skip silently
          }
        } catch {
          // fs import failed, skip silently
        }
      }

      // Exit with appropriate code
      const exitCode = multiResult.totalIssues > 0 ? 1 : 0;
      
      if (multiResult.totalIssues > 0) {
        console.log(`\n⚠️  Found ${multiResult.totalIssues} total accessibility issue(s) across ${multiResult.totalScans} URL(s)`);
      } else {
        console.log(`\n✅ No accessibility issues found across ${multiResult.totalScans} URL(s)!`);
      }

      process.exit(exitCode);
    }

  } catch (error) {
    console.error('\n❌ Scan failed:', error);
    process.exit(1);
  }
})();

