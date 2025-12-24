import { SIMPLE_FIXES } from './simpleFixes';
import type { Violation, ReportOptions, ScanResult } from './types';

/**
 * Formats and prints accessibility violation reports
 */
export function printReport(
  violations: Violation[],
  options: ReportOptions = {}
): void {
  const {
    verbose = false,
    showExamples = true,
    maxExamples = 3,
    format = 'console',
    groupBy = 'impact'
  } = options;

  if (violations.length === 0) {
    console.log('✅ No accessibility issues found!');
    return;
  }

  // Print summary
  printSummary(violations);

  // Print violations
  if (format === 'json') {
    console.log(JSON.stringify(violations, null, 2));
    return;
  }

  if (format === 'markdown') {
    console.log(formatMarkdown(violations, options));
    return;
  }

  // Console format
  let index = 1;

  // Print detailed issues section header
  console.log('\n' + '═'.repeat(70));
  console.log('📋 DETAILED ISSUES BREAKDOWN');
  console.log('═'.repeat(70));

  if (groupBy === 'impact') {
    // Group violations by impact
    const grouped = groupViolationsByImpact(violations);
    const impactOrder: Array<'critical' | 'serious' | 'moderate' | 'minor'> = 
      ['critical', 'serious', 'moderate', 'minor'];

    for (const impact of impactOrder) {
      if (grouped[impact]?.length) {
        const totalElements = grouped[impact].reduce((sum, v) => sum + v.nodes.length, 0);
        console.log(`\n${'═'.repeat(70)}`);
        console.log(`${getImpactEmoji(impact)} ${impact.toUpperCase()} ISSUES`);
        console.log(`${'═'.repeat(70)}`);
        console.log(`   Count: ${grouped[impact].length} issue${grouped[impact].length !== 1 ? 's' : ''}`);
        console.log(`   Total Affected Elements: ${totalElements}`);
        console.log(`${'═'.repeat(70)}`);
        
        grouped[impact].forEach((v) => {
          printViolation(v, index++, { verbose, showExamples, maxExamples });
        });
      }
    }
  } else if (groupBy === 'rule') {
    // Group violations by rule ID
    const grouped = groupViolationsByRule(violations);
    const ruleIds = Object.keys(grouped).sort();

    for (const ruleId of ruleIds) {
      const ruleViolations = grouped[ruleId];
      const simple = SIMPLE_FIXES[ruleId];
      const totalElements = ruleViolations.reduce((sum, v) => sum + v.nodes.length, 0);
      
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`📋 ${simple?.title || ruleId}`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`   Occurrences: ${ruleViolations.length}`);
      console.log(`   Total Affected Elements: ${totalElements}`);
      console.log(`${'═'.repeat(70)}`);
      
      ruleViolations.forEach((v) => {
        printViolation(v, index++, { verbose, showExamples, maxExamples });
      });
    }
  } else {
    // No grouping - print all violations in order
    violations.forEach((v) => {
      printViolation(v, index++, { verbose, showExamples, maxExamples });
    });
  }

  // Print footer with resources
  printFooter(violations);
}

/**
 * Groups violations by their impact level
 */
function groupViolationsByImpact(violations: Violation[]) {
  return violations.reduce((acc, v) => {
    if (!acc[v.impact]) {
      acc[v.impact] = [];
    }
    acc[v.impact].push(v);
    return acc;
  }, {} as Record<string, Violation[]>);
}

/**
 * Groups violations by their rule ID
 */
function groupViolationsByRule(violations: Violation[]) {
  return violations.reduce((acc, v) => {
    if (!acc[v.id]) {
      acc[v.id] = [];
    }
    acc[v.id].push(v);
    return acc;
  }, {} as Record<string, Violation[]>);
}

/**
 * Prints a single violation with all details
 */
function printViolation(
  violation: Violation,
  index: number,
  options: { verbose: boolean; showExamples: boolean; maxExamples: number }
): void {
  const { verbose, showExamples, maxExamples } = options;
  const simple = SIMPLE_FIXES[violation.id];
  const impactEmoji = getImpactEmoji(violation.impact);

  // Header with clear separation
  console.log(`\n${'─'.repeat(70)}`);
  console.log(`ISSUE #${index}: ${impactEmoji} ${simple?.title || violation.id}`);
  console.log(`${'─'.repeat(70)}`);

  // Impact and priority information
  console.log(`\n📊 DETAILS:`);
  console.log(`   Impact Level:     ${violation.impact.toUpperCase().padEnd(10)} ${impactEmoji}`);
  console.log(`   Rule ID:          ${violation.id}`);
  console.log(`   Affected Elements: ${violation.nodes.length} element${violation.nodes.length !== 1 ? 's' : ''}`);
  
  if (simple?.wcagLevel) {
    console.log(`   WCAG Level:       ${simple.wcagLevel}`);
  }
  if (simple?.priority) {
    console.log(`   Priority:         ${simple.priority.toUpperCase()}`);
  }

  // Description
  console.log(`\n📝 DESCRIPTION:`);
  if (simple) {
    console.log(`   ${violation.description}`);
  } else {
    console.log(`   ${violation.description}`);
  }

  // Why it matters
  if (simple) {
    console.log(`\n❓ WHY IT MATTERS:`);
    console.log(`   ${simple.why}`);
  }

  // How to fix
  console.log(`\n🛠️  HOW TO FIX:`);
  if (simple) {
    simple.fix.forEach((f, i) => {
      console.log(`   ${i + 1}. ${f}`);
    });
  } else {
    console.log(`   ${violation.help}`);
  }

  // Example code
  if (simple?.example) {
    console.log(`\n📌 CODE EXAMPLE:`);
    const exampleLines = simple.example.split('\n');
    exampleLines.forEach(line => {
      console.log(`   ${line}`);
    });
  }

  // Tags
  if (violation.tags && violation.tags.length > 0) {
    console.log(`\n🏷️  TAGS:`);
    console.log(`   ${violation.tags.join(', ')}`);
  }

  // Help URL
  console.log(`\n🔗 LEARN MORE:`);
  console.log(`   ${violation.helpUrl}`);

  // Show affected elements
  if (showExamples && violation.nodes.length > 0) {
    const examplesToShow = Math.min(violation.nodes.length, maxExamples);
    console.log(`\n🔍 AFFECTED ELEMENTS (${violation.nodes.length} total, showing ${examplesToShow}):`);
    console.log(`   ${'─'.repeat(68)}`);
    
    violation.nodes.slice(0, maxExamples).forEach((node, i) => {
      console.log(`\n   Element #${i + 1}:`);
      
      // Show HTML (truncated if too long)
      const htmlPreview = node.html.length > 150 
        ? node.html.substring(0, 150) + '...' 
        : node.html;
      console.log(`   HTML: ${htmlPreview}`);
      
      // Show selector
      if (node.target && node.target.length > 0) {
        console.log(`   Selector: ${node.target.join(' > ')}`);
      }
      
      // Show failure summary if verbose
      if (verbose && node.failureSummary) {
        console.log(`   Failure: ${node.failureSummary}`);
      }
    });

    if (violation.nodes.length > maxExamples) {
      console.log(`\n   ... and ${violation.nodes.length - maxExamples} more element${violation.nodes.length - maxExamples !== 1 ? 's' : ''}`);
    }
  }

  if (verbose) {
    console.log(`\n📊 ADDITIONAL INFO:`);
    console.log(`   Total nodes affected: ${violation.nodes.length}`);
    if (violation.nodes.length > 0) {
      const allSelectors = violation.nodes
        .map(n => n.target?.join(' > ') || 'N/A')
        .filter(s => s !== 'N/A');
      if (allSelectors.length > 0) {
        console.log(`   Unique selectors: ${new Set(allSelectors).size}`);
      }
    }
  }
}

/**
 * Prints summary statistics with detailed breakdown
 */
function printSummary(violations: Violation[]): void {
  // Count by impact
  const impactCounts = violations.reduce((acc, v) => {
    acc[v.impact] = (acc[v.impact] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Count by rule type
  const ruleCounts = violations.reduce((acc, v) => {
    const simple = SIMPLE_FIXES[v.id];
    const ruleName = simple?.title || v.id;
    if (!acc[ruleName]) {
      acc[ruleName] = { count: 0, impact: v.impact, totalElements: 0 };
    }
    acc[ruleName].count += 1;
    acc[ruleName].totalElements += v.nodes.length;
    return acc;
  }, {} as Record<string, { count: number; impact: string; totalElements: number }>);

  // Calculate total affected elements
  const totalAffectedElements = violations.reduce((sum, v) => sum + v.nodes.length, 0);

  // Calculate unique rule types
  const uniqueRules = new Set(violations.map(v => v.id)).size;

  console.log('\n' + '═'.repeat(70));
  console.log('📊 ACCESSIBILITY SCAN SUMMARY');
  console.log('═'.repeat(70));
  
  // Overall statistics
  console.log(`\n📈 OVERALL STATISTICS:`);
  console.log(`   ❌ Total Issues Found: ${violations.length}`);
  console.log(`   🔧 Unique Rule Types: ${uniqueRules}`);
  console.log(`   🎯 Total Affected Elements: ${totalAffectedElements}`);
  
  // Breakdown by impact
  console.log(`\n🎯 BREAKDOWN BY IMPACT:`);
  const impactOrder: Array<'critical' | 'serious' | 'moderate' | 'minor'> = 
    ['critical', 'serious', 'moderate', 'minor'];
  
  impactOrder.forEach(impact => {
    const count = impactCounts[impact] || 0;
    if (count > 0) {
      const emoji = getImpactEmoji(impact);
      const percentage = ((count / violations.length) * 100).toFixed(1);
      console.log(`   ${emoji} ${impact.toUpperCase().padEnd(10)}: ${count.toString().padStart(3)} issue${count !== 1 ? 's' : ''} (${percentage}%)`);
    }
  });

  // Breakdown by rule type
  console.log(`\n📋 BREAKDOWN BY RULE TYPE:`);
  const sortedRules = Object.entries(ruleCounts)
    .sort((a, b) => {
      // Sort by impact priority first, then by count
      const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      const impactDiff = (impactOrder[a[1].impact as keyof typeof impactOrder] || 99) - 
                        (impactOrder[b[1].impact as keyof typeof impactOrder] || 99);
      if (impactDiff !== 0) return impactDiff;
      return b[1].count - a[1].count;
    });

  sortedRules.forEach(([ruleName, data]) => {
    const emoji = getImpactEmoji(data.impact);
    console.log(`   ${emoji} ${ruleName.padEnd(45)}: ${data.count.toString().padStart(3)} occurrence${data.count !== 1 ? 's' : ''} (${data.totalElements} element${data.totalElements !== 1 ? 's' : ''})`);
  });
  
  console.log('\n' + '═'.repeat(70) + '\n');
}

/**
 * Prints footer with helpful resources
 */
function printFooter(violations: Violation[]): void {
  console.log('\n' + '─'.repeat(60));
  console.log('💡 Resources:');
  console.log('   • WCAG Guidelines: https://www.w3.org/WAI/WCAG21/quickref/');
  console.log('   • ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/');
  console.log('   • axe-core Documentation: https://github.com/dequelabs/axe-core');
  console.log('─'.repeat(60) + '\n');
}

/**
 * Gets emoji for impact level
 */
function getImpactEmoji(impact: string): string {
  const emojiMap: Record<string, string> = {
    critical: '🔴',
    serious: '🟠',
    moderate: '🟡',
    minor: '🟢'
  };
  return emojiMap[impact] || '⚪';
}

/**
 * Formats violations as Markdown
 */
function formatMarkdown(violations: Violation[], options: ReportOptions): string {
  let md = '# Accessibility Report\n\n';
  md += `**Total Issues:** ${violations.length}\n\n`;
  
  violations.forEach((v, i) => {
    const simple = SIMPLE_FIXES[v.id];
    md += `## ${i + 1}. ${simple?.title || v.id}\n\n`;
    md += `- **Impact:** ${v.impact}\n`;
    md += `- **Description:** ${v.description}\n`;
    
    if (simple) {
      md += `- **Why it matters:** ${simple.why}\n`;
      md += `- **How to fix:**\n`;
      simple.fix.forEach(f => md += `  - ${f}\n`);
    } else {
      md += `- **Fix:** ${v.help}\n`;
    }
    
    md += `- **Help URL:** ${v.helpUrl}\n\n`;
  });
  
  return md;
}

/**
 * Exports scan results to JSON file
 */
export async function exportToJson(
  result: ScanResult,
  filePath: string
): Promise<void> {
  const fs = await import('fs/promises');
  // Convert timestamp to ISO string for JSON serialization
  const resultForJson = {
    ...result,
    timestamp: result.timestamp instanceof Date 
      ? result.timestamp.toISOString() 
      : result.timestamp
  };
  await fs.writeFile(filePath, JSON.stringify(resultForJson, null, 2), 'utf-8');
  console.log(`✅ Report exported to ${filePath}`);
}
