import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Farm {
  id: string;
  user_id: string;
  name: string;
  location: string | null;
  area_size: number | null;
  area_unit: string;
  crop_type: string | null;
  created_at: string;
  updated_at: string;
}

export function useFarms() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["farms", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("farms")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Farm[];
    },
    enabled: !!user,
  });
}

export function useFarm(farmId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["farm", farmId],
    queryFn: async () => {
      if (!farmId) return null;
      
      const { data, error } = await supabase
        .from("farms")
        .select("*")
        .eq("id", farmId)
        .maybeSingle();

      if (error) throw error;
      return data as Farm | null;
    },
    enabled: !!user && !!farmId,
  });
}

export function useCreateFarm() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (farm: Omit<Farm, "id" | "user_id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("farms")
        .insert({
          ...farm,
          user_id: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      toast({
        title: "Farm created",
        description: "Your farm has been created successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateFarm() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Farm> & { id: string }) => {
      const { data, error } = await supabase
        .from("farms")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      queryClient.invalidateQueries({ queryKey: ["farm", data.id] });
      toast({
        title: "Farm updated",
        description: "Your farm has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
