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
import { useCreateFarm } from "@/hooks/useFarm";
import { Loader2, Leaf } from "lucide-react";

interface FarmSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FarmSetupDialog({ open, onOpenChange }: FarmSetupDialogProps) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [areaSize, setAreaSize] = useState("");
  const [areaUnit, setAreaUnit] = useState("acres");
  const [cropType, setCropType] = useState("");

  const createFarm = useCreateFarm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await createFarm.mutateAsync({
      name,
      location: location || null,
      area_size: areaSize ? parseFloat(areaSize) : null,
      area_unit: areaUnit,
      crop_type: cropType || null,
    });

    onOpenChange(false);
    setName("");
    setLocation("");
    setAreaSize("");
    setCropType("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-primary" />
            Set Up Your Farm
          </DialogTitle>
          <DialogDescription>
            Add your farm details to start monitoring with IoT sensors.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="farm-name">Farm Name *</Label>
            <Input
              id="farm-name"
              placeholder="My Farm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="City, State"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="area-size">Area Size</Label>
              <Input
                id="area-size"
                type="number"
                placeholder="100"
                value={areaSize}
                onChange={(e) => setAreaSize(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="area-unit">Unit</Label>
              <Select value={areaUnit} onValueChange={setAreaUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="acres">Acres</SelectItem>
                  <SelectItem value="hectares">Hectares</SelectItem>
                  <SelectItem value="sq_meters">Sq. Meters</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="crop-type">Primary Crop</Label>
            <Input
              id="crop-type"
              placeholder="Wheat, Rice, Vegetables..."
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!name || createFarm.isPending}
          >
            {createFarm.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Create Farm
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
