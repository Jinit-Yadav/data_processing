// Admin utilities for email-based access control

const ADMIN_EMAIL = 'yadavjinit8@gmail.com';

/**
 * Check if an email is authorized as admin
 * Only yadavjinit8@gmail.com can be admin
 */
export function isAdminEmail(email: string): boolean {
  return email === ADMIN_EMAIL;
}

/**
 * Get the admin email for reference
 */
export function getAdminEmail(): string {
  return ADMIN_EMAIL;
}

/**
 * Verify admin authorization based on email
 * Throws error if not authorized
 */
export function verifyAdminAccess(email: string | undefined): boolean {
  if (!email) {
    return false;
  }
  return isAdminEmail(email);
}
