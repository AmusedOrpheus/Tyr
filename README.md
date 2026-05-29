# Ember Command

Ember Command is an iOS/Android command-and-control prototype for wildland firefighting teams. It combines an ATAK-style field picture with ICS structure, crew location, weather translation, communications status, remote sensing inputs, and decision-support fire spread risk.

This starter is intentionally honest about safety: the included fire-spread logic is a prototype model for product development and training demos. Production use would require agency-approved models, validated data feeds, qualified review, audit trails, and clear SOPs.

## What Is Included

- Mobile app scaffold for Expo / React Native.
- ICS-aware command dashboard with divisions, crews, objectives, and alerts.
- Crew location cards for crew boss coordination.
- Fire behavior and entrapment risk scoring module.
- Localized weather summary in operational language.
- Remote connectivity panel for Starlink / LTE / mesh / offline posture.
- Browser preview for immediate review without installing mobile dependencies.
- Per-person geolocation model with team filtering and self-assignment.
- GIS upload for GeoJSON/KML overlays.
- Beta build configuration for internal iOS and Android testing through Expo EAS.

## Run The Preview

```bash
npm run web-preview
```

Open the shown local URL in a browser.

## Run As A Mobile App

Install dependencies first:

```bash
npm install
npx expo install --fix
npm run start
```

Then choose iOS Simulator, Android Emulator, or Expo Go.

## Export For Beta Testing

This project includes an `eas.json` beta profile for internal distribution.

```bash
npm install
npx expo install --fix
npx eas login
npx eas build:configure
npm run build:ios:beta
npm run build:android:beta
```

For iOS, internal device testing requires an Apple Developer account and registered test devices unless you distribute through TestFlight. For Android, the beta profile produces an APK for internal installation.

Before a real field beta, connect authentication, encrypted team membership, live location sync, retention controls, and agency-approved SOPs for who can see location data.

## Production Roadmap

1. Integrate live location sharing with consent, encryption, retention controls, and offline-first sync.
2. Replace prototype risk scoring with validated fire behavior models and agency-approved operational thresholds.
3. Connect weather to NWS/NOAA, RAWS, local portable stations, and incident meteorologist updates.
4. Add GIS layers for divisions, drop points, safety zones, escape routes, structures, fuels, slope, and ownership.
5. Add remote sensing ingest for VIIRS/MODIS/GOES hotspots, drone imagery, LiDAR-derived snag hazards, and fuel products.
6. Add Starlink-aware sync behavior with low-bandwidth incident packets and conflict handling.
7. Add role-based ICS permissions, IAP exports, assignment workflows, and immutable operational logs.

## Reference Concepts

- Incident Command System common structure and functions: NWCG and NPS public ICS material.
- Fire behavior decision support should align with NWCG fire-behavior guidance and tools such as BehavePlus, FlamMap, FARSITE, WFDSS, and IFTDSS where appropriate.
- Weather integrations should prefer authoritative weather sources and incident-qualified interpretation.
