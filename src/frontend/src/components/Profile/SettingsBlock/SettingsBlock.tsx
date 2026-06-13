import React from "react";
import { Switch } from "@mui/material";
import "@/components/Profile/SettingsBlock/SettingsBlock.css";

type ToggleSection = {
  type: "toggle";
  label: React.ReactNode;
  value: boolean;
  onChange: (value: boolean) => void;
};

type CustomSection = {
  type: "custom";
  label: React.ReactNode;
  render: () => React.ReactNode;
};

type ApiRowSection = {
  type: "apiRow";
  render: () => React.ReactNode;
};

type Section = ToggleSection | CustomSection | ApiRowSection;

interface SettingsBlockProps {
  icon: React.ReactNode;
  title: string;
  sections: Section[];
}

export default function SettingsBlock({
  icon,
  title,
  sections,
}: SettingsBlockProps) {
  return (
    <div className="settings-block">
      <div className="block-title">
        {icon}
        {title}
      </div>

      {sections.map((section, index) => (
        <React.Fragment key={index}>
          {(section.type === "toggle" || section.type === "custom") && (
            <div className="row">
              <span>{section.label}</span>

              {section.type === "toggle" && (
                <Switch
                  checked={section.value}
                  onChange={(e) => section.onChange(e.target.checked)}
                />
              )}

              {section.type === "custom" && (
                <div className="custom-select-wrapper">
                  {section.render()}
                </div>
              )}
            </div>
          )}

          {section.type === "apiRow" && (
            <div className="api-row-wrapper">
              {section.render()}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
