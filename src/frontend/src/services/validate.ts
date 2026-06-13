import type { TFunction } from "react-i18next";

export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  isEmail?: boolean;
}

export function validate(value: string, rules: ValidationRules, t: TFunction): string {
  const trimmed = value.trim();

  if (rules.required && trimmed.length === 0)
    return t("error.validateTextfield.required");
  if (trimmed.length > 0 && rules.minLength && trimmed.length < rules.minLength)
    return t("error.validateTextfield.minLength", { count: rules.minLength });
  if (trimmed.length > 0 && rules.maxLength && trimmed.length > rules.maxLength)
    return t("error.validateTextfield.maxLength", { count: rules.maxLength });
  if (trimmed.length > 0 && rules.isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
    return t("error.validateTextfield.email");

  return "";
}
