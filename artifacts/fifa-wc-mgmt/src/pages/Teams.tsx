import { useListTeams, useCreateTeam, useUpdateTeam, useDeleteTeam, getListTeamsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const teamSchema = z.object({
  name: z.string().min(1, "Required"),
  country: z.string().min(1, "Required"),
  flagCode: z.string().length(2, "Must be 2 letters"),
  groupName: z.string().min(1, "Required"),
  coach: z.string().optional(),
  wins: z.coerce.number().default(0),
  draws: z.coerce.number().default(0),
  losses: z.coerce.number().default(0),
  goalsFor: z.coerce.number().default(0),
  goalsAgainst: z.coerce.number().default(0),
});

type TeamFormValues = z.infer<typeof teamSchema>;

export default function Teams() {
  const queryClient = useQueryClient();
  const { data: teams, isLoading } = useListTeams();
  
  const createMut = useCreateTeam();
  const updateMut = useUpdateTeam();
  const deleteMut = useDeleteTeam();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const form = useForm<TeamFormValues>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0
    }
  });

  const onSubmit = (data: TeamFormValues) => {
    if (editingId) {
      updateMut.mutate({ id: editingId, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTeamsQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    } else {
      createMut.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTeamsQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (team: any) => {
    setEditingId(team.id);
    form.reset(team);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this team?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTeamsQueryKey() });
        }
      });
    }
  };

  const groupedTeams = useMemo(() => {
    if (!teams) return {};
    const groups: Record<string, typeof teams> = {};
    teams.forEach(team => {
      if (!groups[team.groupName]) groups[team.groupName] = [];
      groups[team.groupName].push(team);
    });
    
    // Sort each group
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => {
        const ptsA = a.wins * 3 + a.draws;
        const ptsB = b.wins * 3 + b.draws;
        if (ptsA !== ptsB) return ptsB - ptsA;
        const gdA = a.goalsFor - a.goalsAgainst;
        const gdB = b.goalsFor - b.goalsAgainst;
        if (gdA !== gdB) return gdB - gdA;
        return b.goalsFor - a.goalsFor;
      });
    });
    
    return groups;
  }, [teams]);

  if (isLoading) return <div className="p-8 font-mono text-muted-foreground">LOADING_TEAMS...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Teams</h2>
          <p className="text-muted-foreground font-mono text-sm">Tournament participants and standings</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) { setEditingId(null); form.reset(); }
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Team</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Team" : "Add Team"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="flagCode" render={({ field }) => (
                    <FormItem><FormLabel>Flag Code (ISO-2)</FormLabel><FormControl><Input {...field} maxLength={2} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="groupName" render={({ field }) => (
                    <FormItem><FormLabel>Group</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="coach" render={({ field }) => (
                    <FormItem><FormLabel>Coach</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="space-y-4">
                  <FormField control={form.control} name="wins" render={({ field }) => (
                    <FormItem><FormLabel>Wins</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="draws" render={({ field }) => (
                    <FormItem><FormLabel>Draws</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="losses" render={({ field }) => (
                    <FormItem><FormLabel>Losses</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="goalsFor" render={({ field }) => (
                    <FormItem><FormLabel>Goals For</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="goalsAgainst" render={({ field }) => (
                    <FormItem><FormLabel>Goals Against</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="col-span-2" disabled={createMut.isPending || updateMut.isPending}>
                  {editingId ? "Update" : "Create"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {Object.entries(groupedTeams).sort().map(([groupName, groupTeams]) => (
          <Card key={groupName}>
            <CardContent className="p-0">
              <div className="bg-muted px-4 py-2 border-b">
                <h3 className="font-bold uppercase tracking-wider">Group {groupName}</h3>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead className="text-right w-[40px]">MP</TableHead>
                    <TableHead className="text-right w-[40px]">W</TableHead>
                    <TableHead className="text-right w-[40px]">D</TableHead>
                    <TableHead className="text-right w-[40px]">L</TableHead>
                    <TableHead className="text-right w-[40px]">GD</TableHead>
                    <TableHead className="text-right w-[40px] font-bold">Pts</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupTeams.map((team, idx) => (
                    <TableRow key={team.id} className={idx < 2 ? "bg-primary/5" : ""}>
                      <TableCell className="text-center font-mono text-muted-foreground">{idx + 1}</TableCell>
                      <TableCell className="font-medium flex items-center gap-2">
                        <span aria-label={`Team flag: ${team.name}`}>{team.flagCode ? String.fromCodePoint(...[...team.flagCode.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0))) : '🏴'}</span>
                        {team.name}
                      </TableCell>
                      <TableCell className="text-right font-mono">{team.wins + team.draws + team.losses}</TableCell>
                      <TableCell className="text-right font-mono">{team.wins}</TableCell>
                      <TableCell className="text-right font-mono">{team.draws}</TableCell>
                      <TableCell className="text-right font-mono">{team.losses}</TableCell>
                      <TableCell className="text-right font-mono">{team.goalsFor - team.goalsAgainst}</TableCell>
                      <TableCell className="text-right font-mono font-bold text-primary">{team.wins * 3 + team.draws}</TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEdit(team)}><Edit className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => handleDelete(team.id)}><Trash2 className="h-3 w-3" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}