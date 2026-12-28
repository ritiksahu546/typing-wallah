// Platform owner / administrator accounts.
//
// An account is treated as admin in the app UI only when it signs in with
// one of these emails AND that email is verified by the auth provider
// (Supabase email confirmation or Firebase emailVerified). Someone else
// cannot register the same email, and confirming it requires access to
// the inbox, so this cannot be claimed by another user.
//
// This only controls what the frontend shows (Admin Panel, lesson CMS
// entry points). Server-side data stays protected separately: Firestore
// rules still require a Firebase custom claim or a server-managed
// /admins/{uid} document for cloud writes, and Supabase RLS is unchanged.

export const ADMIN_EMAILS: readonly string[] = ['gig.ritik546@gmail.com'];

export function isAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  if (!email || emailVerified !== true) return false;
  const clean = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((adminEmail) => adminEmail.toLowerCase() === clean);
}
