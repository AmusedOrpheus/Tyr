import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { StatusPill } from "./src/components/StatusPill";
import { incident } from "./src/data/incident";
import { buildRiskZones, estimateSpreadRate, weatherBrief } from "./src/lib/fireModel";

const tabs = ["Map", "ICS", "Teams", "Weather", "Comms"] as const;
type Tab = (typeof tabs)[number];
const teams = ["Alpha", "Bravo", "Structure", "Air / UAS"] as const;
type Team = (typeof teams)[number];
const initialPersonnel = [
  { id: "lewis", name: "A. Lewis", team: "Alpha" as Team, role: "Crew Boss", task: "Snag mitigation", x: 34, y: 54, ping: "2 min" },
  { id: "ramos", name: "J. Ramos", team: "Alpha" as Team, role: "Sawyer", task: "Cut hazard snags", x: 28, y: 60, ping: "3 min" },
  { id: "patel", name: "M. Patel", team: "Bravo" as Team, role: "Crew Boss", task: "Improve indirect line", x: 55, y: 42, ping: "4 min" },
  { id: "nguyen", name: "L. Nguyen", team: "Bravo" as Team, role: "Line EMT", task: "Medical coverage", x: 59, y: 49, ping: "5 min" },
  { id: "white", name: "T. White", team: "Structure" as Team, role: "Engine Boss", task: "Structure triage", x: 72, y: 61, ping: "11 min" },
  { id: "vasquez", name: "N. Vasquez", team: "Air / UAS" as Team, role: "UAS Lead", task: "Thermal orbit", x: 60, y: 28, ping: "Live" },
  { id: "you", name: "You", team: "Alpha" as Team, role: "Self-assigned", task: "Safety lookout", x: 46, y: 58, ping: "Local" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Map");
  const [activeTeam, setActiveTeam] = useState<Team | "All">("All");
  const [personnel, setPersonnel] = useState(initialPersonnel);
  const [selfName, setSelfName] = useState("You");
  const [selfTask, setSelfTask] = useState("Safety lookout");
  const [selfTeam, setSelfTeam] = useState<Team>("Alpha");
  const riskZones = useMemo(() => buildRiskZones(incident.weather, incident.fuelModel), []);
  const spreadRate = estimateSpreadRate(incident.weather, incident.fuelModel);
  const visiblePersonnel = activeTeam === "All" ? personnel : personnel.filter((person) => person.team === activeTeam);
  const assignSelf = () => {
    setPersonnel((current) => current.map((person) => person.id === "you" ? { ...person, name: selfName || "You", task: selfTask || "Location sync", team: selfTeam, ping: "Just now" } : person));
    setActiveTeam(selfTeam);
  };

  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let mounted = true;

    async function startLocation() {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setPersonnel((current) => current.map((person) => person.id === "you" ? { ...person, ping: "Location blocked" } : person));
        return;
      }

      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 5 },
        (position) => {
          if (!mounted) return;
          const x = Math.max(4, Math.min(96, 47 + (position.coords.longitude + 76.8352) * 420));
          const y = Math.max(4, Math.min(96, 58 - (position.coords.latitude - 37.1379) * 420));
          setPersonnel((current) => current.map((person) => person.id === "you" ? { ...person, x, y, ping: `GPS ${Math.round(position.coords.accuracy ?? 0)}m` } : person));
        }
      );
    }

    startLocation();
    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.shell}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>{incident.type} Incident</Text>
          <Text style={styles.title}>{incident.name}</Text>
          <Text style={styles.subtle}>OP {incident.operationalPeriod} · {incident.commandPost}</Text>
        </View>
        <StatusPill label="Starlink live" tone="green" />
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === "Map" && (
          <>
            <View style={styles.map}>
              <View style={styles.fireFront} />
              <View style={styles.riskBand} />
              {visiblePersonnel.map((person) => (
                <View key={person.id} style={[styles.personDot, { left: `${person.x}%`, top: `${person.y}%` }]}>
                  <Text style={styles.personInitials}>{person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</Text>
                  <View style={styles.personLabel}>
                    <Text style={styles.personLabelName}>{person.name}</Text>
                    <Text style={styles.personLabelTask}>{person.task}</Text>
                  </View>
                </View>
              ))}
              <View style={styles.mapLegend}>
                <StatusPill label="Projected spread" tone="red" />
                <StatusPill label={`${spreadRate} mi/hr est.`} tone="amber" />
              </View>
            </View>
            {riskZones.map((zone) => (
              <Panel key={zone.id} icon="warning-outline" title={zone.label} action={zone.level.toUpperCase()}>
                <Text style={styles.body}>{zone.bearing}</Text>
                <Text style={styles.subtle}>{zone.rationale}</Text>
              </Panel>
            ))}
          </>
        )}

        {activeTab === "ICS" && (
          <>
            <Panel icon="people-outline" title="Command" action="ICS">
              <Text style={styles.body}>IC: {incident.incidentCommander}</Text>
              <Text style={styles.body}>Safety: {incident.safetyOfficer}</Text>
            </Panel>
            {incident.objectives.map((objective, index) => (
              <Panel key={objective} icon="flag-outline" title={`Objective ${index + 1}`}>
                <Text style={styles.body}>{objective}</Text>
              </Panel>
            ))}
          </>
        )}

        {activeTab === "Teams" && (
          <>
            <Panel icon="person-add-outline" title="Assign Yourself" action={selfTeam}>
              <TextInput value={selfName} onChangeText={setSelfName} placeholder="Your name" placeholderTextColor="#64748b" style={styles.input} />
              <TextInput value={selfTask} onChangeText={setSelfTask} placeholder="Working on..." placeholderTextColor="#64748b" style={styles.input} />
              <View style={styles.segmented}>
                {teams.map((team) => (
                  <TouchableOpacity key={team} style={[styles.segment, selfTeam === team && styles.segmentActive]} onPress={() => setSelfTeam(team)}>
                    <Text style={[styles.segmentText, selfTeam === team && styles.segmentTextActive]}>{team}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={styles.primaryButton} onPress={assignSelf}>
                <Text style={styles.primaryButtonText}>Assign me to team</Text>
              </TouchableOpacity>
            </Panel>
            <View style={styles.segmented}>
              {(["All", ...teams] as const).map((team) => (
                <TouchableOpacity key={team} style={[styles.segment, activeTeam === team && styles.segmentActive]} onPress={() => setActiveTeam(team)}>
                  <Text style={[styles.segmentText, activeTeam === team && styles.segmentTextActive]}>{team}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {visiblePersonnel.map((person) => (
              <Panel key={person.id} icon="location-outline" title={person.name} action={person.team}>
                <Text style={styles.body}>{person.task}</Text>
                <Text style={styles.subtle}>{person.role} · Last ping {person.ping}</Text>
              </Panel>
            ))}
          </>
        )}

        {activeTab === "Weather" && (
          <>
            <Panel icon="partly-sunny-outline" title="Operational Weather" action={`${incident.weather.updateAgeMinutes} min old`}>
              <Text style={styles.weatherLine}>{incident.weather.temperatureF}°F · RH {incident.weather.relativeHumidity}% · {incident.weather.windDirection} {incident.weather.windMph} gust {incident.weather.gustMph}</Text>
              <Text style={styles.body}>{weatherBrief(incident.weather)}</Text>
            </Panel>
            <Panel icon="leaf-outline" title="Fuel Composition" action={incident.fuelModel.load}>
              <Text style={styles.body}>{incident.fuelModel.label}</Text>
              <Text style={styles.subtle}>Spotting potential: {incident.fuelModel.spottingPotential}</Text>
            </Panel>
            {incident.remoteSensing.map((layer) => (
              <Panel key={layer.id} icon="scan-outline" title={layer.label} action={layer.status}>
                <Text style={styles.body}>{layer.insight}</Text>
                <Text style={styles.subtle}>{layer.source}</Text>
              </Panel>
            ))}
          </>
        )}

        {activeTab === "Comms" && (
          <>
            <Panel icon="radio-outline" title="Remote Access" action="Healthy">
              <Text style={styles.body}>Primary path: Starlink incident terminal. Secondary: LTE. Tertiary: local mesh sync.</Text>
              <Text style={styles.subtle}>Low-bandwidth packets prioritize crew pings, medevac markers, hazard alerts, and IAP updates.</Text>
            </Panel>
            <Panel icon="cloud-offline-outline" title="Offline Mode" action="Ready">
              <Text style={styles.body}>Maps, assignments, hazards, and latest weather brief are cached on device for austere operations.</Text>
            </Panel>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Panel({ icon, title, action, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; action?: string; children: ReactNode }) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={styles.panelTitle}>
          <Ionicons name={icon} size={20} color="#f97316" />
          <Text style={styles.panelTitleText}>{title}</Text>
        </View>
        {action ? <StatusPill label={action} tone={action.includes("EXTREME") || action.includes("/100") ? "red" : "gray"} /> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: "#080d14" },
  header: { padding: 20, paddingTop: 16, flexDirection: "row", justifyContent: "space-between", gap: 16, alignItems: "flex-start" },
  kicker: { color: "#38bdf8", fontSize: 13, fontWeight: "800", textTransform: "uppercase" },
  title: { color: "#f9fafb", fontSize: 30, fontWeight: "900", letterSpacing: 0 },
  subtle: { color: "#9ca3af", fontSize: 13, lineHeight: 19 },
  tabs: { flexDirection: "row", paddingHorizontal: 12, paddingBottom: 10, gap: 6 },
  tab: { flex: 1, minHeight: 40, borderRadius: 8, justifyContent: "center", alignItems: "center", backgroundColor: "#111a27" },
  tabActive: { backgroundColor: "#1e3a5f" },
  tabText: { color: "#d1d5db", fontSize: 12, fontWeight: "800" },
  tabTextActive: { color: "#e0f2fe" },
  content: { padding: 14, paddingBottom: 36, gap: 12 },
  map: { height: 330, borderRadius: 8, overflow: "hidden", backgroundColor: "#26352c", borderWidth: 1, borderColor: "#374151" },
  fireFront: { position: "absolute", left: "8%", top: "18%", width: "55%", height: "70%", borderRadius: 160, backgroundColor: "#f97316", opacity: 0.7, transform: [{ rotate: "-18deg" }] },
  riskBand: { position: "absolute", right: "-12%", top: "6%", width: "68%", height: "94%", borderRadius: 170, borderWidth: 38, borderColor: "rgba(239,68,68,0.42)", transform: [{ rotate: "-20deg" }] },
  crewDot: { position: "absolute", width: 46, height: 46, borderRadius: 23, backgroundColor: "#dff4e8", alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#14532d" },
  crewDotUrgent: { backgroundColor: "#ffe0dd", borderColor: "#991b1b" },
  crewDotText: { fontWeight: "900", fontSize: 11, color: "#111827" },
  personDot: { position: "absolute", alignItems: "center", width: 118, transform: [{ translateX: -59 }, { translateY: -18 }] },
  personInitials: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#38bdf8", borderWidth: 2, borderColor: "#bae6fd", color: "#020617", textAlign: "center", lineHeight: 30, fontSize: 11, fontWeight: "900", overflow: "hidden" },
  personLabel: { marginTop: 4, borderRadius: 7, paddingHorizontal: 7, paddingVertical: 5, backgroundColor: "rgba(2,6,23,0.86)", borderWidth: 1, borderColor: "rgba(148,163,184,0.34)", alignItems: "center" },
  personLabelName: { color: "#f8fafc", fontSize: 10, fontWeight: "900" },
  personLabelTask: { color: "#94a3b8", fontSize: 9, fontWeight: "800" },
  mapLegend: { position: "absolute", left: 12, bottom: 12, flexDirection: "row", gap: 8 },
  panel: { backgroundColor: "#0f172a", borderRadius: 8, padding: 14, gap: 9, borderWidth: 1, borderColor: "rgba(148,163,184,0.16)" },
  panelHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  panelTitle: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  panelTitleText: { color: "#f8fafc", fontSize: 16, fontWeight: "900", flexShrink: 1 },
  body: { color: "#cbd5e1", fontSize: 15, lineHeight: 21 },
  weatherLine: { color: "#f8fafc", fontSize: 18, fontWeight: "900" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  input: { minHeight: 40, borderRadius: 8, borderWidth: 1, borderColor: "rgba(148,163,184,0.22)", paddingHorizontal: 10, color: "#f8fafc", backgroundColor: "#020617" },
  segmented: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  segment: { minHeight: 34, borderRadius: 8, paddingHorizontal: 10, justifyContent: "center", backgroundColor: "#111a27", borderWidth: 1, borderColor: "rgba(148,163,184,0.16)" },
  segmentActive: { backgroundColor: "rgba(14,165,233,0.16)", borderColor: "#38bdf8" },
  segmentText: { color: "#94a3b8", fontSize: 12, fontWeight: "900" },
  segmentTextActive: { color: "#e0f2fe" },
  primaryButton: { minHeight: 40, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: "#38bdf8" },
  primaryButtonText: { color: "#082f49", fontSize: 13, fontWeight: "900" }
});
