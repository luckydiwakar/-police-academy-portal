const COMMON_WEAK_PASSWORDS = new Set([
  "123456",
  "1234567",
  "12345678",
  "123456789",
  "1234567890",
  "password",
  "password1",
  "password123",
  "admin123",
  "admin1234",
  "qwerty123",
  "letmein1",
  "welcome1",
  "svpnpa123",
]);

export function validatePasswordStrength(password) {
  if (typeof password !== "string") {
    return "Password must be a valid text string.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (password.length > 128) {
    return "Password cannot exceed 128 characters.";
  }
  if (COMMON_WEAK_PASSWORDS.has(password.trim().toLowerCase())) {
    return "Please choose a stronger password that is not commonly guessed.";
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase and one lowercase letter.";
  }
  if (!/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return "Password must include at least one number or special character.";
  }
  return "";
}
