import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface CropHealthRecord {
  id: string;
  farm_id: string;
  crop_name: string;
  health_score: number | null;
  disease_detected: string | null;
  disease_confidence: number | null;
  recommendations: string | null;
  image_url: string | null;
  analyzed_at: string;
  created_at: string;
}

export function useCropHealth(farmId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["crop-health", farmId],
    queryFn: async () => {
      let queryBuilder = supabase.from("crop_health_records").select("*");
      if (farmId) {
        queryBuilder = queryBuilder.eq("farm_id", farmId);
      }
      const { data, error } = await queryBuilder.order("analyzed_at", { ascending: false });
      if (error) throw error;
      return data as CropHealthRecord[];
    },
    enabled: !!user,
  });

  const addRecord = useMutation({
    mutationFn: async (record: Omit<CropHealthRecord, "id" | "created_at" | "analyzed_at">) => {
      const { data, error } = await supabase.from("crop_health_records").insert(record).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crop-health"] });
      toast({ title: "Health record added" });
    },
    onError: (error) => {
      toast({ title: "Failed to add record", description: error.message, variant: "destructive" });
    },
  });

  const deleteRecord = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("crop_health_records").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crop-health"] });
      toast({ title: "Record deleted" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete record", description: error.message, variant: "destructive" });
    },
  });

  return {
    ...query,
    addRecord,
    deleteRecord,
  };
}
