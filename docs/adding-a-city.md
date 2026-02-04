# Adding a New Bikeshare System

This guide explains how to add support for a new bikeshare system to the Trip Explorer.

## Prerequisites

Before adding a new city, you need:

1. **Pre-aggregated trip data** in JSON format (see [Data Format](#data-format))
2. **A manifest entry** listing available months
3. **Knowledge of the system's field values** (bike types, user types)

## Step 1: Add System Configuration

Edit `src/config/systems.ts` and add a new entry to `BIKESHARE_SYSTEMS`:

```typescript
export const BIKESHARE_SYSTEMS: Record<string, SystemConfig> = {
  // ... existing systems ...

  capitalbikeshare: {
    id: "capitalbikeshare",
    name: "Capital Bikeshare",
    city: "Washington, DC",
    coordinates: {
      latitude: 38.9072,
      longitude: -77.0369,
    },
    zoom: 12,
    dataUrl: "", // Will be overridden by VITE_CSV_BASE_URL
    filePattern: "capitalbikeshare_{month}_flows.json",
    availableMonths: [
      // Fallback months (manifest.json takes precedence)
      { value: "202509", label: "September 2025" },
    ],
    defaultMonth: "202509",
    fields: {
      bikeType: {
        electric: "electric_bike",  // Value in raw data
        regular: "classic_bike",    // Value in raw data
      },
      userType: {
        member: "member",           // Value in raw data
        casual: "casual",           // Value in raw data
      },
    },
    labels: {
      bikeTypeLabel: "Bike Type",       // Section header
      userTypeLabel: "Member Type",     // Section header
      electricLabel: "Electric",        // Button label
      regularLabel: "Classic",          // Button label
      memberLabel: "Member",            // Button label
      casualLabel: "Casual",            // Button label
    },
  },
};
```

## Step 2: Prepare Data Files

### JSON Data Format

Each month needs a JSON file named according to `filePattern` (e.g., `capitalbikeshare_202509_flows.json`):

```json
{
  "stations": {
    "station-001": {
      "id": "station-001",
      "name": "Union Station",
      "lat": 38.8978,
      "lng": -77.0066
    },
    "station-002": {
      "id": "station-002",
      "name": "Capitol Hill",
      "lat": 38.8899,
      "lng": -76.9962
    }
  },
  "flows": [
    {
      "s": "station-001",
      "t": "station-002",
      "c": 245,
      "e": 100,
      "r": 145,
      "m": 200,
      "ca": 45,
      "em": 80,
      "ec": 20,
      "rm": 120,
      "rc": 25
    }
  ]
}
```

### Field Descriptions

| Field | Description                              |
| ----- | ---------------------------------------- |
| `s`   | Source station ID                        |
| `t`   | Target station ID                        |
| `c`   | Total trip count                         |
| `e`   | Electric bike trips                      |
| `r`   | Regular/classic bike trips               |
| `m`   | Member trips                             |
| `ca`  | Casual (non-member) trips                |
| `em`  | Electric + Member trips                  |
| `ec`  | Electric + Casual trips                  |
| `rm`  | Regular + Member trips                   |
| `rc`  | Regular + Casual trips                   |

### Upload Data

Upload your JSON files to the CDN location specified by `VITE_CSV_BASE_URL`:

```text
https://your-cdn.com/aggregated/
├── manifest.json
├── capitalbikeshare_202509_flows.json
├── capitalbikeshare_202508_flows.json
└── ...
```

## Step 3: Update the Manifest

Add your system to `manifest.json`:

```json
{
  "bluebikes": ["202509", "202508", "202507"],
  "citibike": ["202509"],
  "divvy": ["202509", "202508"],
  "capitalbikeshare": ["202509", "202508"]
}
```

The manifest is the source of truth for available months. The `availableMonths` in config is only a fallback if the manifest fails to load.

## Step 4: Test Locally

1. Start the dev server:

   ```bash
   npm run dev
   ```

2. Open the app and verify:
   - New city appears on landing page
   - Clicking the city loads the map at correct coordinates
   - Month selector shows correct months
   - Data loads and displays correctly
   - Filters (bike type, user type) work as expected

## Configuration Reference

### SystemConfig Properties

| Property         | Type     | Description                                          |
| ---------------- | -------- | ---------------------------------------------------- |
| `id`             | string   | Unique identifier (lowercase, no spaces)             |
| `name`           | string   | Display name for the system                          |
| `city`           | string   | City/region name for display                         |
| `coordinates`    | object   | `{ latitude, longitude }` for map center             |
| `zoom`           | number   | Initial map zoom level (10-14 typical)               |
| `dataUrl`        | string   | Base URL (usually empty, set via env var)            |
| `filePattern`    | string   | Filename pattern with `{month}` placeholder          |
| `availableMonths`| array    | Fallback months if manifest unavailable              |
| `defaultMonth`   | string   | Default month to load (YYYYMM format)                |
| `fields`         | object   | Maps canonical types to raw data values              |
| `labels`         | object   | UI labels for filters                                |

### Determining Field Values

To find the correct `fields` values for a new system, examine the raw bikeshare data:

1. Download a sample trip CSV from the bikeshare provider
2. Look at the `rideable_type` column for bike type values
3. Look at the `member_casual` column for user type values

Common variations:

| System      | Electric Type    | Regular Type   | Member Type  | Casual Type |
| ----------- | ---------------- | -------------- | ------------ | ----------- |
| Bluebikes   | `electric_bike`  | `classic_bike` | `member`     | `casual`    |
| Citi Bike   | `electric`       | `classic`      | `subscriber` | `customer`  |
| Divvy       | `electric_bike`  | `classic_bike` | `member`     | `casual`    |

## Troubleshooting

### System not appearing on landing page

- Verify the config is exported in `BIKESHARE_SYSTEMS`
- Check for TypeScript errors in the config

### Data not loading

- Check browser console for fetch errors
- Verify the JSON file exists at the expected URL
- Ensure `filePattern` matches actual filenames

### Map centered in wrong location

- Verify `coordinates.latitude` and `coordinates.longitude`
- Adjust `zoom` level if needed

### Filters not working

- Ensure `fields.bikeType` and `fields.userType` match values in pre-aggregated data
- The aggregation script must use the same field names

## Data Aggregation

The pre-aggregated JSON files are created by a separate data pipeline (not included in this repository). The pipeline:

1. Downloads raw trip CSV from bikeshare data feeds
2. Groups trips by source/target station pairs
3. Counts trips by bike type and user type combinations
4. Outputs abbreviated JSON format

<!-- TODO: Link to aggregation pipeline repository -->
