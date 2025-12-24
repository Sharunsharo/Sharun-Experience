import type { Violation } from './types';

/**
 * Enhanced explanation interface for violations
 */
export interface ViolationExplanation {
  issue: string;
  severity: string;
  explanation: string;
  fix: string;
  affectedUsers: string[];
  wcagReference?: string;
  priority: 'high' | 'medium' | 'low';
}

/**
 * Provides comprehensive explanations for accessibility violations
 */
export function explainViolation(violation: Violation): ViolationExplanation {
  const baseExplanation = {
    issue: violation.help,
    severity: violation.impact,
    explanation: getExplanation(violation),
    fix: getFixSuggestion(violation),
    affectedUsers: getAffectedUsers(violation),
    wcagReference: getWcagReference(violation),
    priority: getPriority(violation.impact)
  };

  return baseExplanation;
}

/**
 * Gets detailed explanation based on violation type
 */
function getExplanation(violation: Violation): string {
  const explanations: Record<string, string> = {
    'aria-input-field-name': 
      'Input fields without accessible names cannot be identified by screen reader users, making forms unusable.',
    'aria-required-attr': 
      'Missing required ARIA attributes prevent assistive technologies from understanding component behavior and state.',
    'color-contrast': 
      'Insufficient color contrast makes text difficult or impossible to read for users with visual impairments, including color blindness.',
    'aria-hidden-focus': 
      'Focusable elements hidden from assistive technologies create navigation traps for keyboard and screen reader users.',
    'button-name': 
      'Buttons without accessible names cannot be identified by screen reader users.',
    'document-title': 
      'Missing or unclear page titles make it difficult for users to identify and navigate between pages.',
    'html-has-lang': 
      'Missing language declaration prevents screen readers from using correct pronunciation and language rules.',
    'image-alt': 
      'Images without alternative text cannot be understood by screen reader users.',
    'link-name': 
      'Links without accessible names cannot be identified or navigated by screen reader users.',
    'list': 
      'Improperly structured lists prevent screen readers from communicating list structure and item count.',
    'page-has-heading-one': 
      'Missing H1 heading makes it difficult for screen reader users to understand page structure and content hierarchy.'
  };

  return explanations[violation.id] || 
    `This issue affects users relying on assistive technologies. ${violation.description}`;
}

/**
 * Gets fix suggestions based on violation type
 */
function getFixSuggestion(violation: Violation): string {
  const fixes: Record<string, string> = {
    'aria-input-field-name': 
      'Add a visible <label> element linked via "for" attribute, or use aria-label/aria-labelledby on the input.',
    'aria-required-attr': 
      'Add the missing required ARIA attribute(s) as specified in the ARIA specification for this role.',
    'color-contrast': 
      'Increase contrast ratio to at least 4.5:1 for normal text (3:1 for large text) or 3:1 for UI components.',
    'aria-hidden-focus': 
      'Remove aria-hidden from focusable elements, or ensure focusable descendants are not hidden.',
    'button-name': 
      'Add accessible text via aria-label, aria-labelledby, or visible text content within the button.',
    'document-title': 
      'Add a descriptive <title> element that clearly identifies the page content and purpose.',
    'html-has-lang': 
      'Add a lang attribute to the <html> element (e.g., <html lang="en">).',
    'image-alt': 
      'Add descriptive alt text for informative images, or alt="" for decorative images.',
    'link-name': 
      'Add accessible text via aria-label, aria-labelledby, or visible text content within the link.',
    'list': 
      'Use semantic <ul>, <ol>, and <li> elements to properly structure lists.',
    'page-has-heading-one': 
      'Add a single H1 heading that describes the main purpose of the page.'
  };

  return fixes[violation.id] || 
    `Follow WCAG 2.1 guidelines to resolve this issue. See: ${violation.helpUrl}`;
}

/**
 * Identifies which user groups are affected
 */
function getAffectedUsers(violation: Violation): string[] {
  const userGroups: Record<string, string[]> = {
    'color-contrast': [
      'Users with low vision',
      'Users with color blindness',
      'Users in bright sunlight',
      'Users with aging eyes'
    ],
    'aria-input-field-name': [
      'Screen reader users',
      'Voice control users',
      'Users with cognitive disabilities'
    ],
    'aria-required-attr': [
      'Screen reader users',
      'Users of assistive technologies'
    ],
    'aria-hidden-focus': [
      'Keyboard-only users',
      'Screen reader users',
      'Users with motor disabilities'
    ],
    'image-alt': [
      'Screen reader users',
      'Users with slow connections (when images fail to load)',
      'Users with visual impairments'
    ],
    'link-name': [
      'Screen reader users',
      'Voice control users'
    ],
    'html-has-lang': [
      'Screen reader users',
      'Users with language preferences'
    ],
    'document-title': [
      'Screen reader users',
      'Users navigating with multiple tabs',
      'Users with cognitive disabilities'
    ]
  };

  return userGroups[violation.id] || [
    'Users with disabilities',
    'Users of assistive technologies'
  ];
}

/**
 * Gets WCAG reference for the violation
 */
function getWcagReference(violation: Violation): string | undefined {
  // Extract WCAG reference from tags if available
  if (violation.tags) {
    const wcagTag = violation.tags.find(tag => tag.startsWith('wcag'));
    if (wcagTag) {
      return `WCAG ${wcagTag.replace('wcag', '').toUpperCase()}`;
    }
  }
  return undefined;
}

/**
 * Determines priority based on impact
 */
function getPriority(impact: string): 'high' | 'medium' | 'low' {
  const priorityMap: Record<string, 'high' | 'medium' | 'low'> = {
    critical: 'high',
    serious: 'high',
    moderate: 'medium',
    minor: 'low'
  };
  return priorityMap[impact] || 'medium';
}

/**
 * Generates a comprehensive explanation summary
 */
export function generateExplanationSummary(violation: Violation): string {
  const explanation = explainViolation(violation);
  
  let summary = `\n📋 ${explanation.issue}\n`;
  summary += `\n🔍 Explanation:\n${explanation.explanation}\n`;
  summary += `\n👥 Affected Users:\n`;
  explanation.affectedUsers.forEach(user => {
    summary += `  • ${user}\n`;
  });
  summary += `\n🛠️ Fix:\n${explanation.fix}\n`;
  
  if (explanation.wcagReference) {
    summary += `\n📚 WCAG Reference: ${explanation.wcagReference}\n`;
  }
  
  summary += `\n🔗 Learn more: ${violation.helpUrl}\n`;
  
  return summary;
}