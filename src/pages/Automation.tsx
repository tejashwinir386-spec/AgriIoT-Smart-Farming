import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Textarea } from "@/components/ui/textarea";
import { useFarms } from "@/hooks/useFarm";
import { useAutomation } from "@/hooks/useAutomation";
import {
  Cog,
  Plus,
  Zap,
  Droplets,
  Thermometer,
  Wind,
  Sun,
  Clock,
  Trash2,
  Loader2,
  Power,
} from "lucide-react";
import { format, isToday } from "date-fns";

const triggerTypes = [
  { value: "moisture_low", label: "Low Soil Moisture", icon: Droplets },
  { value: "temperature_high", label: "High Temperature", icon: Thermometer },
  { value: "temperature_low", label: "Low Temperature", icon: Thermometer },
  { value: "humidity_low", label: "Low Humidity", icon: Wind },
  { value: "light_low", label: "Low Light", icon: Sun },
  { value: "schedule", label: "Scheduled Time", icon: Clock },
];

const actionTypes = [
  { value: "start_irrigation", label: "Start Irrigation" },
  { value: "stop_irrigation", label: "Stop Irrigation" },
  { value: "send_notification", label: "Send Notification" },
  { value: "activate_fan", label: "Activate Ventilation" },
  { value: "activate_heater", label: "Activate Heater" },
  { value: "open_shade", label: "Open Shade Cover" },
  { value: "close_shade", label: "Close Shade Cover" },
];

export default function Automation() {
  const { data: farms } = useFarms();
  const farm = farms?.[0];
  const { data: rules, addRule, toggleRule, deleteRule, isLoading } = useAutomation(farm?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    trigger_type: "",
    threshold: "",
    action_type: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      trigger_type: "",
      threshold: "",
      action_type: "",
    });
  };

  const handleSubmit = () => {
    if (!farm || !formData.name || !formData.trigger_type || !formData.action_type) return;

    addRule.mutate({
      farm_id: farm.id,
      name: formData.name,
      description: formData.description || undefined,
      trigger_type: formData.trigger_type,
      trigger_condition: formData.threshold ? { threshold: parseFloat(formData.threshold) } : undefined,
      action_type: formData.action_type,
      action_config: {},
      is_active: true,
    });

    setDialogOpen(false);
    resetForm();
  };

  const getTriggerIcon = (type: string) => {
    const trigger = triggerTypes.find((t) => t.value === type);
    if (!trigger) return Zap;
    return trigger.icon;
  };

  const activeRules = rules?.filter((r) => r.is_active).length || 0;

  return (
    <div className="workspace-module workspace-automation">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Cog className="w-4 h-4" />
                Smart Automation
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                Farm Automation
              </h1>
              <p className="text-muted-foreground">
                Create automated rules to optimize your farm operations
              </p>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Rule
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Automation Rule</DialogTitle>
                  <DialogDescription>
                    Set up a new automation rule for your farm
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Rule Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Auto Irrigate on Low Moisture"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="What does this rule do?"
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Trigger Condition</Label>
                      <Select
                        value={formData.trigger_type}
                        onValueChange={(value) => setFormData({ ...formData, trigger_type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select trigger" />
                        </SelectTrigger>
                        <SelectContent>
                          {triggerTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="threshold">Threshold Value</Label>
                      <Input
                        id="threshold"
                        type="number"
                        value={formData.threshold}
                        onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
                        placeholder="e.g., 30"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Action</Label>
                    <Select
                      value={formData.action_type}
                      onValueChange={(value) => setFormData({ ...formData, action_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent>
                        {actionTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleSubmit} className="mt-2">
                    Create Rule
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="workspace-automation-stats grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-foreground">{rules?.length || 0}</div>
                <p className="text-sm text-muted-foreground">Total Rules</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-success">{activeRules}</div>
                <p className="text-sm text-muted-foreground">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-muted-foreground">
                  {(rules?.length || 0) - activeRules}
                </div>
                <p className="text-sm text-muted-foreground">Inactive</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-primary">
                  {rules?.filter((rule) => rule.last_triggered_at && isToday(new Date(rule.last_triggered_at))).length || 0}
                </div>
                <p className="text-sm text-muted-foreground">Executed Today</p>
              </CardContent>
            </Card>
          </div>

          {/* Rules List */}
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !rules?.length ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Cog className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No automation rules created yet</p>
                <Button onClick={() => setDialogOpen(true)} disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Rule
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="workspace-automation-rules grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rules.map((rule) => {
                const TriggerIcon = getTriggerIcon(rule.trigger_type);
                const triggerLabel = triggerTypes.find((t) => t.value === rule.trigger_type)?.label || rule.trigger_type;
                const actionLabel = actionTypes.find((a) => a.value === rule.action_type)?.label || rule.action_type;

                return (
                  <Card key={rule.id} className={`transition-all ${rule.is_active ? "" : "opacity-60"}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            rule.is_active ? "bg-primary/10" : "bg-muted"
                          }`}>
                            <TriggerIcon className={`w-5 h-5 ${rule.is_active ? "text-primary" : "text-muted-foreground"}`} />
                          </div>
                          <div>
                            <CardTitle className="text-base">{rule.name}</CardTitle>
                            {rule.description && (
                              <CardDescription className="line-clamp-1">{rule.description}</CardDescription>
                            )}
                          </div>
                        </div>
                        <Switch
                          checked={rule.is_active || false}
                          onCheckedChange={(checked) => toggleRule.mutate({ id: rule.id, is_active: checked })}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <Zap className="w-3 h-3 mr-1" />
                          {triggerLabel}
                        </Badge>
                        {rule.trigger_condition && (
                          <span className="text-xs text-muted-foreground">
                            @ {(rule.trigger_condition as Record<string, unknown>).threshold as string}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          <Power className="w-3 h-3 mr-1" />
                          {actionLabel}
                        </Badge>
                      </div>
                      {rule.last_triggered_at && (
                        <p className="text-xs text-muted-foreground">
                          Last triggered: {format(new Date(rule.last_triggered_at), "PPp")}
                        </p>
                      )}
                      <div className="flex justify-end pt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteRule.mutate(rule.id)}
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
