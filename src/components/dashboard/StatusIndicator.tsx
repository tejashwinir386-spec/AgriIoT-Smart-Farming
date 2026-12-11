import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface StatusIndicatorProps {
  label: string;
  status: "online" | "offline" | "warning";
  icon: ReactNode;
}

const statusConfig = {
  online: {
    bg: "bg-success/10",
    text: "text-success",
    dot: "bg-success",
    label: "Online",
  },
  offline: {
    bg: "bg-danger/10",
    text: "text-danger",
    dot: "bg-danger",
    label: "Offline",
  },
  warning: {
    bg: "bg-warning/10",
    text: "text-warning",
    dot: "bg-warning",
    label: "Warning",
  },
};

export function StatusIndicator({ label, status, icon }: StatusIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className={cn("flex items-center gap-3 px-4 py-3 rounded-xl", config.bg)}>
      <div className={cn("p-2 rounded-lg bg-card", config.text)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{label}</p>
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full animate-pulse", config.dot)} />
          <span className={cn("text-xs font-medium", config.text)}>
            {config.label}
          </span>
        </div>
      </div>
    </div>
  );
}
