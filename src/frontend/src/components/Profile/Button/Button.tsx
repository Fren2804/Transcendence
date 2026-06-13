import React from "react";
import { Button } from "@mui/material";
import "@/components/Profile/Button/Button.css";

interface SubmitButtonProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "danger";
  disabled?: boolean;
  isUpper?: boolean;
}

export default function SubmitButton({ children, icon, onClick, type = "button", disabled, isUpper}: SubmitButtonProps) {
  var classname = "profile-btn-variant";
  if (type === "danger") {
    classname = "profile-btn-danger";
  } else if (type === "submit") {
    classname = "profile-btn";
  }
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled} // If disabled is true, the button will be disabled for 2 seconds after being clicked to prevent multiple submissions
      className={classname}
      sx={{
        textTransform: isUpper ? "uppercase" : "none"
      }}
    >
      {icon}
      {children}
    </Button>
  );
}
