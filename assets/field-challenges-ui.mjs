import { TOPICS, challengesFor, evaluateChoice } from './field-challenges.mjs';

const element = (tag, content, cls) => {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  if (cls) node.className = cls;
  return node;
};

export function mountChallenges(root) {
  if (!root) return;
  const filter = root.querySelector('#challenge-topic');
  const list = root.querySelector('#challenge-list');
  const status = root.querySelector('#challenge-progress');
  const reset = root.querySelector('#challenge-reset');
  const review = root.querySelector('#challenge-review');
  let missedOnly = false;
  // Keep first attempts separately from repeat attempts: review is allowed, but
  // changing an answer does not rewrite the progress score.
  const firstAttempts = new Map();
  const latestAttempts = new Map();

  function updateProgress() {
    const results = [...firstAttempts.values()];
    status.textContent = results.length
      ? results.filter(Boolean).length + ' of ' + results.length + ' first attempts matched the suggested answer. You can try any question again.'
      : 'Pick a situation and make your call. No score yet.';
    reset.disabled = results.length === 0;
    const misses = results.filter(value => !value).length;
    review.textContent = missedOnly ? 'Show all situations' : 'Review missed (' + misses + ')';
    review.setAttribute('aria-pressed', String(missedOnly));
  }

  function render() {
    list.replaceChildren();
    const selected = challengesFor(filter.value).filter(c => !missedOnly || firstAttempts.get(c.id) === false);
    if (!selected.length) list.append(element('p', 'No missed first attempts in this topic. Change topics or show all situations.', 'muted'));
    for (const challenge of selected) {
      const card = element('article', null, 'challenge-card');
      const header = element('div', challenge.mode, 'challenge-kind');
      const title = element('h4', challenge.title);
      title.id = 'challenge-' + challenge.id;
      card.setAttribute('aria-labelledby', title.id);
      const choices = element('div', null, 'challenge-choices');
      choices.setAttribute('role', 'group');
      choices.setAttribute('aria-label', 'Choose an answer');
      const feedback = element('p', 'Choose an answer to see the reasoning.', 'challenge-feedback');
      feedback.id = 'feedback-' + challenge.id;
      feedback.setAttribute('role', 'status');
      const show = index => {
        const result = evaluateChoice(challenge.id, index);
        if (!result) return;
        feedback.textContent = (result.correct ? 'Good call. ' : 'Think it through. ') + result.explanation;
        feedback.dataset.outcome = result.correct ? 'correct' : 'review';
        [...choices.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      };
      challenge.choices.forEach(([text], index) => {
        const button = element('button', text);
        button.type = 'button';
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-describedby', feedback.id);
        button.addEventListener('click', () => {
          const result = evaluateChoice(challenge.id, index);
          if (!firstAttempts.has(challenge.id)) firstAttempts.set(challenge.id, result.correct);
          latestAttempts.set(challenge.id, index);
          show(index);
          updateProgress();
        });
        choices.append(button);
      });
      if (latestAttempts.has(challenge.id)) show(latestAttempts.get(challenge.id));
      card.append(header, title, element('p', challenge.situation), choices, feedback);
      list.append(card);
    }
  }

  for (const [value, label] of TOPICS) {
    const option = element('option', label);
    option.value = value;
    filter.append(option);
  }
  filter.addEventListener('change', render);
  review.addEventListener('click', () => {
    missedOnly = !missedOnly;
    render();
    updateProgress();
  });
  reset.addEventListener('click', () => {
    missedOnly = false;
    firstAttempts.clear();
    latestAttempts.clear();
    render();
    updateProgress();
    filter.focus();
  });
  render();
  updateProgress();
}
