// The email-code step can survive a reload in the same tab without putting an address in a URL.
const KEY = "bloat.otp-email";
let current = "";

export function rememberOtpEmail(email: string) {
  current = email;
  try {
    if (email) sessionStorage.setItem(KEY, email);
    else sessionStorage.removeItem(KEY);
  } catch { /* Storage can be unavailable. Keep the address in this page session when possible. */ }
}

export function readOtpEmail(): string {
  try { return sessionStorage.getItem(KEY) ?? current; }
  catch { return current; }
}
