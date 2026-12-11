import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFarms } from "@/hooks/useFarm";
import { useLivestock } from "@/hooks/useLivestock";
import {
  Beef,
  Plus,
  Heart,
  MapPin,
  Calendar,
  Scale,
  Tag,
  Trash2,
  Edit,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";

const animalTypes = [
  "Cattle",
  "Sheep",
  "Goat",
  "Pig",
  "Chicken",
  "Duck",
  "Horse",
  "Other",
];

const healthStatuses = [
  { value: "healthy", label: "Healthy", color: "bg-success" },
  { value: "sick", label: "Sick", color: "bg-destructive" },
  { value: "recovering", label: "Recovering", color: "bg-warning" },
  { value: "quarantine", label: "Quarantine", color: "bg-muted" },
];

export default function Livestock() {
  const { data: farms } = useFarms();
  const farm = farms?.[0];
  const { data: livestock, addLivestock, updateLivestock, deleteLivestock, isLoading } = useLivestock(farm?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    breed: "",
    age_months: "",
    weight_kg: "",
    health_status: "healthy",
    location: "",
    rfid_tag: "",
    notes: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      type: "",
      breed: "",
      age_months: "",
      weight_kg: "",
      health_status: "healthy",
      location: "",
      rfid_tag: "",
      notes: "",
    });
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!farm || !formData.name || !formData.type) return;

    const data = {
      farm_id: farm.id,
      name: formData.name,
      type: formData.type,
      breed: formData.breed || null,
      age_months: formData.age_months ? parseInt(formData.age_months) : null,
      weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
      health_status: formData.health_status,
      location: formData.location || null,
      rfid_tag: formData.rfid_tag || null,
      notes: formData.notes || null,
      last_checkup_at: null,
    };

    if (editingId) {
      updateLivestock.mutate({ id: editingId, ...data });
    } else {
      addLivestock.mutate(data);
    }

    setDialogOpen(false);
    resetForm();
  };

  const handleEdit = (animal: typeof livestock[0]) => {
    setFormData({
      name: animal.name,
      type: animal.type,
      breed: animal.breed || "",
      age_months: animal.age_months?.toString() || "",
      weight_kg: animal.weight_kg?.toString() || "",
      health_status: animal.health_status || "healthy",
      location: animal.location || "",
      rfid_tag: animal.rfid_tag || "",
      notes: animal.notes || "",
    });
    setEditingId(animal.id);
    setDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = healthStatuses.find((s) => s.value === status);
    return statusConfig || healthStatuses[0];
  };

  const stats = {
    total: livestock?.length || 0,
    healthy: livestock?.filter((l) => l.health_status === "healthy").length || 0,
    sick: livestock?.filter((l) => l.health_status === "sick").length || 0,
    types: [...new Set(livestock?.map((l) => l.type))].length || 0,
  };

  return (
    <div className="workspace-module workspace-livestock">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Beef className="w-4 h-4" />
                Livestock Management
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                Livestock Monitoring
              </h1>
              <p className="text-muted-foreground">
                Track and manage your farm animals
              </p>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Animal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingId ? "Edit Animal" : "Add New Animal"}</DialogTitle>
                  <DialogDescription>
                    {editingId ? "Update animal information" : "Add a new animal to your farm"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Animal name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Type</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {animalTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="breed">Breed</Label>
                      <Input
                        id="breed"
                        value={formData.breed}
                        onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                        placeholder="e.g., Holstein"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="health">Health Status</Label>
                      <Select
                        value={formData.health_status}
                        onValueChange={(value) => setFormData({ ...formData, health_status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          {healthStatuses.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Age (months)</Label>
                      <Input
                        id="age"
                        type="number"
                        value={formData.age_months}
                        onChange={(e) => setFormData({ ...formData, age_months: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        value={formData.weight_kg}
                        onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="e.g., Barn A"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rfid">RFID Tag</Label>
                      <Input
                        id="rfid"
                        value={formData.rfid_tag}
                        onChange={(e) => setFormData({ ...formData, rfid_tag: e.target.value })}
                      />
                    </div>
                  </div>
                  <Button onClick={handleSubmit} className="mt-2">
                    {editingId ? "Update Animal" : "Add Animal"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="workspace-livestock-stats grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-foreground">{stats.total}</div>
                <p className="text-sm text-muted-foreground">Total Animals</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-success">{stats.healthy}</div>
                <p className="text-sm text-muted-foreground">Healthy</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-destructive">{stats.sick}</div>
                <p className="text-sm text-muted-foreground">Need Attention</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-primary">{stats.types}</div>
                <p className="text-sm text-muted-foreground">Animal Types</p>
              </CardContent>
            </Card>
          </div>

          {/* Animal Grid */}
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !livestock?.length ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Beef className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No livestock added yet</p>
                <Button onClick={() => setDialogOpen(true)} disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Animal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="workspace-livestock-grid grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {livestock.map((animal) => {
                const statusConfig = getStatusBadge(animal.health_status || "healthy");
                return (
                  <Card key={animal.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{animal.name}</CardTitle>
                          <CardDescription>{animal.type}</CardDescription>
                        </div>
                        <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {animal.breed && (
                        <div className="flex items-center gap-2 text-sm">
                          <Tag className="w-4 h-4 text-muted-foreground" />
                          <span>{animal.breed}</span>
                        </div>
                      )}
                      {animal.age_months && (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{animal.age_months} months old</span>
                        </div>
                      )}
                      {animal.weight_kg && (
                        <div className="flex items-center gap-2 text-sm">
                          <Scale className="w-4 h-4 text-muted-foreground" />
                          <span>{animal.weight_kg} kg</span>
                        </div>
                      )}
                      {animal.location && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>{animal.location}</span>
                        </div>
                      )}
                      {animal.last_checkup_at && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Heart className="w-4 h-4" />
                          <span>Last checkup: {format(new Date(animal.last_checkup_at), "PP")}</span>
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleEdit(animal)}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteLivestock.mutate(animal.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
