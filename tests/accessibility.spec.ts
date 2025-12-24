import { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { Violation, ScanOptions } from '../src/types';

/**
 * Runs an accessibility scan on a page using axe-core
 */
export async function runA11yScan(
  page: Page,
  options: Partial<ScanOptions> = {}
): Promise<Violation[]> {
  try {
    // Build axe builder with options
    let builder = new AxeBuilder({ page });

    // Apply tags filter if provided
    if (options.tags && options.tags.length > 0) {
      builder = builder.withTags(options.tags);
    }

    // Apply rules filter if provided
    if (options.rules && options.rules.length > 0) {
      builder = builder.withRules(options.rules);
    }

    // Exclude rules if provided
    if (options.exclude && options.exclude.length > 0) {
      builder = builder.disableRules(options.exclude);
    }

    // Run analysis
    const results = await builder.analyze();

    // Return violations with proper typing
    return results.violations as Violation[];

  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Accessibility scan failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Gets full scan results including passes, incomplete, and inapplicable
 */
export async function getFullScanResults(
  page: Page,
  options: Partial<ScanOptions> = {}
) {
  try {
    let builder = new AxeBuilder({ page });

    if (options.tags && options.tags.length > 0) {
      builder = builder.withTags(options.tags);
    }

    if (options.rules && options.rules.length > 0) {
      builder = builder.withRules(options.rules);
    }

    if (options.exclude && options.exclude.length > 0) {
      builder = builder.disableRules(options.exclude);
    }

    const results = await builder.analyze();

    return {
      violations: results.violations as Violation[],
      passes: results.passes || [],
      incomplete: results.incomplete || [],
      inapplicable: results.inapplicable || []
    };

  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Full accessibility scan failed: ${error.message}`);
    }
    throw error;
  }
}
