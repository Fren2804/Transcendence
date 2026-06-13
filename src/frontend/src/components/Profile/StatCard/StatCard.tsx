import React from "react";
import "@/components/Profile/StatCard/StatCard.css";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value }) => {
  return (
    <div className="stat-card">
      {icon}
      <div>
        <span className="label">{label}</span>
        <span className="value">{value}</span>
      </div>
    </div>
  );
};

export default StatCard;
