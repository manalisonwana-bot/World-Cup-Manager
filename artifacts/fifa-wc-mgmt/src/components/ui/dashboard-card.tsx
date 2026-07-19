import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: { value: number; label: string };
  variant?: 'default' | 'critical' | 'success' | 'warning';
}

export const DashboardCard = React.memo(({ title, value, icon: Icon, description, trend, variant = 'default' }: DashboardCardProps) => {
  return (
    <Card className={cn(
      "overflow-hidden border",
      variant === 'critical' && "border-destructive/50 bg-destructive/5",
      variant === 'success' && "border-emerald-500/50 bg-emerald-500/5",
      variant === 'warning' && "border-amber-500/50 bg-amber-500/5"
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        <Icon className={cn(
          "h-4 w-4",
          variant === 'default' && "text-muted-foreground",
          variant === 'critical' && "text-destructive",
          variant === 'success' && "text-emerald-500",
          variant === 'warning' && "text-amber-500"
        )} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono tracking-tight" data-testid={`card-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {value}
        </div>
        {(description || trend) && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
            {trend && (
              <span className={cn(
                "inline-flex items-center",
                trend.value > 0 ? "text-emerald-500" : trend.value < 0 ? "text-destructive" : ""
              )}>
                {`${trend.value > 0 ? '↑' : trend.value < 0 ? '↓' : ''}${Math.abs(trend.value)}%`}
              </span>
            )}
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
});
DashboardCard.displayName = "DashboardCard";