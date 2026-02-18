/**
 * Manages layer toggle and driver toggle checkboxes.
 * Calls back with the full current state on any change.
 */
export class ControlsManager {
  constructor(onLayerChange, onDriverChange) {
    this._onLayerChange = onLayerChange;
    this._onDriverChange = onDriverChange;

    this._layers = {
      poverty:      document.getElementById('layer-poverty'),
      diffusion:    document.getElementById('layer-diffusion'),
      connectivity: document.getElementById('layer-connectivity'),
      nodes:        document.getElementById('layer-nodes'),
    };

    this._drivers = {
      infrastructure:  document.getElementById('driver-infrastructure'),
      digital:         document.getElementById('driver-digital'),
      trade:           document.getElementById('driver-trade'),
      institutional:   document.getElementById('driver-institutional'),
      human_capital:   document.getElementById('driver-human-capital'),
    };

    this._bind();
  }

  _bind() {
    for (const [key, el] of Object.entries(this._layers)) {
      el.addEventListener('change', () => this._onLayerChange(this.getLayerState()));
    }
    for (const [key, el] of Object.entries(this._drivers)) {
      el.addEventListener('change', () => this._onDriverChange(this.getDriverState()));
    }
  }

  getLayerState() {
    const state = {};
    for (const [key, el] of Object.entries(this._layers)) {
      state[key] = el.checked;
    }
    return state;
  }

  getDriverState() {
    const active = new Set();
    for (const [key, el] of Object.entries(this._drivers)) {
      if (el.checked) active.add(key);
    }
    return active;
  }
}
