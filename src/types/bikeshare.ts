/**
 * Raw bikeshare trip record as received from bikeshare system data feeds.
 * This represents a single trip in the original CSV format.
 * Note: The app uses pre-aggregated data, so this type is primarily
 * for reference and data pipeline documentation.
 */
export type BikeShareTrip = {
  /** Unique identifier for the trip */
  ride_id: string;
  /** Type of bike used (e.g., "electric_bike", "classic_bike") */
  rideable_type: string;
  /** Trip start timestamp (ISO 8601 format) */
  started_at: string;
  /** Trip end timestamp (ISO 8601 format) */
  ended_at: string;
  /** Name of the starting station */
  start_station_name: string;
  /** Unique identifier of the starting station */
  start_station_id: string;
  /** Name of the ending station */
  end_station_name: string;
  /** Unique identifier of the ending station */
  end_station_id: string;
  /** Starting latitude coordinate */
  start_lat: string;
  /** Starting longitude coordinate */
  start_lng: string;
  /** Ending latitude coordinate */
  end_lat: string;
  /** Ending longitude coordinate */
  end_lng: string;
  /** User type: "member" or "casual" */
  member_casual: string;
};

/**
 * Represents a bikeshare station with its location and aggregated trip data.
 */
export type Station = {
  /** Unique station identifier */
  id: string;
  /** Human-readable station name */
  name: string;
  /** Latitude coordinate */
  lat: number;
  /** Longitude coordinate */
  lng: number;
  /** Total trips involving this station (computed at runtime) */
  tripCount?: number;
  /** Size quantile (0-4) for visualization scaling */
  quantile?: number;
};

/**
 * Aggregated trip flow between two stations.
 * Contains pre-computed counts for all filter combinations.
 */
export type StationPairFlow = {
  /** Origin station */
  source: Station;
  /** Destination station */
  target: Station;
  /** Total trip count (all bike types, all user types) */
  count: number;
  /** Electric bike trips (all user types) */
  electricCount: number;
  /** Regular/classic bike trips (all user types) */
  regularCount: number;
  /** Member trips (all bike types) */
  memberCount: number;
  /** Casual/non-member trips (all bike types) */
  casualCount: number;
  /** Electric bike trips by members */
  electricMemberCount: number;
  /** Electric bike trips by casual users */
  electricCasualCount: number;
  /** Regular bike trips by members */
  regularMemberCount: number;
  /** Regular bike trips by casual users */
  regularCasualCount: number;
  /** Color quantile (0-4) for visualization, computed at runtime */
  quantile: number;
};

/**
 * Filter option for trip flow direction relative to selected station.
 * - "all": Show both inbound and outbound flows
 * - "inbound": Show only trips ending at the selected station
 * - "outbound": Show only trips starting from the selected station
 */
export type FlowDirection = "all" | "inbound" | "outbound";

/**
 * Filter option for bike type.
 * - "all": Show trips on all bike types
 * - "electric": Show only electric bike trips
 * - "regular": Show only regular/classic bike trips
 */
export type FlowBikeType = "all" | "electric" | "regular";

/**
 * Filter option for user membership type.
 * - "all": Show trips by all user types
 * - "member": Show only member/subscriber trips
 * - "casual": Show only casual/non-member trips
 */
export type FlowMemberType = "all" | "member" | "casual";
