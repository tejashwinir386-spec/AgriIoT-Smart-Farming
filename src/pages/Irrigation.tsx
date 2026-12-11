import { useState } from "react";
import type { FormEvent } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { useFarms } from "@/hooks/useFarm";
import { useSensorReadings, useSensors } from "@/hooks/useSensors";
import { 
  useIrrigationSchedules, 
  useCreateIrrigationSchedule, 
  useUpdateIrrigationSchedule,
  useToggleIrrigationZone 
} from "@/hooks/useIrrigation";
import {
  Droplets,
  Power,
  Gauge,
  Settings2,
  Bell,
  Clock,
  Zap,
  Plus,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Irrigation() {
  const { data: farms } = useFarms();
  const currentFarm = farms?.[0];
  const { data: sensors } = useSensors(currentFarm?.id);
  const { data: schedules, isLoading } = useIrrigationSchedules(currentFarm?.id);
  
  const createSchedule = useCreateIrrigationSchedule();
  const updateSchedule = useUpdateIrrigationSchedule();
  const toggleZone = useToggleIrrigationZone();

  const [zoneDialogOpen, setZoneDialogOpen] = useState(false);
  const [newZoneName, setNewZoneName] = useState("");

  // Get soil moisture sensor data
  const moistureSensor = sensors?.find(s => s.type === "soil_moisture");
  const currentMoisture = moistureSensor?.last_reading ?? null;
  const { data: moistureReadings } = useSensorReadings(moistureSensor?.id, 24);

  // Get the main schedule settings
  const mainSchedule = schedules?.[0];
  const isAutoMode = mainSchedule?.is_auto_mode ?? false;
  const threshold = mainSchedule?.moisture_threshold ?? 40;

  const moistureHistory = (moistureReadings || []).map((reading) => ({
    name: format(new Date(reading.recorded_at), "HH:mm"),
    value: Number(reading.value),
  }));

  const handleAutoModeToggle = async (checked: boolean) => {
    if (mainSchedule) {
      await updateSchedule.mutateAsync({
        id: mainSchedule.id,
        is_auto_mode: checked,
      });
    }
  };

  const handleThresholdChange = async (value: number[]) => {
    if (mainSchedule) {
      await updateSchedule.mutateAsync({
        id: mainSchedule.id,
        moisture_threshold: value[0],
      });
    }
  };

  const handleToggleValve = async (schedule: typeof schedules extends (infer T)[] | undefined ? T : never) => {
    await toggleZone.mutateAsync({
      id: schedule.id,
      is_active: !schedule.is_active,
    });
  };

  const handleCreateZone = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentFarm || !newZoneName.trim()) return;

    createSchedule.mutate(
      {
        farm_id: currentFarm.id,
        zone_name: newZoneName.trim(),
        is_auto_mode: true,
        is_active: false,
        moisture_threshold: threshold,
        start_time: null,
        end_time: null,
        days_of_week: null,
        last_run_at: null,
      },
      {
        onSuccess: () => {
          setNewZoneName("");
          setZoneDialogOpen(false);
        },
      },
    );
  };

  // Generate recent activity
  const notifications = (schedules || [])
    .filter((schedule) => schedule.last_run_at)
    .sort((left, right) =>
      new Date(right.last_run_at as string).getTime() - new Date(left.last_run_at as string).getTime(),
    )
    .slice(0, 4)
    .map((schedule) => ({
      time: formatDistanceToNow(new Date(schedule.last_run_at as string), { addSuffix: true }),
      message: `${schedule.zone_name} was last activated`,
      type: schedule.is_active ? "success" : "info",
    }));

  const lastRun = (schedules || [])
    .map((schedule) => schedule.last_run_at)
    .filter((value): value is string => Boolean(value))
    .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0];

  if (isLoading) {
    return (
      <div className="workspace-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p>Loading irrigation data...</p>
      </div>
    );
  }

  return (
    <div className="workspace-module workspace-irrigation">

      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
              Smart Irrigation
            </h1>
            <p className="text-muted-foreground">
              Control and automate your farm's irrigation system
            </p>
          </div>

          <div className="workspace-irrigation-layout grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Controls */}
            <div className="workspace-irrigation-controls lg:col-span-2 space-y-6">
              {/* Current Status */}
              <div className="workspace-irrigation-moisture bg-card rounded-2xl p-6 shadow-lg border border-border">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-foreground flex items-center gap-3">
                    <Droplets className="w-6 h-6 text-primary" />
                    Current Soil Moisture
                  </h2>
                  <div className="text-3xl font-bold text-primary">
                    {currentMoisture === null ? "—" : `${Number(currentMoisture.toFixed(1))}%`}
                  </div>
                </div>

                <div className="h-4 bg-muted rounded-full overflow-hidden mb-4">
                  <div
                    className="h-full bg-gradient-to-r from-primary/60 via-primary to-primary/80 rounded-full transition-all duration-500"
                    style={{ width: `${currentMoisture ?? 0}%` }}
                  />
                </div>

                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Dry (0%)</span>
                  <span className={cn(
                    "font-medium",
                    currentMoisture === null
                      ? "text-muted-foreground"
                      : currentMoisture < 30
                        ? "text-warning"
                        : "text-success"
                  )}>
                    {currentMoisture === null ? "Awaiting sensor reading" : `Current: ${Number(currentMoisture.toFixed(1))}%`}
                  </span>
                  <span>Saturated (100%)</span>
                </div>
              </div>

              {/* Mode & Pump Control */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Auto/Manual Mode */}
                <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Settings2 className="w-5 h-5 text-primary" />
                      Mode
                    </h3>
                    <Switch 
                      checked={isAutoMode} 
                      onCheckedChange={handleAutoModeToggle}
                      disabled={!mainSchedule || updateSchedule.isPending}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "px-4 py-2 rounded-lg font-medium transition-all",
                        !isAutoMode ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      Manual
                    </div>
                    <div
                      className={cn(
                        "px-4 py-2 rounded-lg font-medium transition-all",
                        isAutoMode ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      Automatic
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">
                    {isAutoMode
                      ? "System will automatically irrigate based on soil moisture"
                      : "Manual control enabled - you control the pump"}
                  </p>
                </div>

                {/* Pump Control */}
                <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                  <h3 className="font-semibold text-foreground flex items-center gap-2 mb-4">
                    <Power className="w-5 h-5 text-primary" />
                    Primary Zone Control
                  </h3>
                  <Button
                    variant={mainSchedule?.is_active ? "destructive" : "success"}
                    size="farmer"
                    className="w-full"
                    onClick={() => mainSchedule && toggleZone.mutate({
                      id: mainSchedule.id,
                      is_active: !mainSchedule.is_active,
                    })}
                    disabled={!mainSchedule || isAutoMode || toggleZone.isPending}
                  >
                    <Power className="w-6 h-6 mr-2" />
                    {mainSchedule?.is_active ? "Stop primary zone" : "Start primary zone"}
                  </Button>
                  <p className="text-sm text-muted-foreground mt-3 text-center">
                    {!mainSchedule
                      ? "Create an irrigation zone to enable control"
                      : isAutoMode
                        ? "Switch the primary zone to manual mode to control it"
                        : `${mainSchedule.zone_name} is ${mainSchedule.is_active ? "active" : "inactive"}`}
                  </p>
                </div>
              </div>

              {/* Threshold Slider */}
              <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <Gauge className="w-5 h-5 text-primary" />
                    Moisture Threshold
                  </h3>
                  <div className="text-2xl font-bold text-primary">{threshold}%</div>
                </div>
                <Slider
                  value={[threshold]}
                  onValueChange={handleThresholdChange}
                  max={100}
                  step={5}
                  className="mb-4"
                  disabled={!mainSchedule || updateSchedule.isPending}
                />
                <p className="text-sm text-muted-foreground">
                  Irrigation will start when soil moisture drops below {threshold}%
                </p>
              </div>

              {/* Valve Controls */}
              <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    Irrigation Zones
                  </h3>
                  <Dialog open={zoneDialogOpen} onOpenChange={setZoneDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" disabled={!currentFarm}>
                        <Plus className="h-4 w-4" />
                        Add zone
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create irrigation zone</DialogTitle>
                        <DialogDescription>
                          Add a zone to this farm. Its settings are saved to your irrigation schedules.
                        </DialogDescription>
                      </DialogHeader>
                      <form className="grid gap-4" onSubmit={handleCreateZone}>
                        <div className="grid gap-2">
                          <Label htmlFor="irrigation-zone-name">Zone name</Label>
                          <Input
                            id="irrigation-zone-name"
                            value={newZoneName}
                            onChange={(event) => setNewZoneName(event.target.value)}
                            placeholder="e.g. North field"
                            required
                          />
                        </div>
                        <Button type="submit" disabled={!newZoneName.trim() || createSchedule.isPending}>
                          {createSchedule.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                          Save zone
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {schedules?.map((schedule) => (
                    <button
                      key={schedule.id}
                      onClick={() => handleToggleValve(schedule)}
                      disabled={toggleZone.isPending}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all duration-300",
                        schedule.is_active
                          ? "bg-success/10 border-success text-success"
                          : "bg-muted border-border text-muted-foreground hover:border-primary"
                      )}
                    >
                      <div className="text-center">
                        <Droplets className={cn("w-8 h-8 mx-auto mb-2", schedule.is_active && "animate-pulse")} />
                        <div className="font-semibold">{schedule.zone_name}</div>
                        <div className="text-sm">{schedule.is_active ? "OPEN" : "CLOSED"}</div>
                      </div>
                    </button>
                  ))}
                  {!schedules?.length && (
                    <p className="col-span-full py-4 text-sm text-muted-foreground">
                      No irrigation zones are configured for this farm yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Chart */}
              {moistureHistory.length ? (
                <SensorChart
                  title="Recorded soil moisture"
                  data={moistureHistory}
                  type="area"
                  color="hsl(146, 44%, 34%)"
                />
              ) : (
                <div className="dashboard-history-empty">
                  <div className="dashboard-history-empty-icon"><Gauge className="h-5 w-5" /></div>
                  <div>
                    <h4>Soil moisture history</h4>
                    <p>No recorded readings are available for this sensor yet.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Sidebar */}
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                <h3 className="font-semibold text-foreground flex items-center gap-2 mb-6">
                  <Bell className="w-5 h-5 text-primary" />
                  Recent Activity
                </h3>
                <div className="space-y-4">
                  {notifications.length > 0 ? notifications.map((notification, index) => (
                    <div
                      key={index}
                      className={cn(
                        "p-4 rounded-xl border-l-4",
                        notification.type === "success" && "bg-success/5 border-success",
                        notification.type === "warning" && "bg-warning/5 border-warning",
                        notification.type === "info" && "bg-info/5 border-info"
                      )}
                    >
                      <p className="text-sm font-medium text-foreground">{notification.message}</p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {notification.time}
                      </div>
                    </div>
                  )) : (
                    <p className="text-muted-foreground text-sm">No recent activity</p>
                  )}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
                <h3 className="font-semibold text-foreground mb-4">System summary</h3>
                <div className="space-y-4">
                  {[
                    { label: "Configured zones", value: `${schedules?.length || 0}` },
                    { label: "Active zones", value: `${schedules?.filter(s => s.is_active).length || 0}` },
                    { label: "Automatic zones", value: `${schedules?.filter(s => s.is_auto_mode).length || 0}` },
                    { label: "Last recorded run", value: lastRun ? formatDistanceToNow(new Date(lastRun), { addSuffix: true }) : "No runs recorded" },
                  ].map((stat, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{stat.label}</span>
                      <span className="font-semibold text-foreground">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
