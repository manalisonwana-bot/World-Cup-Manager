import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight uppercase">System Settings</h2>
        <p className="text-muted-foreground font-mono text-sm">Global configuration and preferences</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
            <CardDescription>Manage how you receive ops alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Critical Incident Alerts</Label>
                <p className="text-sm text-muted-foreground">Push notifications for severity level CRITICAL</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Crowd Surge Warnings</Label>
                <p className="text-sm text-muted-foreground">Alert when gate throughput exceeds 95% capacity</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Daily Digest</Label>
                <p className="text-sm text-muted-foreground">Summary report of day's matches and stats</p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Configuration</CardTitle>
            <CardDescription>External service integrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gmaps-key">Google Maps API Key</Label>
              <Input id="gmaps-key" type="password" defaultValue="************************" readOnly />
              <p className="text-xs text-muted-foreground font-mono">Used for rendering venue locators</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="telemetry">Telemetry Feed URL</Label>
              <Input id="telemetry" defaultValue="wss://telemetry.ops.fifa.net/v1/stream" readOnly />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}