/**
 * Type definitions for accessibility violations and scan results
 */

/**
 * Represents a single check result within a node, e.g., a failing rule
 */
export interface CheckResult {
    id: string;
    message: string;
    impact?: 'minor' | 'moderate' | 'serious' | 'critical';
    data?: any;
    relatedNodes?: any[];
  }
  
  /**
   * Represents a single node in the DOM that has violations
   */
  export interface ViolationNode {
    html: string;
    target: string[];
    failureSummary?: string;
    any?: CheckResult[];
    all?: CheckResult[];
    none?: CheckResult[];
  }
  
  /**
   * Represents a single accessibility violation
   */
  export interface Violation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    helpUrl: string;
    nodes: ViolationNode[];
    tags?: string[];
  }
  
  /**
   * The overall result of an accessibility scan
   */
  export interface ScanResult {
    url?: string;
    timestamp?: string;
    violations: Violation[];

    passes?: any[];
    incomplete?: any[];
    inapplicable?: any[];

    totalIssues?: number;
    criticalIssues?: number;
    seriousIssues?: number;
    moderateIssues?: number;
    minorIssues?: number;
  }

  /**
   * Result of scanning multiple URLs
   */
  export interface MultiScanResult {
    scans: ScanResult[];
    totalScans: number;
    totalIssues: number;
    aggregatedStats: {
      criticalIssues: number;
      seriousIssues: number;
      moderateIssues: number;
      minorIssues: number;
      uniqueRules: number;
      totalAffectedElements: number;
    };
    timestamp: string;
  }
  
  /**
   * Optional helper type for simple fixes for violations
   */
  export interface SimpleFix {
    title: string;
    why: string;
    fix: string[];
    example?: string;
    wcagLevel?: 'A' | 'AA' | 'AAA';
    priority?: 'high' | 'medium' | 'low';
  }
  