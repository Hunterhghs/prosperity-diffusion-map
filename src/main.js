import './styles/index.css';
import { createMap } from './map/create.js';
import { loadAllData } from './data/loader.js';
import { addPovertyLayer, updatePovertyLayer, setPovertyVisibility, FILL_LAYER, SOURCE_ID as COUNTRIES_SOURCE } from './map/poverty-layer.js';
import { addNodesLayer, updateNodesLayer, setNodesVisibility, DOT_LAYER } from './map/nodes-layer.js';
import { addDiffusionLayer, updateDiffusionLayer, setDiffusionVisibility } from './map/diffusion-layer.js';
import { addConnectivityLayer, updateConnectivityLayer, setConnectivityVisibility } from './map/connectivity-layer.js';
import { TimelineController } from './ui/timeline.js';
import { ControlsManager } from './ui/controls.js';
import { showCountryTooltip, showNodeTooltip, hideTooltip } from './ui/tooltip.js';
import { initPanels } from './ui/panels.js';
import { YEAR_MIN } from './config.js';

let map;
let data;
let timeline;
let controls;
let activeDrivers = new Set(['infrastructure', 'digital', 'trade', 'institutional', 'human_capital']);

async function init() {
  const loadingEl = document.getElementById('loading');

  try {
    map = createMap('map-container');
    initPanels();

    data = await loadAllData();

    await new Promise((resolve) => {
      if (map.loaded()) resolve();
      else map.on('load', resolve);
    });

    addLayers();
    updateAllLayers(YEAR_MIN);
    setupInteractions();

    timeline = new TimelineController((year) => updateAllLayers(year));
    controls = new ControlsManager(onLayerToggle, onDriverToggle);

    loadingEl.classList.add('hidden');
    setTimeout(() => loadingEl.remove(), 500);
  } catch (err) {
    console.error('Failed to initialize:', err);
    loadingEl.querySelector('p').textContent = 'Failed to load map data. Please refresh.';
    loadingEl.querySelector('.loading-spinner')?.remove();
  }
}

function addLayers() {
  addPovertyLayer(map, data.countries);
  addConnectivityLayer(map, data.corridors);
  addNodesLayer(map, data.nodes);
  addDiffusionLayer(map, data.nodes);
}

function updateAllLayers(year) {
  updatePovertyLayer(map, data.countries, data.timeseries, year);
  updateNodesLayer(map, data.nodes, year);
  updateDiffusionLayer(map, data.nodes, year);
  updateConnectivityLayer(map, data.corridors, year, activeDrivers);
}

function onLayerToggle(state) {
  setPovertyVisibility(map, state.poverty);
  setDiffusionVisibility(map, state.diffusion);
  setConnectivityVisibility(map, state.connectivity);
  setNodesVisibility(map, state.nodes);
}

function onDriverToggle(drivers) {
  activeDrivers = drivers;
  updateConnectivityLayer(map, data.corridors, timeline.year, activeDrivers);
}

function setupInteractions() {
  map.on('mousemove', FILL_LAYER, (e) => {
    if (e.features?.length) {
      map.getCanvas().style.cursor = 'pointer';
      showCountryTooltip(e, e.features[0], timeline?.year || YEAR_MIN);
    }
  });

  map.on('mouseleave', FILL_LAYER, () => {
    map.getCanvas().style.cursor = '';
    hideTooltip();
  });

  map.on('mousemove', DOT_LAYER, (e) => {
    if (e.features?.length) {
      map.getCanvas().style.cursor = 'pointer';
      showNodeTooltip(e, e.features[0]);
    }
  });

  map.on('mouseleave', DOT_LAYER, () => {
    map.getCanvas().style.cursor = '';
    hideTooltip();
  });
}

init();
