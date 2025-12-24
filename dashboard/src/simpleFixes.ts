import type { SimpleFix } from './types';

/**
 * Simple fixes mapping - matches the main project
 */
export const SIMPLE_FIXES: Record<string, SimpleFix> = {
  'aria-input-field-name': {
    title: 'Input has no accessible name',
    why: 'Screen reader users cannot identify what information to enter.',
    fix: [
      'Add a visible <label> element linked via "for" attribute',
      'OR add aria-label attribute to the input',
      'OR use aria-labelledby to reference existing text'
    ],
    example: `<label for="search">Search</label>\n<input id="search" type="text" />\n\n<!-- OR -->\n\n<input type="text" aria-label="Search" />`,
    wcagLevel: 'A',
    priority: 'high'
  },
  'aria-required-attr': {
    title: 'Required ARIA attribute missing',
    why: 'Assistive technologies rely on required ARIA attributes to understand the component.',
    fix: [
      'Add the missing required ARIA attribute for this role',
      'Check ARIA specification for required attributes',
      'Ensure attribute values are valid and meaningful'
    ],
    wcagLevel: 'A',
    priority: 'high'
  },
  'color-contrast': {
    title: 'Text has insufficient color contrast',
    why: 'Low contrast text is hard to read for users with visual impairments, including color blindness.',
    fix: [
      'Increase text color contrast to at least 4.5:1 for normal text',
      'Use 3:1 contrast ratio for large text (18pt+ or 14pt+ bold)',
      'Darken text color or lighten background color',
      'Use tools like WebAIM Contrast Checker to verify'
    ],
    example: `/* Bad: Low contrast */\ncolor: #999999;\nbackground: #ffffff;\n\n/* Good: High contrast */\ncolor: #333333;\nbackground: #ffffff;`,
    wcagLevel: 'AA',
    priority: 'high'
  },
  'aria-hidden-focus': {
    title: 'Focusable element is hidden from assistive technologies',
    why: 'Hidden focusable elements create navigation traps for keyboard and screen reader users.',
    fix: [
      'Remove aria-hidden="true" from focusable elements',
      'OR remove focusable attributes (tabindex) from hidden elements',
      'OR ensure focusable descendants are also hidden'
    ],
    example: `<!-- Bad -->\n<div aria-hidden="true">\n  <button>Hidden button</button>\n</div>\n\n<!-- Good -->\n<div aria-hidden="true">\n  <button tabindex="-1">Hidden button</button>\n</div>`,
    wcagLevel: 'A',
    priority: 'high'
  },
  'button-name': {
    title: 'Button has no accessible name',
    why: 'Buttons without accessible names cannot be identified by screen reader users.',
    fix: [
      'Add visible text content within the button',
      'OR add aria-label attribute',
      'OR use aria-labelledby to reference existing text'
    ],
    example: `<button>Submit</button>\n\n<!-- OR -->\n\n<button aria-label="Close dialog">\n  <span aria-hidden="true">×</span>\n</button>`,
    wcagLevel: 'A',
    priority: 'high'
  },
  'document-title': {
    title: 'Page has missing or unclear title',
    why: 'Page titles help users identify and navigate between pages, especially important for screen reader users.',
    fix: [
      'Add a descriptive <title> element in the <head>',
      'Make titles unique and descriptive',
      'Include site name and page purpose'
    ],
    example: `<head>\n  <title>Home - My Website</title>\n</head>`,
    wcagLevel: 'A',
    priority: 'medium'
  },
  'html-has-lang': {
    title: 'HTML element missing language attribute',
    why: 'Language declaration helps screen readers use correct pronunciation and language rules.',
    fix: [
      'Add lang attribute to the <html> element',
      'Use valid language codes (e.g., "en", "es", "fr")',
      'Include region code if needed (e.g., "en-US", "fr-CA")'
    ],
    example: `<html lang="en">\n  <!-- page content -->\n</html>`,
    wcagLevel: 'A',
    priority: 'medium'
  },
  'image-alt': {
    title: 'Image missing alternative text',
    why: 'Images without alt text cannot be understood by screen reader users.',
    fix: [
      'Add descriptive alt text for informative images',
      'Use alt="" for decorative images',
      'Keep alt text concise but descriptive',
      'Avoid redundant phrases like "image of" or "picture of"'
    ],
    example: `<!-- Informative image -->\n<img src="chart.png" alt="Sales increased 25% in Q3" />\n\n<!-- Decorative image -->\n<img src="decoration.png" alt="" />`,
    wcagLevel: 'A',
    priority: 'high'
  },
  'link-name': {
    title: 'Link has no accessible name',
    why: 'Links without accessible names cannot be identified or navigated by screen reader users.',
    fix: [
      'Add visible text content within the link',
      'OR add aria-label attribute',
      'OR use aria-labelledby to reference existing text',
      'Avoid generic text like "click here" or "read more"'
    ],
    example: `<a href="/about">About Us</a>\n\n<!-- OR -->\n\n<a href="/article" aria-label="Read full article about accessibility">Read more</a>`,
    wcagLevel: 'A',
    priority: 'high'
  },
  'list': {
    title: 'List items not properly structured',
    why: 'Improperly structured lists prevent screen readers from communicating list structure and item count.',
    fix: [
      'Use semantic <ul> for unordered lists',
      'Use semantic <ol> for ordered lists',
      'Wrap each item in <li> elements',
      'Avoid using divs or spans to create list-like structures'
    ],
    example: `<!-- Good -->\n<ul>\n  <li>First item</li>\n  <li>Second item</li>\n</ul>`,
    wcagLevel: 'A',
    priority: 'medium'
  },
  'page-has-heading-one': {
    title: 'Page missing H1 heading',
    why: 'H1 headings help screen reader users understand page structure and main content.',
    fix: [
      'Add a single H1 heading that describes the main purpose of the page',
      'Place H1 near the top of main content',
      'Use H2-H6 for subheadings in proper hierarchy'
    ],
    example: `<main>\n  <h1>Welcome to Our Website</h1>\n  <h2>About Us</h2>\n  <h2>Our Services</h2>\n</main>`,
    wcagLevel: 'A',
    priority: 'medium'
  }
};

