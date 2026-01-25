import { useState, useMemo, useEffect } from "react";
import { DeckGL } from "@deck.gl/react";
import { ArcLayer, ScatterplotLayer } from "@deck.gl/layers";
import { Map as MapGL } from "react-map-gl/maplibre";
import { scaleQuantile } from "d3-scale";
import Lottie from "lottie-react";
import bikeAnimationData from './assets/animations/Cyclinginoutdoors.json';
import type { PickingInfo } from "@deck.gl/core";
import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";
import type {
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
import {
  fetchManifest,
  getMonthsFromManifest,
  getDefaultMonthFromManifest,
  type ManifestData,
  type MonthOption,
} from "./services/manifest";

// Pre-aggregated data is loaded from JSON files, no need for aggregation

function filterTopFlows(
  flows: StationPairFlow[],
  selectedStation?: Station,
  flowDirection: FlowDirection = "all",
  flowBikeType: FlowBikeType = "all",
  flowMemberType: FlowMemberType = "all",
  percentage: number = 10
): StationPairFlow[] {
  // Return empty array if flows is not yet loaded
  if (!flows || !Array.isArray(flows) || flows.length === 0) {
    console.log('filterTopFlows: flows is empty or invalid', typeof flows, Array.isArray(flows));
    return [];
  }

  // Debug: Check first flow structure
  if (flows.length > 0) {
    console.log('First flow sample:', JSON.stringify(flows[0], null, 2));
  }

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
  const [flows, setFlows] = useState<StationPairFlow[]>([]);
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
  const [manifest, setManifest] = useState<ManifestData | null>(null);
  const [availableMonths, setAvailableMonths] = useState<MonthOption[]>([]);

  // Get system config for current system
  const systemConfig = getSystemConfig(currentSystem);

  // Fetch manifest on mount
  useEffect(() => {
    const fallbackMonths = getSystemConfig(currentSystem).availableMonths;
    fetchManifest()
      .then((data) => {
        setManifest(data);
      })
      .catch((error) => {
        console.error("Failed to fetch manifest, using fallback months:", error);
        // Fallback to hardcoded months from config
        setAvailableMonths(fallbackMonths);
      });
  }, [currentSystem]);

  // Update available months when manifest or system changes
  useEffect(() => {
    if (manifest) {
      const months = getMonthsFromManifest(manifest, currentSystem);
      if (months.length > 0) {
        setAvailableMonths(months);
      } else {
        // Fallback to hardcoded months if manifest has no data for this system
        setAvailableMonths(getSystemConfig(currentSystem).availableMonths);
      }
    }
  }, [manifest, currentSystem]);

  const handleSystemSelect = (systemId: string) => {
    const newSystemConfig = getSystemConfig(systemId);
    setCurrentSystem(systemId);
    // Use manifest default if available, otherwise fall back to config
    const defaultMonth = manifest
      ? getDefaultMonthFromManifest(manifest, systemId) ?? newSystemConfig.defaultMonth
      : newSystemConfig.defaultMonth;
    setSelectedMonth(defaultMonth);
    setShowLandingPage(false);
  };

  useEffect(() => {
    // Don't load data if no month is selected (landing page)
    if (!selectedMonth) {
      return;
    }

    // Load pre-aggregated JSON file for the selected month
    setLoading(true);
    const dataPath = getTripDataPath(selectedMonth, currentSystem);

    fetch(dataPath)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data: any) => {
        // Handle both abbreviated and full format
        let rawFlows = Array.isArray(data) ? data : (data.flows || []);
        const stations = data.stations || {};

        // Transform abbreviated format to full format
        const flowsData: StationPairFlow[] = rawFlows.map((flow: any) => {
          // If already in full format, return as-is
          if (flow.source && flow.target) {
            return flow;
          }

          // Transform abbreviated format
          const sourceStation = stations[flow.s] || { id: flow.s, name: flow.s, lat: 0, lng: 0 };
          const targetStation = stations[flow.t] || { id: flow.t, name: flow.t, lat: 0, lng: 0 };

          return {
            source: sourceStation,
            target: targetStation,
            count: flow.c || 0,
            electricCount: flow.e || 0,
            regularCount: flow.r || 0,
            memberCount: flow.m || 0,
            casualCount: flow.ca || 0,
            electricMemberCount: flow.em || 0,
            electricCasualCount: flow.ec || 0,
            regularMemberCount: flow.rm || 0,
            regularCasualCount: flow.rc || 0,
            quantile: flow.q || 0,
          };
        });

        console.log('Loaded flows data:', flowsData.length, 'flows');
        setFlows(flowsData);

        // Set default station (first station with data)
        if (flowsData.length > 0) {
          const firstFlow = flowsData[0];
          if (firstFlow.source) {
            setSelectedStation(firstFlow.source);
          }
        }

        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading flow data:", error);
        setLoading(false);
      });
  }, [selectedMonth, currentSystem]);

  const visibleFlows = useMemo(() => {
    const filtered = filterTopFlows(
      flows,
      selectedStation,
      flowDirection,
      flowBikeType,
      flowMemberType,
      flowPercentage
    );

    // Recalculate quantiles based on visible flows
    if (filtered.length > 0) {
      const scale = scaleQuantile()
        .domain(filtered.map((f) => f.count))
        .range(inFlowColors.map((_, i) => i));

      filtered.forEach((f) => {
        f.quantile = scale(f.count) as number;
      });
    }

    console.log('visibleFlows:', filtered.length, 'out of', flows.length, 'total flows');
    return filtered;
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
      // Skip flows with missing station data
      if (!flow.source || !flow.target) {
        return;
      }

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
        availableMonths={availableMonths}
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
