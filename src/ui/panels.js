const PANEL_CONTENT = {
  methodology: `
    <h2>Methodology</h2>
    <p><strong>Prosperity Diffusion</strong> refers to the structured transmission of innovation, infrastructure, capital, and institutional capacity from core growth hubs to lagging regions, fostering inclusive economic development through network connectivity.</p>

    <h3>Conceptual Framework</h3>
    <p>The model builds on spatial economics, new economic geography, and growth-pole theory. It posits that poverty reduction is not simply a function of national GDP growth, but depends on how productivity gains, technological capabilities, and institutional quality <em>diffuse</em> across geographic space — from metropolitan cores and export hubs into secondary cities, peri-urban belts, and rural hinterlands.</p>

    <h3>Diffusion Channels</h3>
    <ul>
      <li><strong>Infrastructure:</strong> Transport corridors, energy grids, and urban-rural linkages that lower transaction costs and connect producers to markets.</li>
      <li><strong>Digital Connectivity:</strong> Broadband, submarine cables, and mobile networks enabling knowledge transfer, financial inclusion, and remote service delivery.</li>
      <li><strong>Trade &amp; Logistics:</strong> Maritime routes, free-trade corridors, and supply-chain integration connecting regions to global value chains.</li>
      <li><strong>Institutional Capacity:</strong> Governance quality, regulatory frameworks, property rights, and anti-corruption measures that create a stable environment for investment.</li>
      <li><strong>Human Capital:</strong> Education systems, skills training, health infrastructure, and migration of talent that build local absorptive capacity.</li>
    </ul>

    <h3>Diffusion Index</h3>
    <p>The Diffusion Index (0–1) measures how well-connected a region is to global growth nodes and how effectively it absorbs transmitted productivity gains. It is computed as a weighted composite of the five driver scores, adjusted for spatial proximity to active growth nodes and corridor strength.</p>

    <h3>Poverty Rate Projections</h3>
    <p>Poverty headcount ratios (population below $2.15/day PPP) are projected forward from 2025 baselines using trajectory models that account for each region's diffusion index, driver composition, and historical convergence rates. Higher diffusion integration is associated with faster poverty reduction.</p>

    <h3>Limitations</h3>
    <p>This is a conceptual visualization using placeholder data. All projections are illustrative and should not be cited as forecasts. Replace the starter datasets with empirically calibrated inputs (World Bank, UN, SSP scenarios) for research use.</p>
  `,

  'data-sources': `
    <h2>Data Sources</h2>
    <p>The current dataset is a <strong>starter/placeholder</strong> designed to demonstrate the visualization framework. All values are illustrative and clearly marked for replacement.</p>

    <h3>Included Datasets</h3>
    <table class="data-table">
      <thead><tr><th>File</th><th>Description</th><th>Format</th></tr></thead>
      <tbody>
        <tr><td><code>growth-nodes.geojson</code></td><td>~40 growth nodes: metros, ports, tech hubs, industrial clusters with driver scores</td><td>GeoJSON FeatureCollection (Point)</td></tr>
        <tr><td><code>corridors.json</code></td><td>~50 connectivity corridors: trade, digital, infrastructure, maritime routes with time-varying strengths</td><td>JSON with source/target node references</td></tr>
        <tr><td><code>poverty-timeseries.json</code></td><td>~65 countries with poverty headcount ratios and diffusion index values at 5-year intervals (2025–2100)</td><td>JSON keyed by ISO alpha-3</td></tr>
      </tbody>
    </table>

    <h3>Suggested Real-World Replacements</h3>
    <ul>
      <li><strong>Poverty data:</strong> World Bank PovCalNet / Poverty and Inequality Platform (PIP), UN SDG indicators</li>
      <li><strong>Growth projections:</strong> Shared Socioeconomic Pathways (SSP) database, IMF World Economic Outlook</li>
      <li><strong>Trade flows:</strong> UN Comtrade, World Bank WITS, UNCTAD maritime trade data</li>
      <li><strong>Digital connectivity:</strong> ITU broadband statistics, TeleGeography submarine cable map</li>
      <li><strong>Infrastructure:</strong> World Bank Logistics Performance Index, African Development Bank corridor data</li>
      <li><strong>Institutional quality:</strong> Worldwide Governance Indicators (WGI), Transparency International CPI</li>
      <li><strong>Human capital:</strong> UN Human Development Index, World Bank Human Capital Index</li>
      <li><strong>Boundaries:</strong> Natural Earth (via <code>world-atlas</code> npm package), GADM for subnational</li>
    </ul>

    <h3>Data Schema</h3>
    <p>See <code>public/data/README.md</code> in the repository for field-level schema documentation and validation rules.</p>
  `,

  about: `
    <h2>About This Project</h2>
    <p><strong>Prosperity Diffusion: The Geography of Innovation-Led Poverty Reduction</strong> is an interactive visualization exploring how economic growth, technology, and institutional development spread from urban cores to underserved regions over the 21st century (2025–2100).</p>

    <h3>Purpose</h3>
    <p>The map is designed to make spatial economic dynamics tangible. It illustrates that poverty reduction depends not only on aggregate growth, but on <em>where</em> growth occurs and <em>how</em> it propagates through networks of trade, infrastructure, digital connectivity, and human capital. Regions that remain weakly integrated — due to poor infrastructure, institutional barriers, or geographic isolation — risk being left behind even as global prosperity rises.</p>

    <h3>Technology</h3>
    <ul>
      <li><strong>Mapping:</strong> MapLibre GL JS with CARTO Positron basemap</li>
      <li><strong>Build:</strong> Vite</li>
      <li><strong>Deployment:</strong> Cloudflare Pages (static site)</li>
      <li><strong>Boundaries:</strong> Natural Earth 110m via <code>world-atlas</code> / TopoJSON</li>
    </ul>

    <h3>Open Source</h3>
    <p>Source code and data files are available on <a href="https://github.com/Hunterhghs/prosperity-diffusion-map" target="_blank" rel="noopener">GitHub</a>. Contributions and data improvements are welcome.</p>

    <h3>Disclaimer</h3>
    <p>This is a conceptual tool using placeholder data. It is not an official forecast or policy recommendation. All projections are illustrative. For research use, replace the starter data with empirically validated sources.</p>
  `,
};

export function initPanels() {
  const overlay = document.getElementById('panel-overlay');
  const body = document.getElementById('panel-body');
  const closeBtn = overlay.querySelector('.panel-close');

  document.querySelectorAll('[data-panel]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.panel;
      const content = PANEL_CONTENT[key];
      if (!content) return;
      body.innerHTML = content;
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', closePanel);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePanel();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closePanel();
    }
  });

  function closePanel() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }
}
