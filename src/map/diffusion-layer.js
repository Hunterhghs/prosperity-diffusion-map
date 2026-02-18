import { COLORS } from '../config.js';
import { nodeDiffusionWeight } from '../utils/interpolate.js';

const SOURCE_ID = 'diffusion-halos';
const HALO_OUTER = 'diffusion-halo-outer';
const HALO_INNER = 'diffusion-halo-inner';

export function addDiffusionLayer(map, nodesGeoJSON) {
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: nodesGeoJSON,
  });

  map.addLayer({
    id: HALO_OUTER,
    type: 'circle',
    source: SOURCE_ID,
    paint: {
      'circle-radius': ['*', ['get', '_haloRadius'], 2.5],
      'circle-color': COLORS.nodeHalo,
      'circle-opacity': ['*', ['get', '_haloOpacity'], 0.12],
      'circle-blur': 1,
    },
  }, 'nodes-dot');

  map.addLayer({
    id: HALO_INNER,
    type: 'circle',
    source: SOURCE_ID,
    paint: {
      'circle-radius': ['get', '_haloRadius'],
      'circle-color': COLORS.nodeHalo,
      'circle-opacity': ['*', ['get', '_haloOpacity'], 0.25],
      'circle-blur': 0.7,
    },
  }, 'nodes-dot');
}

export function updateDiffusionLayer(map, nodesGeoJSON, year) {
  const updated = {
    ...nodesGeoJSON,
    features: nodesGeoJSON.features.map(f => {
      const w = nodeDiffusionWeight(f, year);
      const baseRadius = 15 + f.properties.weight * 35;
      return {
        ...f,
        properties: {
          ...f.properties,
          _haloRadius: baseRadius * w,
          _haloOpacity: w,
        },
      };
    }),
  };

  map.getSource(SOURCE_ID)?.setData(updated);
}

export function setDiffusionVisibility(map, visible) {
  const vis = visible ? 'visible' : 'none';
  map.setLayoutProperty(HALO_OUTER, 'visibility', vis);
  map.setLayoutProperty(HALO_INNER, 'visibility', vis);
}
