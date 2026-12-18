import test from 'node:test';
import assert from 'node:assert/strict';
import { manaOdds, manaOutcome } from '../assets/mana-planner.mjs';
import { distribution, rangeProbability } from '../assets/probability.mjs';
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' != ' + expected);
const base = {deck:60,seen:7,a:10,b:10,dual:4,other:0,needA:1,needB:1,generic:0};

test('a dual source can pay either color, but cannot pay both at once', () => {
  const cost = {needA:1,needB:1,generic:0};
  assert.equal(manaOutcome({a:0,b:0,dual:1,other:1,...cost}), 'shortColors');
  assert.equal(manaOutcome({a:0,b:0,dual:2,other:0,...cost}), 'ready');
  assert.equal(manaOutcome({a:0,b:1,dual:1,other:0,...cost}), 'ready');
  assert.equal(manaOutcome({a:0,b:0,dual:1,other:0,...cost}), 'shortTotal');
});

test('outcomes partition all possible opening samples', () => {
  const p = manaOdds(base);
  close(p.ready+p.shortTotal+p.shortColors,1);
  assert.ok(p.ready>0 && p.shortTotal>0 && p.shortColors>0);
});

test('generic-only cost matches exact single-target land distribution', () => {
  const p = manaOdds({...base,needA:0,needB:0,generic:3});
  close(p.ready, rangeProbability(distribution(60,24,7),3,7));
  close(p.shortColors,0);
});

test('explicit small-deck enumeration matches multivariate calculation', () => {
  const cards=['a','b','dual','other','non','non'];
  const config={deck:6,seen:3,a:1,b:1,dual:1,other:1,needA:1,needB:1,generic:1};
  const counts={ready:0,shortTotal:0,shortColors:0};
  let total=0;
  for(let i=0;i<cards.length;i++) for(let j=i+1;j<cards.length;j++) for(let k=j+1;k<cards.length;k++){
    const hand=[cards[i],cards[j],cards[k]];
    const count=key=>hand.filter(c=>c===key).length;
    counts[manaOutcome({...config,a:count('a'),b:count('b'),dual:count('dual'),other:count('other')})]++;
    total++;
  }
  const p=manaOdds(config);
  for(const key of Object.keys(p)) close(p[key],counts[key]/total);
});

test('no-source, full sample, and zero-cost edge cases', () => {
  close(manaOdds({...base,a:0,b:0,dual:0,other:0}).shortTotal,1);
  close(manaOdds({deck:4,seen:4,a:1,b:1,dual:1,other:0,needA:2,needB:1,generic:0}).ready,1);
  close(manaOdds({...base,seen:0,needA:0,needB:0,generic:0}).ready,1);
  close(manaOdds({...base,seen:0}).shortTotal,1);
});

test('replacing A-only land with flexible land cannot hurt this modeled cost', () => {
  assert.ok(manaOdds({...base,a:9,dual:5}).ready >= manaOdds(base).ready);
});

test('invalid totals, fractional counts and oversized samples are rejected', () => {
  for(const changes of [{deck:0},{seen:31},{a:61},{b:-1},{dual:0.5},{generic:31},{seen:NaN},{needA:undefined}]){
    assert.throws(()=>manaOdds({...base,...changes}),RangeError);
  }
});
