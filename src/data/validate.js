const NODE_REQUIRED = ['id', 'name', 'type', 'weight', 'activationYear', 'drivers', 'region', 'country'];
const DRIVER_KEYS = ['infrastructure', 'digital', 'trade', 'institutional', 'human_capital'];
const CORRIDOR_REQUIRED = ['id', 'name', 'source', 'target', 'type', 'strength'];
const REGION_REQUIRED = ['name', 'iso_a3', 'iso_n3', 'values', 'diffusionIndex', 'keyDrivers'];

function warn(msg) {
  console.warn(`[data-validation] ${msg}`);
}

export function validateNodes(geojson) {
  if (!geojson?.features?.length) {
    warn('growth-nodes: no features found');
    return false;
  }
  let valid = true;
  for (const f of geojson.features) {
    const p = f.properties || {};
    for (const key of NODE_REQUIRED) {
      if (p[key] === undefined) {
        warn(`Node "${p.id || '?'}": missing field "${key}"`);
        valid = false;
      }
    }
    if (p.drivers) {
      for (const dk of DRIVER_KEYS) {
        if (typeof p.drivers[dk] !== 'number') {
          warn(`Node "${p.id}": missing driver score "${dk}"`);
          valid = false;
        }
      }
    }
    if (!f.geometry || f.geometry.type !== 'Point') {
      warn(`Node "${p.id}": invalid geometry`);
      valid = false;
    }
  }
  return valid;
}

export function validateCorridors(data, nodeIds) {
  if (!data?.corridors?.length) {
    warn('corridors: no corridors found');
    return false;
  }
  let valid = true;
  for (const c of data.corridors) {
    for (const key of CORRIDOR_REQUIRED) {
      if (c[key] === undefined) {
        warn(`Corridor "${c.id || '?'}": missing field "${key}"`);
        valid = false;
      }
    }
    if (nodeIds && c.source && !nodeIds.has(c.source)) {
      warn(`Corridor "${c.id}": source "${c.source}" not found in nodes`);
    }
    if (nodeIds && c.target && !nodeIds.has(c.target)) {
      warn(`Corridor "${c.id}": target "${c.target}" not found in nodes`);
    }
  }
  return valid;
}

export function validateTimeseries(data) {
  if (!data?.regions || !data?._metadata?.years) {
    warn('timeseries: missing regions or metadata.years');
    return false;
  }
  const expectedLen = data._metadata.years.length;
  let valid = true;
  for (const [code, region] of Object.entries(data.regions)) {
    for (const key of REGION_REQUIRED) {
      if (region[key] === undefined) {
        warn(`Region "${code}": missing field "${key}"`);
        valid = false;
      }
    }
    if (region.values && region.values.length !== expectedLen) {
      warn(`Region "${code}": values length ${region.values.length}, expected ${expectedLen}`);
      valid = false;
    }
    if (region.diffusionIndex && region.diffusionIndex.length !== expectedLen) {
      warn(`Region "${code}": diffusionIndex length mismatch`);
      valid = false;
    }
  }
  return valid;
}
