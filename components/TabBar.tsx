"use client";

import { Compass, House } from "lucide-react";

export type Tab = "home" | "discover";

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
  matchCount: number;
}

export default function TabBar({ active, onChange, matchCount }: TabBarProps) {
  return (
    <nav className="shrink-0 border-t border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-[64px] items-stretch justify-around px-6">
        <TabButton
          active={active === "home"}
          onClick={() => onChange("home")}
          icon={<House className="h-[22px] w-[22px]" strokeWidth={2.2} />}
          label="Home"
        />
        <TabButton
          active={active === "discover"}
          onClick={() => onChange("discover")}
          icon={<Compass className="h-[22px] w-[22px]" strokeWidth={2.2} />}
          label="Discover"
          badge={matchCount > 0 ? matchCount : undefined}
        />
      </div>
    </nav>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${
        active ? "text-coy-600" : "text-neutral-400 hover:text-neutral-600"
      }`}
    >
      {/* Active pill behind icon */}
      <span
        className={`absolute top-1.5 flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
          active ? "bg-coy-50 scale-100" : "scale-75 opacity-0"
        }`}
      />
      <span className="relative">
        {icon}
        {badge !== undefined && (
          <span
            className={`absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-coy-500 px-1 text-[10px] font-bold text-white ring-2 ring-white ${
              active ? "animate-pop-in" : ""
            }`}
          >
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </span>
      <span className="relative text-[10px] font-semibold tracking-wide">{label}</span>
    </button>
  );
}
