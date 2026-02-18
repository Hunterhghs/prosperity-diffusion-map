# Data Schema

All data files in this folder are **placeholder/starter datasets**. They demonstrate the visualization framework and are clearly marked for replacement with empirically calibrated data.

## Files

### `growth-nodes.geojson`

GeoJSON FeatureCollection of Point features representing major growth nodes.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✓ | Unique kebab-case identifier |
| `name` | string | ✓ | Human-readable name |
| `type` | string | ✓ | One of: `tech_hub`, `financial_center`, `port_hub`, `manufacturing`, `emerging_hub` |
| `weight` | number | ✓ | Diffusion strength (0.0–1.0) |
| `activationYear` | integer | ✓ | Year the node becomes a significant diffusion source |
| `drivers` | object | ✓ | Scores (0–1) for: `infrastructure`, `digital`, `trade`, `institutional`, `human_capital` |
| `region` | string | ✓ | Geographic region label |
| `country` | string | ✓ | Country name |

### `corridors.json`

JSON object with a `corridors` array. Each corridor connects two growth nodes.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✓ | Unique kebab-case identifier |
| `name` | string | ✓ | Descriptive corridor name |
| `source` | string | ✓ | `id` of the source node (must match `growth-nodes.geojson`) |
| `target` | string | ✓ | `id` of the target node |
| `type` | string | ✓ | One of: `trade`, `digital`, `infrastructure`, `maritime` |
| `strength` | object | ✓ | Year-keyed strength values (0–1), e.g. `{ "2025": 0.8, "2050": 0.9 }` |
| `activationYear` | integer | | Year corridor becomes active (default: 2025) |

The application computes great-circle arc geometry at load time from the source/target node coordinates. You only need to specify which nodes are connected.

### `poverty-timeseries.json`

JSON object with a `regions` map keyed by ISO 3166-1 alpha-3 code.

**Metadata fields** (`_metadata`):

| Field | Type | Description |
|-------|------|-------------|
| `years` | number[] | Array of years at 5-year intervals: `[2025, 2030, ..., 2100]` |
| `metric` | string | Poverty metric identifier |

**Region fields** (each entry in `regions`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ✓ | Country/region name |
| `iso_a3` | string | ✓ | ISO 3166-1 alpha-3 code |
| `iso_n3` | string | ✓ | ISO 3166-1 numeric code (as string) — used to join with world-atlas boundaries |
| `values` | number[] | ✓ | Poverty headcount ratio (0–1) for each year in `_metadata.years` |
| `diffusionIndex` | number[] | ✓ | Diffusion integration index (0–1) for each year |
| `keyDrivers` | string[] | ✓ | Top 2–3 drivers from: `infrastructure`, `digital`, `trade`, `institutional`, `human_capital` |

## World Boundaries

Country polygons are loaded at runtime from [world-atlas](https://github.com/topojson/world-atlas) via CDN (`countries-110m.json`). These use Natural Earth 110m boundaries with ISO 3166-1 numeric codes as feature IDs.

The `iso_n3` field in the timeseries data must match the numeric feature ID in the TopoJSON. This is how the application joins poverty data to map polygons.

## Replacing Data

1. Edit or replace any file in this folder while preserving the schema above.
2. The application validates required fields at load time and logs warnings for missing data.
3. To use subnational boundaries, replace the world-atlas source in `src/config.js` (the `WORLD_TOPO_URL` constant) with your own TopoJSON endpoint, and ensure your timeseries data keys match the feature IDs.
4. Corridor geometry is computed from node coordinates — just update `source`/`target` references.
