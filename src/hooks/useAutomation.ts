import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

interface AutomationRule {
  id: string;
  farm_id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_condition: Json | null;
  action_type: string;
  action_config: Json | null;
  is_active: boolean | null;
  last_triggered_at: string | null;
  created_at: string;
  updated_at: string;
}

export function useAutomation(farmId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["automation", farmId],
    queryFn: async () => {
      let queryBuilder = supabase.from("automation_rules").select("*");
      if (farmId) {
        queryBuilder = queryBuilder.eq("farm_id", farmId);
      }
      const { data, error } = await queryBuilder.order("created_at", { ascending: false });
      if (error) throw error;
      return data as AutomationRule[];
    },
    enabled: !!user,
  });

  const addRule = useMutation({
    mutationFn: async (rule: { farm_id: string; name: string; description?: string; trigger_type: string; trigger_condition?: Json; action_type: string; action_config?: Json; is_active?: boolean }) => {
      const { data, error } = await supabase.from("automation_rules").insert(rule).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automation"] });
      toast({ title: "Automation rule created" });
    },
    onError: (error) => {
      toast({ title: "Failed to create rule", description: error.message, variant: "destructive" });
    },
  });

  const updateRule = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; name?: string; description?: string; trigger_type?: string; trigger_condition?: Json; action_type?: string; action_config?: Json; is_active?: boolean }) => {
      const { data, error } = await supabase.from("automation_rules").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automation"] });
      toast({ title: "Rule updated" });
    },
    onError: (error) => {
      toast({ title: "Failed to update rule", description: error.message, variant: "destructive" });
    },
  });

  const deleteRule = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("automation_rules").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automation"] });
      toast({ title: "Rule deleted" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete rule", description: error.message, variant: "destructive" });
    },
  });

  const toggleRule = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { data, error } = await supabase.from("automation_rules").update({ is_active }).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["automation"] });
      toast({ title: data.is_active ? "Rule activated" : "Rule deactivated" });
    },
    onError: (error) => {
      toast({ title: "Failed to toggle rule", description: error.message, variant: "destructive" });
    },
  });

  return {
    ...query,
    addRule,
    updateRule,
    deleteRule,
    toggleRule,
  };
}
