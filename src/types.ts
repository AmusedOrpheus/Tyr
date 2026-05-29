export type LatLng = {
  latitude: number;
  longitude: number;
};

export type CrewStatus = "green" | "watch" | "urgent";

export type Crew = {
  id: string;
  name: string;
  boss: string;
  assignment: string;
  division: string;
  people: number;
  location: LatLng;
  lastPingMinutes: number;
  status: CrewStatus;
  distanceToSafetyZoneMiles: number;
};

export type WeatherSnapshot = {
  temperatureF: number;
  relativeHumidity: number;
  windMph: number;
  windDirection: string;
  gustMph: number;
  hainesIndex: number;
  updateAgeMinutes: number;
};

export type FuelModel = {
  label: string;
  load: "low" | "moderate" | "heavy";
  spottingPotential: "low" | "moderate" | "high";
};

export type RemoteSensingLayer = {
  id: string;
  label: string;
  source: string;
  status: "live" | "delayed" | "cached";
  insight: string;
};

export type RiskZone = {
  id: string;
  label: string;
  level: "moderate" | "high" | "extreme";
  rationale: string;
  bearing: string;
};

export type Incident = {
  name: string;
  type: "Type 3" | "Type 2" | "Type 1";
  operationalPeriod: string;
  commandPost: string;
  incidentCommander: string;
  safetyOfficer: string;
  objectives: string[];
  crews: Crew[];
  weather: WeatherSnapshot;
  fuelModel: FuelModel;
  remoteSensing: RemoteSensingLayer[];
};
