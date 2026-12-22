import { ReactNode } from "react";

export default function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-blue-100 shadow-sm ${className}`}>{children}</div>
  );
}
