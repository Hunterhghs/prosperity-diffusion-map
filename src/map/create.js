import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_STYLE, INITIAL_CENTER, INITIAL_ZOOM, MIN_ZOOM, MAX_ZOOM } from '../config.js';

/**
 * Create and return the MapLibre GL map instance.
 */
export function createMap(container) {
  const map = new maplibregl.Map({
    container,
    style: MAP_STYLE,
    center: INITIAL_CENTER,
    zoom: INITIAL_ZOOM,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    attributionControl: false,
    antialias: true,
    fadeDuration: 0,
  });

  map.addControl(
    new maplibregl.AttributionControl({ compact: true }),
    'bottom-right'
  );
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  return map;
}
