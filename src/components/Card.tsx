import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8 md:p-11",
};

/** Surface on ground, 20 px corners. No glass, no shadow: the color is the edge. */
export default function Card({ children, className = "", padding = "md" }: CardProps) {
  return <div className={`sa-card ${PADDING[padding]} ${className}`}>{children}</div>;
}
