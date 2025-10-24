// Generic bikeshare trip data (works with any bikeshare system)
export type BikeShareTrip = {
  ride_id: string;
  rideable_type: string;
  started_at: string;
  ended_at: string;
  start_station_name: string;
  start_station_id: string;
  end_station_name: string;
  end_station_id: string;
  start_lat: string;
  start_lng: string;
  end_lat: string;
  end_lng: string;
  member_casual: string;
};

export type Station = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  tripCount?: number;
  quantile?: number;
};

export type StationPairFlow = {
  source: Station;
  target: Station;
  count: number;
  electricCount: number;
  regularCount: number;
  memberCount: number;
  casualCount: number;
  electricMemberCount: number;
  electricCasualCount: number;
  regularMemberCount: number;
  regularCasualCount: number;
  quantile: number;
};

export type FlowDirection = "all" | "inbound" | "outbound";
export type FlowBikeType = "all" | "electric" | "regular";
export type FlowMemberType = "all" | "member" | "casual";
