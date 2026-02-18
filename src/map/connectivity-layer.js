import { COLORS, CORRIDOR_TYPES, YEAR_MIN } from '../config.js';
import { interpolateTimeseries } from '../utils/interpolate.js';

const SOURCE_ID = 'corridors';
const LINE_LAYER = 'corridors-line';

export function addConnectivityLayer(map, corridorsGeoJSON) {
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: corridorsGeoJSON,
  });

  map.addLayer({
    id: LINE_LAYER,
    type: 'line',
    source: SOURCE_ID,
    paint: {
      'line-color': [
        'interpolate', ['linear'],
        ['coalesce', ['get', '_strength'], 0],
        0.0, COLORS.corridorWeak,
        0.4, COLORS.corridorModerate,
        0.7, COLORS.corridorStrong,
      ],
      'line-width': [
        'interpolate', ['linear'], ['zoom'],
        1.5, ['*', ['coalesce', ['get', '_width'], 0], 0.25],
        3,   ['*', ['coalesce', ['get', '_width'], 0], 0.5],
        5,   ['coalesce', ['get', '_width'], 0],
        8,   ['*', ['coalesce', ['get', '_width'], 0], 2],
      ],
      'line-opacity': [
        'interpolate', ['linear'], ['zoom'],
        1.5, ['*', ['coalesce', ['get', '_opacity'], 0], 0.3],
        3,   ['*', ['coalesce', ['get', '_opacity'], 0], 0.5],
        5,   ['coalesce', ['get', '_opacity'], 0],
        8,   ['*', ['coalesce', ['get', '_opacity'], 0], 1.5],
      ],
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
      const width = 0.6 + effectiveStrength * 1.4;
      const opacity = Math.min(0.4, 0.06 + effectiveStrength * 0.35);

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
}
