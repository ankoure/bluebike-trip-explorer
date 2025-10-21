import { useState, useMemo, useEffect } from "react";
import { DeckGL } from "@deck.gl/react";
import { ArcLayer, ScatterplotLayer } from "@deck.gl/layers";
import { Map as MapGL } from "react-map-gl/maplibre";
import { scaleQuantile } from "d3-scale";
import Papa from "papaparse";
import type { PickingInfo } from "@deck.gl/core";
import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";
import type { BluebikesTrip, Station, StationPairFlow, FlowDirection } from "./types";
import {
  inFlowColors,
  outFlowColors,
  STATION_COLORS,
  INITIAL_VIEW_STATE,
  MAP_STYLE,
  DEFAULT_FLOW_LIMIT,
  SELECTED_STATION_FLOW_LIMIT,
  STATION_SETTINGS,
  ARC_SETTINGS,
  DEFAULT_MONTH,
  AVAILABLE_MONTHS,
  getTripDataPath,
} from "./constants";
import Legend from "./components/Legend";

function aggregateTrips(trips: BluebikesTrip[]): StationPairFlow[] {
  // Create a map to aggregate trip counts between station pairs
  const flowMap: Map<string, StationPairFlow> = new Map();

  trips.forEach((trip) => {
    // Skip trips with missing data
    if (
      !trip.start_station_id ||
      !trip.end_station_id ||
      !trip.start_lat ||
      !trip.start_lng ||
      !trip.end_lat ||
      !trip.end_lng ||
      trip.start_station_id === trip.end_station_id
    ) {
      return;
    }

    const key = `${trip.start_station_id}->${trip.end_station_id}`;

    if (flowMap.has(key)) {
      flowMap.get(key)!.count++;
    } else {
      flowMap.set(key, {
        source: {
          id: trip.start_station_id,
          name: trip.start_station_name,
          lat: parseFloat(trip.start_lat),
          lng: parseFloat(trip.start_lng),
        },
        target: {
          id: trip.end_station_id,
          name: trip.end_station_name,
          lat: parseFloat(trip.end_lat),
          lng: parseFloat(trip.end_lng),
        },
        count: 1,
        quantile: 0,
      });
    }
  });

  const arcs = Array.from(flowMap.values());

  // Calculate quantiles for color scaling
  const scale = scaleQuantile()
    .domain(arcs.map((a) => a.count))
    .range(inFlowColors.map((_, i) => i));

  arcs.forEach((a) => {
    a.quantile = scale(a.count) as number;
  });

  return arcs;
}

function filterTopFlows(
  flows: StationPairFlow[],
  selectedStation?: Station,
  flowDirection: FlowDirection = "all",
  limit = DEFAULT_FLOW_LIMIT
): StationPairFlow[] {
  if (!selectedStation) {
    // Show top flows overall
    return flows.sort((a, b) => b.count - a.count).slice(0, limit);
  }

  // Show flows from/to selected station based on direction
  return flows
    .filter((f) => {
      if (flowDirection === "inbound") {
        // Inbound: trips ending at selected station (selected is target)
        return f.target.id === selectedStation.id;
      } else if (flowDirection === "outbound") {
        // Outbound: trips starting from selected station (selected is source)
        return f.source.id === selectedStation.id;
      } else {
        // All: both inbound and outbound
        return f.source.id === selectedStation.id || f.target.id === selectedStation.id;
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function getTooltip({ object }: PickingInfo<StationPairFlow | Station>) {
  if (!object) return null;
  if ("count" in object) {
    return `${object.source.name} → ${object.target.name}\n${object.count} trips`;
  }
  return object.name;
}

export default function App({
  strokeWidth = ARC_SETTINGS.strokeWidth,
  mapStyle = MAP_STYLE,
}: {
  strokeWidth?: number;
  mapStyle?: string;
}) {
  const [trips, setTrips] = useState<BluebikesTrip[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station>();
  const [flowDirection, setFlowDirection] = useState<FlowDirection>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>(DEFAULT_MONTH);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load and parse CSV file for the selected month
    setLoading(true);
    const dataPath = getTripDataPath(selectedMonth);

    Papa.parse(dataPath, {
      download: true,
      header: true,
      complete: (results) => {
        const tripData = results.data as BluebikesTrip[];
        setTrips(tripData);

        // Set default station (first station with data)
        if (tripData.length > 0) {
          const firstTrip = tripData.find(t => t.start_station_id && t.start_station_name);
          if (firstTrip) {
            setSelectedStation({
              id: firstTrip.start_station_id,
              name: firstTrip.start_station_name,
              lat: parseFloat(firstTrip.start_lat),
              lng: parseFloat(firstTrip.start_lng),
            });
          }
        }

        setLoading(false);
      },
      error: (error) => {
        console.error("Error loading CSV:", error);
        setLoading(false);
      },
    });
  }, [selectedMonth]);

  const flows = useMemo(() => {
    if (!trips.length) return [];
    return aggregateTrips(trips);
  }, [trips]);

  const visibleFlows = useMemo(() => {
    return filterTopFlows(flows, selectedStation, flowDirection, SELECTED_STATION_FLOW_LIMIT);
  }, [flows, selectedStation, flowDirection]);

  // Extract unique stations for visualization
  const stations = useMemo(() => {
    const stationMap: Map<string, Station> = new Map();
    flows.forEach((flow) => {
      stationMap.set(flow.source.id, flow.source);
      stationMap.set(flow.target.id, flow.target);
    });
    return Array.from(stationMap.values());
  }, [flows]);

  const layers = [
    new ArcLayer<StationPairFlow>({
      id: "trip-arcs",
      data: visibleFlows,
      getSourcePosition: (d: StationPairFlow) => [d.source.lng, d.source.lat],
      getTargetPosition: (d: StationPairFlow) => [d.target.lng, d.target.lat],
      getSourceColor: (d: StationPairFlow) => inFlowColors[d.quantile],
      getTargetColor: (d: StationPairFlow) => outFlowColors[d.quantile],
      getWidth: strokeWidth,
      getHeight: ARC_SETTINGS.height,
      pickable: true,
    }),
    new ScatterplotLayer<Station>({
      id: "stations",
      data: stations,
      getPosition: (d: Station) => [d.lng, d.lat],
      getFillColor: STATION_COLORS.default,
      getRadius: STATION_SETTINGS.defaultRadius,
      pickable: true,
      onClick: (info: PickingInfo<Station>) => {
        if (info.object) {
          setSelectedStation(info.object);
        }
      },
    }),
  ];

  return (
    <>
      <DeckGL
        layers={layers}
        initialViewState={INITIAL_VIEW_STATE}
        controller={true}
        getTooltip={getTooltip}
        style={{ width: "100vw", height: "100vh" }}
        deviceProps={{ type: "webgl" as const }}
      >
        <MapGL
          reuseMaps
          mapStyle={mapStyle}
          style={{ width: "100%", height: "100%" }}
        />
      </DeckGL>
      <Legend
        inFlowColors={inFlowColors}
        outFlowColors={outFlowColors}
        selectedStation={selectedStation}
        flowDirection={flowDirection}
        onFlowDirectionChange={setFlowDirection}
        selectedMonth={selectedMonth}
        availableMonths={AVAILABLE_MONTHS}
        onMonthChange={setSelectedMonth}
      />
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading trip data...</p>
          </div>
        </div>
      )}
    </>
  );
}
