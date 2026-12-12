const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export type FieldError = "emailRequired" | "emailInvalid" | "passwordRequired";
export function validateLogin(email: string, password: string): { email?: FieldError; password?: FieldError } {
  const e: { email?: FieldError; password?: FieldError } = {};
  if (!email.trim()) e.email = "emailRequired";
  else if (!EMAIL.test(email.trim())) e.email = "emailInvalid";
  if (!password) e.password = "passwordRequired";
  return e;
}
