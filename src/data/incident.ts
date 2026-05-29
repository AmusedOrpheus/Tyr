import { Incident } from "../types";

export const incident: Incident = {
  name: "Coyote Ridge",
  type: "Type 3",
  operationalPeriod: "0700-1900",
  commandPost: "ICP Alpha",
  incidentCommander: "R. Martinez",
  safetyOfficer: "D. Chen",
  objectives: [
    "Hold Division A along the dozer line west of Mill Creek.",
    "Protect the repeater site and maintain egress on Forest Road 18.",
    "Scout secondary safety zones before the wind shift window."
  ],
  weather: {
    temperatureF: 91,
    relativeHumidity: 16,
    windMph: 18,
    windDirection: "SW",
    gustMph: 31,
    hainesIndex: 5,
    updateAgeMinutes: 8
  },
  fuelModel: {
    label: "Timber litter with brush understory",
    load: "heavy",
    spottingPotential: "high"
  },
  crews: [
    {
      id: "crew-7",
      name: "Saw Team 7",
      boss: "A. Lewis",
      assignment: "Snag mitigation near DP-12",
      division: "Division A",
      people: 5,
      location: { latitude: 44.093, longitude: -121.305 },
      lastPingMinutes: 2,
      status: "watch",
      distanceToSafetyZoneMiles: 0.7
    },
    {
      id: "crew-11",
      name: "Hand Crew 11",
      boss: "M. Patel",
      assignment: "Improve indirect line north of creek",
      division: "Division B",
      people: 18,
      location: { latitude: 44.101, longitude: -121.312 },
      lastPingMinutes: 4,
      status: "green",
      distanceToSafetyZoneMiles: 1.1
    },
    {
      id: "eng-4",
      name: "Engine 4",
      boss: "T. White",
      assignment: "Structure triage along Forest Road 18",
      division: "Structure Group",
      people: 4,
      location: { latitude: 44.086, longitude: -121.298 },
      lastPingMinutes: 11,
      status: "urgent",
      distanceToSafetyZoneMiles: 1.9
    }
  ],
  remoteSensing: [
    {
      id: "hotspots",
      label: "Active heat detections",
      source: "Satellite / aircraft ingest",
      status: "live",
      insight: "New heat cluster east of Division B, confidence medium."
    },
    {
      id: "snags",
      label: "Active snag detection",
      source: "Drone imagery + LiDAR inventory",
      status: "delayed",
      insight: "Three high-risk snag groups near DP-12 and the ridge saddle."
    },
    {
      id: "fuels",
      label: "Fuel composition",
      source: "GIS fuels layer",
      status: "cached",
      insight: "Heavy brush understory below the western slope."
    }
  ]
};
