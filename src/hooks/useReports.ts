import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

interface Report {
  id: string;
  farm_id: string;
  title: string;
  type: string;
  period_start: string | null;
  period_end: string | null;
  data: Json | null;
  generated_at: string;
  created_at: string;
}

export function useReports(farmId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["reports", farmId],
    queryFn: async () => {
      let queryBuilder = supabase.from("reports").select("*");
      if (farmId) {
        queryBuilder = queryBuilder.eq("farm_id", farmId);
      }
      const { data, error } = await queryBuilder.order("generated_at", { ascending: false });
      if (error) throw error;
      return data as Report[];
    },
    enabled: !!user,
  });

  const generateReport = useMutation({
    mutationFn: async (report: { farm_id: string; title: string; type: string; period_start?: string; period_end?: string; data?: Json }) => {
      const { data, error } = await supabase.from("reports").insert(report).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast({ title: "Report generated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to generate report", description: error.message, variant: "destructive" });
    },
  });

  const deleteReport = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reports").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast({ title: "Report deleted" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete report", description: error.message, variant: "destructive" });
    },
  });

  return {
    ...query,
    generateReport,
    deleteReport,
  };
}
