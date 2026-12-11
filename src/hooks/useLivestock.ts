import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface Livestock {
  id: string;
  farm_id: string;
  name: string;
  type: string;
  breed: string | null;
  age_months: number | null;
  weight_kg: number | null;
  health_status: string | null;
  location: string | null;
  rfid_tag: string | null;
  last_checkup_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function useLivestock(farmId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["livestock", farmId],
    queryFn: async () => {
      let queryBuilder = supabase.from("livestock").select("*");
      if (farmId) {
        queryBuilder = queryBuilder.eq("farm_id", farmId);
      }
      const { data, error } = await queryBuilder.order("created_at", { ascending: false });
      if (error) throw error;
      return data as Livestock[];
    },
    enabled: !!user,
  });

  const addLivestock = useMutation({
    mutationFn: async (livestock: Omit<Livestock, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase.from("livestock").insert(livestock).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["livestock"] });
      toast({ title: "Livestock added successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to add livestock", description: error.message, variant: "destructive" });
    },
  });

  const updateLivestock = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Livestock> & { id: string }) => {
      const { data, error } = await supabase.from("livestock").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["livestock"] });
      toast({ title: "Livestock updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to update livestock", description: error.message, variant: "destructive" });
    },
  });

  const deleteLivestock = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("livestock").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["livestock"] });
      toast({ title: "Livestock removed successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to remove livestock", description: error.message, variant: "destructive" });
    },
  });

  return {
    ...query,
    addLivestock,
    updateLivestock,
    deleteLivestock,
  };
}
