import crypto from 'crypto';

// Generate CSRF token
export function generateCSRFToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Verify CSRF token
export function verifyCSRFToken(token: string, sessionToken: string): boolean {
  // In a real implementation, you'd verify the token against a stored value
  // For now, this is a simple check
  return token.length === 64 && sessionToken.length > 0;
}

// Generate a nonce for CSP
export function generateNonce(): string {
  return crypto.randomBytes(16).toString('base64');
}
