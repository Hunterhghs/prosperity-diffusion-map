import * as topojson from 'topojson-client';
import { WORLD_TOPO_URL } from '../config.js';
import { validateNodes, validateCorridors, validateTimeseries } from './validate.js';
import { greatCircleArc } from '../utils/geo.js';

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return res.json();
}

/**
 * Load and assemble all datasets needed by the map.
 * Returns { countries, nodes, corridors, timeseries, nodeIndex }.
 */
export async function loadAllData() {
  const [worldTopo, nodesGeo, corridorsRaw, timeseries] = await Promise.all([
    fetchJSON(WORLD_TOPO_URL),
    fetchJSON('/data/growth-nodes.geojson'),
    fetchJSON('/data/corridors.json'),
    fetchJSON('/data/poverty-timeseries.json'),
  ]);

  const countries = topojson.feature(worldTopo, worldTopo.objects.countries);

  const nodeIndex = new Map();
  for (const f of nodesGeo.features) {
    nodeIndex.set(f.properties.id, f);
  }

  validateNodes(nodesGeo);
  validateCorridors(corridorsRaw, new Set(nodeIndex.keys()));
  validateTimeseries(timeseries);

  enrichCountries(countries, timeseries);

  const corridorsGeo = buildCorridorGeoJSON(corridorsRaw, nodeIndex);

  return { countries, nodes: nodesGeo, corridors: corridorsGeo, timeseries, nodeIndex };
}

/**
 * Attach timeseries metadata to country features for feature-state lookups.
 * We match on iso_n3 (the numeric code used by world-atlas).
 */
function enrichCountries(countries, timeseries) {
  const byNumeric = new Map();
  for (const [, region] of Object.entries(timeseries.regions)) {
    if (region.iso_n3) byNumeric.set(region.iso_n3, region);
  }

  for (const feature of countries.features) {
    const code = String(feature.id);
    feature.numericId = parseInt(code, 10);
    const match = byNumeric.get(code);
    if (match) {
      feature.properties = { ...feature.properties, ...match, _matched: true };
    } else {
      feature.properties = {
        ...feature.properties,
        _matched: false,
        name: feature.properties.name || `Country ${code}`,
      };
    }
  }
}

/**
 * Convert corridors JSON into a GeoJSON FeatureCollection with great-circle arcs.
 */
function buildCorridorGeoJSON(raw, nodeIndex) {
  const features = [];

  for (const c of raw.corridors) {
    const srcNode = nodeIndex.get(c.source);
    const tgtNode = nodeIndex.get(c.target);
    if (!srcNode || !tgtNode) continue;

    const srcCoord = srcNode.geometry.coordinates;
    const tgtCoord = tgtNode.geometry.coordinates;
    const arcCoords = greatCircleArc(srcCoord, tgtCoord, 48);

    features.push({
      type: 'Feature',
      properties: { ...c },
      geometry: {
        type: 'LineString',
        coordinates: arcCoords,
      },
    });
  }

  return { type: 'FeatureCollection', features };
}
