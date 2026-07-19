import { useGetDashboardSummary, useGetAttendanceChart, useGetGateStats, useGetLiveCrowd, useGetRecentActivity, getGetDashboardSummaryQueryKey, getGetAttendanceChartQueryKey, getGetGateStatsQueryKey, getGetLiveCrowdQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Users, DoorOpen, Calendar, AlertTriangle, Activity } from "lucide-react";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { IncidentBadge } from "@/components/ui/badges";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { refetchInterval: 15000, queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: attendance, isLoading: loadingAttendance } = useGetAttendanceChart({ query: { refetchInterval: 30000, queryKey: getGetAttendanceChartQueryKey() } });
  const { data: gateStats, isLoading: loadingGates } = useGetGateStats({ query: { refetchInterval: 15000, queryKey: getGetGateStatsQueryKey() } });
  const { data: liveCrowd, isLoading: loadingCrowd } = useGetLiveCrowd({ query: { refetchInterval: 10000, queryKey: getGetLiveCrowdQueryKey() } });
  const { data: activities, isLoading: loadingActivities } = useGetRecentActivity({ limit: 5 }, { query: { refetchInterval: 15000, queryKey: getGetRecentActivityQueryKey({ limit: 5 }) } });

  if (loadingSummary) {
    return <div className="p-8 text-muted-foreground font-mono">LOADING_DASHBOARD_DATA...</div>;
  }

  const gateData = gateStats ? [
    { name: 'Open', value: gateStats.open, color: 'hsl(142, 71%, 45%)' },
    { name: 'Closed', value: gateStats.closed, color: 'hsl(215, 20%, 65%)' },
    { name: 'Maintenance', value: gateStats.maintenance, color: 'hsl(38, 92%, 50%)' }
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight uppercase">Mission Control</h2>
        <p className="text-muted-foreground font-mono text-sm">System Overview / Global Event Status</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <DashboardCard 
          title="Live Matches" 
          value={summary?.liveMatches || 0} 
          icon={Activity} 
          variant={summary?.liveMatches ? "success" : "default"}
          description={`${summary?.scheduledMatches || 0} scheduled`}
        />
        <DashboardCard 
          title="Total Attendance" 
          value={(summary?.totalAttendance || 0).toLocaleString()} 
          icon={Users} 
        />
        <DashboardCard 
          title="Open Gates" 
          value={summary?.openGates || 0} 
          icon={DoorOpen} 
          variant="success"
        />
        <DashboardCard 
          title="Open Incidents" 
          value={summary?.openIncidents || 0} 
          icon={AlertTriangle} 
          variant={summary?.openIncidents ? "warning" : "default"}
        />
        <DashboardCard 
          title="Critical Alerts" 
          value={summary?.criticalIncidents || 0} 
          icon={AlertTriangle} 
          variant={summary?.criticalIncidents ? "critical" : "default"}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className="uppercase tracking-wider text-sm text-muted-foreground">Attendance vs Capacity</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              {!loadingAttendance && attendance && attendance.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendance} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                    <XAxis dataKey="matchLabel" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--muted))' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar dataKey="attendance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Attendance" />
                    <Bar dataKey="capacity" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} name="Capacity" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground font-mono text-sm">NO_DATA</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle className="uppercase tracking-wider text-sm text-muted-foreground">Gate Status Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full flex items-center justify-center relative">
              {!loadingGates && gateStats ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={gateData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {gateData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold font-mono">{gateStats.total}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-widest">Total</span>
                  </div>
                </>
              ) : (
                <div className="text-muted-foreground font-mono text-sm">NO_DATA</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="uppercase tracking-wider text-sm text-muted-foreground">Live Crowd Occupancy</CardTitle>
            <CardDescription>Real-time updates from stadium gates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {liveCrowd?.map(stat => (
                <div key={stat.stadiumId} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{stat.stadiumName}</p>
                    <p className="text-xs text-muted-foreground">Updated {new Date(stat.lastUpdated).toLocaleTimeString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold font-mono">{stat.currentCount.toLocaleString()} / {stat.capacity.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground font-mono">{stat.occupancyPct.toFixed(1)}%</p>
                    </div>
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          stat.occupancyPct > 90 ? "bg-destructive" : stat.occupancyPct > 75 ? "bg-amber-500" : "bg-primary"
                        )} 
                        style={{ width: `${Math.min(100, stat.occupancyPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {!liveCrowd?.length && !loadingCrowd && (
                <div className="text-sm text-muted-foreground text-center py-4 font-mono">NO_LIVE_STADIUMS</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="uppercase tracking-wider text-sm text-muted-foreground">Recent Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities?.map(activity => (
                <div key={activity.id} className="flex gap-4 items-start border-l-2 border-muted pl-4 relative py-1">
                  <div className={cn(
                    "absolute -left-[5px] top-2 h-2 w-2 rounded-full",
                    activity.severity === 'critical' ? "bg-destructive" : 
                    activity.severity === 'high' ? "bg-orange-500" : 
                    activity.severity === 'medium' ? "bg-amber-500" : "bg-primary"
                  )} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{activity.message}</p>
                    <p className="text-xs text-muted-foreground font-mono">{new Date(activity.timestamp).toLocaleString()}</p>
                  </div>
                  {activity.severity && (
                    <IncidentBadge severity={activity.severity as any} />
                  )}
                </div>
              ))}
              {!activities?.length && !loadingActivities && (
                <div className="text-sm text-muted-foreground text-center py-4 font-mono">NO_RECENT_ACTIVITY</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}