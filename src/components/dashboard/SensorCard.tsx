import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SensorCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: ReactNode;
  trend?: "up" | "down" | "stable";
  trendValue?: string;
  status?: "good" | "warning" | "danger";
  onDelete?: () => void;
  className?: string;
}

const statusColors = {
  good: "border-success/30",
  warning: "border-warning/40",
  danger: "border-danger/40",
};

const iconBgColors = {
  good: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

export function SensorCard({
  title,
  value,
  unit,
  icon,
  trend = "stable",
  trendValue,
  status = "good",
  onDelete,
  className,
}: SensorCardProps) {
  return (
    <div
      className={cn(
        "sensor-card border bg-card",
        statusColors[status],
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-3 rounded-xl", iconBgColors[status])}>
          {icon}
        </div>
        {trendValue && (
          <div
            className={cn(
              "flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg",
              trend === "up" && "text-success bg-success/10",
              trend === "down" && "text-danger bg-danger/10",
              trend === "stable" && "text-muted-foreground bg-muted"
            )}
          >
            {trend === "up" && <TrendingUp className="w-3 h-3" />}
            {trend === "down" && <TrendingDown className="w-3 h-3" />}
            {trend === "stable" && <Minus className="w-3 h-3" />}
            {trendValue}
          </div>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-1 -mr-1"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-sm text-muted-foreground font-medium">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-foreground">{value}</span>
          <span className="text-lg text-muted-foreground">{unit}</span>
        </div>
      </div>
    </div>
  );
}
