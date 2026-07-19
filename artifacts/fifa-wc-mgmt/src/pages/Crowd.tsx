import { useGetLiveCrowd, useListStadiums, useCreateCrowdRecord, getGetLiveCrowdQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

const crowdSchema = z.object({
  stadiumId: z.coerce.number().min(1, "Required"),
  count: z.coerce.number().min(0, "Must be positive"),
});

type CrowdFormValues = z.infer<typeof crowdSchema>;

export default function Crowd() {
  const queryClient = useQueryClient();
  const { data: liveCrowd, isLoading } = useGetLiveCrowd({ query: { refetchInterval: 10000, queryKey: getGetLiveCrowdQueryKey() } });
  const { data: stadiums } = useListStadiums();
  
  const createMut = useCreateCrowdRecord();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const form = useForm<CrowdFormValues>({
    resolver: zodResolver(crowdSchema),
  });

  const onSubmit = (data: CrowdFormValues) => {
    createMut.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetLiveCrowdQueryKey() });
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Crowd Dynamics</h2>
          <p className="text-muted-foreground font-mono text-sm">Real-time stadium occupancy metrics</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Log Snapshot</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Manual Crowd Snapshot</DialogTitle>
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
                <FormField control={form.control} name="count" render={({ field }) => (
                  <FormItem><FormLabel>Headcount</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMut.isPending}>
                  Commit Snapshot
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="uppercase tracking-wider text-sm text-muted-foreground">Live Occupancy Matrix</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stadium</TableHead>
                <TableHead className="text-right">Current Count</TableHead>
                <TableHead className="text-right">Capacity</TableHead>
                <TableHead className="text-right">Occupancy</TableHead>
                <TableHead className="w-[300px]">Density</TableHead>
                <TableHead className="text-right">Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 font-mono text-muted-foreground">ANALYZING_CROWD_DATA...</TableCell>
                </TableRow>
              ) : liveCrowd?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 font-mono text-muted-foreground">NO_ACTIVE_VENUES</TableCell>
                </TableRow>
              ) : (
                liveCrowd?.map(stat => (
                  <TableRow key={stat.stadiumId}>
                    <TableCell className="font-bold">{stat.stadiumName}</TableCell>
                    <TableCell className="text-right font-mono font-medium">{stat.currentCount.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">{stat.capacity.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono font-bold text-primary">{stat.occupancyPct.toFixed(1)}%</TableCell>
                    <TableCell>
                      <Progress 
                        value={Math.min(100, stat.occupancyPct)} 
                        className="h-2" 
                        indicatorClassName={stat.occupancyPct > 90 ? "bg-destructive" : stat.occupancyPct > 75 ? "bg-amber-500" : "bg-primary"} 
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                      {new Date(stat.lastUpdated).toLocaleTimeString()}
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