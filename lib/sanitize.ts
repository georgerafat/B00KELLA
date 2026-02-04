import sanitizeHtml from 'sanitize-html';

/**
 * Sanitize HTML content to prevent XSS attacks
 */
export function sanitize(html: string, options?: sanitizeHtml.IOptions): string {
  const defaultOptions: sanitizeHtml.IOptions = {
    allowedTags: [
      'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'a', 'blockquote', 'code', 'pre'
    ],
    allowedAttributes: {
      'a': ['href', 'title', 'target'],
      'code': ['class'],
      'pre': ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    ...options,
  };

  return sanitizeHtml(html, defaultOptions);
}

/**
 * Sanitize plain text (remove HTML tags)
 */
export function sanitizeText(text: string): string {
  return sanitizeHtml(text, {
    allowedTags: [],
    allowedAttributes: {},
  });
}

/**
 * Sanitize user input for database storage
 */
export function sanitizeInput(input: string): string {
  return sanitizeText(input)
    .trim()
    .replace(/[<>]/g, '')
    .substring(0, 10000); // Max length
}

