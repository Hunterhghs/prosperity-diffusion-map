# Prosperity Diffusion Map

An interactive world map visualizing **Prosperity Diffusion: The Geography of Innovation-Led Poverty Reduction (2025–2100)**.

The map animates how innovation, infrastructure, capital, and institutional capacity spread from core growth hubs to lagging regions over the 21st century, progressively reducing poverty through network connectivity.

## Live Demo

Deployed via Cloudflare Pages. See the repository's Pages settings for the live URL.

## Features

- **Animated timeline** (2025–2100) with play/pause, speed adjustment, and keyboard controls
- **Poverty reduction layer** — country polygons shift from neutral tones to blue as poverty declines
- **Diffusion intensity layer** — halo gradients around growth hubs that expand as diffusion spreads
- **Connectivity layer** — great-circle arcs along trade, digital, infrastructure, and maritime corridors
- **Growth nodes** — 40 metros, ports, and tech/industrial hubs with type-based styling
- **Driver toggles** — filter connectivity by infrastructure, digital, trade, institutional capacity, and human capital
- **Hover tooltips** — region name, year, poverty rate, diffusion index, and key drivers
- **Methodology, Data Sources, and About panels** with full documentation
- **Mobile-responsive** layout with accessibility support

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Mapping | [MapLibre GL JS](https://maplibre.org/) |
| Basemap | [CARTO Positron](https://carto.com/basemaps/) |
| Boundaries | [Natural Earth 110m](https://www.naturalearthdata.com/) via `world-atlas` / TopoJSON |
| Build | [Vite](https://vitejs.dev/) |
| Deployment | [Cloudflare Pages](https://pages.cloudflare.com/) |

## Project Structure

```
├── index.html                 Main HTML
├── public/data/               Replaceable data files
│   ├── growth-nodes.geojson   Growth node definitions
│   ├── corridors.json         Connectivity corridors
│   ├── poverty-timeseries.json  Country poverty + diffusion data
│   └── README.md              Data schema documentation
├── src/
│   ├── main.js                Entry point
│   ├── config.js              Constants, colors, map settings
│   ├── data/
│   │   ├── loader.js          Data fetching, enrichment, validation
│   │   └── validate.js        Schema validation with warnings
│   ├── map/
│   │   ├── create.js          MapLibre initialization
│   │   ├── poverty-layer.js   Country choropleth (feature-state)
│   │   ├── nodes-layer.js     Growth node markers + labels
│   │   ├── diffusion-layer.js Halo gradients around hubs
│   │   └── connectivity-layer.js  Corridor arc lines
│   ├── ui/
│   │   ├── timeline.js        Timeline scrubber + play/pause
│   │   ├── controls.js        Layer & driver toggles
│   │   ├── tooltip.js         Hover tooltips
│   │   └── panels.js          Methodology / Data / About overlays
│   ├── utils/
│   │   ├── geo.js             Great-circle arc computation
│   │   └── interpolate.js     Temporal interpolation helpers
│   └── styles/
│       └── index.css          All CSS
├── package.json
├── vite.config.js
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install and Run

```bash
npm install
npm run dev
```

The development server starts at `http://localhost:5173` with hot reload.

### Build for Production

```bash
npm run build
```

Output goes to `dist/`. Preview locally with `npm run preview`.

## Deployment via Cloudflare Pages

### Option A: Connect Repository

1. Go to [Cloudflare Pages](https://dash.cloudflare.com/?to=/:account/pages) and create a new project.
2. Connect this GitHub repository.
3. Set the build configuration:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node.js version:** `18` (or set via environment variable `NODE_VERSION=18`)
4. Deploy. Cloudflare Pages will build and deploy on every push to the main branch.

### Option B: Direct Upload

```bash
npm run build
npx wrangler pages deploy dist --project-name=prosperity-diffusion-map
```

## Replacing Data

All visualization data lives in `public/data/`. The current files are **placeholder datasets** designed to demonstrate the framework. To use real projections:

1. **Poverty timeseries** — Replace `poverty-timeseries.json` with World Bank PIP, UN SDG, or SSP-based projections. Match the schema documented in `public/data/README.md`. The key join field is `iso_n3` (ISO 3166-1 numeric code).

2. **Growth nodes** — Update `growth-nodes.geojson` with empirically weighted hubs. Adjust `weight`, `activationYear`, and `drivers` scores based on your methodology.

3. **Corridors** — Update `corridors.json` with measured trade flows, submarine cable data, or infrastructure corridor definitions. Geometry is computed automatically from node coordinates.

4. **World boundaries** — The default uses Natural Earth 110m via CDN. For subnational data, change `WORLD_TOPO_URL` in `src/config.js` to point to your own TopoJSON file and update the timeseries join keys accordingly.

The application validates required fields at load time and logs warnings for missing or malformed data.

## Data Sources (Suggested Replacements)

| Domain | Source |
|--------|--------|
| Poverty rates | [World Bank PIP](https://pip.worldbank.org/), UN SDG indicators |
| Growth projections | [SSP Database](https://tntcat.iiasa.ac.at/SspDb/), IMF WEO |
| Trade flows | [UN Comtrade](https://comtrade.un.org/), UNCTAD |
| Digital connectivity | [ITU](https://www.itu.int/en/ITU-D/Statistics/), TeleGeography |
| Infrastructure | World Bank LPI, AfDB corridor data |
| Institutional quality | [WGI](https://info.worldbank.org/governance/wgi/), Transparency International |
| Human capital | [UNDP HDI](https://hdr.undp.org/), World Bank HCI |
| Boundaries | [Natural Earth](https://www.naturalearthdata.com/), GADM |

## License

MIT
