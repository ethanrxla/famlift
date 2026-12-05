// Settings that come from environment variables, with safe defaults
// so the app still works if a variable is missing.
//
// NEXT_PUBLIC_* variables are copied into the browser code at BUILD time,
// so they are public. Never put a secret in a NEXT_PUBLIC_ variable.
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Community Helper for Parents";
