import { useListMatches, useListTeams, useListStadiums, useCreateMatch, useUpdateMatch, useDeleteMatch } from "@workspace/api-client-react";
import { getListMatchesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MatchStatusBadge } from "@/components/ui/badges";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MatchInput } from "@workspace/api-client-react";

const MATCH_STAGES = ["group", "round_of_16", "quarter_final", "semi_final", "third_place", "final"] as const;
const MATCH_STATUSES = ["scheduled", "live", "completed"] as const;

const matchSchema = z.object({
  homeTeamId: z.coerce.number().min(1, "Required"),
  awayTeamId: z.coerce.number().min(1, "Required"),
  stadiumId: z.coerce.number().min(1, "Required"),
  kickoffTime: z.string().min(1, "Required"),
  stage: z.enum(MATCH_STAGES),
  status: z.enum(MATCH_STATUSES).optional(),
});

type MatchFormValues = z.infer<typeof matchSchema>;

export default function Matches() {
  const queryClient = useQueryClient();
  const { data: matches, isLoading } = useListMatches();
  const { data: teams } = useListTeams();
  const { data: stadiums } = useListStadiums();
  
  const createMut = useCreateMatch();
  const updateMut = useUpdateMatch();
  const deleteMut = useDeleteMatch();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const form = useForm<MatchFormValues>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      stage: "group",
      status: "scheduled",
    }
  });

  const onSubmit = (data: MatchFormValues) => {
    const payload = data as unknown as MatchInput;
    if (editingId) {
      updateMut.mutate({ id: editingId, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    } else {
      createMut.mutate({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (match: any) => {
    setEditingId(match.id);
    form.reset({
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      stadiumId: match.stadiumId,
      kickoffTime: match.kickoffTime,
      stage: match.stage as typeof MATCH_STAGES[number],
      status: match.status as typeof MATCH_STATUSES[number],
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this match?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-8 font-mono text-muted-foreground">LOADING_MATCHES...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Match Schedule</h2>
          <p className="text-muted-foreground font-mono text-sm">Manage tournament fixtures</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) { setEditingId(null); form.reset(); }
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Schedule Match</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Match" : "Schedule Match"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="homeTeamId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Home Team</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value?.toString() || ""}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="awayTeamId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Away Team</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value?.toString() || ""}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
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
                <FormField control={form.control} name="kickoffTime" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kickoff Time (UTC)</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="stage" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stage</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {MATCH_STAGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {MATCH_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                  {editingId ? "Update" : "Schedule"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {matches?.map(match => (
          <Card key={match.id} className="overflow-hidden hover:border-primary/50 transition-colors">
            <CardContent className="p-0">
              <div className="bg-muted/50 px-4 py-2 border-b flex justify-between items-center">
                <span className="text-xs font-mono uppercase tracking-wider">{match.stage.replace('_', ' ')}</span>
                <MatchStatusBadge status={match.status} />
              </div>
              <div className="p-6 text-center space-y-4">
                <div className="text-sm font-mono text-muted-foreground">
                  {new Date(match.kickoffTime).toLocaleString()}
                </div>
                
                <div className="flex items-center justify-between px-4">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-4xl" aria-label={`Team flag: ${match.homeTeam?.name}`}>{match.homeTeam?.flagCode ? String.fromCodePoint(...[...match.homeTeam.flagCode.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0))) : '🏴'}</span>
                    <span className="font-bold text-lg">{match.homeTeam?.name || 'TBD'}</span>
                  </div>
                  
                  <div className="px-4 text-3xl font-bold font-mono bg-muted rounded-lg py-2">
                    {match.scoreHome} - {match.scoreAway}
                  </div>
                  
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-4xl" aria-label={`Team flag: ${match.awayTeam?.name}`}>{match.awayTeam?.flagCode ? String.fromCodePoint(...[...match.awayTeam.flagCode.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0))) : '🏴'}</span>
                    <span className="font-bold text-lg">{match.awayTeam?.name || 'TBD'}</span>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {match.stadium?.name} • {match.stadium?.city}
                </div>
              </div>
              
              <div className="bg-muted/20 px-4 py-2 border-t flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(match)}><Edit className="h-4 w-4 mr-1" /> Edit</Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(match.id)}><Trash2 className="h-4 w-4 mr-1" /> Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}