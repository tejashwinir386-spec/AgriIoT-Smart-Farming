import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateSensor } from "@/hooks/useSensors";
import { Loader2, Cpu } from "lucide-react";

const SENSOR_TYPES = [
  { value: "temperature", label: "Temperature", unit: "°C" },
  { value: "humidity", label: "Humidity", unit: "%" },
  { value: "soil_moisture", label: "Soil Moisture", unit: "%" },
  { value: "ph", label: "pH Level", unit: "pH" },
  { value: "light", label: "Light Intensity", unit: "lux" },
  { value: "rainfall", label: "Rainfall", unit: "mm" },
  { value: "water_tank", label: "Water Tank Level", unit: "%" },
  { value: "battery", label: "Battery Level", unit: "%" },
];

interface AddSensorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmId: string;
}

export function AddSensorDialog({ open, onOpenChange, farmId }: AddSensorDialogProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [minThreshold, setMinThreshold] = useState("");
  const [maxThreshold, setMaxThreshold] = useState("");

  const createSensor = useCreateSensor();

  const selectedSensorType = SENSOR_TYPES.find((s) => s.value === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await createSensor.mutateAsync({
      farm_id: farmId,
      name,
      type,
      unit: selectedSensorType?.unit || "",
      min_threshold: minThreshold ? parseFloat(minThreshold) : null,
      max_threshold: maxThreshold ? parseFloat(maxThreshold) : null,
      is_active: true,
      last_reading: null,
      last_reading_at: null,
    });

    onOpenChange(false);
    setName("");
    setType("");
    setMinThreshold("");
    setMaxThreshold("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" />
            Add New Sensor
          </DialogTitle>
          <DialogDescription>
            Configure a new IoT sensor for your farm.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sensor-name">Sensor Name *</Label>
            <Input
              id="sensor-name"
              placeholder="Field 1 Temperature"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sensor-type">Sensor Type *</Label>
            <Select value={type} onValueChange={setType} required>
              <SelectTrigger>
                <SelectValue placeholder="Select sensor type" />
              </SelectTrigger>
              <SelectContent>
                {SENSOR_TYPES.map((sensorType) => (
                  <SelectItem key={sensorType.value} value={sensorType.value}>
                    {sensorType.label} ({sensorType.unit})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="min-threshold">
                Min Threshold {selectedSensorType && `(${selectedSensorType.unit})`}
              </Label>
              <Input
                id="min-threshold"
                type="number"
                placeholder="0"
                value={minThreshold}
                onChange={(e) => setMinThreshold(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-threshold">
                Max Threshold {selectedSensorType && `(${selectedSensorType.unit})`}
              </Label>
              <Input
                id="max-threshold"
                type="number"
                placeholder="100"
                value={maxThreshold}
                onChange={(e) => setMaxThreshold(e.target.value)}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!name || !type || createSensor.isPending}
          >
            {createSensor.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Add Sensor
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
