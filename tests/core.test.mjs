import test from 'node:test';
import assert from 'node:assert/strict';
import {price,summarize,parseDeck,checks,draw,candidateQuery,TEMPLATES,purchasePlan,manaCurve,ownedAlternatives} from '../assets/core.mjs';
const card={id:'a',oracle_id:'one',name:'Example',type_line:'Creature',prices:{usd:'1.25',usd_foil:'4.99'},legalities:{commander:'legal',standard:'banned'}};
test('prices distinguish finishes and unknown',()=>{assert.equal(price(card),125);assert.equal(price(card,'foil'),499);assert.equal(price(card,'etched'),null);});
test('owned quantities are not counted twice',()=>{const rows=[{card,qty:2,finish:'nonfoil'},{card,qty:2,finish:'nonfoil'}];assert.deepEqual(summarize(rows,{'a:nonfoil':3}),{count:4,total:500,missing:125,unknown:0,unknownMissing:0,missingCount:1});});
test('unknown prices do not become zero',()=>{assert.equal(summarize([{card,qty:2,finish:'etched'}],{}).unknownMissing,2);});
test('import merges duplicate names and rejects malformed quantities',()=>{assert.deepEqual(parseDeck('2 Example\n3 Example'),[{name:'Example',qty:5}]);assert.throws(()=>parseDeck('0 Example'));});
test('starter lists contain 60 cards',()=>{for(const t of Object.values(TEMPLATES))assert.equal(parseDeck(t.text).reduce((s,x)=>s+x.qty,0),60);});
test('legality detects banned cards and duplicate oracle identities',()=>{const rows=[{card,qty:3},{card:{...card,id:'b'},qty:2}];assert.ok(checks(rows,'standard').some(x=>x.includes('banned')));assert.ok(checks(rows,'standard').some(x=>x.includes('exceeds 4')));});
test('draw does not alter original deck',()=>{const rows=[{card,qty:10}];assert.equal(draw(rows,7,()=>0).length,7);assert.equal(rows[0].qty,10);});
test('query respects cap and color identity',()=>{assert.equal(candidateQuery({format:'commander',colors:['w'],cap:5,role:'t:creature',art:'set:sld'}),'game:paper t:creature f:commander id<=w usd<=5 set:sld');});

test('purchase plan accounts for each copy only once',()=>{const rows=[{card,qty:2,finish:'nonfoil'},{card,qty:3,finish:'nonfoil'}];const plan=purchasePlan(rows,{'a:nonfoil':3});assert.equal(plan.length,1);assert.equal(plan[0].qty,2);assert.equal(plan[0].unit,125);});
test('mana curve counts quantity, lands, unknown and expensive spells',()=>{const rows=[{card:{...card,cmc:2},qty:4},{card:{...card,cmc:9},qty:1},{card:{...card,type_line:'Basic Land — Plains'},qty:20},{card,qty:2}];assert.deepEqual(manaCurve(rows),{lands:20,buckets:[0,0,4,0,0,0,0,1],unknown:2});});
test('same-card owned replacements exclude already allocated copies and distinct identities',()=>{const b={...card,id:'b'},c={...card,id:'c',oracle_id:'two'};const rows=[{card,qty:2,finish:'nonfoil'},{card:b,qty:1,finish:'nonfoil'}];const alt=ownedAlternatives(rows,{'b:nonfoil':2,'c:nonfoil':9},{'b:nonfoil':b,'c:nonfoil':c});assert.equal(alt.length,1);assert.equal(alt[0].alternatives.length,1);assert.equal(alt[0].alternatives[0].available,1);});
test('full singleton lists can exceed one API batch',()=>{assert.equal(parseDeck(Array.from({length:100},(_,i)=>'1 Card '+i).join('\n')).length,100);});
test('merged names cannot bypass copy bounds',()=>{assert.throws(()=>parseDeck('200 Example\n100 Example'));});
