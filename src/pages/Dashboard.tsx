import { useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  Battery,
  Beaker,
  CloudRain,
  Droplets,
  FileText,
  Gauge,
  Leaf,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Sprout,
  Sun,
  Thermometer,
  Waves,
  Wifi,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { AddSensorDialog } from "@/components/farm/AddSensorDialog";
import { FarmSetupDialog } from "@/components/farm/FarmSetupDialog";
import { SensorCard } from "@/components/dashboard/SensorCard";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { StatusIndicator } from "@/components/dashboard/StatusIndicator";
import { Button } from "@/components/ui/button";
import { useFarms } from "@/hooks/useFarm";
import { useAddSensorReading, useDeleteSensor, useSensorReadings, useSensors } from "@/hooks/useSensors";
import type { Sensor, SensorReading } from "@/hooks/useSensors";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-farm.jpg";

const SENSOR_ICONS: Record<string, LucideIcon> = {
  temperature: Thermometer,
  humidity: Droplets,
  soil_moisture: Gauge,
  ph: Beaker,
  light: Sun,
  rainfall: CloudRain,
  water_tank: Waves,
  battery: Battery,
};

function getSensorStatus(sensor: Sensor): "good" | "warning" | "danger" {
  if (!sensor.is_active) return "danger";
  if (sensor.last_reading === null) return "warning";
  if (sensor.min_threshold !== null && sensor.last_reading < sensor.min_threshold) {
    return sensor.type === "battery" ? "danger" : "warning";
  }
  if (sensor.max_threshold !== null && sensor.last_reading > sensor.max_threshold) {
    return "danger";
  }
  return "good";
}

function toChartData(readings: SensorReading[] | undefined) {
  return (readings || []).map((reading) => ({
    name: format(new Date(reading.recorded_at), "HH:mm"),
    value: Number(reading.value),
  }));
}

function formatReading(value: number | null, unit: string) {
  return value === null ? "—" : `${Number(value.toFixed(1))}${unit ? ` ${unit}` : ""}`;
}

export default function Dashboard() {
  const [farmDialogOpen, setFarmDialogOpen] = useState(false);
  const [sensorDialogOpen, setSensorDialogOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const { data: profile } = useProfile();
  const { data: farms, isLoading: farmsLoading } = useFarms();
  const currentFarm = farms?.[0];
  const { data: sensors, isLoading: sensorsLoading } = useSensors(currentFarm?.id);
  const temperatureSensor = sensors?.find((sensor) => sensor.type === "temperature");
  const moistureSensor = sensors?.find((sensor) => sensor.type === "soil_moisture");
  const { data: temperatureReadings, isLoading: temperatureHistoryLoading } = useSensorReadings(
    temperatureSensor?.id,
    24,
  );
  const { data: moistureReadings, isLoading: moistureHistoryLoading } = useSensorReadings(
    moistureSensor?.id,
    24,
  );
  const addReading = useAddSensorReading();
  const deleteSensor = useDeleteSensor();
  const { toast } = useToast();

  useEffect(() => {
    if (!farmsLoading && farms && farms.length === 0) setFarmDialogOpen(true);
  }, [farms, farmsLoading]);

  const sensorList = useMemo(() => sensors || [], [sensors]);
  const activeSensorCount = sensorList.filter((sensor) => sensor.is_active).length;
  const attentionSensors = sensorList.filter((sensor) => getSensorStatus(sensor) !== "good");
  const batterySensor = sensorList.find((sensor) => sensor.type === "battery");

  const recentReadings = useMemo(
    () =>
      sensorList
        .filter((sensor) => sensor.last_reading_at)
        .sort(
          (left, right) =>
            new Date(right.last_reading_at as string).getTime() -
            new Date(left.last_reading_at as string).getTime(),
        )
        .slice(0, 5),
    [sensorList],
  );

  const temperatureChartData = useMemo(() => toChartData(temperatureReadings), [temperatureReadings]);
  const moistureChartData = useMemo(() => toChartData(moistureReadings), [moistureReadings]);

  const simulateReadings = async () => {
    if (!sensors?.length) return;
    setIsSimulating(true);

    try {
      for (const sensor of sensors) {
        let value: number;
        switch (sensor.type) {
          case "temperature":
            value = 20 + Math.random() * 15;
            break;
          case "humidity":
            value = 40 + Math.random() * 40;
            break;
          case "soil_moisture":
            value = 30 + Math.random() * 50;
            break;
          case "ph":
            value = 5.5 + Math.random() * 2;
            break;
          case "light":
            value = 200 + Math.random() * 1000;
            break;
          case "rainfall":
            value = Math.random() * 10;
            break;
          case "water_tank":
            value = 50 + Math.random() * 50;
            break;
          case "battery":
            value = 20 + Math.random() * 80;
            break;
          default:
            value = Math.random() * 100;
        }

        await addReading.mutateAsync({
          sensor_id: sensor.id,
          value: Number(value.toFixed(1)),
        });
      }
    } catch (error) {
      toast({
        title: "Unable to update sensor readings",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSimulating(false);
    }
  };

  const isLoading = farmsLoading || sensorsLoading;

  if (isLoading) {
    return (
      <div className="workspace-page dashboard-page">
        <div className="workspace-loading">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Loading your farm data…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-page dashboard-page">
      <header className="workspace-page-heading dashboard-page-heading">
        <div>
          <p className="workspace-eyebrow">
            <span className="workspace-live-dot" />
            FIELD OVERVIEW <span className="workspace-eyebrow-divider">/</span>{" "}
            {format(new Date(), "EEEE, MMMM d")}
          </p>
          <h2>{profile?.full_name ? `Welcome back, ${profile.full_name.split(" ")[0]}` : "Your farm overview"}</h2>
          <p className="workspace-page-description">
            A live view of your field conditions, connected equipment, and farm activity.
          </p>
        </div>
        {currentFarm && (
          <div className="dashboard-heading-actions">
            <Button
              variant="outline"
              onClick={simulateReadings}
              disabled={isSimulating || !sensorList.length}
            >
              {isSimulating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Simulate readings
            </Button>
            <Button onClick={() => setSensorDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Add sensor
            </Button>
          </div>
        )}
      </header>

      {currentFarm ? (
        <>
          <section
            className="dashboard-hero"
            style={{
              backgroundImage: `linear-gradient(100deg, hsl(var(--earth) / 0.96) 0%, hsl(var(--earth) / 0.84) 56%, hsl(var(--earth) / 0.5) 100%), url("${heroImage}")`,
            }}
          >
            <div className="dashboard-hero-copy">
              <span className="dashboard-hero-label"><Sprout size={15} /> SMART FARM OVERVIEW</span>
              <h3>{currentFarm.name}</h3>
              <p>
                {currentFarm.crop_type
                  ? `Monitoring ${currentFarm.crop_type} conditions across your growing operation.`
                  : "Your farm workspace is ready. Connect sensors to see live field conditions."}
              </p>
              <div className="dashboard-farm-meta">
                {currentFarm.location && (
                  <span><MapPin size={15} />{currentFarm.location}</span>
                )}
                {currentFarm.area_size && (
                  <span><Activity size={15} />{currentFarm.area_size} {currentFarm.area_unit}</span>
                )}
                {currentFarm.crop_type && (
                  <span><Leaf size={15} />{currentFarm.crop_type}</span>
                )}
              </div>
            </div>
            <div className="dashboard-hero-mark" aria-hidden="true">
              <div className="dashboard-hero-orbit dashboard-hero-orbit-one" />
              <div className="dashboard-hero-orbit dashboard-hero-orbit-two" />
              <div className="dashboard-hero-emblem"><Leaf size={54} strokeWidth={1.2} /></div>
              <span className="dashboard-hero-emblem-caption">GROW WITH INSIGHT</span>
            </div>
          </section>

          <section className="dashboard-stat-grid" aria-label="Farm summary">
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon"><Wifi size={18} /></span>
              <div>
                <p>Connected sensors</p>
                <strong>{activeSensorCount}<small> / {sensorList.length}</small></strong>
                <span>Active devices</span>
              </div>
            </article>
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon dashboard-stat-icon-soft"><AlertTriangle size={18} /></span>
              <div>
                <p>Needs attention</p>
                <strong>{attentionSensors.length}</strong>
                <span>Based on sensor thresholds</span>
              </div>
            </article>
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon dashboard-stat-icon-soft"><Sprout size={18} /></span>
              <div>
                <p>Primary crop</p>
                <strong className="dashboard-stat-text">{currentFarm.crop_type || "Not set"}</strong>
                <span>Farm profile</span>
              </div>
            </article>
            <article className="dashboard-stat-card">
              <span className="dashboard-stat-icon dashboard-stat-icon-soft"><Activity size={18} /></span>
              <div>
                <p>Farm area</p>
                <strong>{currentFarm.area_size ? `${currentFarm.area_size}` : "—"}<small>{currentFarm.area_size ? ` ${currentFarm.area_unit}` : ""}</small></strong>
                <span>Registered area</span>
              </div>
            </article>
          </section>

          {sensorList.length ? (
            <div className="dashboard-main-grid">
              <div className="dashboard-main-column">
                <section className="dashboard-section">
                  <div className="dashboard-section-heading">
                    <div>
                      <p className="workspace-eyebrow">LIVE NETWORK</p>
                      <h3>Sensor monitoring</h3>
                      <p>Latest readings from devices registered to this farm.</p>
                    </div>
                    <span className="dashboard-section-count">{sensorList.length} devices</span>
                  </div>

                  <div className="dashboard-sensor-grid">
                    {sensorList.map((sensor) => {
                      const Icon = SENSOR_ICONS[sensor.type] || Gauge;
                      return (
                        <SensorCard
                          key={sensor.id}
                          title={sensor.name}
                          value={sensor.last_reading ?? "—"}
                          unit={sensor.last_reading === null ? "" : sensor.unit}
                          icon={<Icon className="h-5 w-5" />}
                          status={getSensorStatus(sensor)}
                          trend="stable"
                          trendValue={sensor.is_active ? "Active" : "Offline"}
                          className="dashboard-sensor-card"
                          onDelete={() => {
                            if (window.confirm("Are you sure you want to remove this sensor?")) {
                              deleteSensor.mutate(sensor.id);
                            }
                          }}
                        />
                      );
                    })}
                  </div>
                </section>

                <section className="dashboard-section">
                  <div className="dashboard-section-heading">
                    <div>
                      <p className="workspace-eyebrow">RECORDED DATA</p>
                      <h3>Field conditions</h3>
                      <p>Historical readings received from your sensors.</p>
                    </div>
                  </div>
                  <div className="dashboard-chart-grid">
                    {temperatureSensor && (
                      temperatureChartData.length ? (
                        <SensorChart
                          title={`${temperatureSensor.name} · Temperature`}
                          data={temperatureChartData}
                          type="area"
                          color="hsl(146, 44%, 34%)"
                          className="dashboard-history-chart"
                        />
                      ) : (
                        <HistoryEmpty
                          title="Temperature history"
                          loading={temperatureHistoryLoading}
                        />
                      )
                    )}
                    {moistureSensor && (
                      moistureChartData.length ? (
                        <SensorChart
                          title={`${moistureSensor.name} · Soil moisture`}
                          data={moistureChartData}
                          type="line"
                          color="hsl(146, 44%, 34%)"
                          className="dashboard-history-chart"
                        />
                      ) : (
                        <HistoryEmpty
                          title="Soil moisture history"
                          loading={moistureHistoryLoading}
                        />
                      )
                    )}
                    {!temperatureSensor && !moistureSensor && (
                      <HistoryEmpty title="Sensor history" loading={false} />
                    )}
                  </div>
                </section>
              </div>

              <aside className="dashboard-side-column">
                <section className="dashboard-panel">
                  <div className="dashboard-panel-heading">
                    <div className="dashboard-panel-icon"><Activity size={18} /></div>
                    <div><h3>Farm signals</h3><p>Threshold and connectivity status</p></div>
                  </div>
                  <div className="dashboard-status-list">
                    <StatusIndicator
                      label="Sensor network"
                      status={activeSensorCount ? "online" : "offline"}
                      icon={<Wifi className="h-4 w-4" />}
                    />
                    {batterySensor && (
                      <StatusIndicator
                        label="Battery monitor"
                        status={getSensorStatus(batterySensor) === "good" ? "online" : "warning"}
                        icon={<Battery className="h-4 w-4" />}
                      />
                    )}
                    <StatusIndicator
                      label="Threshold checks"
                      status={attentionSensors.length ? "warning" : "online"}
                      icon={<Gauge className="h-4 w-4" />}
                    />
                  </div>
                  {attentionSensors.length > 0 && (
                    <div className="dashboard-insight-note">
                      <AlertTriangle size={16} />
                      <span>{attentionSensors.length} sensor{attentionSensors.length === 1 ? "" : "s"} need review against configured thresholds.</span>
                    </div>
                  )}
                  {!attentionSensors.length && sensorList.length > 0 && (
                    <div className="dashboard-insight-note dashboard-insight-note-calm">
                      <Leaf size={16} />
                      <span>No sensor readings are outside configured thresholds.</span>
                    </div>
                  )}
                </section>

                <section className="dashboard-panel">
                  <div className="dashboard-panel-heading">
                    <div className="dashboard-panel-icon"><RefreshCw size={18} /></div>
                    <div><h3>Recent readings</h3><p>Latest sensor updates</p></div>
                  </div>
                  {recentReadings.length ? (
                    <div className="dashboard-activity-list">
                      {recentReadings.map((sensor) => (
                        <div className="dashboard-activity-item" key={sensor.id}>
                          <span className="dashboard-activity-marker"><span /></span>
                          <div className="dashboard-activity-copy">
                            <strong>{sensor.name}</strong>
                            <span>{formatReading(sensor.last_reading, sensor.unit)}</span>
                            <small>
                              {sensor.last_reading_at
                                ? formatDistanceToNow(new Date(sensor.last_reading_at), { addSuffix: true })
                                : "No timestamp"}
                            </small>
                          </div>
                          <ArrowDownRight className="dashboard-activity-arrow" size={16} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="dashboard-empty-copy">Sensor activity will appear here after the first reading is recorded.</p>
                  )}
                </section>

                <Link to="/reports" className="dashboard-report-link">
                  <span><FileText size={18} /></span>
                  <div><strong>Farm reports</strong><small>Review your recorded farm data</small></div>
                  <ArrowRight size={17} />
                </Link>
              </aside>
            </div>
          ) : (
            <section className="dashboard-empty-state">
              <div className="dashboard-empty-illustration"><Wifi size={34} /><span><Plus size={16} /></span></div>
              <div>
                <p className="workspace-eyebrow">FIELD NETWORK</p>
                <h3>Connect your first sensor</h3>
                <p>Add a device to start collecting real readings for temperature, soil moisture, humidity, and more.</p>
              </div>
              <Button onClick={() => setSensorDialogOpen(true)}><Plus className="h-4 w-4" /> Add first sensor</Button>
            </section>
          )}
        </>
      ) : (
        <section className="dashboard-empty-state dashboard-no-farm">
          <div className="dashboard-empty-illustration"><Sprout size={36} /></div>
          <div>
            <p className="workspace-eyebrow">GET STARTED</p>
            <h3>Set up your farm workspace</h3>
            <p>Create a farm profile to organize your sensor network and start monitoring real field conditions.</p>
          </div>
          <Button onClick={() => setFarmDialogOpen(true)}><Plus className="h-4 w-4" /> Create farm</Button>
        </section>
      )}

      <FarmSetupDialog open={farmDialogOpen} onOpenChange={setFarmDialogOpen} />
      {currentFarm && (
        <AddSensorDialog
          open={sensorDialogOpen}
          onOpenChange={setSensorDialogOpen}
          farmId={currentFarm.id}
        />
      )}
    </div>
  );
}

function HistoryEmpty({ title, loading }: { title: string; loading: boolean }) {
  return (
    <div className="dashboard-history-empty">
      <div className="dashboard-history-empty-icon">
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Activity className="h-5 w-5" />}
      </div>
      <div>
        <h4>{title}</h4>
        <p>{loading ? "Loading recorded readings…" : "No historical readings have been recorded for this sensor yet."}</p>
      </div>
    </div>
  );
}

