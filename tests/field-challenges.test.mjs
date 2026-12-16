import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, CHALLENGES, challengesFor, evaluateChoice } from '../assets/field-challenges.mjs';

test('challenge identifiers are unique and topic filters partition the complete set', () => {
  const ids = CHALLENGES.map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(challengesFor().length, CHALLENGES.length);
  const grouped = TOPICS.flatMap(([key]) => challengesFor(key));
  assert.deepEqual(grouped.map(c => c.id).sort(), ids.sort());
  assert.ok(TOPICS.every(([key]) => challengesFor(key).length >= 2));
  assert.deepEqual(challengesFor('unknown'), []);
  assert.notEqual(challengesFor(), CHALLENGES);
});

test('every challenge offers three distinct substantive choices and one correct answer', () => {
  for (const c of CHALLENGES) {
    assert.ok(c.title && c.situation);
    assert.ok(['Decision', 'Rules'].includes(c.mode));
    assert.equal(c.choices.length, 3);
    assert.equal(new Set(c.choices.map(([choice]) => choice)).size, 3);
    assert.ok(c.choices.every(([choice, reason]) => choice.length > 10 && reason.length > 20));
    assert.equal(c.choices.filter((_, i) => evaluateChoice(c.id, i).correct).length, 1);
    assert.equal(evaluateChoice(c.id, c.correct).explanation, c.choices[c.correct][1]);
  }
});

test('answers report the specific chosen explanation and reject invalid selections', () => {
  assert.equal(evaluateChoice('london', 2).correct, true);
  assert.equal(evaluateChoice('london', 1).correct, false);
  assert.match(evaluateChoice('london', 1).explanation, /graveyard/);
  for (const bad of [-1, 3, 1.5, '1', null, NaN]) assert.equal(evaluateChoice('london', bad), null);
  assert.equal(evaluateChoice('does-not-exist', 0), null);
});
