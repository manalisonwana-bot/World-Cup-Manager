import { Link, useLocation } from "wouter";
import { LayoutDashboard, Calendar, Users, MapPin, DoorOpen, UsersRound, AlertTriangle, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Matches", href: "/matches", icon: Calendar },
  { name: "Teams", href: "/teams", icon: Users },
  { name: "Stadiums", href: "/stadiums", icon: MapPin },
  { name: "Gates", href: "/gates", icon: DoorOpen },
  { name: "Crowd", href: "/crowd", icon: UsersRound },
  { name: "Incidents", href: "/incidents", icon: AlertTriangle },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 flex-shrink-0 border-r border-border bg-sidebar text-sidebar-foreground h-full flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-border bg-sidebar-primary text-sidebar-primary-foreground">
        <h1 className="font-bold text-lg tracking-tight uppercase">FIFA '26 Ops</h1>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}