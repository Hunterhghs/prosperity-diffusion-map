import { YEAR_MIN, YEAR_STEP } from '../config.js';

const tooltipEl = () => document.getElementById('tooltip');

export function showCountryTooltip(e, feature, year) {
  const el = tooltipEl();
  if (!el) return;

  const p = feature.properties;
  if (!p._matched) {
    el.style.display = 'none';
    return;
  }

  const yearIdx = (year - YEAR_MIN) / YEAR_STEP;
  const lo = Math.floor(yearIdx);
  const t = yearIdx - lo;

  const values = typeof p.values === 'string' ? JSON.parse(p.values) : p.values;
  const diffIdx = typeof p.diffusionIndex === 'string' ? JSON.parse(p.diffusionIndex) : p.diffusionIndex;
  const drivers = typeof p.keyDrivers === 'string' ? JSON.parse(p.keyDrivers) : p.keyDrivers;

  const rate = values ? lerp(values[lo], values[lo + 1], t) : null;
  const diff = diffIdx ? lerp(diffIdx[lo], diffIdx[lo + 1], t) : null;

  const driverLabels = {
    infrastructure: 'Infrastructure',
    digital: 'Digital',
    trade: 'Trade & Logistics',
    institutional: 'Institutional',
    human_capital: 'Human Capital',
  };

  el.innerHTML = `
    <div class="tooltip-title">${p.name || 'Unknown'}</div>
    <div class="tooltip-year">Year: ${year}</div>
    ${rate !== null ? `<div class="tooltip-row">Poverty Rate: <strong>${(rate * 100).toFixed(1)}%</strong></div>` : ''}
    ${diff !== null ? `<div class="tooltip-row">Diffusion Index: <strong>${diff.toFixed(2)}</strong></div>` : ''}
    ${drivers ? `<div class="tooltip-drivers">Key Drivers: ${(Array.isArray(drivers) ? drivers : []).map(d => driverLabels[d] || d).join(', ')}</div>` : ''}
  `;

  positionTooltip(el, e.point);
  el.style.display = 'block';
  el.setAttribute('aria-hidden', 'false');
}

export function showNodeTooltip(e, feature) {
  const el = tooltipEl();
  if (!el) return;

  const p = feature.properties;
  const drivers = typeof p.drivers === 'string' ? JSON.parse(p.drivers) : p.drivers;

  const typeLabels = {
    tech_hub: 'Technology Hub',
    financial_center: 'Financial Center',
    port_hub: 'Port / Trade Hub',
    manufacturing: 'Manufacturing Hub',
    emerging_hub: 'Emerging Hub',
  };

  el.innerHTML = `
    <div class="tooltip-title">${p.name}</div>
    <div class="tooltip-row">${typeLabels[p.type] || p.type}</div>
    <div class="tooltip-row">Weight: <strong>${p.weight?.toFixed(2)}</strong></div>
    <div class="tooltip-row">Active from: <strong>${p.activationYear}</strong></div>
    ${drivers ? `
      <div class="tooltip-drivers-grid">
        ${Object.entries(drivers).map(([k, v]) =>
          `<span class="driver-bar"><span class="driver-name">${k.replace('_', ' ')}</span><span class="driver-fill" style="width:${v * 100}%"></span></span>`
        ).join('')}
      </div>
    ` : ''}
  `;

  positionTooltip(el, e.point);
  el.style.display = 'block';
  el.setAttribute('aria-hidden', 'false');
}

export function hideTooltip() {
  const el = tooltipEl();
  if (el) {
    el.style.display = 'none';
    el.setAttribute('aria-hidden', 'true');
  }
}

function positionTooltip(el, point) {
  const pad = 12;
  const mapW = window.innerWidth;
  const mapH = window.innerHeight;

  let x = point.x + pad;
  let y = point.y + pad;

  if (x + 260 > mapW) x = point.x - 260 - pad;
  if (y + 200 > mapH) y = point.y - 200 - pad;

  el.style.left = `${Math.max(0, x)}px`;
  el.style.top = `${Math.max(0, y)}px`;
}

function lerp(a, b, t) {
  if (a == null) return b ?? 0;
  if (b == null) return a;
  return a * (1 - t) + b * t;
}
