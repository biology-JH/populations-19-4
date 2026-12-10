import { corePoints, extendedPoints } from './data.js';
import {
  mountWidgets,
  initStarter,
  initGlossary,
  initOrganisation,
  initBalance,
  initSorting,
  initLab,
  initHeroCanvas,
  initQuiz,
  initReveals
} from './widgets.js';
import { initPulse } from './pulse.js';
import { escapeHTML } from './ui.js';

function renderQuestion(question, index) {
  return `<details>
    <summary>Q${index + 1} · ${escapeHTML(question[0])}</summary>
    <p>${escapeHTML(question[1])}</p>
  </details>`;
}

function renderImages(point) {
  const pictures = point.images || [];
  if (!pictures.length) {
    return `<p class="example-line"><strong>Apply it:</strong> ${point.example}</p>`;
  }
  const figures = pictures.map((picture) => `<figure class="image-frame">
    <img src="${escapeHTML(picture.src)}" alt="${escapeHTML(picture.alt)}" loading="lazy" />
    <figcaption>${escapeHTML(picture.caption)} <a class="image-zoom" href="${escapeHTML(picture.src)}" target="_blank" rel="noreferrer">View full size</a></figcaption>
  </figure>`).join('');
  if (pictures.length > 1) {
    return `<div class="card-visual card-gallery">
      ${figures}
      <p class="visual-note">${point.example}</p>
    </div>`;
  }
  return `<div class="card-visual">
    ${figures}
    <p class="visual-note">${point.example}</p>
  </div>`;
}

function renderPoint(point, extended = false) {
  const widgetMarkup = point.widget
    ? `<div class="card-widget">
        <p class="card-widget-title">${escapeHTML(point.widgetTitle)}</p>
        <div data-widget="${escapeHTML(point.widget)}"></div>
      </div>`
    : '';
  const scopeLabel = extended ? 'Extended (Supplement)' : 'Core';
  return `<article class="objective-card${extended ? ' extended-card' : ''}" id="point-${point.n}" data-point="${point.n}" aria-labelledby="point-${point.n}-title">
    <div class="objective-head">
      <span class="objective-number">${String(point.n).padStart(2, '0')}</span>
      <span class="scope-tag">${scopeLabel} · ${point.code}</span>
      <h3 id="point-${point.n}-title">${escapeHTML(point.title)}</h3>
    </div>
    <div class="syllabus-quote"><span>OFFICIAL SYLLABUS · ${point.code} · ${scopeLabel.toUpperCase()}</span>“${point.syllabus}”</div>
    <p class="explanation">${point.text}</p>
    ${renderImages(point)}
    ${widgetMarkup}
    <div class="quick-checks">
      <h4 class="visually-hidden">Self-check questions for syllabus point ${point.code}</h4>
      ${point.questions.map((question, index) => renderQuestion(question, index)).join('')}
    </div>
  </article>`;
}

const earlyPoints = corePoints.filter((point) => point.n <= 3);
const latePoints = corePoints.filter((point) => point.n > 3);

document.querySelector('#core-points-early').innerHTML = earlyPoints.map((point) => renderPoint(point)).join('');
document.querySelector('#core-points-late').innerHTML = latePoints.map((point) => renderPoint(point)).join('');
document.querySelector('#extended-points').innerHTML = extendedPoints.map((point) => renderPoint(point, true)).join('');

mountWidgets();
initStarter();
initGlossary();
initOrganisation();
initBalance();
initSorting();
initLab();
initHeroCanvas();
initPulse();
initQuiz();
initReveals();
