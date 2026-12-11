import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export interface Sensor {
  id: string;
  farm_id: string;
  name: string;
  type: string;
  unit: string;
  min_threshold: number | null;
  max_threshold: number | null;
  is_active: boolean;
  last_reading: number | null;
  last_reading_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SensorReading {
  id: string;
  sensor_id: string;
  value: number;
  recorded_at: string;
}

export function useSensors(farmId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Set up realtime subscription
  useEffect(() => {
    if (!farmId) return;

    const channel = supabase
      .channel('sensors-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sensors',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["sensors", farmId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [farmId, queryClient]);

  return useQuery({
    queryKey: ["sensors", farmId],
    queryFn: async () => {
      if (!farmId) return [];

      const { data, error } = await supabase
        .from("sensors")
        .select("*")
        .eq("farm_id", farmId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Sensor[];
    },
    enabled: !!user && !!farmId,
  });
}

export function useSensorReadings(sensorId: string | undefined, limit: number = 24) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["sensor-readings", sensorId, limit],
    queryFn: async () => {
      if (!sensorId) return [];

      const { data, error } = await supabase
        .from("sensor_readings")
        .select("*")
        .eq("sensor_id", sensorId)
        .order("recorded_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data as SensorReading[]).reverse();
    },
    enabled: !!user && !!sensorId,
  });
}

export function useCreateSensor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (sensor: Omit<Sensor, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("sensors")
        .insert(sensor)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sensors", data.farm_id] });
      toast({
        title: "Sensor added",
        description: "New sensor has been added to your farm.",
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

export function useUpdateSensor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Sensor> & { id: string }) => {
      const { data, error } = await supabase
        .from("sensors")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sensors", data.farm_id] });
      toast({
        title: "Sensor updated",
        description: "Sensor settings have been updated.",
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

export function useAddSensorReading() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reading: { sensor_id: string; value: number }) => {
      // Insert reading
      const { error: readingError } = await supabase
        .from("sensor_readings")
        .insert(reading);

      if (readingError) throw readingError;

      // Update sensor's last reading
      const { error: updateError } = await supabase
        .from("sensors")
        .update({
          last_reading: reading.value,
          last_reading_at: new Date().toISOString(),
        })
        .eq("id", reading.sensor_id);

      if (updateError) throw updateError;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sensor-readings", variables.sensor_id] });
      queryClient.invalidateQueries({ queryKey: ["sensors"] });
    },
  });
}
export function useDeleteSensor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("sensors")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sensors"] });
      toast({
        title: "Sensor removed",
        description: "The sensor has been successfully removed from your farm.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error removing sensor",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
