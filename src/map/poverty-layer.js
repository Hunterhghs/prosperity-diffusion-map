import { COLORS, YEAR_MIN, YEAR_STEP } from '../config.js';

const SOURCE_ID = 'countries';
const FILL_LAYER = 'poverty-fill';
const BORDER_LAYER = 'poverty-border';

export function addPovertyLayer(map, countriesGeoJSON) {
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: countriesGeoJSON,
    promoteId: 'iso_n3',
  });

  map.addLayer({
    id: FILL_LAYER,
    type: 'fill',
    source: SOURCE_ID,
    paint: {
      'fill-color': [
        'case',
        ['!=', ['feature-state', 'povertyRate'], null],
        [
          'interpolate', ['linear'],
          ['feature-state', 'povertyRate'],
          0.00, COLORS.povertyLow,
          0.05, COLORS.povertyMedLow,
          0.15, COLORS.povertyMedium,
          0.30, COLORS.povertyMedHigh,
          0.50, COLORS.povertyHigh,
        ],
        COLORS.povertyNoData,
      ],
      'fill-opacity': 0.75,
    },
  });

  map.addLayer({
    id: BORDER_LAYER,
    type: 'line',
    source: SOURCE_ID,
    paint: {
      'line-color': COLORS.countryBorder,
      'line-width': 0.5,
      'line-opacity': 0.6,
    },
  });
}

/**
 * Update poverty fill colors by setting feature state for each matched country.
 */
export function updatePovertyLayer(map, countriesGeoJSON, timeseries, year) {
  if (!timeseries?._metadata?.years) return;

  const years = timeseries._metadata.years;
  const yearIdx = (year - YEAR_MIN) / YEAR_STEP;
  const lo = Math.max(0, Math.floor(yearIdx));
  const hi = Math.min(years.length - 1, lo + 1);
  const t = yearIdx - lo;

  for (const feature of countriesGeoJSON.features) {
    const p = feature.properties;
    if (!p._matched) continue;

    const vLo = p.values[lo] ?? 0;
    const vHi = p.values[hi] ?? vLo;
    const rate = vLo * (1 - t) + vHi * t;

    const dLo = p.diffusionIndex?.[lo] ?? 0;
    const dHi = p.diffusionIndex?.[hi] ?? dLo;
    const diffIdx = dLo * (1 - t) + dHi * t;

    map.setFeatureState(
      { source: SOURCE_ID, id: p.iso_n3 },
      { povertyRate: rate, diffusionIndex: diffIdx }
    );
  }
}

export function setPovertyVisibility(map, visible) {
  const vis = visible ? 'visible' : 'none';
  map.setLayoutProperty(FILL_LAYER, 'visibility', vis);
  map.setLayoutProperty(BORDER_LAYER, 'visibility', vis);
}

export { SOURCE_ID, FILL_LAYER };
