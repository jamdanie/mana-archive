import test from 'node:test';import assert from 'node:assert/strict';
import {FORMAT_EXAMPLES} from '../assets/format-examples.mjs';
import {parseDeck,FORMATS} from '../assets/core.mjs';
test('constructed examples have the expected main deck size and distinct entries',()=>{for(const e of Object.values(FORMAT_EXAMPLES)){const rows=parseDeck(e.text);assert.equal(rows.reduce((n,r)=>n+r.qty,0),FORMATS[e.format]);assert.equal(rows.length,10);assert.equal(e.colors.length,1);assert.ok(e.guide.length>40);}});
test('constructed example format keys are distinct',()=>{const formats=Object.values(FORMAT_EXAMPLES).map(e=>e.format);assert.equal(new Set(formats).size,formats.length);});
