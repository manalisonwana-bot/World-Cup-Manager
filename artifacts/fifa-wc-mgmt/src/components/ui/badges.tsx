import React from "react";
import { cn } from "@/lib/utils";

export const GateBadge = React.memo(({ status }: { status: "open" | "closed" | "maintenance" }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider",
        status === "open" && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
        status === "closed" && "bg-slate-500/10 text-slate-500 border border-slate-500/20",
        status === "maintenance" && "bg-amber-500/10 text-amber-500 border border-amber-500/20"
      )}
      aria-label={`Gate status: ${status}`}
      data-testid={`gate-badge-${status}`}
    >
      <span className={cn(
        "mr-1.5 h-1.5 w-1.5 rounded-full",
        status === "open" && "bg-emerald-500",
        status === "closed" && "bg-slate-500",
        status === "maintenance" && "bg-amber-500"
      )} aria-hidden="true" />
      {status}
    </span>
  );
});
GateBadge.displayName = "GateBadge";

export const IncidentBadge = React.memo(({ severity }: { severity: "low" | "medium" | "high" | "critical" }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider",
        severity === "critical" && "bg-red-500/10 text-red-500 border border-red-500/20",
        severity === "high" && "bg-orange-500/10 text-orange-500 border border-orange-500/20",
        severity === "medium" && "bg-amber-500/10 text-amber-500 border border-amber-500/20",
        severity === "low" && "bg-slate-500/10 text-slate-500 border border-slate-500/20"
      )}
      aria-label={`Severity: ${severity}`}
      data-testid={`incident-badge-${severity}`}
    >
      <span className={cn(
        "mr-1.5 h-1.5 w-1.5 rounded-full",
        severity === "critical" && "bg-red-500",
        severity === "high" && "bg-orange-500",
        severity === "medium" && "bg-amber-500",
        severity === "low" && "bg-slate-500"
      )} aria-hidden="true" />
      {severity}
    </span>
  );
});
IncidentBadge.displayName = "IncidentBadge";

export const MatchStatusBadge = React.memo(({ status }: { status: "scheduled" | "live" | "completed" }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider",
        status === "live" && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 animate-pulse",
        status === "scheduled" && "bg-sky-500/10 text-sky-500 border border-sky-500/20",
        status === "completed" && "bg-slate-500/10 text-slate-500 border border-slate-500/20"
      )}
      aria-label={`Match status: ${status}`}
      data-testid={`match-badge-${status}`}
    >
      {status === "live" && <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
      {status}
    </span>
  );
});
MatchStatusBadge.displayName = "MatchStatusBadge";