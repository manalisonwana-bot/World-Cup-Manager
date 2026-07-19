import { useListIncidents, useCreateIncident, useUpdateIncident, useListStadiums, getListIncidentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IncidentBadge } from "@/components/ui/badges";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { IncidentInput } from "@workspace/api-client-react";

const INCIDENT_TYPES = ["crowd_surge", "unauthorized_entry", "fire", "medical", "disturbance", "equipment_failure", "other"] as const;
const INCIDENT_SEVERITIES = ["low", "medium", "high", "critical"] as const;
const INCIDENT_STATUSES = ["open", "investigating", "resolved"] as const;

const incidentSchema = z.object({
  stadiumId: z.coerce.number().min(1, "Required"),
  type: z.enum(INCIDENT_TYPES),
  severity: z.enum(INCIDENT_SEVERITIES),
  description: z.string().min(5, "Description too short"),
  status: z.enum(INCIDENT_STATUSES).optional(),
});

type IncidentFormValues = z.infer<typeof incidentSchema>;

export default function Incidents() {
  const queryClient = useQueryClient();
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: stadiums } = useListStadiums();
  const { data: incidents, isLoading } = useListIncidents({
    severity: severityFilter !== "all" ? severityFilter as any : undefined,
    status: statusFilter !== "all" ? statusFilter as any : undefined,
  });
  
  const createMut = useCreateIncident();
  const updateMut = useUpdateIncident();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const form = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      type: "disturbance",
      severity: "medium",
      status: "open",
    }
  });

  const onSubmit = (data: IncidentFormValues) => {
    const payload = data as unknown as IncidentInput;
    createMut.mutate({ data: payload }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  const handleResolve = (id: number) => {
    if (confirm("Mark incident as resolved?")) {
      updateMut.mutate({ id, data: { status: "resolved", resolvedAt: new Date().toISOString() } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
        }
      });
    }
  };

  const handleStatusChange = (id: number, status: any) => {
    updateMut.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Security & Incidents</h2>
          <p className="text-muted-foreground font-mono text-sm">Active alerts and threat monitoring</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              {INCIDENT_SEVERITIES.map(v => <SelectItem key={v} value={v} className="uppercase text-xs font-mono">{v}</SelectItem>)}
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {INCIDENT_STATUSES.map(v => <SelectItem key={v} value={v} className="uppercase text-xs font-mono">{v}</SelectItem>)}
            </SelectContent>
          </Select>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive"><Plus className="mr-2 h-4 w-4" /> Report Incident</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-destructive uppercase tracking-wider">Report Security Incident</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="stadiumId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Venue</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value?.toString() || ""}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select venue" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {stadiums?.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="type" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Incident Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {INCIDENT_TYPES.map(v => <SelectItem key={v} value={v} className="uppercase text-xs font-mono">{v.replace('_', ' ')}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="severity" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Severity Level</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {INCIDENT_SEVERITIES.map(v => <SelectItem key={v} value={v} className="uppercase text-xs font-mono">{v}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl><Textarea className="min-h-[100px]" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" variant="destructive" className="w-full" disabled={createMut.isPending}>
                    DISPATCH ALERT
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="w-1/3">Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Reported</TableHead>
                <TableHead className="w-[120px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 font-mono text-muted-foreground">SCANNING_INCIDENT_DB...</TableCell>
                </TableRow>
              ) : incidents?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 font-mono text-muted-foreground">ALL_CLEAR: NO_ACTIVE_INCIDENTS</TableCell>
                </TableRow>
              ) : (
                incidents?.map(incident => (
                  <TableRow key={incident.id} className={incident.severity === 'critical' && incident.status !== 'resolved' ? "bg-destructive/5 hover:bg-destructive/10" : ""}>
                    <TableCell className="font-mono text-xs text-muted-foreground">INC-{incident.id.toString().padStart(4, '0')}</TableCell>
                    <TableCell><IncidentBadge severity={incident.severity} /></TableCell>
                    <TableCell className="uppercase text-xs font-mono font-bold tracking-wider">{incident.type.replace('_', ' ')}</TableCell>
                    <TableCell>Venue ID: {incident.stadiumId}</TableCell>
                    <TableCell className="text-sm">{incident.description}</TableCell>
                    <TableCell>
                      <Select 
                        value={incident.status} 
                        onValueChange={(v) => handleStatusChange(incident.id, v)}
                        disabled={incident.status === 'resolved'}
                      >
                        <SelectTrigger className="h-8 text-xs font-mono w-[130px] border-none shadow-none bg-transparent hover:bg-muted">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {INCIDENT_STATUSES.map(v => <SelectItem key={v} value={v} className="uppercase text-xs font-mono">{v}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                      {new Date(incident.reportedAt).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {incident.status !== 'resolved' && (
                        <Button variant="ghost" size="sm" className="h-8 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10" onClick={() => handleResolve(incident.id)}>
                          <CheckCircle2 className="h-4 w-4 mr-1.5" /> Resolve
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}