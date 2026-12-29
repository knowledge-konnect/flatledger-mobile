export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

// Ten digits, or empty because it is optional
export const isPhone = (value: string) => /^(\d{10})?$/.test(value);

// Same password rule as the FlatLedger API
export const isStrongPassword = (value: string) => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value);
