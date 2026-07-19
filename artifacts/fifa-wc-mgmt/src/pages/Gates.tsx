import { useListGates, useCreateGate, useUpdateGate, useDeleteGate, useListStadiums, getListGatesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Power } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GateBadge } from "@/components/ui/badges";
import { Progress } from "@/components/ui/progress";
import React from "react";
import type { GateInput } from "@workspace/api-client-react";

const GATE_TYPES = ["main", "vip", "media", "emergency", "staff"] as const;
const GATE_STATUSES = ["open", "closed", "maintenance"] as const;

const gateSchema = z.object({
  stadiumId: z.coerce.number().min(1, "Required"),
  name: z.string().min(1, "Required"),
  capacity: z.coerce.number().min(1, "Required"),
  gateType: z.enum(GATE_TYPES),
  status: z.enum(GATE_STATUSES).optional(),
  entryCount: z.coerce.number().optional(),
});

type GateFormValues = z.infer<typeof gateSchema>;

const GateCard = React.memo(({ gate, onEdit, onDelete, onToggle }: { gate: any, onEdit: (g:any)=>void, onDelete: (id:number)=>void, onToggle: (id:number, status:any)=>void }) => {
  const isFull = gate.entryCount >= gate.capacity;
  const progressPct = Math.min(100, (gate.entryCount / gate.capacity) * 100);
  
  return (
    <Card className="border border-border">
      <CardContent className="p-0">
        <div className="bg-card px-4 py-3 border-b flex justify-between items-center">
          <div className="flex flex-col">
            <span className="font-bold tracking-tight">{gate.name}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-mono">{gate.gateType}</span>
          </div>
          <GateBadge status={gate.status} />
        </div>
        <div className="p-4 space-y-4 bg-card/50">
          <div className="flex justify-between items-end">
            <span className="text-sm text-muted-foreground uppercase tracking-wider">Throughput</span>
            <div className="text-right">
              <span className="font-mono text-xl font-bold">{gate.entryCount.toLocaleString()}</span>
              <span className="font-mono text-sm text-muted-foreground ml-1">/ {gate.capacity.toLocaleString()}</span>
            </div>
          </div>
          <Progress 
            value={progressPct} 
            className="h-2" 
            indicatorClassName={progressPct > 90 ? "bg-destructive" : progressPct > 75 ? "bg-amber-500" : "bg-primary"} 
          />
        </div>
        <div className="px-4 py-2 border-t flex justify-between items-center bg-card">
          <Button 
            variant={gate.status === "open" ? "secondary" : "default"} 
            size="sm" 
            className="h-7 text-xs font-mono"
            onClick={() => onToggle(gate.id, gate.status === "open" ? "closed" : "open")}
          >
            <Power className="h-3 w-3 mr-1.5" />
            {gate.status === "open" ? "CLOSE GATE" : "OPEN GATE"}
          </Button>
          <div className="space-x-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(gate)}><Edit className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(gate.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
GateCard.displayName = "GateCard";


export default function Gates() {
  const queryClient = useQueryClient();
  const [stadiumFilter, setStadiumFilter] = useState<number | undefined>();
  
  const { data: stadiums } = useListStadiums();
  const { data: gates, isLoading } = useListGates(stadiumFilter ? { stadiumId: stadiumFilter } : undefined);
  
  const createMut = useCreateGate();
  const updateMut = useUpdateGate();
  const deleteMut = useDeleteGate();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const form = useForm<GateFormValues>({
    resolver: zodResolver(gateSchema),
    defaultValues: {
      gateType: "main",
      status: "closed",
      entryCount: 0,
      capacity: 5000,
    }
  });

  const onSubmit = (data: GateFormValues) => {
    const payload = data as unknown as GateInput;
    if (editingId) {
      updateMut.mutate({ id: editingId, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGatesQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    } else {
      createMut.mutate({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGatesQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (gate: any) => {
    setEditingId(gate.id);
    form.reset({
      stadiumId: gate.stadiumId,
      name: gate.name,
      capacity: gate.capacity,
      gateType: gate.gateType as typeof GATE_TYPES[number],
      status: gate.status as typeof GATE_STATUSES[number],
      entryCount: gate.entryCount,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this gate?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGatesQueryKey() });
        }
      });
    }
  };

  const handleToggle = (id: number, newStatus: any) => {
    updateMut.mutate({ id, data: { status: newStatus } }, {
      onSuccess: () => {
        // Optimistic update could go here
        queryClient.invalidateQueries({ queryKey: getListGatesQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Access Control</h2>
          <p className="text-muted-foreground font-mono text-sm">Gate monitoring and telemetry</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select 
            value={stadiumFilter?.toString() || "all"} 
            onValueChange={(v) => setStadiumFilter(v === "all" ? undefined : parseInt(v))}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Stadiums" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stadiums</SelectItem>
              {stadiums?.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) { setEditingId(null); form.reset(); }
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Provision Gate</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Reconfigure Gate" : "Provision Gate"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="stadiumId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stadium</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value?.toString() || ""}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select stadium" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {stadiums?.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Gate Designator</FormLabel><FormControl><Input placeholder="e.g. North-A1" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="gateType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {GATE_TYPES.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="status" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Initial Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {GATE_STATUSES.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="capacity" render={({ field }) => (
                      <FormItem><FormLabel>Capacity/hr</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="entryCount" render={({ field }) => (
                      <FormItem><FormLabel>Current Count</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                    {editingId ? "Commit Changes" : "Provision"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 font-mono text-muted-foreground">FETCHING_TELEMETRY...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {gates?.map(gate => (
            <GateCard key={gate.id} gate={gate} onEdit={handleEdit} onDelete={handleDelete} onToggle={handleToggle} />
          ))}
          {!gates?.length && (
            <div className="col-span-full py-12 text-center text-muted-foreground font-mono">NO_GATES_FOUND</div>
          )}
        </div>
      )}
    </div>
  );
}