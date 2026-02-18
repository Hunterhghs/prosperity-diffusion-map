import { COLORS, CORRIDOR_TYPES, YEAR_MIN } from '../config.js';
import { interpolateTimeseries } from '../utils/interpolate.js';

const SOURCE_ID = 'corridors';
const LINE_LAYER = 'corridors-line';
const GLOW_LAYER = 'corridors-glow';

export function addConnectivityLayer(map, corridorsGeoJSON) {
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: corridorsGeoJSON,
  });

  map.addLayer({
    id: GLOW_LAYER,
    type: 'line',
    source: SOURCE_ID,
    paint: {
      'line-color': COLORS.corridorModerate,
      'line-width': ['get', '_width'],
      'line-opacity': ['*', ['get', '_opacity'], 0.3],
      'line-blur': 4,
    },
    layout: {
      'line-cap': 'round',
      'line-join': 'round',
    },
  });

  map.addLayer({
    id: LINE_LAYER,
    type: 'line',
    source: SOURCE_ID,
    paint: {
      'line-color': [
        'interpolate', ['linear'],
        ['get', '_strength'],
        0.0, COLORS.corridorWeak,
        0.5, COLORS.corridorModerate,
        0.8, COLORS.corridorStrong,
      ],
      'line-width': ['get', '_width'],
      'line-opacity': ['get', '_opacity'],
    },
    layout: {
      'line-cap': 'round',
      'line-join': 'round',
    },
  });
}

export function updateConnectivityLayer(map, corridorsGeoJSON, year, activeDrivers) {
  const updated = {
    ...corridorsGeoJSON,
    features: corridorsGeoJSON.features.map(f => {
      const props = f.properties;
      const activation = props.activationYear || YEAR_MIN;

      if (year < activation) {
        return { ...f, properties: { ...props, _width: 0, _opacity: 0, _strength: 0 } };
      }

      const strength = interpolateTimeseries(props.strength, year);
      const ramp = Math.min(1, (year - activation) / 10);

      const driverMatch = isCorridorMatchingDrivers(props.type, activeDrivers);
      const driverMult = driverMatch ? 1 : 0.15;

      const effectiveStrength = strength * ramp * driverMult;
      const width = 1 + effectiveStrength * 3;
      const opacity = Math.min(0.85, 0.15 + effectiveStrength * 0.7);

      return {
        ...f,
        properties: {
          ...props,
          _width: width,
          _opacity: opacity,
          _strength: effectiveStrength,
        },
      };
    }),
  };

  map.getSource(SOURCE_ID)?.setData(updated);
}

function isCorridorMatchingDrivers(corridorType, activeDrivers) {
  const mapping = {
    trade: 'trade',
    maritime: 'trade',
    digital: 'digital',
    infrastructure: 'infrastructure',
  };
  const driver = mapping[corridorType];
  return driver ? activeDrivers.has(driver) : true;
}

export function setConnectivityVisibility(map, visible) {
  const vis = visible ? 'visible' : 'none';
  map.setLayoutProperty(LINE_LAYER, 'visibility', vis);
  map.setLayoutProperty(GLOW_LAYER, 'visibility', vis);
}
