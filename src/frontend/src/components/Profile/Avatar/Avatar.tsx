import React from "react";
import "./Avatar.css";
import { CamaraIcon } from "@/assets/icons";
import { ImageWithFallback } from "../../ImageWithFallback/ImageWithFallback";

interface AvatarProps {
  src?: string;
  size?: number;
  editable?: boolean;
  onClick?: () => void;
  status?: string | null;

}
export default function Avatar({ src, size = 130, status = null, editable = false, onClick }: AvatarProps) {
  return (
    <div
      className="avatar-root"
      style={{
        width: size,
        height: size,
        ["--avatar-size" as string]: `${size}px`,
      }}
    >
      <div
        className={`avatar-wrapper ${editable ? "editable" : ""} ${status ? `avatar-wrapper--${status}` : ""}`}
        onClick={editable ? onClick : undefined}
      >
        <ImageWithFallback src={src} alt="Avatar" className="avatar-img" />
        {editable && (
          <div className="avatar-overlay">
            <CamaraIcon className="avatar-icon" width={size / 4} height={size / 4} />
          </div>
        )}
      </div>
    </div>
  );
}
