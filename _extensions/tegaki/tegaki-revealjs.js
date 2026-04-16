import { TegakiEngine } from './index.mjs';
import caveat     from './caveat.mjs';
import italianno  from './italianno.mjs';
import tangerine  from './tangerine.mjs';
import parisienne from './parisienne.mjs';

const fonts = { Caveat: caveat, Italianno: italianno, Tangerine: tangerine, Parisienne: parisienne };
const registeredFonts = Object.keys(fonts);

function resolveFont(el, text) {
  // Explicit font attribute takes priority
  const explicit = el.dataset.tegakiFont;
  if (explicit) {
    const match = registeredFonts.find(f => f.toLowerCase() === explicit.toLowerCase());
    if (match) return match;
  }
  // Fall back to inherited CSS font-family
  const computedFont = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/['"]/g, '');
  return registeredFonts.find(f => f.toLowerCase() === computedFont.toLowerCase()) ?? 'Caveat';
}

function applyScale(div, revealScale) {
  const size = parseFloat(div.dataset.tegakiSize || '5.15');
  div.style.fontSize = `${size * revealScale}em`;
  div.style.transform = `scale(${1 / revealScale})`;
  div.style.transformOrigin = 'top left';
}

function initTegakiElements() {
  const initialScale = window.Reveal?.getScale() ?? 1;

  document.querySelectorAll('.tegaki-span').forEach(el => {
    const div = document.createElement('div');
    div.classList.add('tegaki-target');
    if (el.classList.contains('fragment')) div.classList.add('fragment');

    // Copy data attributes
    div.dataset.tegakiText     = el.dataset.tegakiText;
    div.dataset.tegakiFont     = el.dataset.tegakiFont || '';
    div.dataset.tegakiSize     = el.dataset.tegakiSize || '5.15';
    div.dataset.tegakiDuration = el.dataset.tegakiDuration || '1';

    el.replaceWith(div);

    const fontName = resolveFont(div, div.dataset.tegakiText);
    const duration = parseFloat(div.dataset.tegakiDuration);
    const bundle = fonts[fontName];

    div.style.cssText = 'white-space: nowrap; display: block;';
    applyScale(div, initialScale);

    const engine = new TegakiEngine(div, {
      text: div.dataset.tegakiText,
      font: bundle,
      time: { mode: 'uncontrolled', speed: 1 / duration },
    });

    engine.pause();
    engine.seek(0);

    const overlay = div.querySelector('[data-tegaki="overlay"]');
    if (overlay) overlay.style.setProperty('white-space', 'nowrap', 'important');

    div._tegakiEngine = engine;
  });
}

function layoutTegakiOnSlide(slide) {
  slide.querySelectorAll('.tegaki-target').forEach(div => {
    const engine = div._tegakiEngine;
    if (!engine) return;
    engine._measure();
    engine._recomputeLayout();
    engine.seek(0);
  });
}

// Wait for Reveal to be ready before initializing
function setup() {
  initTegakiElements();

  Reveal.on('ready', ({ currentSlide }) => layoutTegakiOnSlide(currentSlide));
  Reveal.on('slidechanged', ({ currentSlide }) => layoutTegakiOnSlide(currentSlide));
  Reveal.on('resize', ({ scale }) => {
    document.querySelectorAll('.tegaki-target').forEach(div => applyScale(div, scale));
    layoutTegakiOnSlide(Reveal.getCurrentSlide());
  });
  Reveal.on('fragmentshown', ({ fragment }) => {
    if (fragment._tegakiEngine) {
      fragment._tegakiEngine.seek(0);
      fragment._tegakiEngine.play();
    }
  });
  Reveal.on('fragmenthidden', ({ fragment }) => {
    if (fragment._tegakiEngine) {
      fragment._tegakiEngine.pause();
      fragment._tegakiEngine.seek(0);
    }
  });
}

// Module scripts run after DOMContentLoaded (after Reveal init in Quarto)
setup();
