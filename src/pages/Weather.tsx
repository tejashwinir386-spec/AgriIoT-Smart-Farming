import { useMemo } from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Activity,
  AlertTriangle,
  CloudRain,
  Droplets,
  Leaf,
  Loader2,
  MapPin,
  Thermometer,
} from "lucide-react";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { useFarms } from "@/hooks/useFarm";
import { useSensorReadings, useSensors } from "@/hooks/useSensors";
import type { SensorReading } from "@/hooks/useSensors";

function toChartData(readings: SensorReading[] | undefined) {
  return (readings || []).map((reading) => ({
    name: format(new Date(reading.recorded_at), "HH:mm"),
    value: Number(reading.value),
  }));
}

export default function Weather() {
  const { data: farms, isLoading: farmsLoading } = useFarms();
  const currentFarm = farms?.[0];
  const { data: sensors, isLoading: sensorsLoading } = useSensors(currentFarm?.id);

  const temperatureSensor = sensors?.find((sensor) => sensor.type === "temperature");
  const humiditySensor = sensors?.find((sensor) => sensor.type === "humidity");
  const rainfallSensor = sensors?.find((sensor) => sensor.type === "rainfall");
  const moistureSensor = sensors?.find((sensor) => sensor.type === "soil_moisture");
  const { data: temperatureReadings, isLoading: historyLoading } = useSensorReadings(
    temperatureSensor?.id,
    24,
  );
  const temperatureData = useMemo(() => toChartData(temperatureReadings), [temperatureReadings]);
  const isLoading = farmsLoading || sensorsLoading;

  if (isLoading) {
    return (
      <div className="workspace-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p>Loading field conditions…</p>
      </div>
    );
  }

  const observations = [
    { sensor: temperatureSensor, label: "Temperature", icon: Thermometer },
    { sensor: humiditySensor, label: "Humidity", icon: Droplets },
    { sensor: rainfallSensor, label: "Rainfall", icon: CloudRain },
    { sensor: moistureSensor, label: "Soil moisture", icon: Leaf },
  ].filter((observation) => observation.sensor);

  const currentTemp = temperatureSensor?.last_reading ?? null;
  const currentHumidity = humiditySensor?.last_reading ?? null;
  const currentRainfall = rainfallSensor?.last_reading ?? null;
  const latestObservation = observations
    .map(({ sensor }) => sensor?.last_reading_at)
    .filter((timestamp): timestamp is string => Boolean(timestamp))
    .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0];

  return (
    <div className="workspace-module workspace-weather">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <p className="workspace-eyebrow"><span className="workspace-live-dot" /> FIELD CONDITIONS</p>
            <h1>Weather & environment</h1>
            <p>
              Sensor-backed environmental readings for {currentFarm?.location || "your farm"}.
            </p>
          </div>

          <div className="workspace-weather-overview">
            <section className="workspace-weather-current">
              <div className="workspace-weather-current-copy">
                <span className="dashboard-hero-label"><Thermometer size={14} /> LATEST TEMPERATURE</span>
                <h2>{currentTemp === null ? "—" : `${Number(currentTemp.toFixed(1))}°`}</h2>
                <p>{temperatureSensor ? temperatureSensor.name : "No temperature sensor connected"}</p>
                {currentFarm?.location && (
                  <span className="workspace-weather-location"><MapPin size={14} />{currentFarm.location}</span>
                )}
              </div>
              <div className="workspace-weather-current-mark" aria-hidden="true">
                <div><Thermometer size={42} /></div>
                <span>
                  {temperatureSensor?.is_active
                    ? "SENSOR ACTIVE"
                    : temperatureSensor
                      ? "SENSOR INACTIVE"
                      : "NO SENSOR CONNECTED"}
                </span>
              </div>
              <div className="workspace-weather-quick-readings">
                <div>
                  <Droplets size={17} />
                  <span>Humidity</span>
                  <strong>{currentHumidity === null ? "—" : `${Number(currentHumidity.toFixed(1))}%`}</strong>
                </div>
                <div>
                  <CloudRain size={17} />
                  <span>Rainfall</span>
                  <strong>{currentRainfall === null ? "—" : `${Number(currentRainfall.toFixed(1))} mm`}</strong>
                </div>
                <div>
                  <Leaf size={17} />
                  <span>Soil moisture</span>
                  <strong>{moistureSensor?.last_reading == null ? "—" : `${Number(moistureSensor.last_reading.toFixed(1))}%`}</strong>
                </div>
              </div>
            </section>

            <section className="workspace-weather-readings">
              <div className="dashboard-panel-heading">
                <div className="dashboard-panel-icon"><Activity size={18} /></div>
                <div>
                  <h3>Connected readings</h3>
                  <p>{observations.length} environmental sensors</p>
                </div>
              </div>
              {observations.length ? (
                <div className="workspace-weather-reading-list">
                  {observations.map(({ sensor, label, icon: Icon }) => (
                    <div className="workspace-weather-reading" key={sensor!.id}>
                      <span className="workspace-weather-reading-icon"><Icon size={17} /></span>
                      <div>
                        <strong>{label}</strong>
                        <small>{sensor!.name}</small>
                      </div>
                      <div className="workspace-weather-reading-value">
                        <strong>
                          {sensor!.last_reading == null
                            ? "—"
                            : `${Number(sensor!.last_reading.toFixed(1))}${sensor!.unit ? ` ${sensor!.unit}` : ""}`}
                        </strong>
                        <small>
                          {sensor!.last_reading_at
                            ? formatDistanceToNow(new Date(sensor!.last_reading_at), { addSuffix: true })
                            : "Awaiting reading"}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="workspace-weather-empty">
                  <Leaf size={21} />
                  <p>Connect environmental sensors to see live farm conditions here.</p>
                </div>
              )}
              {latestObservation && (
                <p className="workspace-weather-updated">
                  Latest sensor update {formatDistanceToNow(new Date(latestObservation), { addSuffix: true })}
                </p>
              )}
            </section>
          </div>

          <div className="workspace-weather-analysis">
            {temperatureData.length ? (
              <SensorChart
                title="Recorded temperature history"
                data={temperatureData}
                type="area"
                color="hsl(146, 44%, 34%)"
              />
            ) : (
              <section className="workspace-weather-history-empty">
                <span><Activity size={19} /></span>
                <div>
                  <h3>{historyLoading ? "Loading temperature history" : "Temperature history"}</h3>
                  <p>
                    {historyLoading
                      ? "Retrieving recorded sensor observations."
                      : "A history chart will appear after the temperature sensor records readings."}
                  </p>
                </div>
                {historyLoading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              </section>
            )}

            <aside className="workspace-weather-guidance">
              <div className="dashboard-panel-heading">
                <div className="dashboard-panel-icon"><Leaf size={18} /></div>
                <div><h3>Field notes</h3><p>Based on your connected sensors</p></div>
              </div>
              {currentTemp === null && currentHumidity === null && currentRainfall === null ? (
                <div className="workspace-weather-note">
                  <AlertTriangle size={17} />
                  <p>Environmental guidance is unavailable until your farm has current sensor readings.</p>
                </div>
              ) : (
                <div className="workspace-weather-notes">
                  {currentTemp !== null && (
                    <div>
                      <Thermometer size={16} />
                      <p>
                        {currentTemp > 30
                          ? "The latest temperature is above 30°C. Check crop moisture and heat exposure."
                          : "The latest temperature is within the monitored range; continue observing field readings."}
                      </p>
                    </div>
                  )}
                  {currentHumidity !== null && (
                    <div>
                      <Droplets size={16} />
                      <p>
                        {currentHumidity > 70
                          ? "Humidity is above 70%. Consider current soil moisture before watering."
                          : "Use the latest humidity alongside soil moisture when planning irrigation."}
                      </p>
                    </div>
                  )}
                  {currentRainfall !== null && (
                    <div>
                      <CloudRain size={16} />
                      <p>{`The rainfall sensor's latest recorded value is ${Number(currentRainfall.toFixed(1))} ${rainfallSensor?.unit || "mm"}.`}</p>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
