import { Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  
  const { data: summary } = useGetDashboardSummary({ query: { refetchInterval: 10000, queryKey: getGetDashboardSummaryQueryKey() } });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openIncidents = summary?.openIncidents || 0;

  return (
    <header className="h-16 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <span className="font-mono text-sm tracking-wider font-medium text-muted-foreground">
          {time.toISOString().replace('T', ' ').substring(0, 19)} UTC
        </span>
      </div>
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="relative no-default-hover-elevate"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {openIncidents > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-pulse" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label="Toggle theme"
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  );
}