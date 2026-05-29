const tabs = document.querySelectorAll(".tab");
const screens = document.querySelectorAll(".screen");
const stage = document.getElementById("ground-map-stage");
const canvas = document.getElementById("ground-map-canvas");
const tooltip = document.getElementById("ground-tooltip");
const mapImage = document.getElementById("ground-map-image");
const basemapSelect = document.getElementById("basemap-select");
const gisUpload = document.getElementById("gis-upload");
const gisSvg = document.getElementById("gis-svg");
const statusLine = document.getElementById("map-status");
const blueDot = document.getElementById("blue-dot");
const personnelLayer = document.getElementById("personnel-layer");
const teamFilters = document.getElementById("team-filters");
const personnelRoster = document.getElementById("personnel-roster");
const personnelCount = document.getElementById("personnel-count");
const selfAssignForm = document.getElementById("self-assign-form");
const selfName = document.getElementById("self-name");
const selfTeam = document.getElementById("self-team");
const selfTask = document.getElementById("self-task");
const surry = { lat: 37.1379, lng: -76.8352 };
const mapBounds = { west: -76.91, south: 37.071, east: -76.745, north: 37.205 };
const basemaps = {
  terrain: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/export?bbox=-76.91,37.071,-76.745,37.205&bboxSR=4326&imageSR=4326&size=700,700&format=png&transparent=false&f=image",
  street: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/export?bbox=-76.91,37.071,-76.745,37.205&bboxSR=4326&imageSR=4326&size=700,700&format=png&transparent=false&f=image",
  satellite: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-76.91,37.071,-76.745,37.205&bboxSR=4326&imageSR=4326&size=700,700&format=jpg&transparent=false&f=image"
};
const teams = [
  { id: "alpha", name: "Alpha", tone: "blue" },
  { id: "bravo", name: "Bravo", tone: "green" },
  { id: "structure", name: "Structure", tone: "amber" },
  { id: "air", name: "Air / UAS", tone: "violet" }
];
const personnel = [
  { id: "p-lewis", name: "A. Lewis", team: "alpha", role: "Crew Boss", task: "Snag mitigation near timber edge", x: 39, y: 52, freshness: "2 min" },
  { id: "p-ramos", name: "J. Ramos", team: "alpha", role: "Sawyer", task: "Cut hazard snags on DP-12 approach", x: 35, y: 57, freshness: "3 min" },
  { id: "p-patel", name: "M. Patel", team: "bravo", role: "Crew Boss", task: "Improve indirect handline", x: 55, y: 45, freshness: "4 min" },
  { id: "p-nguyen", name: "L. Nguyen", team: "bravo", role: "Line EMT", task: "Medical coverage for line construction", x: 58, y: 49, freshness: "5 min" },
  { id: "p-white", name: "T. White", team: "structure", role: "Engine Boss", task: "Structure triage corridor", x: 68, y: 60, freshness: "11 min" },
  { id: "p-chen", name: "D. Chen", team: "structure", role: "Safety", task: "Confirm egress and trigger points", x: 62, y: 55, freshness: "1 min" },
  { id: "p-vasquez", name: "N. Vasquez", team: "air", role: "UAS Lead", task: "Thermal orbit over north flank", x: 57, y: 31, freshness: "Live" },
  { id: "p-you", name: "You", team: "alpha", role: "Self-assigned", task: "Safety lookout / location sync", x: 47, y: 58, freshness: "Syncing" }
];
let activeTeam = "all";

const view = {
  scale: 1,
  x: 0,
  y: 0,
  dragging: false,
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0
};

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    screens.forEach((screen) => screen.classList.remove("active"));

    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function applyTransform() {
  canvas.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}

function zoom(delta) {
  view.scale = clamp(Number((view.scale + delta).toFixed(2)), 0.75, 2.4);
  view.x = clamp(view.x, -360 * view.scale, 360 * view.scale);
  view.y = clamp(view.y, -360 * view.scale, 360 * view.scale);
  applyTransform();
}

function showTooltip(text, event) {
  if (!text) return;
  const bounds = stage.getBoundingClientRect();
  tooltip.textContent = text;
  tooltip.style.left = `${clamp(event.clientX - bounds.left + 14, 10, bounds.width - 290)}px`;
  tooltip.style.top = `${clamp(event.clientY - bounds.top + 14, 58, bounds.height - 118)}px`;
  tooltip.classList.add("visible");
}

function hideTooltip() {
  tooltip.classList.remove("visible");
}

function resetView() {
  view.scale = 1;
  view.x = 0;
  view.y = 0;
  applyTransform();
}

function teamById(id) {
  return teams.find((team) => team.id === id) || teams[0];
}

function initials(name) {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function renderTeamOptions() {
  selfTeam.replaceChildren(...teams.map((team) => {
    const option = document.createElement("option");
    option.value = team.id;
    option.textContent = team.name;
    return option;
  }));
}

function applyTeamFilter() {
  document.querySelectorAll("[data-person-team]").forEach((item) => {
    item.classList.toggle("team-hidden", activeTeam !== "all" && item.dataset.personTeam !== activeTeam);
  });
  document.querySelectorAll("[data-team-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.teamFilter === activeTeam);
  });
}

function renderTeamFilters() {
  const buttons = [
    { id: "all", name: "All Teams", count: personnel.length },
    ...teams.map((team) => ({ id: team.id, name: team.name, count: personnel.filter((person) => person.team === team.id).length }))
  ];
  teamFilters.replaceChildren(...buttons.map((team) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.teamFilter = team.id;
    button.innerHTML = `<span>${team.name}</span><strong>${team.count}</strong>`;
    button.addEventListener("click", () => {
      activeTeam = team.id;
      applyTeamFilter();
    });
    return button;
  }));
}

function renderPersonnel() {
  personnelLayer.replaceChildren();
  personnelRoster.replaceChildren();
  personnelCount.textContent = String(personnel.length);

  personnel.forEach((person) => {
    const team = teamById(person.team);
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = `person-marker person-${team.tone}`;
    marker.dataset.layerItem = "personnel";
    marker.dataset.personTeam = person.team;
    marker.dataset.info = `${person.name} (${team.name}): ${person.role}. Working on ${person.task}. Last location ${person.freshness}.`;
    marker.style.left = `${person.x}%`;
    marker.style.top = `${person.y}%`;
    marker.innerHTML = `<span>${initials(person.name)}</span><small>${person.name}<em>${person.task}</em></small>`;
    personnelLayer.appendChild(marker);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "person-card";
    card.dataset.personTeam = person.team;
    card.innerHTML = `<span class="team-chip ${team.tone}">${team.name}</span><strong>${person.name}</strong><small>${person.role}</small><p>${person.task}</p><em>${person.freshness}</em>`;
    card.addEventListener("mouseenter", () => marker.classList.add("spotlight"));
    card.addEventListener("mouseleave", () => marker.classList.remove("spotlight"));
    card.addEventListener("click", () => {
      activeTeam = person.team;
      applyTeamFilter();
      showTooltip(marker.dataset.info, { clientX: stage.getBoundingClientRect().left + stage.clientWidth * (person.x / 100), clientY: stage.getBoundingClientRect().top + stage.clientHeight * (person.y / 100) });
    });
    personnelRoster.appendChild(card);
  });
  renderTeamFilters();
  applyTeamFilter();
}

document.getElementById("ground-zoom-in").addEventListener("click", () => zoom(0.18));
document.getElementById("ground-zoom-out").addEventListener("click", () => zoom(-0.18));
document.getElementById("ground-reset").addEventListener("click", resetView);
document.getElementById("open-google").href = `https://www.google.com/maps/@${surry.lat},${surry.lng},12z/data=!5m1!1e4`;
document.getElementById("open-apple").href = `https://maps.apple.com/?ll=${surry.lat},${surry.lng}&q=Surry%20County%2C%20VA&t=h`;

basemapSelect.addEventListener("change", () => {
  mapImage.src = basemaps[basemapSelect.value];
  mapImage.classList.toggle("satellite", basemapSelect.value === "satellite");
  mapImage.classList.toggle("terrain", basemapSelect.value === "terrain");
  statusLine.textContent = `${basemapSelect.options[basemapSelect.selectedIndex].text} basemap loaded.`;
});
basemapSelect.dispatchEvent(new Event("change"));
renderTeamOptions();
renderPersonnel();

document.querySelectorAll("[data-layer]").forEach((input) => {
  input.addEventListener("change", () => {
    document.querySelectorAll(`[data-layer-item="${input.dataset.layer}"]`).forEach((item) => {
      item.classList.toggle("hidden", !input.checked);
    });
  });
});

selfAssignForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const current = personnel.find((person) => person.id === "p-you");
  current.name = selfName.value.trim() || "You";
  current.team = selfTeam.value;
  current.task = selfTask.value.trim() || "Location sync";
  current.role = "Self-assigned";
  current.freshness = "Just now";
  activeTeam = current.team;
  renderPersonnel();
  setStatus(`${current.name} assigned to ${teamById(current.team).name}: ${current.task}.`);
});

function projectLngLat(lng, lat) {
  const x = ((lng - mapBounds.west) / (mapBounds.east - mapBounds.west)) * 100;
  const y = ((mapBounds.north - lat) / (mapBounds.north - mapBounds.south)) * 100;
  return { x, y, inBounds: x >= 0 && x <= 100 && y >= 0 && y <= 100 };
}

function setStatus(message) {
  statusLine.textContent = message;
}

function drawGeoJsonGeometry(geometry, label = "Uploaded GIS feature") {
  if (!geometry) return 0;
  const namespace = "http://www.w3.org/2000/svg";
  let count = 0;
  const makePath = (coordinates, className) => {
    const projected = coordinates.map(([lng, lat]) => projectLngLat(Number(lng), Number(lat)));
    const valid = projected.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
    if (valid.length < 2) return;
    const d = valid.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", className === "gis-path" ? `${d} Z` : d);
    path.setAttribute("class", className);
    path.dataset.info = label;
    gisSvg.appendChild(path);
    count += 1;
  };
  const makePoint = (coordinates) => {
    if (!Array.isArray(coordinates)) return;
    const [lng, lat] = coordinates;
    const point = projectLngLat(Number(lng), Number(lat));
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
    const circle = document.createElementNS(namespace, "circle");
    circle.setAttribute("cx", point.x.toFixed(2));
    circle.setAttribute("cy", point.y.toFixed(2));
    circle.setAttribute("r", "1.45");
    circle.setAttribute("class", "gis-point");
    circle.dataset.info = label;
    gisSvg.appendChild(circle);
    count += 1;
  };

  switch (geometry.type) {
    case "Point":
      makePoint(geometry.coordinates);
      break;
    case "MultiPoint":
      geometry.coordinates.forEach(makePoint);
      break;
    case "LineString":
      makePath(geometry.coordinates, "gis-line");
      break;
    case "MultiLineString":
      geometry.coordinates.forEach((line) => makePath(line, "gis-line"));
      break;
    case "Polygon":
      geometry.coordinates.forEach((ring) => makePath(ring, "gis-path"));
      break;
    case "MultiPolygon":
      geometry.coordinates.flat().forEach((ring) => makePath(ring, "gis-path"));
      break;
    case "GeometryCollection":
      geometry.geometries.forEach((item) => { count += drawGeoJsonGeometry(item, label); });
      break;
  }
  return count;
}

function loadGeoJson(text, fileName) {
  const data = JSON.parse(text);
  gisSvg.replaceChildren();
  let count = 0;
  const features = data.type === "FeatureCollection" ? data.features : data.type === "Feature" ? [data] : [{ geometry: data, properties: {} }];
  features.forEach((feature, index) => {
    const label = feature.properties?.name || feature.properties?.Name || `${fileName} feature ${index + 1}`;
    count += drawGeoJsonGeometry(feature.geometry, label);
  });
  return count;
}

function parseKmlCoordinates(text) {
  return text.trim().split(/\s+/).map((pair) => {
    const [lng, lat] = pair.split(",").map(Number);
    return [lng, lat];
  }).filter(([lng, lat]) => Number.isFinite(lng) && Number.isFinite(lat));
}

function loadKml(text, fileName) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  gisSvg.replaceChildren();
  let count = 0;
  doc.querySelectorAll("Placemark").forEach((placemark, index) => {
    const label = placemark.querySelector("name")?.textContent || `${fileName} placemark ${index + 1}`;
    placemark.querySelectorAll("Point coordinates").forEach((node) => {
      count += drawGeoJsonGeometry({ type: "Point", coordinates: parseKmlCoordinates(node.textContent)[0] }, label);
    });
    placemark.querySelectorAll("LineString coordinates").forEach((node) => {
      count += drawGeoJsonGeometry({ type: "LineString", coordinates: parseKmlCoordinates(node.textContent) }, label);
    });
    placemark.querySelectorAll("Polygon outerBoundaryIs LinearRing coordinates").forEach((node) => {
      count += drawGeoJsonGeometry({ type: "Polygon", coordinates: [parseKmlCoordinates(node.textContent)] }, label);
    });
  });
  return count;
}

gisUpload.addEventListener("change", async () => {
  const file = gisUpload.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const count = file.name.toLowerCase().endsWith(".kml") ? loadKml(text, file.name) : loadGeoJson(text, file.name);
    setStatus(count ? `Loaded ${count} GIS overlay feature${count === 1 ? "" : "s"} from ${file.name}.` : `No drawable GIS features found in ${file.name}.`);
  } catch {
    setStatus("Could not read that GIS file. Try GeoJSON or KML with WGS84 coordinates.");
  }
});

function startAutoLocation() {
  if (!navigator.geolocation) {
    setStatus("Location is not available in this browser. Showing last simulated personnel positions.");
    return;
  }
  setStatus("Starting automatic location sync...");
  navigator.geolocation.watchPosition((position) => {
    const { latitude, longitude, accuracy } = position.coords;
    const point = projectLngLat(longitude, latitude);
    const current = personnel.find((person) => person.id === "p-you");
    current.x = clamp(point.x, 0, 100);
    current.y = clamp(point.y, 0, 100);
    current.freshness = "GPS";
    renderPersonnel();
    blueDot.style.left = `${clamp(point.x, 0, 100)}%`;
    blueDot.style.top = `${clamp(point.y, 0, 100)}%`;
    blueDot.classList.remove("hidden");
    blueDot.dataset.info = `Your device location. Accuracy about ${Math.round(accuracy)} meters. ${point.inBounds ? "Inside current incident map." : "Outside current Surry incident map extent; dot is pinned to the closest map edge."}`;
    setStatus(`Blue dot active. Accuracy about ${Math.round(accuracy)} meters.`);
  }, () => {
    const current = personnel.find((person) => person.id === "p-you");
    current.freshness = "Location blocked";
    renderPersonnel();
    setStatus("Location permission was denied or unavailable. Showing simulated team positions.");
  }, {
    enableHighAccuracy: true,
    maximumAge: 5000,
    timeout: 12000
  });
}

stage.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".map-tools")) return;
  if (event.target.closest("[data-info]") && event.pointerType === "mouse") return;
  view.dragging = true;
  view.startX = event.clientX;
  view.startY = event.clientY;
  view.originX = view.x;
  view.originY = view.y;
  stage.classList.add("dragging");
  stage.setPointerCapture(event.pointerId);
});

stage.addEventListener("pointermove", (event) => {
  const infoTarget = event.target.closest("[data-info]");
  if (infoTarget) showTooltip(infoTarget.dataset.info, event);

  if (!view.dragging) return;
  view.x = clamp(view.originX + event.clientX - view.startX, -420 * view.scale, 420 * view.scale);
  view.y = clamp(view.originY + event.clientY - view.startY, -420 * view.scale, 420 * view.scale);
  applyTransform();
});

stage.addEventListener("pointerup", (event) => {
  view.dragging = false;
  stage.classList.remove("dragging");
  if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
});

stage.addEventListener("pointercancel", () => {
  view.dragging = false;
  stage.classList.remove("dragging");
});

stage.addEventListener("pointerleave", hideTooltip);
stage.addEventListener("click", (event) => {
  const infoTarget = event.target.closest("[data-info]");
  if (infoTarget) showTooltip(infoTarget.dataset.info, event);
});

stage.addEventListener("wheel", (event) => {
  event.preventDefault();
  zoom(event.deltaY > 0 ? -0.1 : 0.1);
}, { passive: false });

applyTransform();
startAutoLocation();
