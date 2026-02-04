# Architecture

This document describes the architecture and design decisions of the Bikeshare Trip Explorer application.

## Overview

The application is a single-page React application that visualizes bikeshare trip data on an interactive map. It uses WebGL-powered layers (via Deck.gl) to render thousands of trip flows efficiently.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                              Browser                                     │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────────┐  │
│  │ LandingPage │───▶│    App      │───▶│         Legend              │  │
│  │             │    │  (main)     │    │  (filters & controls)       │  │
│  └─────────────┘    └──────┬──────┘    └─────────────────────────────┘  │
│                            │                                             │
│                            ▼                                             │
│              ┌─────────────────────────────┐                            │
│              │      Visualization Layer     │                            │
│              │  ┌─────────┐  ┌───────────┐ │                            │
│              │  │ Deck.gl │  │ MapLibre  │ │                            │
│              │  │ (arcs)  │  │ (tiles)   │ │                            │
│              │  └─────────┘  └───────────┘ │                            │
│              └─────────────────────────────┘                            │
└─────────────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         CloudFront CDN                                   │
│  ┌───────────────┐  ┌────────────────────────────────────────────────┐  │
│  │ manifest.json │  │ {system}_{month}_flows.json (pre-aggregated)   │  │
│  └───────────────┘  └────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```text
App
├── LandingPage (conditional - shown on initial load)
│   └── System selection cards
│
└── Map View (after system selection)
    ├── DeckGL
    │   ├── ArcLayer (trip flows between stations)
    │   └── ScatterplotLayer (station points)
    ├── MapGL (MapLibre base map)
    ├── Legend (filter controls and color scales)
    └── Loading Overlay (conditional)
```

### Component Responsibilities

| Component    | Responsibility                                                     |
| ------------ | ------------------------------------------------------------------ |
| `App`        | Main orchestrator. Manages state, data loading, layer construction |
| `LandingPage`| City selection interface. Displays available bikeshare systems     |
| `Legend`     | Filter controls (direction, bike type, user type, percentage)      |

## Data Flow

### 1. Application Startup

```text
┌──────────┐     ┌─────────────┐     ┌──────────────┐
│  Mount   │────▶│   Fetch     │────▶│    Update    │
│   App    │     │  Manifest   │     │ availableMonths
└──────────┘     └─────────────┘     └──────────────┘
```

1. App mounts and shows `LandingPage`
2. Manifest is fetched from CDN to discover available months per system
3. Available months are stored in state (with fallback to hardcoded config)

### 2. User Selects a City

```text
┌──────────────┐     ┌────────────────┐     ┌───────────────┐
│ User clicks  │────▶│ setCurrentSystem│────▶│  Hide landing │
│ city card    │     │ setSelectedMonth│     │  Show map     │
└──────────────┘     └────────────────┘     └───────────────┘
```

### 3. Data Loading

```text
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│ Month/System│────▶│ Fetch JSON   │────▶│ Transform data  │
│ changes     │     │ from CDN     │     │ to StationPairFlow
└─────────────┘     └──────────────┘     └─────────────────┘
                                                 │
                                                 ▼
                                         ┌─────────────────┐
                                         │ Update state:   │
                                         │ - flows         │
                                         │ - stations      │
                                         └─────────────────┘
```

### 4. Visualization Update

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ User applies    │────▶│ filterTopFlows()│────▶│ Recalculate     │
│ filter          │     │                 │     │ quantiles       │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                         │
                                                         ▼
                                                 ┌─────────────────┐
                                                 │ Deck.gl re-renders
                                                 │ ArcLayer with new
                                                 │ visibleFlows     │
                                                 └─────────────────┘
```

## State Management

The application uses React's built-in `useState` hooks for all state management. No external state library is needed due to the relatively simple state structure.

### Core State Variables

| State             | Type               | Purpose                                    |
| ----------------- | ------------------ | ------------------------------------------ |
| `flows`           | `StationPairFlow[]`| All trip flows for selected month          |
| `selectedStation` | `Station`          | Currently selected station (for filtering) |
| `flowDirection`   | `FlowDirection`    | Filter: all/inbound/outbound               |
| `flowBikeType`    | `FlowBikeType`     | Filter: all/electric/regular               |
| `flowMemberType`  | `FlowMemberType`   | Filter: all/member/casual                  |
| `flowPercentage`  | `number`           | Show top N% of flows                       |
| `selectedMonth`   | `string`           | Selected month (YYYYMM format)             |
| `currentSystem`   | `string`           | Current bikeshare system ID                |
| `showLandingPage` | `boolean`          | Toggle between landing and map view        |
| `manifest`        | `ManifestData`     | Available months per system from CDN       |

### Derived State (useMemo)

| Computed Value        | Dependencies                         | Purpose                          |
| --------------------- | ------------------------------------ | -------------------------------- |
| `visibleFlows`        | flows, filters, selectedStation      | Filtered flows for visualization |
| `stations`            | flows                                | Unique stations with trip counts |
| `quantileBreakpoints` | visibleFlows                         | Color scale breakpoints for arcs |
| `stationQuantileBreakpoints` | stations                      | Size scale breakpoints for dots  |

## Visualization Layers

### ArcLayer (Trip Flows)

- **Source**: `visibleFlows` array
- **Positioning**: Source/target station coordinates
- **Color**: Quantile-based gradient (inbound=pink→purple, outbound=teal→blue)
- **Width**: Configurable via `ARC_SETTINGS.strokeWidth`

### ScatterplotLayer (Stations)

- **Source**: `stations` array
- **Positioning**: Station lat/lng coordinates
- **Size**: Quantile-based (5 size classes based on total trip count)
- **Interaction**: Click to select station and filter flows

## Multi-City Support

The application supports multiple bikeshare systems through a configuration-driven approach.

### SystemConfig Structure

```typescript
interface SystemConfig {
  id: string;                    // Unique identifier (e.g., "bluebikes")
  name: string;                  // Display name (e.g., "Bluebikes")
  city: string;                  // City name (e.g., "Boston, MA")
  coordinates: { lat, lng };     // Map center point
  zoom: number;                  // Initial zoom level
  dataUrl: string;               // Base URL for data (override via env)
  filePattern: string;           // JSON filename pattern
  availableMonths: MonthOption[];// Fallback available months
  defaultMonth: string;          // Default month to load
  fields: { ... };               // CSV field mappings
  labels: { ... };               // UI label customization
}
```

### Adding a New City

See [adding-a-city.md](adding-a-city.md) for detailed instructions.

## Data Format

### Pre-aggregated JSON Structure

The app loads pre-aggregated JSON files (not raw CSV). Each file contains:

```json
{
  "stations": {
    "station-id-1": { "id": "...", "name": "...", "lat": 42.0, "lng": -71.0 },
    "station-id-2": { ... }
  },
  "flows": [
    {
      "s": "station-id-1",      // source station ID (abbreviated)
      "t": "station-id-2",      // target station ID (abbreviated)
      "c": 150,                 // total count
      "e": 50,                  // electric count
      "r": 100,                 // regular count
      "m": 120,                 // member count
      "ca": 30,                 // casual count
      "em": 40,                 // electric + member
      "ec": 10,                 // electric + casual
      "rm": 80,                 // regular + member
      "rc": 20                  // regular + casual
    }
  ]
}
```

### Abbreviated Key Mapping

| Abbreviated | Full Property          |
| ----------- | ---------------------- |
| `s`         | source station ID      |
| `t`         | target station ID      |
| `c`         | count (total)          |
| `e`         | electricCount          |
| `r`         | regularCount           |
| `m`         | memberCount            |
| `ca`        | casualCount            |
| `em`        | electricMemberCount    |
| `ec`        | electricCasualCount    |
| `rm`        | regularMemberCount     |
| `rc`        | regularCasualCount     |

### Manifest Structure

```json
{
  "bluebikes": ["202509", "202508", "202507"],
  "citibike": ["202509"],
  "divvy": ["202509", "202508"]
}
```

## Key Design Decisions

### 1. Pre-aggregated Data

**Decision**: Load pre-aggregated JSON rather than raw trip CSV files.

**Rationale**: Raw trip data can be hundreds of megabytes per month. Pre-aggregation reduces this to a few MB, enabling fast load times and client-side filtering.

### 2. Quantile-based Coloring

**Decision**: Use D3 quantile scales for arc colors rather than linear scales.

**Rationale**: Trip counts follow a power-law distribution (few high-traffic routes, many low-traffic). Quantiles ensure visual differentiation across the full range.

### 3. No State Management Library

**Decision**: Use React's built-in `useState` and `useMemo`.

**Rationale**: The state structure is relatively flat and localized to the App component. Adding Redux/Zustand would add complexity without clear benefit.

### 4. Configuration-driven Multi-city

**Decision**: Use a single codebase with configuration objects per city.

**Rationale**: Bikeshare systems have similar data structures with minor variations (field names, labels). Configuration allows easy extension without code duplication.

## Performance Considerations

1. **WebGL Rendering**: Deck.gl uses WebGL for hardware-accelerated rendering of thousands of arcs
2. **Memoization**: `useMemo` prevents unnecessary recalculation of filtered flows and quantiles
3. **Data Size**: Pre-aggregated JSON keeps payloads under 5MB per month
4. **Lazy Loading**: Data is only loaded after user selects a city and month
