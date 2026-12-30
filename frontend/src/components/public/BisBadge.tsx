import { FiShield } from "react-icons/fi";

interface BisBadgeProps {
  size?: "sm" | "lg";
  className?: string;
}

export default function BisBadge({ size = "sm", className = "" }: BisBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-gradient-to-b from-emerald-600 to-emerald-700 font-semibold uppercase text-white shadow-[0_2px_6px_rgba(5,122,85,0.35)] ring-1 ring-inset ring-white/20 ${
        size === "lg" ? "gap-1.5 px-2.5 py-1 text-[11px] tracking-[0.1em]" : "gap-1 px-1.5 py-[3px] text-[8.5px] tracking-[0.08em]"
      } ${className}`}
    >
      <FiShield className={size === "lg" ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} aria-hidden="true" />
      BIS Approved
    </span>
  );
}
