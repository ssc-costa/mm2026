import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../assets/landing.js', import.meta.url), 'utf8');

function fixture() {
  const events = new Map(), panelEvents = new Map(), docEvents = new Map(), winEvents = new Map();
  const classes = new Set(), attrs = new Map();
  let visibility = 'block', focused = false;
  const menu = {addEventListener: (k, fn) => events.set(k, fn), setAttribute: (k, v) => attrs.set(k, v), focus: () => { focused = true; }};
  const panel = {
    classList: {
      contains: key => classes.has(key),
      toggle(key, force) { if (force) classes.add(key); else classes.delete(key); }
    },
    addEventListener: (k, fn) => panelEvents.set(k, fn)
  };
  const year = {textContent: ''};
  vm.runInNewContext(script, {
    document: {
      querySelector: key => key === '[data-menu-button]' ? menu : panel,
      querySelectorAll: () => [year],
      addEventListener: (k, fn) => docEvents.set(k, fn)
    },
    window: {addEventListener: (k, fn) => winEvents.set(k, fn)},
    getComputedStyle: () => ({display: visibility})
  });
  return {
    open: () => events.get('click')(),
    link: () => panelEvents.get('click')({target: {closest: () => ({})}}),
    escape: () => docEvents.get('keydown')({key: 'Escape'}),
    resize: () => { visibility = 'none'; winEvents.get('resize')(); },
    isOpen: () => classes.has('open'),
    expanded: () => attrs.get('aria-expanded'),
    focused: () => focused,
    year
  };
}

test('mobile menu closes before the quote anchor is followed', () => {
  const f = fixture();
  f.open();
  assert.equal(f.isOpen(), true);
  assert.equal(f.expanded(), 'true');
  f.link();
  assert.equal(f.isOpen(), false);
  assert.equal(f.expanded(), 'false');
});

test('Escape closes navigation and returns keyboard focus; desktop resize closes it', () => {
  const f = fixture();
  f.open();
  f.escape();
  assert.equal(f.isOpen(), false);
  assert.equal(f.focused(), true);
  f.open();
  f.resize();
  assert.equal(f.isOpen(), false);
  assert.equal(f.expanded(), 'false');
  assert.equal(f.year.textContent, new Date().getFullYear());
});
