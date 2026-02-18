export const YEAR_MIN = 2025;
export const YEAR_MAX = 2100;
export const YEAR_STEP = 5;
export const ANIMATION_INTERVAL_MS = 800;

export const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
export const INITIAL_CENTER = [20, 15];
export const INITIAL_ZOOM = 2.1;
export const MIN_ZOOM = 1.5;
export const MAX_ZOOM = 10;

export const WORLD_TOPO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export const COLORS = {
  povertyLow:       '#1a5276',
  povertyMedLow:    '#2e86c1',
  povertyMedium:    '#85c1e9',
  povertyMedHigh:   '#d5dbdb',
  povertyHigh:      '#c4baa8',
  povertyNoData:    '#e8e4de',

  nodeCore:         '#1a5276',
  nodeRegional:     '#2e86c1',
  nodeEmerging:     '#5dade2',
  nodeHalo:         '#aed6f1',

  corridorStrong:   '#1a5276',
  corridorModerate: '#5dade2',
  corridorWeak:     '#aed6f1',

  countryBorder:    '#c8c3b8',
  background:       '#f7f5f2',
};

export const NODE_TYPES = {
  tech_hub:         { label: 'Technology Hub',    color: COLORS.nodeCore,     tier: 'core' },
  financial_center: { label: 'Financial Center',  color: COLORS.nodeCore,     tier: 'core' },
  port_hub:         { label: 'Port / Trade Hub',  color: COLORS.nodeRegional, tier: 'regional' },
  manufacturing:    { label: 'Manufacturing Hub',  color: COLORS.nodeRegional, tier: 'regional' },
  emerging_hub:     { label: 'Emerging Hub',       color: COLORS.nodeEmerging, tier: 'emerging' },
};

export const CORRIDOR_TYPES = {
  trade:          { label: 'Trade & Logistics',   dash: null },
  digital:        { label: 'Digital / Fiber',     dash: [2, 4] },
  infrastructure: { label: 'Infrastructure',      dash: [6, 3] },
  maritime:       { label: 'Maritime Route',      dash: null },
};

export const DRIVERS = ['infrastructure', 'digital', 'trade', 'institutional', 'human_capital'];
