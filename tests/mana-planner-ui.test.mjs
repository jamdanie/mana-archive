import test from 'node:test';
import assert from 'node:assert/strict';
import { mountManaPlanner, PRESETS } from '../assets/mana-planner-ui.mjs';
import { manaOdds } from '../assets/mana-planner.mjs';

// A minimal DOM double verifies bindings and submission behavior, not layout.
test('planner initializes, applies presets, reports invalid input and recovers', () => {
  const fields = Object.fromEntries(Object.entries(PRESETS.two).map(([key, val]) => [
    key, {value:String(val), get valueAsNumber() { return this.value.trim() === '' ? NaN : Number(this.value); }}
  ]));
  let submit;
  const form = {elements:{namedItem:key=>fields[key]},addEventListener:(event,fn)=>{if(event==='submit')submit=fn;}};
  const status = {};
  const rows = Object.fromEntries(['ready','shortTotal','shortColors'].map(key=>{
    const nodes = {output:{},meter:{}};
    return [key, {nodes,querySelector:tag=>nodes[tag]}];
  }));
  const results = {hidden:true,querySelector:selector=>rows[selector.match(/"([^"]+)"/)[1]]};
  const buttons = Object.keys(PRESETS).map(key=>({dataset:{manaPreset:key},addEventListener(event,fn){this.click=fn;}}));
  const root = {
    querySelector: selector=>({'form':form,'#mana-planner-status':status,'#mana-planner-results':results})[selector],
    querySelectorAll:()=>buttons
  };
  mountManaPlanner(root);
  assert.equal(results.hidden,false);
  const pct = value => (value*100).toFixed(1)+'%';
  assert.equal(rows.ready.nodes.output.textContent,pct(manaOdds(PRESETS.two).ready));
  buttons.find(b=>b.dataset.manaPreset==='flexible').click();
  assert.equal(fields.dual.value,'6');
  assert.equal(rows.ready.nodes.output.textContent,pct(manaOdds(PRESETS.flexible).ready));
  fields.a.value='61';
  let prevented=false;
  submit({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  assert.equal(results.hidden,true);
  assert.match(status.textContent,/source groups/);
  buttons.find(b=>b.dataset.manaPreset==='angels').click();
  assert.equal(results.hidden,false);
  assert.equal(fields.needA.value,'2');
  assert.equal(rows.ready.nodes.output.textContent,pct(manaOdds(PRESETS.angels).ready));
  fields.deck.value='';
  submit({preventDefault(){}});
  assert.equal(results.hidden,true);
});
