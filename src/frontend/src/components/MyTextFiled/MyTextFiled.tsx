import React, { useState } from "react";
import { TextField, InputAdornment, IconButton, TextFieldProps } from "@mui/material";
import { EyeIcon, EyeOffIcon } from "@/assets/icons";
import { validate, ValidationRules } from "@/services/validate";
import "@/components/MyTextFiled/MyTextFiled.css";
import { useTranslation } from "react-i18next";

type AuthTextFieldProps = TextFieldProps & {
  icon?: React.ReactNode;
  passwordToggle?: boolean;
  rules?: ValidationRules;
  onValidChange?: (valid: boolean) => void;
};

export function AuthTextField({ icon, passwordToggle, rules, onValidChange, ...rest }: AuthTextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const { t } = useTranslation();


  const isPassword = rest.type === "password";

  const isDate = rest.type === "date";
  let dateLimits = {};
  if (isDate) {
    const today = new Date();
    const max = today.toISOString().split("T")[0];

    const minDateObj = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate()+1);
    const min = minDateObj.toISOString().split("T")[0];

    dateLimits = { min, max };
  }

  const errorMsg = touched && rules
      ? validate((rest.value as string) ?? "", rules, t)  // ✅ passe t
      : "";

  return (
    <TextField
      {...rest}
      error={!!errorMsg}
      helperText={errorMsg || rest.helperText}
      onBlur={(e) => {
        setTouched(true);
        if (rules && onValidChange)
          onValidChange(validate(e.target.value, rules, t) === "");
        rest.onBlur?.(e);
      }}
      onKeyDown={rest.onKeyDown}
      type={isPassword && showPassword ? "text" : rest.type}
      className="auth-textfield"
      InputProps={{
        startAdornment: icon ? (
          <InputAdornment position="start">{icon}</InputAdornment>
        ) : undefined,

        endAdornment:
          passwordToggle && isPassword ? (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                {showPassword ? (
                  <EyeOffIcon width={18} height={18} color="var(--text-muted)" />
                ) : (
                  <EyeIcon width={18} height={18} color="var(--text-muted)" />
                )}
              </IconButton>
            </InputAdornment>
          ) : undefined,
      }}
      inputProps={{
        ...(rest.inputProps || {}),
        ...(isDate ? dateLimits : {}),
      }}
    />
  );
}

