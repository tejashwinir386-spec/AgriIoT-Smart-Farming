import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface IrrigationSchedule {
  id: string;
  farm_id: string;
  zone_name: string;
  is_auto_mode: boolean;
  is_active: boolean;
  moisture_threshold: number;
  start_time: string | null;
  end_time: string | null;
  days_of_week: string[] | null;
  last_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export function useIrrigationSchedules(farmId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["irrigation", farmId],
    queryFn: async () => {
      if (!farmId) return [];

      const { data, error } = await supabase
        .from("irrigation_schedules")
        .select("*")
        .eq("farm_id", farmId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as IrrigationSchedule[];
    },
    enabled: !!user && !!farmId,
  });
}

export function useCreateIrrigationSchedule() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (schedule: Omit<IrrigationSchedule, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("irrigation_schedules")
        .insert(schedule)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["irrigation", data.farm_id] });
      toast({
        title: "Zone created",
        description: "New irrigation zone has been added.",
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

export function useUpdateIrrigationSchedule() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<IrrigationSchedule> & { id: string }) => {
      const { data, error } = await supabase
        .from("irrigation_schedules")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["irrigation", data.farm_id] });
      toast({
        title: "Updated",
        description: "Irrigation settings have been updated.",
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

export function useToggleIrrigationZone() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const updates: Partial<IrrigationSchedule> = {
        is_active,
        ...(is_active && { last_run_at: new Date().toISOString() }),
      };

      const { data, error } = await supabase
        .from("irrigation_schedules")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["irrigation", data.farm_id] });
      toast({
        title: data.is_active ? "Zone activated" : "Zone deactivated",
        description: `${data.zone_name} is now ${data.is_active ? "running" : "stopped"}.`,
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
