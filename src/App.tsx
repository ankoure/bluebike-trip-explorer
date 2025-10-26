import { useState, useMemo, useEffect } from "react";
import { DeckGL } from "@deck.gl/react";
import { ArcLayer, ScatterplotLayer } from "@deck.gl/layers";
import { Map as MapGL } from "react-map-gl/maplibre";
import { scaleQuantile } from "d3-scale";
import Papa from "papaparse";
import Lottie from "lottie-react";
import bikeAnimationData from './assets/animations/Cyclinginoutdoors.json';
import type { PickingInfo } from "@deck.gl/core";
import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";
import type {
  BikeShareTrip,
  Station,
  StationPairFlow,
  FlowDirection,
  FlowBikeType,
  FlowMemberType,
} from "./types";
import {
  inFlowColors,
  outFlowColors,
  STATION_COLORS,
  MAP_STYLE,
  STATION_SETTINGS,
  ARC_SETTINGS,
  getTripDataPath,
  DEFAULT_FLOW_PERCENTAGE,
  getInitialViewState,
} from "./constants";
import Legend from "./components/Legend";
import { LandingPage } from "./components/LandingPage";
import { getSystemConfig, DEFAULT_SYSTEM_ID } from "./config/systems";
import { useLocation } from "react-router-dom";

declare global {
  interface Window {
    goatcounter?: {
      count: (opts: { path: string }) => void;
      [key: string]: any;
    };
  }
}

function aggregateTrips(trips: BikeShareTrip[]): StationPairFlow[] {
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
    const isElectric = trip.rideable_type === "electric_bike";
    const isMember = trip.member_casual === "member";

    if (flowMap.has(key)) {
      const flow = flowMap.get(key)!;
      flow.count++;
      if (isElectric) {
        flow.electricCount++;
      } else {
        flow.regularCount++;
      }
      if (isMember) {
        flow.memberCount++;
      } else {
        flow.casualCount++;
      }
      // Track combination counts
      if (isElectric && isMember) {
        flow.electricMemberCount++;
      } else if (isElectric && !isMember) {
        flow.electricCasualCount++;
      } else if (!isElectric && isMember) {
        flow.regularMemberCount++;
      } else {
        flow.regularCasualCount++;
      }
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
        electricCount: isElectric ? 1 : 0,
        regularCount: isElectric ? 0 : 1,
        memberCount: isMember ? 1 : 0,
        casualCount: isMember ? 0 : 1,
        electricMemberCount: isElectric && isMember ? 1 : 0,
        electricCasualCount: isElectric && !isMember ? 1 : 0,
        regularMemberCount: !isElectric && isMember ? 1 : 0,
        regularCasualCount: !isElectric && !isMember ? 1 : 0,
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
  flowBikeType: FlowBikeType = "all",
  flowMemberType: FlowMemberType = "all",
  percentage: number = 10
): StationPairFlow[] {
  // Apply filters by selecting the appropriate count based on both filters
  const filteredFlows = flows
    .map((flow) => {
      let count: number;

      // Determine count based on combination of filters
      if (flowBikeType === "all" && flowMemberType === "all") {
        count = flow.count;
      } else if (flowBikeType === "all" && flowMemberType === "member") {
        count = flow.memberCount;
      } else if (flowBikeType === "all" && flowMemberType === "casual") {
        count = flow.casualCount;
      } else if (flowBikeType === "electric" && flowMemberType === "all") {
        count = flow.electricCount;
      } else if (flowBikeType === "electric" && flowMemberType === "member") {
        count = flow.electricMemberCount;
      } else if (flowBikeType === "electric" && flowMemberType === "casual") {
        count = flow.electricCasualCount;
      } else if (flowBikeType === "regular" && flowMemberType === "all") {
        count = flow.regularCount;
      } else if (flowBikeType === "regular" && flowMemberType === "member") {
        count = flow.regularMemberCount;
      } else {
        // flowBikeType === "regular" && flowMemberType === "casual"
        count = flow.regularCasualCount;
      }

      return { ...flow, count };
    })
    .filter((flow) => flow.count > 0);

  if (!selectedStation) {
    // Show top percentage of flows overall
    const limit = Math.max(
      1,
      Math.ceil((filteredFlows.length * percentage) / 100)
    );
    return filteredFlows.sort((a, b) => b.count - a.count).slice(0, limit);
  }

  // Filter by direction first
  const directionFiltered = filteredFlows.filter((f) => {
    if (flowDirection === "inbound") {
      // Inbound: trips ending at selected station (selected is target)
      return f.target.id === selectedStation.id;
    } else if (flowDirection === "outbound") {
      // Outbound: trips starting from selected station (selected is source)
      return f.source.id === selectedStation.id;
    } else {
      // All: both inbound and outbound
      return (
        f.source.id === selectedStation.id || f.target.id === selectedStation.id
      );
    }
  });

  // Show top percentage of flows for selected station
  const limit = Math.max(
    1,
    Math.ceil((directionFiltered.length * percentage) / 100)
  );
  return directionFiltered.sort((a, b) => b.count - a.count).slice(0, limit);
}

function getTooltip({ object }: PickingInfo<StationPairFlow | Station>) {
  if (!object) return null;
  if ("count" in object && "source" in object) {
    // StationPairFlow
    return `${object.source.name} → ${object.target.name}\n${object.count} trips`;
  }
  // Station
  const station = object as Station;
  const tripCountText = station.tripCount
    ? `\n${station.tripCount.toLocaleString()} total trips`
    : "";
  return `${station.name}${tripCountText}`;
}

export default function App({
  strokeWidth = ARC_SETTINGS.strokeWidth,
  mapStyle = MAP_STYLE,
}: {
  strokeWidth?: number;
  mapStyle?: string;
}) {
  const [trips, setTrips] = useState<BikeShareTrip[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station>();
  const [flowDirection, setFlowDirection] = useState<FlowDirection>("all");
  const [flowBikeType, setFlowBikeType] = useState<FlowBikeType>("all");
  const [flowMemberType, setFlowMemberType] = useState<FlowMemberType>("all");
  const [flowPercentage, setFlowPercentage] = useState<number>(
    DEFAULT_FLOW_PERCENTAGE
  );
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [currentSystem, setCurrentSystem] = useState<string>(DEFAULT_SYSTEM_ID);
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);

  // Get system config for current system
  const systemConfig = getSystemConfig(currentSystem);

  const handleSystemSelect = (systemId: string) => {
    const newSystemConfig = getSystemConfig(systemId);
    setCurrentSystem(systemId);
    setSelectedMonth(newSystemConfig.defaultMonth);
    setShowLandingPage(false);
  };

  useEffect(() => {
    // Don't load data if no month is selected (landing page)
    if (!selectedMonth) {
      return;
    }

    // Load and parse CSV file for the selected month
    setLoading(true);
    const dataPath = getTripDataPath(selectedMonth, currentSystem);

    Papa.parse(dataPath, {
      download: true,
      header: true,
      complete: (results) => {
        const tripData = results.data as BikeShareTrip[];
        setTrips(tripData);

        // Set default station (first station with data)
        if (tripData.length > 0) {
          const firstTrip = tripData.find(
            (t) => t.start_station_id && t.start_station_name
          );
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
  }, [selectedMonth, currentSystem]);

  const flows = useMemo(() => {
    if (!trips.length) return [];
    return aggregateTrips(trips);
  }, [trips]);

  const visibleFlows = useMemo(() => {
    return filterTopFlows(
      flows,
      selectedStation,
      flowDirection,
      flowBikeType,
      flowMemberType,
      flowPercentage
    );
  }, [
    flows,
    selectedStation,
    flowDirection,
    flowBikeType,
    flowMemberType,
    flowPercentage,
  ]);

  const quantileBreakpoints = useMemo(() => {
    if (!visibleFlows.length) return [];
    const counts = visibleFlows.map((f) => f.count).sort((a, b) => a - b);
    const scale = scaleQuantile()
      .domain(counts)
      .range(inFlowColors.map((_, i) => i));

    // Get the quantile breakpoints and add min/max for complete ranges
    const breakpoints = [
      counts[0],
      ...scale.quantiles(),
      counts[counts.length - 1],
    ];
    return breakpoints;
  }, [visibleFlows]);

  // Extract unique stations and calculate trip counts
  const stations = useMemo(() => {
    const stationMap: Map<string, Station & { tripCount: number }> = new Map();

    flows.forEach((flow) => {
      // Count trips for source station (outbound)
      const source = stationMap.get(flow.source.id);
      if (source) {
        source.tripCount += flow.count;
      } else {
        stationMap.set(flow.source.id, {
          ...flow.source,
          tripCount: flow.count,
        });
      }

      // Count trips for target station (inbound)
      const target = stationMap.get(flow.target.id);
      if (target) {
        target.tripCount += flow.count;
      } else {
        stationMap.set(flow.target.id, {
          ...flow.target,
          tripCount: flow.count,
        });
      }
    });

    const stationsArray = Array.from(stationMap.values());

    // Calculate quantiles for sizing
    if (stationsArray.length > 0) {
      const scale = scaleQuantile()
        .domain(stationsArray.map((s) => s.tripCount))
        .range([0, 1, 2, 3, 4]); // 5 size classes

      stationsArray.forEach((s) => {
        s.quantile = scale(s.tripCount) as number;
      });
    }

    return stationsArray;
  }, [flows]);

  const stationQuantileBreakpoints = useMemo(() => {
    if (!stations.length) return [];
    const tripCounts = stations.map((s) => s.tripCount).sort((a, b) => a - b);
    const scale = scaleQuantile().domain(tripCounts).range([0, 1, 2, 3, 4]); // 5 size classes

    // Get the quantile breakpoints and add min/max for complete ranges
    const breakpoints = [
      tripCounts[0],
      ...scale.quantiles(),
      tripCounts[tripCounts.length - 1],
    ];
    return breakpoints;
  }, [stations]);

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
      getRadius: (d: Station) => {
        // Scale radius based on quantile (0-4)
        const baseRadius = STATION_SETTINGS.defaultRadius;
        const quantile = d.quantile ?? 0;
        // Sizes: 30, 45, 60, 75, 90 (increasing by 15 for each quantile)
        return baseRadius + quantile * 15 - 20;
      },
      pickable: true,
      onClick: (info: PickingInfo<Station>) => {
        if (info.object) {
          setSelectedStation(info.object);
        }
      },
    }),
  ];

  const location = useLocation();

  useEffect(() => {
    if (window.goatcounter) {
      // Build a hash with the current system/network
      const hash = `#system=${currentSystem}`;
      window.goatcounter.count({
        path: location.pathname + location.search + hash,
      });
    }
  }, [location, currentSystem]);

  if (showLandingPage) {
    return <LandingPage onSystemSelect={handleSystemSelect} animationData={bikeAnimationData} />;
  }

  return (
    <>
      <DeckGL
        layers={layers}
        initialViewState={getInitialViewState(currentSystem)}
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
        flowBikeType={flowBikeType}
        onFlowBikeTypeChange={setFlowBikeType}
        flowMemberType={flowMemberType}
        onFlowMemberTypeChange={setFlowMemberType}
        flowPercentage={flowPercentage}
        onFlowPercentageChange={setFlowPercentage}
        selectedMonth={selectedMonth}
        availableMonths={systemConfig.availableMonths}
        onMonthChange={setSelectedMonth}
        quantileBreakpoints={quantileBreakpoints}
        stationQuantileBreakpoints={stationQuantileBreakpoints}
        systemConfig={systemConfig}
        currentSystem={currentSystem}
        onSystemChange={setCurrentSystem}
      />
      {loading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="lottie-animation">
              <Lottie
                animationData={bikeAnimationData}
                loop
                className="bike-animation"
              />
            </div>
            <p>Loading trip data...</p>
          </div>
        </div>
      )}
    </>
  );
}
