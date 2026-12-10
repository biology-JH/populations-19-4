import {
  glossary,
  phases,
  quizQuestions,
  starterFeedback,
  levelInfo,
  labPresets,
  phaseNotes
} from './data.js';
import {
  escapeHTML,
  clamp,
  formatNumber,
  countUp,
  prefersReducedMotion,
  revealOnScroll,
  launchConfetti
} from './ui.js';

/* ------------------------------------------------------------------ */
/* Widget mounting                                                     */
/* ------------------------------------------------------------------ */

export function mountWidgets() {
  document.querySelectorAll('[data-widget]').forEach((host) => {
    switch (host.dataset.widget) {
      case 'factor-balance':
        mountFactorBalance(host);
        break;
      case 'curve-explorer':
        mountCurveExplorer(host);
        break;
      case 'yeast-gradient':
        mountYeastGradient(host);
        break;
      case 'phase-tabs':
        mountPhaseTabs(host);
        break;
      default:
        break;
    }
  });
}

/* ------------------------------------------------------------------ */
/* 1 · Four-factor balance                                             */
/* ------------------------------------------------------------------ */

function factorRow(id, label, value) {
  return `<div class="factor-row">
    <label for="factor-${id}">${label}</label>
    <input id="factor-${id}" type="range" min="0" max="100" step="1" value="${value}" data-factor="${id}" />
    <output for="factor-${id}" data-output="${id}">${value}</output>
  </div>`;
}

function mountFactorBalance(host) {
  host.innerHTML = `<div class="factor-lab">
    <div class="factor-controls">
      ${factorRow('food', 'Food supply', 70)}
      ${factorRow('competition', 'Competition', 30)}
      ${factorRow('predation', 'Predation', 20)}
      ${factorRow('disease', 'Disease', 10)}
    </div>
    <div>
      <div class="factor-readout">
        <div class="rate-bar birth"><span>Birth rate</span><div class="bar"><i data-birth-bar></i></div><strong data-birth>18.0</strong></div>
        <div class="rate-bar death"><span>Death rate</span><div class="bar"><i data-death-bar></i></div><strong data-death>10.4</strong></div>
        <p class="net-verdict growing" data-verdict>Population is growing</p>
      </div>
      <div class="factor-trend">
        <svg viewBox="0 0 420 135" role="img" aria-label="A small trend line showing whether the population is rising or falling">
          <line x1="20" y1="112" x2="400" y2="112" stroke="#d7dfd3" stroke-width="1.5" stroke-dasharray="4 6" />
          <path class="factor-trend-line" data-trend d="M20,112 C120,106 280,98 400,88" />
          <text x="20" y="128" fill="#49645c" font-family="DM Sans, Arial" font-size="11" font-weight="600">time →</text>
        </svg>
      </div>
      <p class="model-note">Simplified model: more food raises the birth rate; competition, predation and disease raise the death rate.</p>
    </div>
  </div>`;

  const inputs = [...host.querySelectorAll('input[type="range"]')];
  const birthBar = host.querySelector('[data-birth-bar]');
  const deathBar = host.querySelector('[data-death-bar]');
  const birthValue = host.querySelector('[data-birth]');
  const deathValue = host.querySelector('[data-death]');
  const verdict = host.querySelector('[data-verdict]');
  const trend = host.querySelector('[data-trend]');

  const update = () => {
    const values = {};
    inputs.forEach((input) => {
      values[input.dataset.factor] = Number(input.value);
      host.querySelector(`[data-output="${input.dataset.factor}"]`).textContent = input.value;
    });
    const birth = clamp(6 + values.food * 0.18 - values.competition * 0.02 - values.disease * 0.01, 2, 30);
    const death = clamp(3 + values.competition * 0.08 + values.predation * 0.11 + values.disease * 0.1 + (100 - values.food) * 0.06, 2, 30);
    const net = birth - death;
    birthBar.style.width = `${(birth / 30) * 100}%`;
    deathBar.style.width = `${(death / 30) * 100}%`;
    birthValue.textContent = birth.toFixed(1);
    deathValue.textContent = death.toFixed(1);
    let label = 'Birth rate ≈ death rate · stable';
    let className = 'stable';
    if (net > 1) {
      label = 'Population is growing';
      className = 'growing';
    } else if (net < -1) {
      label = 'Population is declining';
      className = 'declining';
    }
    verdict.textContent = label;
    verdict.className = `net-verdict ${className}`;
    const endY = clamp(112 - net * 3.2, 16, 120);
    const midY = clamp(112 - net * 2.1, 16, 120);
    trend.setAttribute('d', `M20,112 C110,${midY} 270,${clamp(112 - net * 2.7, 16, 120)} 400,${endY}`);
    trend.style.stroke = net < -1 ? '#bd624e' : net > 1 ? '#285748' : '#b78a45';
  };

  inputs.forEach((input) => input.addEventListener('input', update));
  update();
}

/* ------------------------------------------------------------------ */
/* 2 · Sigmoid curve explorer                                          */
/* ------------------------------------------------------------------ */

const CURVE_PATH = 'M70,368 C110,367 150,364 220,352 C290,340 300,130 400,95 C460,74 530,88 590,105 C650,122 690,190 720,320';
const CURVE_BANDS = {
  lag: { x: 70, w: 150 },
  exponential: { x: 220, w: 210 },
  stationary: { x: 430, w: 160 },
  death: { x: 590, w: 130 }
};

function pointAtX(path, targetX) {
  const total = path.getTotalLength();
  let best = { x: 0, y: 0, distance: Infinity };
  for (let i = 0; i <= 600; i += 1) {
    const point = path.getPointAtLength((i / 600) * total);
    const distance = Math.abs(point.x - targetX);
    if (distance < best.distance) best = { x: point.x, y: point.y, distance };
  }
  return best;
}

function mountCurveExplorer(host) {
  const keys = ['lag', 'exponential', 'stationary', 'death'];
  host.innerHTML = `<div class="curve-explorer">
    <div class="curve-tabs" role="tablist" aria-label="Sigmoid curve phases">
      ${keys.map((key) => `<button class="curve-tab${key === 'lag' ? ' is-active' : ''}" type="button" data-phase="${key}" role="tab" aria-selected="${key === 'lag'}">${phases[key].short}</button>`).join('')}
    </div>
    <div class="curve-chart">
      <svg viewBox="0 0 760 430" role="img" aria-label="Sigmoid population growth curve with four phases">
        <g>
          ${[0, 1, 2, 3, 4].map((i) => `<line class="curve-grid" x1="70" y1="${370 - i * 82.5}" x2="720" y2="${370 - i * 82.5}" />`).join('')}
          <line class="curve-axis" x1="70" y1="370" x2="720" y2="370" />
          <line class="curve-axis" x1="70" y1="40" x2="70" y2="370" />
          <text x="18" y="210" class="curve-phase-label" transform="rotate(-90 18 210)" text-anchor="middle">Population size</text>
          <text x="395" y="420" class="curve-phase-label" text-anchor="middle">Time</text>
          ${keys.map((key) => `<rect class="phase-band" data-band="${key}" x="${CURVE_BANDS[key].x}" y="40" width="${CURVE_BANDS[key].w}" height="330" />`).join('')}
          ${keys.map((key) => `<text x="${CURVE_BANDS[key].x + CURVE_BANDS[key].w / 2}" y="28" class="curve-phase-label curve-band-label" text-anchor="middle">${phases[key].short}</text>`).join('')}
          <path class="curve-line" d="${CURVE_PATH}" />
          <circle class="curve-marker" cx="140" cy="366" r="7" />
        </g>
      </svg>
    </div>
    <div class="curve-info" data-curve-info aria-live="polite"></div>
    <div class="curve-actions">
      <button class="action-button" type="button" data-curve-play>Play the growth curve</button>
      <span class="curve-hint">Sketch of a population in an environment with limited resources.</span>
    </div>
  </div>`;

  const path = host.querySelector('.curve-line');
  const marker = host.querySelector('.curve-marker');
  const tabs = [...host.querySelectorAll('.curve-tab')];
  const bands = [...host.querySelectorAll('.phase-band')];
  const info = host.querySelector('[data-curve-info]');
  const playButton = host.querySelector('[data-curve-play]');
  let currentKey = '';
  let playing = false;
  let frame = 0;

  const activate = (key, moveMarker = true) => {
    if (key === currentKey && !moveMarker) return;
    currentKey = key;
    tabs.forEach((tab) => {
      const active = tab.dataset.phase === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    bands.forEach((band) => band.classList.toggle('is-active', band.dataset.band === key));
    if (moveMarker) {
      const point = pointAtX(path, CURVE_BANDS[key].x + CURVE_BANDS[key].w / 2);
      marker.setAttribute('cx', point.x);
      marker.setAttribute('cy', point.y);
    }
    const phase = phases[key];
    info.style.borderLeftColor = phase.color;
    info.innerHTML = `<p><strong>${phase.name} · ${phase.zh}</strong></p>
      <p>${phase.explanation}</p>
      <p><strong>Births:</strong> ${phase.birth}</p>
      <p><strong>Deaths:</strong> ${phase.death}</p>
      <div class="factor-chips">${phase.factors.map((factor) => `<span class="factor-chip">${factor}</span>`).join('')}</div>`;
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(frame);
      playButton.textContent = 'Play the growth curve';
    }
    activate(tab.dataset.phase);
  }));
  bands.forEach((band) => band.addEventListener('click', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(frame);
      playButton.textContent = 'Play the growth curve';
    }
    activate(band.dataset.band);
  }));

  playButton.addEventListener('click', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(frame);
      playButton.textContent = 'Play the growth curve';
      return;
    }
    playing = true;
    playButton.textContent = 'Pause';
    const total = path.getTotalLength();
    const duration = prefersReducedMotion() ? 0 : 8200;
    const started = performance.now();
    const tick = (now) => {
      const progress = duration ? Math.min(1, (now - started) / duration) : 1;
      const point = path.getPointAtLength(total * progress);
      marker.setAttribute('cx', point.x);
      marker.setAttribute('cy', point.y);
      const key = point.x < 220 ? 'lag' : point.x < 430 ? 'exponential' : point.x < 590 ? 'stationary' : 'death';
      activate(key, false);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        playing = false;
        playButton.textContent = 'Play again';
      }
    };
    frame = requestAnimationFrame(tick);
  });

  activate('lag');
}

/* ------------------------------------------------------------------ */
/* 3 · Yeast gradient reader                                           */
/* ------------------------------------------------------------------ */

const YEAST = {
  times: [0, 12, 24, 36, 48],
  populations: [10, 160, 1280, 2400, 1800]
};

function mountYeastGradient(host) {
  const W = 760;
  const H = 430;
  const left = 76;
  const right = 28;
  const top = 36;
  const bottom = 52;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const maxT = 48;
  const maxP = 2600;
  const X = (t) => left + (t / maxT) * plotW;
  const Y = (p) => top + plotH - (p / maxP) * plotH;
  const points = YEAST.times.map((t, i) => `${X(t)},${Y(YEAST.populations[i])}`).join(' ');

  host.innerHTML = `<div class="gradient-lab">
    <div class="gradient-chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Yeast population graph with a movable tangent">
        ${[0, 800, 1600, 2400].map((value) => `<line class="chart-grid" x1="${left}" y1="${Y(value)}" x2="${W - right}" y2="${Y(value)}" /><text x="${left - 10}" y="${Y(value) + 4}" class="chart-label" text-anchor="end">${formatNumber(value)}</text>`).join('')}
        ${YEAST.times.map((time) => `<line class="chart-grid" x1="${X(time)}" y1="${top}" x2="${X(time)}" y2="${H - bottom}" /><text x="${X(time)}" y="${H - bottom + 22}" class="chart-label" text-anchor="middle">${time}</text>`).join('')}
        <line class="chart-axis" x1="${left}" y1="${H - bottom}" x2="${W - right}" y2="${H - bottom}" />
        <line class="chart-axis" x1="${left}" y1="${top}" x2="${left}" y2="${H - bottom}" />
        <text x="18" y="${top + plotH / 2}" class="chart-label" transform="rotate(-90 18 ${top + plotH / 2})" text-anchor="middle">Cells per ml</text>
        <text x="${left + plotW / 2}" y="${H - 8}" class="chart-label" text-anchor="middle">Time (hours)</text>
        <polyline class="yeast-line" points="${points}" />
        <line class="yeast-tangent" data-tangent x1="0" y1="0" x2="0" y2="0" />
        ${YEAST.times.map((time, i) => `<circle class="yeast-point" data-point="${time}" cx="${X(time)}" cy="${Y(YEAST.populations[i])}" r="6" />`).join('')}
        <circle class="yeast-marker" data-marker cx="${X(36)}" cy="${Y(2400)}" r="8" />
      </svg>
    </div>
    <div class="gradient-controls">
      <label>Time <span data-time-label>36 h</span><input type="range" data-yeast-time min="0" max="48" step="1" value="36" /></label>
      <div class="gradient-readout" data-gradient-readout aria-live="polite"></div>
      <div class="gradient-buttons">
        <button class="action-button" type="button" data-range="36">Check 36 → 48 h</button>
        <button class="action-button action-button-ghost" type="button" data-range="0">Check 0 → 12 h</button>
      </div>
    </div>
  </div>`;

  const slider = host.querySelector('[data-yeast-time]');
  const marker = host.querySelector('[data-marker]');
  const tangent = host.querySelector('[data-tangent]');
  const readout = host.querySelector('[data-gradient-readout]');
  const timeLabel = host.querySelector('[data-time-label]');
  const pointCircles = [...host.querySelectorAll('.yeast-point')];

  const render = (time) => {
    const t = Number(time);
    let index = YEAST.times.length - 2;
    for (let i = 0; i < YEAST.times.length - 1; i += 1) {
      if (t >= YEAST.times[i] && t < YEAST.times[i + 1]) {
        index = i;
        break;
      }
    }
    if (t >= 48) index = YEAST.times.length - 2;
    const t1 = YEAST.times[index];
    const t2 = YEAST.times[index + 1];
    const p1 = YEAST.populations[index];
    const p2 = YEAST.populations[index + 1];
    const population = p1 + ((p2 - p1) * (t - t1)) / (t2 - t1);
    const gradient = (p2 - p1) / (t2 - t1);
    const cx = X(t);
    const cy = Y(population);
    const pixelSlope = -((gradient / maxP) * plotH) / (plotW / maxT);
    const dx = 58;
    marker.setAttribute('cx', cx);
    marker.setAttribute('cy', cy);
    tangent.setAttribute('x1', cx - dx);
    tangent.setAttribute('y1', cy - pixelSlope * dx);
    tangent.setAttribute('x2', cx + dx);
    tangent.setAttribute('y2', cy + pixelSlope * dx);
    timeLabel.textContent = `${t} h`;
    pointCircles.forEach((circle) => circle.classList.toggle('is-active', Number(circle.dataset.point) === t));
    const change = p2 - p1;
    const direction = gradient > 0 ? 'rising' : gradient < 0 ? 'falling' : 'stable';
    readout.innerHTML = `<p><strong>At ${t} h:</strong> ${formatNumber(Math.round(population))} cells/ml</p>
      <p><strong>Segment ${t1} → ${t2} h:</strong> change = ${change > 0 ? '+' : ''}${formatNumber(change)} cells/ml</p>
      <p><strong>Rate:</strong> ${gradient > 0 ? '+' : ''}${gradient.toFixed(1)} cells/ml per hour</p>
      <p>The population is <strong>${direction}</strong>. The gradient of the line is the rate of change.</p>`;
  };

  slider.addEventListener('input', () => render(slider.value));
  host.querySelectorAll('[data-range]').forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.dataset.range === '36' ? 36 : 0;
      slider.value = String(value);
      render(value);
    });
  });
  render(36);
}

/* ------------------------------------------------------------------ */
/* 4 · Extended phase tabs                                             */
/* ------------------------------------------------------------------ */

function mountPhaseTabs(host) {
  const keys = ['lag', 'exponential', 'stationary', 'death'];
  host.innerHTML = `<div class="phase-tabs">
    <div class="phase-tab-buttons" role="tablist" aria-label="Explain each phase">
      ${keys.map((key) => `<button class="phase-tab${key === 'lag' ? ' is-active' : ''}" type="button" data-phase="${key}" role="tab" aria-selected="${key === 'lag'}">${phases[key].short}</button>`).join('')}
    </div>
    <div class="phase-body">
      <div class="phase-panel" data-phase-panel aria-live="polite"></div>
      <div class="phase-chart">
        <svg viewBox="0 0 440 280" role="img" aria-label="Birth rate and death rate curves">
          <line class="chart-axis" x1="40" y1="230" x2="400" y2="230" />
          <line class="chart-axis" x1="40" y1="30" x2="40" y2="230" />
          <text x="20" y="140" class="phase-chart-label" transform="rotate(-90 20 140)" text-anchor="middle">Rate</text>
          <text x="220" y="270" class="phase-chart-label" text-anchor="middle">Population density / time</text>
          <rect class="phase-band-chart" data-phase-band x="40" y="30" width="80" height="200" />
          <path d="M40,55 C140,65 240,110 400,200" fill="none" stroke="#285748" stroke-width="4" stroke-linecap="round" />
          <path d="M40,205 C140,195 240,140 400,50" fill="none" stroke="#bd624e" stroke-width="4" stroke-linecap="round" />
          <text x="312" y="198" class="phase-chart-label" fill="#285748">Birth rate</text>
          <text x="312" y="76" class="phase-chart-label" fill="#bd624e">Death rate</text>
          <line data-phase-marker x1="120" y1="30" x2="120" y2="230" stroke="#d6aa5c" stroke-width="3" stroke-dasharray="6 5" />
        </svg>
      </div>
    </div>
  </div>`;

  const tabs = [...host.querySelectorAll('.phase-tab')];
  const panel = host.querySelector('[data-phase-panel]');
  const band = host.querySelector('[data-phase-band]');
  const marker = host.querySelector('[data-phase-marker]');

  const select = (key) => {
    const phase = phases[key];
    tabs.forEach((tab) => {
      const active = tab.dataset.phase === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    const x = 40 + (phase.chart.marker / 100) * 360;
    band.setAttribute('x', String(Math.max(40, x - 40)));
    band.setAttribute('width', '80');
    marker.setAttribute('x1', String(x));
    marker.setAttribute('x2', String(x));
    panel.innerHTML = `<h4>${phase.name} · ${phase.zh}</h4>
      <p>${phase.explanation}</p>
      <p><strong>Birth rate:</strong> ${phase.birth}</p>
      <p><strong>Death rate:</strong> ${phase.death}</p>
      <div class="factor-chips">${phase.factors.map((factor) => `<span class="factor-chip">${factor}</span>`).join('')}</div>
      <p class="phase-fieldnote"><strong>Field note:</strong> ${phase.fieldNote}</p>`;
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab.dataset.phase)));
  select('lag');
}

/* ------------------------------------------------------------------ */
/* 5 · Starter poll                                                    */
/* ------------------------------------------------------------------ */

export function initStarter() {
  const poll = document.getElementById('starter-poll');
  if (!poll) return;
  const feedback = document.getElementById('starter-feedback');
  const curve = document.getElementById('starter-curve');
  poll.querySelectorAll('.poll-option').forEach((button) => {
    button.addEventListener('click', () => {
      poll.querySelectorAll('.poll-option').forEach((option) => option.classList.remove('is-selected'));
      button.classList.add('is-selected');
      const result = starterFeedback[button.dataset.choice];
      feedback.innerHTML = `<p><strong>${result.title}</strong> ${result.text}</p>`;
      curve.setAttribute('d', result.path);
      curve.classList.add('is-active');
      curve.classList.remove('is-drawn');
      void curve.getBoundingClientRect();
      curve.classList.add('is-drawn');
    });
  });
}

/* ------------------------------------------------------------------ */
/* 6 · Flip-card glossary                                              */
/* ------------------------------------------------------------------ */

export function initGlossary() {
  const grid = document.getElementById('term-grid');
  if (!grid) return;
  grid.innerHTML = glossary.map((term) => `<button class="term-card" type="button" aria-pressed="false" aria-label="${escapeHTML(term.en)} · ${escapeHTML(term.zh)} · reveal meaning">
    <span class="term-inner">
      <span class="term-face term-front">
        <span class="term-en">${escapeHTML(term.en)}</span>
        <span class="term-zh" lang="zh-Hant">${escapeHTML(term.zh)}</span>
        <span class="term-hint">${term.supporting ? 'Supporting term · tap for meaning' : 'Tap for the meaning'}</span>
      </span>
      <span class="term-face term-back">
        <span class="term-def">${escapeHTML(term.def)}</span>
        <span class="term-example">e.g. ${escapeHTML(term.example)}</span>
      </span>
    </span>
  </button>`).join('');

  const cards = [...grid.querySelectorAll('.term-card')];
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
  });

  const flipAll = document.getElementById('flip-all-terms');
  let allFlipped = false;
  flipAll.addEventListener('click', () => {
    allFlipped = !allFlipped;
    cards.forEach((card) => {
      card.classList.toggle('is-flipped', allFlipped);
      card.setAttribute('aria-pressed', String(allFlipped));
    });
    flipAll.textContent = allFlipped ? 'Show the terms' : 'Flip all cards';
  });
}

/* ------------------------------------------------------------------ */
/* 7 · Levels of organisation explorer                                 */
/* ------------------------------------------------------------------ */

export function initOrganisation() {
  const scene = document.getElementById('organisation-scene');
  const info = document.getElementById('level-info');
  if (!scene || !info) return;
  const tabs = [...document.querySelectorAll('.level-tab')];

  const select = (level) => {
    scene.dataset.level = level;
    tabs.forEach((tab) => {
      const active = tab.dataset.level === level;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    const data = levelInfo[level];
    info.innerHTML = `<p class="level-kicker">${data.kicker}</p>
      <p class="level-definition">${data.definition}</p>
      <p class="level-detail">${data.detail}</p>`;
    const target = scene.querySelector(`.scene-${level}`);
    if (target && scene.scrollWidth > scene.clientWidth + 4) {
      const sceneRect = scene.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const delta = (targetRect.left + targetRect.width / 2) - (sceneRect.left + sceneRect.width / 2);
      scene.scrollTo({
        left: level === 'ecosystem' || level === 'community' ? 0 : scene.scrollLeft + delta,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab.dataset.level)));
  scene.querySelectorAll('.scene-level').forEach((group) => {
    group.addEventListener('click', (event) => {
      event.stopPropagation();
      const level = ['species', 'population', 'community', 'ecosystem'].find((key) => group.classList.contains(`scene-${key}`));
      if (level) select(level);
    });
  });
  select('species');
}

/* ------------------------------------------------------------------ */
/* 8 · Population balance calculator                                   */
/* ------------------------------------------------------------------ */

export function initBalance() {
  const button = document.getElementById('pop-calc');
  if (!button) return;
  const ids = ['pop-start', 'pop-births', 'pop-deaths', 'pop-immigration', 'pop-emigration'];
  const result = document.getElementById('balance-result');

  const read = () => {
    const values = {};
    ids.forEach((id) => {
      const input = document.getElementById(id);
      values[id] = Math.max(0, Number(input.value) || 0);
    });
    return values;
  };

  const render = () => {
    const values = read();
    const start = values['pop-start'];
    const gains = values['pop-births'] + values['pop-immigration'];
    const losses = values['pop-deaths'] + values['pop-emigration'];
    const net = gains - losses;
    const final = Math.max(0, start + net);
    const percent = start > 0 ? (net / start) * 100 : 0;
    const max = Math.max(gains, losses, 1);
    const signed = (value) => `${value >= 0 ? '+' : ''}${formatNumber(Math.round(value))}`;
    const percentFormat = (value) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
    const verdictClass = net > 0 ? 'positive' : net < 0 ? 'negative' : 'stable';
    const verdictText = net > 0
      ? `Growing · gains exceed losses by ${formatNumber(net)} individuals.`
      : net < 0
        ? `Shrinking · losses exceed gains by ${formatNumber(Math.abs(net))} individuals.`
        : 'Stable · gains and losses balance.';

    result.innerHTML = `<div class="balance-summary">
        <div><span>Net change</span><strong class="${net < 0 ? 'negative' : ''}" data-count="${net}" data-format="signed">${signed(net)}</strong></div>
        <div><span>Final population</span><strong data-count="${final}" data-format="number">${formatNumber(final)}</strong></div>
        <div><span>Change from start</span><strong class="${net < 0 ? 'negative' : ''}" data-count="${percent}" data-format="percent">${percentFormat(percent)}</strong></div>
      </div>
      <div class="balance-flow">
        <div class="flow-card"><span>Gains · births + immigration</span><strong>${formatNumber(gains)}</strong><div class="flow-bar"><i style="width:${(gains / max) * 100}%"></i></div></div>
        <div class="flow-card loss"><span>Losses · deaths + emigration</span><strong>${formatNumber(losses)}</strong><div class="flow-bar"><i style="width:${(losses / max) * 100}%"></i></div></div>
      </div>
      <p class="balance-verdict ${verdictClass}">${verdictText}</p>
    `;

    result.querySelectorAll('[data-count]').forEach((element) => {
      const target = Number(element.dataset.count);
      const formatter = element.dataset.format === 'signed'
        ? signed
        : element.dataset.format === 'percent'
          ? percentFormat
          : formatNumber;
      countUp(element, target, 600, formatter);
    });
  };

  button.addEventListener('click', render);
  document.getElementById('pop-reset').addEventListener('click', () => {
    const birds = { 'pop-start': 5000, 'pop-births': 850, 'pop-deaths': 620, 'pop-immigration': 110, 'pop-emigration': 40 };
    Object.entries(birds).forEach(([id, value]) => { document.getElementById(id).value = String(value); });
    render();
  });
  ids.forEach((id) => document.getElementById(id).addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      render();
    }
  }));
  render();
}

/* ------------------------------------------------------------------ */
/* 9 · Extended starter sorting activity                               */
/* ------------------------------------------------------------------ */

export function initSorting() {
  const activity = document.getElementById('sort-activity');
  if (!activity) return;
  const chips = [...activity.querySelectorAll('.sort-chip')];
  const buckets = [...activity.querySelectorAll('.sort-bucket')];
  const feedback = document.getElementById('sort-feedback');
  let selected = null;
  let placed = 0;
  const messages = {
    population: 'A population is all the organisms of one species in one area at one time.',
    community: 'A community is all the populations of different species in an ecosystem.',
    ecosystem: 'An ecosystem includes the community and the non-living environment, interacting.'
  };

  const selectChip = (chip) => {
    if (chip.classList.contains('is-correct')) return;
    if (selected === chip) {
      chip.classList.remove('is-selected');
      selected = null;
      feedback.textContent = 'Pick a statement to begin.';
      return;
    }
    chips.forEach((item) => item.classList.remove('is-selected'));
    chip.classList.add('is-selected');
    selected = chip;
    feedback.textContent = 'Now choose the level that matches the statement.';
  };

  const tryPlace = (bucket) => {
    if (!selected) {
      feedback.textContent = 'Pick a statement first.';
      return;
    }
    const chip = selected;
    if (chip.dataset.answer === bucket.dataset.bucket) {
      bucket.querySelector('.bucket-drop').appendChild(chip);
      chip.classList.remove('is-selected');
      chip.classList.add('is-correct');
      chip.draggable = false;
      selected = null;
      placed += 1;
      feedback.textContent = `Correct — ${messages[bucket.dataset.bucket]} (${placed}/6)`;
      if (placed === chips.length) {
        feedback.innerHTML = '<strong>All six correct.</strong> You can now use population, community and ecosystem confidently.';
      }
    } else {
      chip.classList.add('is-wrong');
      window.setTimeout(() => chip.classList.remove('is-wrong'), 400);
      feedback.textContent = `Not quite. ${messages[bucket.dataset.bucket]} Try again.`;
    }
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', (event) => {
      event.stopPropagation();
      selectChip(chip);
    });
    chip.addEventListener('dragstart', (event) => {
      if (chip.classList.contains('is-correct')) {
        event.preventDefault();
        return;
      }
      selectChip(chip);
      event.dataTransfer.setData('text/plain', 'chip');
    });
  });

  buckets.forEach((bucket) => {
    bucket.addEventListener('click', () => tryPlace(bucket));
    bucket.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        tryPlace(bucket);
      }
    });
    bucket.addEventListener('dragover', (event) => {
      event.preventDefault();
      bucket.classList.add('is-over');
    });
    bucket.addEventListener('dragleave', () => bucket.classList.remove('is-over'));
    bucket.addEventListener('drop', (event) => {
      event.preventDefault();
      bucket.classList.remove('is-over');
      tryPlace(bucket);
    });
  });
}

/* ------------------------------------------------------------------ */
/* 10 · Limiting Factor Lab                                            */
/* ------------------------------------------------------------------ */

const SCENE_W = 680;
const SCENE_H = 440;
const GRAPH_W = 1120;
const GRAPH_H = 360;
const DPR = Math.min(2, window.devicePixelRatio || 1);

function makeDot() {
  return {
    x: 70 + Math.random() * (SCENE_W - 140),
    y: 100 + Math.random() * (SCENE_H - 190),
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 0.5) * 14,
    r: 3 + Math.random() * 3,
    phase: Math.random() * Math.PI * 2,
    sick: Math.random() < 0.15
  };
}

export function initLab() {
  const sceneCanvas = document.getElementById('lab-canvas');
  const graphCanvas = document.getElementById('lab-graph');
  if (!sceneCanvas || !graphCanvas) return;

  const sceneCtx = sceneCanvas.getContext('2d');
  const graphCtx = graphCanvas.getContext('2d');
  const narrowGraph = window.matchMedia('(max-width: 720px)').matches;
  const graphWidth = narrowGraph ? 640 : GRAPH_W;
  const graphHeight = GRAPH_H;
  sceneCanvas.width = SCENE_W * DPR;
  sceneCanvas.height = SCENE_H * DPR;
  graphCanvas.width = graphWidth * DPR;
  graphCanvas.height = graphHeight * DPR;

  const state = {
    N: 8,
    food: 100,
    waste: 0,
    t: 0,
    foodRich: 0.8,
    predation: 0.12,
    disease: 0.1,
    wasteRate: 0.9,
    unlimited: false,
    running: true,
    history: [{ t: 0, N: 8, phase: 'lag' }],
    phase: 'lag',
    phaseElapsed: 0,
    stationaryElapsed: 0,
    challenges: { stationary: false, death: false, stable: false },
    dots: [],
    foodDots: Array.from({ length: 46 }, () => ({
      x: Math.random() * SCENE_W,
      y: 90 + Math.random() * (SCENE_H - 160),
      r: 1.5 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.2 + Math.random() * 0.5
    })),
    time: 0,
    lastTime: 0,
    lastUi: 0,
    visible: true
  };

  const phaseBadge = document.getElementById('lab-phase');
  const timeLabel = document.getElementById('lab-time');
  const popLabel = document.getElementById('lab-pop');
  const foodLabel = document.getElementById('lab-food');
  const wasteLabel = document.getElementById('lab-waste');
  const note = document.getElementById('lab-note');
  const playButton = document.getElementById('lab-play');
  const resetButton = document.getElementById('lab-reset');
  const preset = document.getElementById('lab-preset');
  const unlimited = document.getElementById('lab-unlimited');
  const foodSlider = document.getElementById('lab-food-slider');
  const predationSlider = document.getElementById('lab-predation');
  const diseaseSlider = document.getElementById('lab-disease');
  const wasteSlider = document.getElementById('lab-waste-rate');
  const foodValue = document.getElementById('lab-food-value');
  const predationValue = document.getElementById('lab-predation-value');
  const diseaseValue = document.getElementById('lab-disease-value');
  const wasteValue = document.getElementById('lab-waste-value');
  const controls = document.querySelector('.lab-controls');

  const syncControls = () => {
    state.foodRich = Number(foodSlider.value) / 100;
    state.predation = Number(predationSlider.value) / 100;
    state.disease = Number(diseaseSlider.value) / 100;
    state.wasteRate = Number(wasteSlider.value) / 100;
    state.unlimited = unlimited.checked;
    foodValue.textContent = foodSlider.value;
    predationValue.textContent = predationSlider.value;
    diseaseValue.textContent = diseaseSlider.value;
    wasteValue.textContent = wasteSlider.value;
    [foodSlider, predationSlider, diseaseSlider, wasteSlider].forEach((slider) => {
      slider.disabled = state.unlimited;
    });
    controls.classList.toggle('is-disabled', state.unlimited);
  };

  const markChallenge = (key) => {
    if (state.challenges[key]) return;
    state.challenges[key] = true;
    const item = document.querySelector(`[data-challenge="${key}"]`);
    if (item) {
      item.classList.add('is-done');
      item.querySelector('.challenge-mark').textContent = '✓';
    }
  };

  const resetChallenges = () => {
    state.challenges = { stationary: false, death: false, stable: false };
    document.querySelectorAll('[data-challenge]').forEach((item) => {
      item.classList.remove('is-done');
      item.querySelector('.challenge-mark').textContent = '○';
    });
  };

  const reset = () => {
    state.N = 8;
    state.food = 100;
    state.waste = 0;
    state.t = 0;
    state.phase = 'lag';
    state.phaseElapsed = 0;
    state.stationaryElapsed = 0;
    state.history = [{ t: 0, N: 8, phase: 'lag' }];
    state.dots = Array.from({ length: 8 }, () => makeDot());
    state.time = 0;
    state.lastTime = 0;
    state.running = true;
    playButton.textContent = 'Pause';
    resetChallenges();
    syncControls();
    updateUi();
    drawScene();
    drawGraph();
  };

  const updateUi = () => {
    popLabel.textContent = formatNumber(Math.round(state.N));
    foodLabel.textContent = `${Math.round(state.food)}%`;
    wasteLabel.textContent = `${Math.round(state.waste)}%`;
    timeLabel.textContent = `Time ${state.t.toFixed(1)} h`;
    const phase = phases[state.phase];
    phaseBadge.textContent = phase.name;
    phaseBadge.className = `phase-badge phase-${state.phase}`;
    let extra = '';
    if (state.unlimited) {
      extra = '<br><strong>Unlimited resources:</strong> no limiting factors, so the curve keeps rising exponentially.';
    } else {
      const cues = [];
      if (state.food < 30) cues.push('food is running low');
      if (state.waste > 45) cues.push('waste is accumulating');
      if (state.disease > 0.6) cues.push('disease is spreading');
      if (state.predation > 0.6) cues.push('predation is high');
      if (cues.length) extra = `<br><span>Watch: ${cues.join(' · ')}.</span>`;
    }
    note.innerHTML = phaseNotes[state.phase] + extra;
  };

  const stepSim = (dt) => {
    const kBase = 40 + state.foodRich * 260;
    const capacity = state.unlimited ? 2000 : kBase;
    const foodFactor = state.unlimited ? 1 : state.food / 100;
    const crowding = state.N / capacity;
    const birth = 0.24 * foodFactor * Math.max(0, 1 - 0.55 * crowding) * (1 - state.waste / 150) * (1 - state.disease * 0.06);
    const death = 0.03
      + 0.25 * crowding * crowding
      + (state.unlimited ? 0 : state.predation * 0.16)
      + (state.unlimited ? 0 : state.disease * (0.02 + 0.5 * crowding))
      + (state.unlimited ? 0 : Math.max(0, state.waste - 22) / 28)
      + (state.unlimited ? 0 : (1 - foodFactor) * 0.18);
    const previous = state.N;
    state.N = Math.max(0.1, state.N + state.N * (birth - death) * dt);
    if (!state.unlimited) {
      const use = state.N * 0.0018 * foodFactor;
      const regen = 0.5 * (1 - state.food / 100) * state.foodRich;
      state.food = clamp(state.food + (regen - use) * dt, 0, 100);
      state.waste = clamp(state.waste + (state.N * 0.0048 * state.wasteRate - state.waste * 0.006) * dt, 0, 100);
    } else {
      state.food = 100;
      state.waste = 0;
    }
    state.t += dt;
    const relative = (state.N - previous) / Math.max(previous, 0.1) / Math.max(dt, 0.001);
    let phase;
    if (state.t < 8 && state.N < capacity * 0.2) phase = 'lag';
    else if (relative < -0.01) phase = 'death';
    else if (relative > 0.015) phase = 'exponential';
    else if (state.N > capacity * 0.35) phase = 'stationary';
    else phase = 'lag';
    if (phase !== state.phase) {
      state.phase = phase;
      state.phaseElapsed = 0;
    }
    if (!state.history.length || state.t - state.history[state.history.length - 1].t >= 0.2) {
      state.history.push({ t: state.t, N: state.N, phase: state.phase });
      if (state.history.length > 2400) state.history.shift();
    }
  };

  const drawReeds = (ctx) => {
    ctx.save();
    ctx.strokeStyle = '#6d9a6a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const x = 50 + i * 95;
      const sway = Math.sin(state.time * 0.8 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(x, SCENE_H);
      ctx.quadraticCurveTo(x + 10 + sway, SCENE_H - 95, x + 4 + sway, SCENE_H - 155);
      ctx.stroke();
      ctx.fillStyle = '#8a6a44';
      ctx.beginPath();
      ctx.ellipse(x + 4 + sway, SCENE_H - 160, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawFish = (ctx, offset) => {
    const x = 80 + ((state.time * 34 + offset) % (SCENE_W - 180));
    const y = 140 + Math.sin(state.time * 0.9 + offset) * 24;
    ctx.save();
    ctx.fillStyle = 'rgba(214,170,92,.72)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 23, y);
    ctx.lineTo(x - 41, y - 11);
    ctx.lineTo(x - 41, y + 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#102d26';
    ctx.beginPath();
    ctx.arc(x + 13, y - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawScene = () => {
    const ctx = sceneCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, SCENE_W, SCENE_H);

    const gradient = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    gradient.addColorStop(0, '#173f36');
    gradient.addColorStop(0.48, '#2f6f6a');
    gradient.addColorStop(1, '#0d2a23');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);

    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = '#f1c76f';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(70 + i * 95, 0);
      ctx.lineTo(125 + i * 95, 0);
      ctx.lineTo(230 + i * 95, SCENE_H);
      ctx.lineTo(175 + i * 95, SCENE_H);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,253,248,.11)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      for (let x = 0; x <= SCENE_W; x += 10) {
        const y = 68 + i * 46 + Math.sin(x / 68 + state.time * 0.7 + i) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    drawReeds(ctx);

    const foodCount = Math.round((state.food / 100) * 46);
    for (let i = 0; i < foodCount; i += 1) {
      const particle = state.foodDots[i];
      const x = particle.x + Math.sin(state.time * particle.speed + particle.phase) * 10;
      const y = particle.y + Math.cos(state.time * particle.speed * 0.7 + particle.phase) * 7;
      ctx.fillStyle = 'rgba(183,227,168,.55)';
      ctx.beginPath();
      ctx.arc(x, y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.waste > 0) {
      ctx.fillStyle = `rgba(92,74,42,${(state.waste / 100) * 0.18})`;
      ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    }

    const targetDots = clamp(Math.round(state.N), 1, 260);
    while (state.dots.length < targetDots) state.dots.push(makeDot());
    while (state.dots.length > targetDots) state.dots.pop();

    state.dots.forEach((dot, index) => {
      dot.x += dot.vx * 0.016;
      dot.y += dot.vy * 0.016;
      if (dot.x < 55 || dot.x > SCENE_W - 55) dot.vx *= -1;
      if (dot.y < 85 || dot.y > SCENE_H - 55) dot.vy *= -1;
      const sick = index % 7 === 0 && state.disease > 0.4;
      let color = '#b7e3a8';
      if (sick) color = '#e08a76';
      else if (state.food < 30) color = '#e8c47a';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
      if (sick) {
        ctx.strokeStyle = 'rgba(189,98,78,.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    if (state.predation > 0.35) drawFish(ctx, 0);
    if (state.predation > 0.7) drawFish(ctx, 240);

    if (state.unlimited) {
      ctx.fillStyle = 'rgba(241,199,111,.95)';
      ctx.font = '700 14px "DM Sans", Arial, sans-serif';
      ctx.fillText('UNLIMITED RESOURCES', 22, 54);
    }
  };

  const drawGraph = () => {
    const ctx = graphCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, graphWidth, graphHeight);
    const margin = narrowGraph
      ? { left: 66, right: 18, top: 62, bottom: 58 }
      : { left: 76, right: 30, top: 34, bottom: 48 };
    const fontSize = narrowGraph ? 19 : 12;
    const curveWidth = narrowGraph ? 6 : 4;
    const plotW = graphWidth - margin.left - margin.right;
    const plotH = graphHeight - margin.top - margin.bottom;
    const maxT = Math.max(60, Math.ceil(state.t / 20) * 20);
    const capacity = 40 + state.foodRich * 260;
    const ceiling = state.unlimited ? 0 : capacity;
    const maxN = Math.max(80, Math.ceil(Math.max(10, ceiling * 1.06, ...state.history.map((point) => point.N)) / 80) * 80);
    const X = (t) => margin.left + (t / maxT) * plotW;
    const Y = (n) => margin.top + plotH - (n / maxN) * plotH;

    ctx.strokeStyle = '#e0e6dc';
    ctx.lineWidth = 1;
    ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
    ctx.fillStyle = '#49645c';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i += 1) {
      const value = (maxN / 4) * i;
      const y = Y(value);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(graphWidth - margin.right, y);
      ctx.stroke();
      ctx.fillText(formatNumber(Math.round(value)), margin.left - 8, y + fontSize * 0.35);
    }
    ctx.textAlign = 'center';
    for (let t = 0; t <= maxT; t += 20) {
      const x = X(t);
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, graphHeight - margin.bottom);
      ctx.stroke();
      ctx.fillText(String(t), x, graphHeight - margin.bottom + fontSize + 8);
    }

    ctx.strokeStyle = '#8aa295';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, graphHeight - margin.bottom);
    ctx.lineTo(graphWidth - margin.right, graphHeight - margin.bottom);
    ctx.stroke();

    ctx.fillStyle = '#49645c';
    ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
    ctx.save();
    ctx.translate(18, margin.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Population', 0, 0);
    ctx.restore();
    ctx.textAlign = 'right';
    ctx.fillText('Time (hours)', graphWidth - margin.right, graphHeight - 10);

    if (!state.unlimited) {
      const y = Y(capacity);
      ctx.strokeStyle = 'rgba(214,170,92,.85)';
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(graphWidth - margin.right, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#8a6a44';
      ctx.textAlign = 'left';
      ctx.fillText(`food-based ceiling ≈ ${Math.round(capacity)}`, margin.left + 8, y - 7);
    }

    const phaseColors = { lag: '#7a8f6e', exponential: '#3f7a5d', stationary: '#b78a45', death: '#bd624e' };
    ctx.lineWidth = curveWidth;
    ctx.lineCap = 'round';
    for (let i = 1; i < state.history.length; i += 1) {
      const a = state.history[i - 1];
      const b = state.history[i];
      ctx.strokeStyle = phaseColors[b.phase] || '#285748';
      ctx.beginPath();
      ctx.moveTo(X(a.t), Y(a.N));
      ctx.lineTo(X(b.t), Y(b.N));
      ctx.stroke();
    }

    if (state.history.length) {
      const last = state.history[state.history.length - 1];
      ctx.fillStyle = '#d6aa5c';
      ctx.beginPath();
      ctx.arc(X(last.t), Y(last.N), narrowGraph ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    const legend = [
      ['Lag', '#7a8f6e'],
      ['Exponential', '#3f7a5d'],
      ['Stationary', '#b78a45'],
      ['Death', '#bd624e']
    ];
    ctx.font = `600 ${narrowGraph ? 16 : 11}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'left';
    if (narrowGraph) {
      legend.forEach(([label, color], index) => {
        const lx = margin.left + (index % 2) * 250;
        const ly = 12 + Math.floor(index / 2) * 22;
        ctx.fillStyle = color;
        ctx.fillRect(lx, ly, 14, 14);
        ctx.fillStyle = '#49645c';
        ctx.fillText(label, lx + 20, ly + 12);
      });
    } else {
      let lx = margin.left + 4;
      legend.forEach(([label, color]) => {
        ctx.fillStyle = color;
        ctx.fillRect(lx, 12, 12, 12);
        ctx.fillStyle = '#49645c';
        ctx.fillText(label, lx + 17, 22);
        lx += 108;
      });
    }
  };

  const loop = (now) => {
    if (!state.lastTime) state.lastTime = now;
    const dtReal = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;
    if (state.visible && !document.hidden) {
      state.time += dtReal;
      if (state.running) {
        const dtSim = dtReal * 2.5;
        const steps = Math.max(1, Math.ceil(dtSim / 0.04));
        for (let i = 0; i < steps; i += 1) stepSim(dtSim / steps);
        state.phaseElapsed += dtReal;
        if (state.phase === 'stationary') {
          state.stationaryElapsed += dtReal;
          if (state.phaseElapsed > 1) markChallenge('stationary');
          if (state.stationaryElapsed >= 5) markChallenge('stable');
        } else {
          state.stationaryElapsed = 0;
        }
        if (state.phase === 'death' && state.phaseElapsed > 1) markChallenge('death');
        if (now - state.lastUi > 120) {
          updateUi();
          state.lastUi = now;
        }
      }
      drawScene();
      drawGraph();
    }
    requestAnimationFrame(loop);
  };

  [foodSlider, predationSlider, diseaseSlider, wasteSlider].forEach((slider) => slider.addEventListener('input', syncControls));
  unlimited.addEventListener('change', () => {
    syncControls();
    if (unlimited.checked) {
      state.food = 100;
      state.waste = 0;
    }
    updateUi();
  });
  playButton.addEventListener('click', () => {
    state.running = !state.running;
    playButton.textContent = state.running ? 'Pause' : 'Play';
    state.lastTime = 0;
  });
  resetButton.addEventListener('click', reset);
  preset.addEventListener('change', () => {
    const chosen = labPresets[preset.value];
    if (!chosen) return;
    foodSlider.value = String(chosen.food);
    predationSlider.value = String(chosen.predation);
    diseaseSlider.value = String(chosen.disease);
    wasteSlider.value = String(chosen.waste);
    unlimited.checked = chosen.unlimited;
    syncControls();
    reset();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { state.visible = entry.isIntersecting; });
    }, { threshold: 0.02 });
    observer.observe(document.getElementById('lab'));
  }

  syncControls();
  reset();
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------------ */
/* 10b · Hero canvas                                                   */
/* ------------------------------------------------------------------ */

export function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  if (prefersReducedMotion()) {
    canvas.style.display = 'none';
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let visible = true;
  let last = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clamp(width / 18, 24, 72));
    particles = Array.from({ length: count }, () => ({
      x: width * (0.26 + Math.random() * 0.74),
      y: Math.random() * height,
      r: 0.7 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 5,
      vy: -2 - Math.random() * 7,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.5 + Math.random() * 1.5
    }));
  };

  const draw = (now) => {
    if (!last) last = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible && !document.hidden) {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach((particle) => {
        particle.x += particle.vx * dt + Math.sin(now / 1900 + particle.phase) * 0.12;
        particle.y += particle.vy * dt;
        if (particle.y < -12) {
          particle.y = height + 12;
          particle.x = width * (0.28 + Math.random() * 0.72);
        }
        if (particle.x < width * 0.22) particle.x = width * 0.22;
        if (particle.x > width + 12) particle.x = width * 0.3;
        const alpha = 0.14 + 0.2 * (0.5 + 0.5 * Math.sin((now / 900) * particle.twinkle + particle.phase));
        const glow = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.r * 4);
        glow.addColorStop(0, `rgba(255,232,168,${alpha})`);
        glow.addColorStop(1, 'rgba(255,216,132,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r * 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
    requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { visible = entry.isIntersecting; });
    }, { threshold: 0 });
    observer.observe(canvas);
  }
  requestAnimationFrame(draw);
}

/* ------------------------------------------------------------------ */
/* 10c · Predator–prey pulse                                           */
/* ------------------------------------------------------------------ */

const PULSE_W = 720;
const PULSE_H = 430;
const PULSE_GRAPH_W = 1120;
const PULSE_GRAPH_H = 340;

function pulseGazelle(x, y) {
  return {
    x,
    y,
    vx: (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 12),
    vy: (Math.random() - 0.5) * 10,
    phase: Math.random() * Math.PI * 2,
    flip: Math.random() < 0.5 ? -1 : 1
  };
}

function pulseLion(x, y) {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 12,
    vy: (Math.random() - 0.5) * 8,
    phase: Math.random() * Math.PI * 2,
    flip: Math.random() < 0.5 ? -1 : 1
  };
}

function drawPulseGazelle(ctx, animal, time) {
  const grazing = Math.sin(time * 0.8 + animal.phase) > 0.55;
  ctx.save();
  ctx.translate(animal.x, animal.y);
  ctx.scale(animal.flip, 1);
  ctx.scale(1.2, 1.2);
  ctx.strokeStyle = '#6f5128';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(-5, -12);
  ctx.lineTo(-7, 0);
  ctx.moveTo(4, -12);
  ctx.lineTo(6, 0);
  ctx.stroke();

  ctx.fillStyle = '#d6aa5c';
  ctx.strokeStyle = '#6f5128';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, -17, 10, 6.2, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#8a642d';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  if (grazing) {
    ctx.moveTo(7, -21);
    ctx.lineTo(11, -13);
  } else {
    ctx.moveTo(7, -21);
    ctx.lineTo(12, -31);
  }
  ctx.stroke();

  const headX = grazing ? 12 : 14;
  const headY = grazing ? -11 : -33;
  ctx.fillStyle = '#e0b86c';
  ctx.beginPath();
  ctx.ellipse(headX, headY, 4.2, 2.8, grazing ? 0.4 : -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6f5128';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(headX - 1, headY - 2.4);
  ctx.lineTo(headX - 2.4, headY - 8);
  ctx.moveTo(headX + 1.2, headY - 2.2);
  ctx.lineTo(headX + 2.2, headY - 7.2);
  ctx.stroke();

  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, -18.4, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18352e';
  ctx.beginPath();
  ctx.arc(0.4, -18.5, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPulseLion(ctx, animal, time) {
  ctx.save();
  ctx.translate(animal.x, animal.y);
  ctx.scale(animal.flip, 1);
  ctx.scale(1.15, 1.15);
  ctx.strokeStyle = '#703a2c';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';

  const stride = Math.sin(time * 5 + animal.phase) * 2;
  ctx.beginPath();
  ctx.moveTo(-8, -12);
  ctx.lineTo(-10 + stride, 0);
  ctx.moveTo(7, -12);
  ctx.lineTo(9 - stride, 0);
  ctx.stroke();

  ctx.fillStyle = '#bd624e';
  ctx.strokeStyle = '#703a2c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, -17, 15, 7.4, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8d4334';
  ctx.beginPath();
  ctx.arc(13, -22, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d08a6f';
  ctx.beginPath();
  ctx.arc(15, -22, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#703a2c';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = '#18352e';
  ctx.beginPath();
  ctx.arc(17, -23, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8d4334';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.quadraticCurveTo(-23, -22, -20, -30 + Math.sin(time * 3 + animal.phase) * 2);
  ctx.stroke();
  ctx.fillStyle = '#8d4334';
  ctx.beginPath();
  ctx.arc(-20, -30 + Math.sin(time * 3 + animal.phase) * 2, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPulseAcacia(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-2, -26);
  ctx.lineTo(-11, -39);
  ctx.moveTo(-2, -26);
  ctx.lineTo(7, -40);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-2, -43, 23, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -40, 13, 4.6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function initPulse() {
  const sceneCanvas = document.getElementById('pulse-canvas');
  const graphCanvas = document.getElementById('pulse-graph');
  if (!sceneCanvas || !graphCanvas) return;

  const sceneCtx = sceneCanvas.getContext('2d');
  const graphCtx = graphCanvas.getContext('2d');
  if (!sceneCtx || !graphCtx) return;

  const narrowGraph = window.matchMedia('(max-width: 720px)').matches;
  const graphWidth = narrowGraph ? 640 : PULSE_GRAPH_W;
  const graphHeight = PULSE_GRAPH_H;
  sceneCanvas.width = PULSE_W * DPR;
  sceneCanvas.height = PULSE_H * DPR;
  graphCanvas.width = graphWidth * DPR;
  graphCanvas.height = graphHeight * DPR;

  const state = {
    prey: 180,
    lions: 14,
    time: 0,
    rain: 0.7,
    hunt: 0.55,
    disease: 0.1,
    drought: 0,
    running: true,
    history: [{ t: 0, prey: 180, lions: 14 }],
    gazelles: [],
    lionIcons: [],
    puffs: [],
    grass: 0.8,
    visible: true,
    lastTime: 0,
    lastUi: 0,
    lastSample: 0,
    lastPuff: 0,
    previousPrey: 180
  };

  const preyLabel = document.getElementById('pulse-prey');
  const lionLabel = document.getElementById('pulse-lion');
  const timeLabel = document.getElementById('pulse-time');
  const note = document.getElementById('pulse-note');
  const rainSlider = document.getElementById('pulse-rain');
  const huntSlider = document.getElementById('pulse-hunt');
  const diseaseSlider = document.getElementById('pulse-disease');
  const rainValue = document.getElementById('pulse-rain-value');
  const huntValue = document.getElementById('pulse-hunt-value');
  const diseaseValue = document.getElementById('pulse-disease-value');
  const playButton = document.getElementById('pulse-play');
  const droughtButton = document.getElementById('pulse-drought');
  const resetButton = document.getElementById('pulse-reset');

  const trees = [
    { x: 48, y: 208, s: 1.15 },
    { x: 170, y: 196, s: 0.9 },
    { x: 310, y: 205, s: 1.25 },
    { x: 455, y: 198, s: 0.85 },
    { x: 595, y: 208, s: 1.1 },
    { x: 690, y: 198, s: 0.78 }
  ];
  const tufts = Array.from({ length: 130 }, () => ({
    x: 12 + Math.random() * (PULSE_W - 24),
    y: 235 + Math.random() * (PULSE_H - 260),
    h: 4 + Math.random() * 9,
    phase: Math.random() * Math.PI * 2
  }));
  const dust = Array.from({ length: 55 }, () => ({
    x: Math.random() * PULSE_W,
    y: 210 + Math.random() * (PULSE_H - 230),
    r: 0.6 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2,
    speed: 0.2 + Math.random() * 0.5
  }));

  const syncControls = () => {
    state.rain = Number(rainSlider.value) / 100;
    state.hunt = Number(huntSlider.value) / 100;
    state.disease = Number(diseaseSlider.value) / 100;
    rainValue.textContent = rainSlider.value;
    huntValue.textContent = huntSlider.value;
    diseaseValue.textContent = diseaseSlider.value;
  };

  const reset = () => {
    state.prey = 180;
    state.lions = 14;
    state.time = 0;
    state.drought = 0;
    state.running = true;
    state.history = [{ t: 0, prey: 180, lions: 14 }];
    state.gazelles = [];
    state.lionIcons = [];
    state.puffs = [];
    state.previousPrey = 180;
    state.lastTime = 0;
    state.lastUi = 0;
    state.lastSample = 0;
    state.lastPuff = 0;
    rainSlider.value = '70';
    huntSlider.value = '55';
    diseaseSlider.value = '10';
    syncControls();
    playButton.textContent = 'Pause';
    droughtButton.textContent = 'Trigger drought';
    updateUi();
    drawScene();
    drawGraph();
  };

  const makeGazelles = () => {
    const target = clamp(Math.ceil(state.prey / 9), 1, 32);
    while (state.gazelles.length < target) {
      state.gazelles.push(pulseGazelle(45 + Math.random() * (PULSE_W - 90), 240 + Math.random() * (PULSE_H - 290)));
    }
    while (state.gazelles.length > target) state.gazelles.pop();
  };

  const makeLions = () => {
    const target = clamp(Math.ceil(state.lions / 3.5), 1, 10);
    while (state.lionIcons.length < target) {
      state.lionIcons.push(pulseLion(80 + Math.random() * (PULSE_W - 160), 255 + Math.random() * (PULSE_H - 300)));
    }
    while (state.lionIcons.length > target) state.lionIcons.pop();
  };

  const updateUi = () => {
    preyLabel.textContent = formatNumber(Math.round(state.prey));
    lionLabel.textContent = formatNumber(Math.round(state.lions));
    timeLabel.textContent = `Year ${state.time.toFixed(1)}`;
    let message = '';
    if (state.drought > 0) {
      message = '<strong>Drought.</strong> Grass is scarce. The gazelle birth rate falls and the lion population follows.';
    } else if (state.disease > 0.55) {
      message = '<strong>Disease is spreading.</strong> More gazelles die, so the food supply for lions shrinks.';
    } else if (state.lions > 30) {
      message = '<strong>Predation is intense.</strong> Lions are numerous and the gazelle death rate is high.';
    } else if (state.prey > 255) {
      message = '<strong>Food is limiting.</strong> Gazelles are near the grass ceiling, so competition slows growth.';
    } else if (state.prey < state.previousPrey - 1 && state.lions > 19) {
      message = '<strong>The predator is catching up.</strong> Gazelle numbers are falling while lions are still numerous.';
    } else if (state.prey > state.previousPrey + 1 && state.lions < 19) {
      message = '<strong>Grass is recovering.</strong> Gazelles respond first; the lion line will lag behind.';
    } else {
      message = '<strong>Watch the lag.</strong> The two lines rise and fall out of step: the predator follows its food.';
    }
    note.innerHTML = `<p>${message}</p>`;
    state.previousPrey = state.prey;
  };

  const step = (dt) => {
    const seasonal = 1 + 0.5 * Math.sin(state.time * 0.35);
    const droughtFactor = state.drought > 0 ? 0.3 : 1;
    const rain = clamp(state.rain * droughtFactor * seasonal, 0.08, 1);
    const capacity = 150 + rain * 220;
    const growth = 0.55 + rain * 0.35;
    const attack = 0.008 + state.hunt * 0.022;
    const preyGrowth = growth * state.prey * (1 - state.prey / capacity);
    const predation = attack * state.prey * state.lions;
    const diseaseLoss = state.disease * 0.12 * state.prey;
    const lionGrowth = 0.12 * attack * state.prey * state.lions;
    const lionLoss = 0.32 * state.lions;
    state.prey = Math.max(4, state.prey + (preyGrowth - predation - diseaseLoss) * dt);
    state.lions = Math.max(1, state.lions + (lionGrowth - lionLoss) * dt);
    state.time += dt;
    state.grass = clamp(rain * 1.08, 0.18, 1);
    if (state.drought > 0) {
      state.drought = Math.max(0, state.drought - dt);
      if (state.drought === 0) droughtButton.textContent = 'Trigger drought';
    }
    if (state.time - state.lastSample >= 0.1) {
      state.history.push({ t: state.time, prey: state.prey, lions: state.lions });
      state.lastSample = state.time;
      if (state.history.length > 1600) state.history.shift();
    }
  };

  const drawScene = () => {
    const ctx = sceneCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, PULSE_W, PULSE_H);

    const sky = ctx.createLinearGradient(0, 0, 0, 230);
    sky.addColorStop(0, '#f7d8a2');
    sky.addColorStop(0.65, '#f1bd76');
    sky.addColorStop(1, '#e7a45f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, PULSE_W, 230);

    const sunX = 575;
    const sunY = 82;
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 95);
    glow.addColorStop(0, 'rgba(255,241,190,.9)');
    glow.addColorStop(0.35, 'rgba(255,216,143,.45)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 95, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe6a4';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(112,104,61,.72)';
    trees.forEach((tree) => drawPulseAcacia(ctx, tree.x, tree.y, tree.s, 'rgba(112,104,61,.78)'));

    const ground = ctx.createLinearGradient(0, 205, 0, PULSE_H);
    ground.addColorStop(0, '#c9a05d');
    ground.addColorStop(1, '#93683b');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 205, PULSE_W, PULSE_H - 205);

    ctx.fillStyle = 'rgba(86,125,105,.5)';
    ctx.beginPath();
    ctx.ellipse(150, 365, 88, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,199,.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(150, 365, 70, 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    tufts.forEach((tuft) => {
      const sway = Math.sin(state.time * 1.4 + tuft.phase) * 2;
      const green = Math.round(78 + state.grass * 48);
      const red = Math.round(132 + (1 - state.grass) * 48);
      ctx.strokeStyle = `rgb(${red},${green},${Math.round(64 + state.grass * 24)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tuft.x, tuft.y);
      ctx.quadraticCurveTo(tuft.x + sway, tuft.y - tuft.h * 0.7, tuft.x + sway * 0.6, tuft.y - tuft.h);
      ctx.moveTo(tuft.x + 2, tuft.y);
      ctx.quadraticCurveTo(tuft.x + 4 + sway, tuft.y - tuft.h * 0.55, tuft.x + 4 + sway * 0.7, tuft.y - tuft.h * 0.85);
      ctx.stroke();
    });

    dust.forEach((particle) => {
      const x = particle.x + Math.sin(state.time * particle.speed + particle.phase) * 9;
      const y = particle.y + Math.cos(state.time * particle.speed * 0.7 + particle.phase) * 6;
      ctx.fillStyle = 'rgba(255,234,183,.42)';
      ctx.beginPath();
      ctx.arc(x, y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    });

    state.puffs.forEach((puff) => {
      ctx.fillStyle = `rgba(255,235,190,${Math.max(0, puff.life) * 0.3})`;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, 8 + (1 - puff.life) * 18, 0, Math.PI * 2);
      ctx.fill();
    });

    const animals = [
      ...state.gazelles.map((animal) => ({ type: 'gazelle', animal })),
      ...state.lionIcons.map((animal) => ({ type: 'lion', animal }))
    ].sort((a, b) => a.animal.y - b.animal.y);

    animals.forEach(({ type, animal }) => {
      if (type === 'gazelle') drawPulseGazelle(ctx, animal, state.time);
      else drawPulseLion(ctx, animal, state.time);
    });

    ctx.fillStyle = 'rgba(255,253,248,.55)';
    ctx.font = '600 11px "DM Sans", Arial, sans-serif';
    ctx.fillText(state.drought > 0 ? 'DROUGHT' : 'SEASONAL SAVANNA', 18, 30);
  };

  const drawGraph = () => {
    const ctx = graphCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, graphWidth, graphHeight);
    const margin = narrowGraph
      ? { left: 72, right: 72, top: 66, bottom: 58 }
      : { left: 82, right: 82, top: 44, bottom: 48 };
    const fontSize = narrowGraph ? 17 : 12;
    const plotW = graphWidth - margin.left - margin.right;
    const plotH = graphHeight - margin.top - margin.bottom;
    const maxT = Math.max(10, Math.ceil(state.time / 5) * 5);
    const maxPrey = Math.max(120, Math.ceil(Math.max(state.prey, ...state.history.map((point) => point.prey)) / 50) * 50);
    const maxLion = Math.max(20, Math.ceil(Math.max(state.lions, ...state.history.map((point) => point.lions)) / 5) * 5);
    const X = (t) => margin.left + (t / maxT) * plotW;
    const YPrey = (n) => margin.top + plotH - (n / maxPrey) * plotH;
    const YLion = (n) => margin.top + plotH - (n / maxLion) * plotH;

    ctx.strokeStyle = '#e5d7bd';
    ctx.lineWidth = 1;
    ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i += 1) {
      const value = (maxPrey / 4) * i;
      const y = YPrey(value);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(graphWidth - margin.right, y);
      ctx.stroke();
      ctx.fillStyle = '#9a742d';
      ctx.fillText(formatNumber(Math.round(value)), margin.left - 8, y + fontSize * 0.35);
    }
    ctx.textAlign = 'left';
    for (let i = 0; i <= 4; i += 1) {
      const value = (maxLion / 4) * i;
      const y = YLion(value);
      ctx.fillStyle = '#bd624e';
      ctx.fillText(String(Math.round(value)), graphWidth - margin.right + 8, y + fontSize * 0.35);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#49645c';
    for (let t = 0; t <= maxT; t += 5) {
      const x = X(t);
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, graphHeight - margin.bottom);
      ctx.stroke();
      ctx.fillText(String(t), x, graphHeight - margin.bottom + fontSize + 8);
    }

    ctx.strokeStyle = '#a99068';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, graphHeight - margin.bottom);
    ctx.lineTo(graphWidth - margin.right, graphHeight - margin.bottom);
    ctx.stroke();

    ctx.save();
    ctx.translate(18, margin.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#9a742d';
    ctx.textAlign = 'center';
    ctx.font = `700 ${fontSize}px "DM Sans", Arial, sans-serif`;
    ctx.fillText('Gazelles', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(graphWidth - 16, margin.top + plotH / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#bd624e';
    ctx.textAlign = 'center';
    ctx.fillText('Lions', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#49645c';
    ctx.textAlign = 'right';
    ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
    ctx.fillText('Years', graphWidth - margin.right, graphHeight - 10);

    if (state.history.length > 1) {
      ctx.lineWidth = narrowGraph ? 5 : 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#d6aa5c';
      ctx.beginPath();
      state.history.forEach((point, index) => {
        const x = X(point.t);
        const y = YPrey(point.prey);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#bd624e';
      ctx.beginPath();
      state.history.forEach((point, index) => {
        const x = X(point.t);
        const y = YLion(point.lions);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const last = state.history[state.history.length - 1];
      [
        [X(last.t), YPrey(last.prey), '#d6aa5c'],
        [X(last.t), YLion(last.lions), '#bd624e']
      ].forEach(([x, y, color]) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, narrowGraph ? 7 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fffdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    const legend = [
      ['Gazelles', '#d6aa5c'],
      ['Lions', '#bd624e']
    ];
    ctx.font = `600 ${narrowGraph ? 16 : 11}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'left';
    let lx = margin.left;
    legend.forEach(([label, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(lx + 5, 16, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#49645c';
      ctx.fillText(label, lx + 15, 20);
      lx += narrowGraph ? 120 : 92;
    });
  };

  const loop = (now) => {
    if (!state.lastTime) state.lastTime = now;
    const dtReal = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;
    if (state.visible && !document.hidden) {
      if (state.running) {
        const dtSim = dtReal * 1.15;
        const steps = Math.max(1, Math.ceil(dtSim / 0.02));
        for (let i = 0; i < steps; i += 1) step(dtSim / steps);
        makeGazelles();
        makeLions();

        state.gazelles.forEach((animal) => {
          animal.phase += dtReal * 1.8;
          animal.x += animal.vx * dtReal;
          animal.y += animal.vy * dtReal;
          if (animal.x < 28 || animal.x > PULSE_W - 28) animal.vx *= -1;
          if (animal.y < 232 || animal.y > PULSE_H - 35) animal.vy *= -1;
          animal.flip = animal.vx < 0 ? -1 : 1;
        });

        state.lionIcons.forEach((lion) => {
          let nearest = null;
          let best = Infinity;
          state.gazelles.forEach((gazelle) => {
            const distance = Math.hypot(gazelle.x - lion.x, gazelle.y - lion.y);
            if (distance < best) {
              best = distance;
              nearest = gazelle;
            }
          });
          if (nearest) {
            const dx = nearest.x - lion.x;
            const dy = nearest.y - lion.y;
            const distance = Math.hypot(dx, dy) || 1;
            lion.vx = (dx / distance) * 20 + Math.sin(state.time * 2 + lion.phase) * 6;
            lion.vy = (dy / distance) * 20 + Math.cos(state.time * 1.7 + lion.phase) * 5;
          }
          lion.x = clamp(lion.x + lion.vx * dtReal, 30, PULSE_W - 30);
          lion.y = clamp(lion.y + lion.vy * dtReal, 238, PULSE_H - 38);
          lion.flip = lion.vx < 0 ? -1 : 1;
          if (best < 26 && state.time - state.lastPuff > 0.7) {
            state.puffs.push({ x: lion.x, y: lion.y, life: 1 });
            state.lastPuff = state.time;
          }
        });

        state.puffs.forEach((puff) => { puff.life -= dtReal * 1.5; });
        state.puffs = state.puffs.filter((puff) => puff.life > 0).slice(-18);

        if (now - state.lastUi > 140) {
          updateUi();
          state.lastUi = now;
        }
      }
      drawScene();
      drawGraph();
    }
    requestAnimationFrame(loop);
  };

  rainSlider.addEventListener('input', syncControls);
  huntSlider.addEventListener('input', syncControls);
  diseaseSlider.addEventListener('input', syncControls);
  playButton.addEventListener('click', () => {
    state.running = !state.running;
    playButton.textContent = state.running ? 'Pause' : 'Play';
    state.lastTime = 0;
  });
  droughtButton.addEventListener('click', () => {
    state.drought = 6;
    droughtButton.textContent = 'Drought active';
    updateUi();
  });
  resetButton.addEventListener('click', reset);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { state.visible = entry.isIntersecting; });
    }, { threshold: 0.02 });
    observer.observe(document.getElementById('pulse'));
  }

  syncControls();
  reset();
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------------ */
/* 11 · Final quiz                                                     */
/* ------------------------------------------------------------------ */

export function initQuiz() {
  const card = document.getElementById('quiz-card');
  if (!card) return;
  const result = document.getElementById('quiz-result');
  const progressLabel = document.getElementById('quiz-progress-label');
  const progressBar = document.getElementById('quiz-progress-bar');
  let index = 0;
  let score = 0;
  let answered = false;

  const renderQuestion = () => {
    answered = false;
    const question = quizQuestions[index];
    progressLabel.textContent = `Question ${index + 1} of ${quizQuestions.length}`;
    progressBar.style.width = `${((index + 1) / quizQuestions.length) * 100}%`;
    card.hidden = false;
    result.hidden = true;
    card.innerHTML = `<span class="quiz-tag">${escapeHTML(question.tag)}</span>
      <p class="quiz-question">${escapeHTML(question.question)}</p>
      <div class="quiz-options" role="group" aria-label="Answer choices">
        ${question.options.map((option, optionIndex) => `<button class="quiz-option" type="button" data-option="${optionIndex}">${escapeHTML(option)}</button>`).join('')}
      </div>
      <div class="quiz-feedback" data-quiz-feedback hidden></div>
      <button class="action-button quiz-next" type="button" data-quiz-next hidden>${index === quizQuestions.length - 1 ? 'See my result →' : 'Next question →'}</button>`;

    const options = [...card.querySelectorAll('.quiz-option')];
    const feedback = card.querySelector('[data-quiz-feedback]');
    const nextButton = card.querySelector('[data-quiz-next]');

    options.forEach((option) => {
      option.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const chosen = Number(option.dataset.option);
        const correct = chosen === question.answer;
        if (correct) score += 1;
        options.forEach((item, itemIndex) => {
          item.disabled = true;
          if (itemIndex === question.answer) item.classList.add('is-correct');
          if (itemIndex === chosen && !correct) item.classList.add('is-wrong');
        });
        feedback.hidden = false;
        feedback.innerHTML = `<p><strong>${correct ? 'Correct.' : 'Not quite.'}</strong> ${escapeHTML(question.explanation)}</p>`;
        nextButton.hidden = false;
        nextButton.focus();
      });
    });

    nextButton.addEventListener('click', () => {
      if (index < quizQuestions.length - 1) {
        index += 1;
        renderQuestion();
      } else {
        showResult();
      }
    });
  };

  const showResult = () => {
    progressLabel.textContent = 'Result';
    progressBar.style.width = '100%';
    card.hidden = true;
    result.hidden = false;
    let title = 'Keep exploring';
    let message = 'Work through the Core cards again, then return to the quiz. The growth lab is a good place to test your ideas.';
    if (score >= 8) {
      title = 'Field Biologist';
      message = 'Full marks. You can define the levels, name the factors, read the curve and explain each phase.';
    } else if (score >= 6) {
      title = 'Ecologist in training';
      message = 'Strong work. Revisit the questions you missed and try to explain the answer in your own words.';
    } else if (score >= 4) {
      title = 'Curve explorer';
      message = 'Good start. Use the curve explorer and the growth lab to connect birth rate, death rate and limiting factors.';
    }
    result.innerHTML = `<p class="section-kicker">YOUR RESULT</p>
      <h4>${title}</h4>
      <div class="quiz-score">${score}/${quizQuestions.length}</div>
      <span class="quiz-badge">${score >= 7 ? 'Ready for the exam' : score >= 4 ? 'Keep building' : 'Try again'}</span>
      <p>${message}</p>
      <div class="quiz-reflection">
        <div><strong>What</strong><span>Define population, community and ecosystem; name the four factors and four phases.</span></div>
        <div><strong>Why</strong><span>Explain how limiting factors change birth and death rates.</span></div>
        <div><strong>How</strong><span>Read a curve, calculate a gradient and interpret data.</span></div>
      </div>
      <button class="action-button" type="button" data-quiz-restart>Try again</button>`;
    result.querySelector('[data-quiz-restart]').addEventListener('click', () => {
      index = 0;
      score = 0;
      renderQuestion();
    });
    if (score >= 7) launchConfetti();
  };

  renderQuestion();
}

/* ------------------------------------------------------------------ */
/* 12 · Scroll reveals                                                 */
/* ------------------------------------------------------------------ */

export function initReveals() {
  const selectors = '.feature-panel, .glossary, .objectives-panel, .organisation-panel, .objective-card, .video-panel, .response-panel, .practice-panel, .lab-panel, .plenary-panel, .quiz-panel';
  document.querySelectorAll(selectors).forEach((element) => element.classList.add('reveal'));
  revealOnScroll();
}
