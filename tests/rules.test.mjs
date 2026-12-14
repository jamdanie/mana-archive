import test from 'node:test';import assert from 'node:assert/strict';import {BRACKETS,bracketReport,GAME_CHANGERS} from '../assets/rules.mjs';import {distribution,rangeProbability} from '../assets/probability.mjs';
test('December 2026 bracket configuration',()=>{assert.equal(BRACKETS[2].name,'Clash');assert.equal(BRACKETS[3].changers,6);assert.equal(BRACKETS[4].changers,null);});
test('Game Changer categories have unique names',()=>{const all=Object.values(GAME_CHANGERS).flat();assert.equal(new Set(all).size,all.length);});
test('fast mana and distinct Game Changers are counted',()=>{const r=bracketReport([{card:{name:'Chrome Mox'},qty:1},{card:{name:'Chrome Mox'},qty:1},{card:{name:'Entomb'},qty:1}],3);assert.equal(r.matches.length,2);assert.equal(r.fast,1);assert.equal(r.warnings.length,1);});
test('Unlimited does not impose bracket caps',()=>{assert.deepEqual(bracketReport([{card:{name:'Chrome Mox'}}],5).warnings,[]);});
test('probabilities sum to one and known examples match',()=>{const d=distribution(60,24,7);assert.ok(Math.abs(d.reduce((a,b)=>a+b,0)-1)<1e-10);assert.ok(rangeProbability(d,2,4)>.7);assert.deepEqual(distribution(10,10,2),[0,0,1]);});
test('probability rejects invalid inputs',()=>{assert.throws(()=>distribution(60,61,7));assert.throws(()=>distribution(60,20,31));});
