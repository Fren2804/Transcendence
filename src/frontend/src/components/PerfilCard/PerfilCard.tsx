import React from "react";

interface PerfilCardProps {
  children: React.ReactNode;
  className?: string;
  sx?: React.CSSProperties;
}

export default function PerfilCard({ children, className, sx }: PerfilCardProps) {
  return (
    <div className={className} style={sx}>
      {children}
    </div>
  );
}
