/**
 * Type definitions for accessibility violations and related data structures
 */

export interface ViolationNode {
  html: string;
  target: string[];
  failureSummary?: string;
  any?: Array<{ id: string; message: string }>;
  all?: Array<{ id: string; message: string }>;
  none?: Array<{ id: string; message: string }>;
}

export interface Violation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  description: string;
  help: string;
  helpUrl: string;
  nodes: ViolationNode[];
  tags?: string[];
}

export interface SimpleFix {
  title: string;
  why: string;
  fix: string[];
  example?: string;
  wcagLevel?: 'A' | 'AA' | 'AAA';
  priority?: 'high' | 'medium' | 'low';
}

export interface ReportOptions {
  verbose?: boolean;
  showExamples?: boolean;
  maxExamples?: number;
  format?: 'console' | 'json' | 'markdown';
  outputFile?: string;
  groupBy?: 'impact' | 'rule' | 'none';
}

export interface ScanOptions {
  url: string;
  timeout?: number;
  waitFor?: 'load' | 'domcontentloaded' | 'networkidle';
  tags?: string[];
  rules?: string[];
  exclude?: string[];
}

export interface ScanResult {
  url: string;
  timestamp: Date;
  violations: Violation[];
  passes?: number;
  incomplete?: number;
  inapplicable?: number;
  totalIssues: number;
  criticalIssues: number;
  seriousIssues: number;
  moderateIssues: number;
  minorIssues: number;
}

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
  timestamp: Date;
}

