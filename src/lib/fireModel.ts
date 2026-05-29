import { Crew, FuelModel, RiskZone, WeatherSnapshot } from "../types";

const fuelWeight = {
  low: 0.8,
  moderate: 1.1,
  heavy: 1.45
} satisfies Record<FuelModel["load"], number>;

const spottingWeight = {
  low: 0.8,
  moderate: 1.1,
  high: 1.35
} satisfies Record<FuelModel["spottingPotential"], number>;

export function estimateSpreadRate(weather: WeatherSnapshot, fuel: FuelModel) {
  const dryness = Math.max(0.7, (35 - weather.relativeHumidity) / 20);
  const wind = Math.max(0.6, weather.windMph / 12);
  const gust = Math.max(1, weather.gustMph / Math.max(weather.windMph, 1));
  const haines = 1 + (weather.hainesIndex - 3) * 0.12;

  return Number((0.18 * dryness * wind * gust * haines * fuelWeight[fuel.load] * spottingWeight[fuel.spottingPotential]).toFixed(2));
}

export function crewEntrapmentScore(crew: Crew, weather: WeatherSnapshot, fuel: FuelModel) {
  const spreadRate = estimateSpreadRate(weather, fuel);
  const egressPressure = crew.distanceToSafetyZoneMiles / Math.max(spreadRate, 0.1);
  const staleLocationPenalty = crew.lastPingMinutes > 10 ? 18 : crew.lastPingMinutes > 5 ? 9 : 0;
  const windPenalty = weather.gustMph >= 30 ? 15 : weather.gustMph >= 22 ? 8 : 0;
  const safetyPenalty = egressPressure > 4 ? 18 : egressPressure > 2 ? 10 : 3;
  const statusPenalty = crew.status === "urgent" ? 20 : crew.status === "watch" ? 9 : 0;

  return Math.min(100, Math.round(32 + staleLocationPenalty + windPenalty + safetyPenalty + statusPenalty));
}

export function buildRiskZones(weather: WeatherSnapshot, fuel: FuelModel): RiskZone[] {
  const spreadRate = estimateSpreadRate(weather, fuel);
  const extreme = spreadRate > 1.1 || weather.gustMph >= 30;

  return [
    {
      id: "head-fire",
      label: "Projected head-fire alignment",
      level: extreme ? "extreme" : "high",
      bearing: `Downwind from ${weather.windDirection}`,
      rationale: `${weather.gustMph} mph gusts, ${weather.relativeHumidity}% RH, ${fuel.spottingPotential} spotting potential.`
    },
    {
      id: "chimney",
      label: "Slope and draw acceleration",
      level: "high",
      bearing: "Ridge saddle and narrow draws",
      rationale: "Terrain-aligned wind can compress escape time for crews below the saddle."
    },
    {
      id: "snag-pocket",
      label: "Snag fall and ember pocket",
      level: "moderate",
      bearing: "Division A near DP-12",
      rationale: "Remote sensing indicates concentrated snag hazards near current saw assignment."
    }
  ];
}

export function weatherBrief(weather: WeatherSnapshot) {
  const wind = weather.gustMph >= 30 ? "Gusts are driving the main concern." : "Winds are workable but need steady monitoring.";
  const humidity = weather.relativeHumidity <= 18 ? "Fine fuels can respond quickly." : "Humidity is not the dominant driver right now.";
  const haines = weather.hainesIndex >= 5 ? "Atmospheric instability supports plume growth." : "Plume growth potential is limited.";

  return `${wind} ${humidity} ${haines}`;
}
