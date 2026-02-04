# Bikeshare Trip Explorer

An interactive visualization tool for exploring bikeshare trip patterns across major US cities. Visualize station-to-station flows, filter by bike type and membership status, and discover usage trends.

<!-- TODO: Add hero screenshot or GIF showing the map visualization -->
![Bikeshare Trip Explorer Screenshot](docs/images/screenshot.png)

## Features

- **Interactive Flow Visualization** - Arc layers show trip flows between stations with directional coloring
- **Station Analysis** - Click any station to see inbound and outbound trip patterns
- **Smart Filtering** - Filter by bike type (electric/regular), user type (member/casual), and flow direction
- **Trip Frequency Control** - Adjust visibility threshold to focus on high-traffic routes
- **Multi-City Support** - Explore data from multiple bikeshare systems

<!-- TODO: Add GIF showing filtering/interaction -->

## Supported Cities

| System     | City                       | Status |
| ---------- | -------------------------- | ------ |
| Bluebikes  | Boston, MA                 | Active |
| Citi Bike  | New York, NY               | Active |
| Divvy      | Chicago, IL                | Active |
| Bay Wheels | San Francisco Bay Area, CA | Active |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/transitmatters/bluebike-trip-explorer.git
   cd bluebike-trip-explorer
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with required environment variables:

   ```bash
   cp .env.example .env
   ```

4. Configure your environment variables (see [Configuration](#configuration))

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:5173](http://localhost:5173) in your browser

### Configuration

Create a `.env` file in the project root with the following variables:

| Variable               | Required | Description                                                                                     |
| ---------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `VITE_MAPTILER_KEY`    | Yes      | MapTiler API key for map tiles. Get one at [maptiler.com](https://www.maptiler.com/)            |
| `VITE_CSV_BASE_URL`    | Yes      | Base URL for pre-aggregated trip data JSON files                                                |
| `VITE_BIKESHARE_SYSTEM`| No       | Default system to load (`bluebikes`, `citibike`, `divvy`, `baywheels`). Defaults to `bluebikes` |

Example `.env`:

```env
VITE_MAPTILER_KEY="your_maptiler_api_key"
VITE_CSV_BASE_URL="https://your-cdn.com/aggregated"
VITE_BIKESHARE_SYSTEM="bluebikes"
```

## Available Scripts

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start development server with hot reload |
| `npm run build`   | Build for production                     |
| `npm run preview` | Preview production build locally         |
| `npm run lint`    | Run ESLint                               |

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Deck.gl** - WebGL-powered data visualization
- **MapLibre GL** - Open-source map rendering
- **D3-Scale** - Data-driven scaling for quantile breakpoints

## Project Structure

```text
src/
├── components/        # React components
│   ├── LandingPage.tsx   # City selection interface
│   └── Legend.tsx        # Interactive filter controls
├── config/
│   └── systems.ts     # Bikeshare system configurations
├── constants/         # App constants (colors, map settings, etc.)
├── services/          # Data fetching and API services
├── types/             # TypeScript type definitions
└── App.tsx            # Main application component
```

## Documentation

- [Architecture](docs/architecture.md) - System design, data flow, and component overview
- [Adding a New City](docs/adding-a-city.md) - Guide for adding new bikeshare systems

## Data Format

The app consumes pre-aggregated JSON files with station-to-station trip counts. Data is organized by month with the following structure:

```text
{month}_flows.json
├── stations: Station[]           # Station metadata (id, name, lat, lng)
└── flows: StationPairFlow[]      # Trip counts between station pairs
```

A `manifest.json` file in the data bucket specifies available months for each system.

For detailed data format specifications, see [Architecture](docs/architecture.md#data-format).

## Adding a New City

To add support for a new bikeshare system:

1. Add a new configuration entry in `src/config/systems.ts`
2. Configure the field mappings for bike types and user types
3. Ensure pre-aggregated data is available at the configured URL
4. The system will automatically appear on the landing page

See the full guide: [Adding a New City](docs/adding-a-city.md)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

<!-- TODO: Add CONTRIBUTING.md with detailed guidelines -->

## License

MIT License

## Acknowledgments

- Trip data sourced from public bikeshare system data feeds
- Map tiles provided by [MapTiler](https://www.maptiler.com/)
- Built with [Deck.gl](https://deck.gl/) and [MapLibre](https://maplibre.org/)
