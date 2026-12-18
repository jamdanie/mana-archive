import test from 'node:test';
import assert from 'node:assert/strict';
import { mountChallenges } from '../assets/field-challenges-ui.mjs';

// Small DOM double covering only the operations the mount function uses. This
// verifies UI state transitions without claiming a browser or visual audit.
class Node {
  constructor(tag) { this.tagName=tag; this.children=[]; this.attributes={}; this.dataset={}; this.events={}; this.value=''; this.disabled=false; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children=children; }
  setAttribute(key,value) { this.attributes[key]=value; }
  addEventListener(key,fn) { this.events[key]=fn; }
  click() { if (!this.disabled) this.events.click?.(); }
  focus() { this.focused=true; }
}

test('challenge session filters, remembers first attempts, permits retries and resets', () => {
  const original=globalThis.document;
  globalThis.document={createElement:tag=>new Node(tag)};
  try {
    const filter=new Node('select');
    filter.value='all';
    const list=new Node('div'), status=new Node('p'), reset=new Node('button'), review=new Node('button');
    const nodes={'#challenge-topic':filter,'#challenge-list':list,'#challenge-progress':status,'#challenge-reset':reset,'#challenge-review':review};
    mountChallenges({querySelector:selector=>nodes[selector]});
    assert.equal(list.children.length,22);
    assert.equal(filter.children.length,5);
    assert.equal(reset.disabled,true);
    filter.value='hands'; filter.events.change();
    assert.equal(list.children.length,4);
    const choices=()=>list.children[0].children[3].children;
    const feedback=()=>list.children[0].children[4];
    choices()[0].click();
    assert.match(status.textContent,/0 of 1/);
    assert.match(feedback().textContent,/Think it through/);
    choices()[1].click();
    assert.match(feedback().textContent,/Good call/);
    assert.equal(choices()[1].attributes['aria-pressed'],'true');
    assert.match(status.textContent,/0 of 1/);
    assert.equal(review.textContent,'Review missed (1)');
    review.click();
    assert.equal(review.attributes['aria-pressed'],'true');
    assert.equal(list.children.length,1);
    assert.match(feedback().textContent,/Good call/);
    filter.value='collecting'; filter.events.change();
    assert.match(list.children[0].textContent,/No missed/);
    review.click();
    assert.equal(review.attributes['aria-pressed'],'false');
    filter.value='collecting'; filter.events.change();
    choices()[2].click();
    assert.match(status.textContent,/1 of 2/);
    filter.value='hands'; filter.events.change();
    assert.match(feedback().textContent,/Good call/);
    reset.click();
    assert.match(status.textContent,/No score yet/);
    assert.equal(reset.disabled,true);
    assert.equal(review.textContent,'Review missed (0)');
    assert.equal(choices()[1].attributes['aria-pressed'],'false');
    assert.equal(filter.focused,true);
  } finally {
    if (original===undefined) delete globalThis.document;
    else globalThis.document=original;
  }
});
