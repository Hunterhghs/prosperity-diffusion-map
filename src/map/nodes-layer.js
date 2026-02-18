import { COLORS, NODE_TYPES } from '../config.js';
import { nodeDiffusionWeight } from '../utils/interpolate.js';

const SOURCE_ID = 'growth-nodes';
const DOT_LAYER = 'nodes-dot';
const LABEL_LAYER = 'nodes-label';

export function addNodesLayer(map, nodesGeoJSON) {
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: nodesGeoJSON,
  });

  map.addLayer({
    id: DOT_LAYER,
    type: 'circle',
    source: SOURCE_ID,
    paint: {
      'circle-radius': [
        'interpolate', ['linear'],
        ['get', 'weight'],
        0.2, 4,
        0.5, 6,
        0.8, 9,
        1.0, 11,
      ],
      'circle-color': [
        'match', ['get', 'type'],
        'tech_hub',         COLORS.nodeCore,
        'financial_center', COLORS.nodeCore,
        'port_hub',         COLORS.nodeRegional,
        'manufacturing',    COLORS.nodeRegional,
        'emerging_hub',     COLORS.nodeEmerging,
        COLORS.nodeEmerging,
      ],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 1.5,
      'circle-opacity': 1,
    },
  });

  map.addLayer({
    id: LABEL_LAYER,
    type: 'symbol',
    source: SOURCE_ID,
    layout: {
      'text-field': ['get', 'name'],
      'text-size': 11,
      'text-offset': [0, 1.6],
      'text-anchor': 'top',
      'text-optional': true,
      'text-allow-overlap': false,
      'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
    },
    paint: {
      'text-color': '#333',
      'text-halo-color': '#fff',
      'text-halo-width': 1.2,
    },
  });
}

/**
 * Update node radii and opacity based on diffusion weight at current year.
 */
export function updateNodesLayer(map, nodesGeoJSON, year) {
  const updated = {
    ...nodesGeoJSON,
    features: nodesGeoJSON.features.map(f => {
      const w = nodeDiffusionWeight(f, year);
      return {
        ...f,
        properties: { ...f.properties, _activeWeight: w },
      };
    }),
  };

  map.getSource(SOURCE_ID)?.setData(updated);
}

export function setNodesVisibility(map, visible) {
  const vis = visible ? 'visible' : 'none';
  map.setLayoutProperty(DOT_LAYER, 'visibility', vis);
  map.setLayoutProperty(LABEL_LAYER, 'visibility', vis);
}

export { SOURCE_ID as NODES_SOURCE, DOT_LAYER };
