import { manaOdds } from './mana-planner.mjs';

export const PRESETS = {
  two: {deck:60,seen:7,a:12,b:12,dual:0,other:0,needA:1,needB:1,generic:0},
  flexible: {deck:60,seen:7,a:9,b:9,dual:6,other:0,needA:1,needB:1,generic:0},
  angels: {deck:60,seen:9,a:24,b:0,dual:0,other:0,needA:2,needB:0,generic:1}
};

export function mountManaPlanner(root) {
  if (!root) return;
  const form = root.querySelector('form');
  const fields = Object.keys(PRESETS.two);
  const status = root.querySelector('#mana-planner-status');
  const results = root.querySelector('#mana-planner-results');
  function calculate() {
    const input = Object.fromEntries(fields.map(key => [key, form.elements.namedItem(key).valueAsNumber]));
    try {
      const odds = manaOdds(input);
      const format = n => (Math.max(0, Math.min(1, n)) * 100).toFixed(1) + '%';
      for (const [key, value] of Object.entries(odds)) {
        const row = results.querySelector('[data-outcome="' + key + '"]');
        row.querySelector('output').textContent = format(value);
        row.querySelector('meter').value = Math.max(0, Math.min(1, value));
      }
      results.hidden = false;
      status.textContent = 'Calculated for ' + input.seen + ' random cards from a ' + input.deck + '-card library. Percentages are rounded.';
    } catch (error) {
      results.hidden = true;
      status.textContent = error.message;
    }
  }
  function applyPreset(key) {
    const preset = PRESETS[key];
    if (!Object.hasOwn(PRESETS, key)) return;
    for (const [name, value] of Object.entries(preset)) form.elements.namedItem(name).value = String(value);
    calculate();
  }
  form.addEventListener('submit', event => { event.preventDefault(); calculate(); });
  for (const button of root.querySelectorAll('[data-mana-preset]')) {
    button.addEventListener('click', () => applyPreset(button.dataset.manaPreset));
  }
  calculate();
}
