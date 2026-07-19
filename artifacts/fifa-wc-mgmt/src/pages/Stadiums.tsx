import { useListStadiums, useCreateStadium, useUpdateStadium, useDeleteStadium, getListStadiumsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, MapPin, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import React from "react";

const stadiumSchema = z.object({
  name: z.string().min(1, "Required"),
  city: z.string().min(1, "Required"),
  country: z.string().min(1, "Required"),
  capacity: z.coerce.number().min(1, "Required"),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
});

type StadiumFormValues = z.infer<typeof stadiumSchema>;

const StadiumCard = React.memo(({ stadium, onEdit, onDelete }: { stadium: any, onEdit: (s:any)=>void, onDelete: (id:number)=>void }) => {
  return (
    <Card className="overflow-hidden">
      <div className="h-[200px] w-full bg-muted relative">
        <iframe 
          src={`https://www.google.com/maps?q=${stadium.lat},${stadium.lng}&z=15&output=embed`} 
          width="100%" 
          height="200" 
          loading="lazy" 
          title={`Stadium location on Google Maps: ${stadium.name}`} 
          referrerPolicy="no-referrer-when-downgrade" 
          style={{border:0}} 
          allowFullScreen 
        />
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg leading-tight">{stadium.name}</h3>
            <p className="text-muted-foreground flex items-center gap-1 text-sm mt-1">
              <MapPin className="h-3 w-3" /> {stadium.city}, {stadium.country}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-muted-foreground uppercase tracking-wider block">Capacity</span>
            <span className="font-mono font-bold flex items-center justify-end gap-1">
              <Users className="h-3 w-3 text-primary" />
              {stadium.capacity.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
          <Button variant="ghost" size="sm" onClick={() => onEdit(stadium)}><Edit className="h-4 w-4 mr-1" /> Edit</Button>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => onDelete(stadium.id)}><Trash2 className="h-4 w-4 mr-1" /> Delete</Button>
        </div>
      </CardContent>
    </Card>
  );
});
StadiumCard.displayName = "StadiumCard";

export default function Stadiums() {
  const queryClient = useQueryClient();
  const { data: stadiums, isLoading } = useListStadiums();
  
  const createMut = useCreateStadium();
  const updateMut = useUpdateStadium();
  const deleteMut = useDeleteStadium();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const form = useForm<StadiumFormValues>({
    resolver: zodResolver(stadiumSchema),
    defaultValues: {
      capacity: 50000,
      lat: 0, lng: 0
    }
  });

  const onSubmit = (data: StadiumFormValues) => {
    if (editingId) {
      updateMut.mutate({ id: editingId, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStadiumsQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    } else {
      createMut.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStadiumsQueryKey() });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (stadium: any) => {
    setEditingId(stadium.id);
    form.reset(stadium);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this stadium?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStadiumsQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-8 font-mono text-muted-foreground">LOADING_STADIUMS...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight uppercase">Stadium Operations</h2>
          <p className="text-muted-foreground font-mono text-sm">Venue management and mapping</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) { setEditingId(null); form.reset(); }
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Stadium</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Stadium" : "Add Stadium"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Stadium Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="capacity" render={({ field }) => (
                  <FormItem><FormLabel>Capacity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="lat" render={({ field }) => (
                    <FormItem><FormLabel>Latitude</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="lng" render={({ field }) => (
                    <FormItem><FormLabel>Longitude</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                  {editingId ? "Update" : "Create"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {stadiums?.map(stadium => (
          <StadiumCard key={stadium.id} stadium={stadium} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}