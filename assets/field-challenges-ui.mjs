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
  }

  function render() {
    list.replaceChildren();
    for (const challenge of challengesFor(filter.value)) {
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
  reset.addEventListener('click', () => {
    firstAttempts.clear();
    latestAttempts.clear();
    render();
    updateProgress();
    filter.focus();
  });
  render();
  updateProgress();
}
