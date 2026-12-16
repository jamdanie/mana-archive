// Original hypothetical teaching scenarios; no opponent simulation or tournament rulings.
export const TOPICS = [
  ['hands', 'Opening hands'],
  ['mana', 'Mana and sequencing'],
  ['combat', 'Combat and interaction'],
  ['decks', 'Deck building'],
  ['collecting', 'Collecting and budget']
];

export const CHALLENGES = [
  {
    id: 'expensive-angels', topic: 'hands', title: 'Seven beautiful cards. One Plains.',
    situation: 'Your casual white Angels deck draws one Plains, two spells costing two white mana, and four large Angels. Assume no other mana source or useful one-mana play.',
    choices: [
      ['Keep; the largest creatures will win later.', 'They might, but the hand cannot currently cast a spell. It needs several useful draws before those threats matter.'],
      ['Consider a mulligan to find a playable start.', 'A new hand costs resources, but this hand asks too much of your first few draws. Look for mana and a clear early play.'],
      ['Keep; every opening hand contains enough lands.', 'The seven cards you actually draw determine the available resources. Deck construction can improve your odds, not guarantee a result.']
    ], correct: 1, mode: 'Decision'
  },
  {
    id: 'first-three-turns', topic: 'hands', title: 'A hand with a plan',
    situation: 'Your mono-white 60-card deck draws three Plains, two cheap creatures, an answer and an expensive threat. You know nothing about the opposing deck.',
    choices: [
      ['Consider keeping; there are early plays and later action.', 'There is a reasonable sequence, assuming the costs match the mana. It is not a guaranteed win, but the hand has a plan.'],
      ['Always mulligan if the most expensive spell is uncastable.', 'An opening hand can be useful even if one card must wait. You do not need to cast everything immediately.'],
      ['Mulligan until you see a specific favorite card.', 'Repeated mulligans cost cards; a functional hand can be worth more than forcing a favorite.']
    ], correct: 0, mode: 'Decision'
  },
  {
    id: 'london', topic: 'hands', title: 'The second seven',
    situation: 'In an ordinary two-player game without free mulligans, you mulligan once. You decide to keep the replacement hand of seven.',
    choices: [
      ['Keep all seven.', 'Without a free mulligan, you need to put a card on the bottom of your library.'],
      ['Discard a card into your graveyard.', 'That changes the graveyard. The London mulligan places the selected card on the bottom of your library instead.'],
      ['Put one card on the bottom of your library.', 'You start with six cards in hand. Pick the card that matters least to the sequence you intend to play.']
    ], correct: 2, mode: 'Rules'
  },
  {
    id: 'white-pips', topic: 'mana', title: 'Two lands, wrong colors',
    situation: 'You have an untapped Plains and Island. You want to cast a spell costing two white mana. Assume no other mana sources or cost changes.',
    choices: [
      ['Tap both lands and cast it.', 'The Island produces blue mana, not the second white mana required by this cost.'],
      ['Wait for another source of white mana.', 'The total mana value is two, but both symbols require white mana. A second white source solves this problem.'],
      ['Pay the missing mana with life.', 'Life does not normally replace an ordinary white mana cost. A specific effect or cost would need to allow it.']
    ], correct: 1, mode: 'Rules'
  },
  {
    id: 'faerie-choice', topic: 'mana', title: 'Play a Faerie or wait?',
    situation: 'You can cast a creature during your main phase, or keep the mana open for an instant-speed answer. You suspect an important opposing spell is coming.',
    choices: [
      ['Think about what happens if you tap out.', 'Decide which risk matters more: delaying your threat or losing access to the answer. Open mana can matter even before you spend it.'],
      ['Always cast everything as soon as possible.', 'Using mana efficiently matters, but removing your ability to respond can be costly.'],
      ['Never cast creatures before the opponent acts.', 'Waiting can also cost pressure and development. The board and matchup determine which choice is sensible.']
    ], correct: 0, mode: 'Decision'
  },
  {
    id: 'land-before-combat', topic: 'mana', title: 'The quiet land drop',
    situation: 'You have an untapped land to play and an instant combat trick in hand. You will need that land to pay for the trick this turn.',
    choices: [
      ['Wait until blockers are declared to play the land.', 'Ordinary land plays happen during your own main phase when the stack is empty and you have priority, not during combat.'],
      ['Announce the trick without paying.', 'A spell normally requires its cost to be paid during casting.'],
      ['Make the land drop in your first main phase.', 'You now have the required mana available for the trick during combat, assuming nothing else changes.']
    ], correct: 2, mode: 'Rules'
  },
  {
    id: 'blocked', topic: 'combat', title: "Bigger isn't always better",
    situation: 'Your 3/3 attacks. An opposing 2/2 blocks it. Neither creature has abilities and no other effects change combat damage.',
    choices: [
      ['Both creatures die.', 'The attacker receives two damage, which is less than its three toughness.'],
      ['The 2/2 dies; the 3/3 survives.', 'Each creature deals its power in damage to the other. The 3/3 has lethal damage for the blocker but receives only two.'],
      ['The defender takes three damage too.', 'Without trample or another relevant ability, the blocked creature does not also hit the defending player.']
    ], correct: 1, mode: 'Rules'
  },
  {
    id: 'burn-choice', topic: 'combat', title: 'Three damage, two possible jobs',
    situation: 'Your red deck has a damage spell that can hit a creature or a player. The opponent has a creature that will interfere with your attacks. You cannot finish them immediately.',
    choices: [
      ['Compare the damage saved or enabled by removing the creature with immediate player damage.', 'A spell used on a creature can open future attacks or buy time. The best choice depends on the board and how soon either player can win.'],
      ['Always aim damage at the opponent.', 'The creature might prevent more damage than the spell itself would deal to the player.'],
      ['Every creature must be removed immediately.', 'Some threats are safe to race, and your damage spell might be needed for the last few points.']
    ], correct: 0, mode: 'Decision'
  },
  {
    id: 'curve', topic: 'decks', title: 'The great five-mana pile',
    situation: 'Your deck keeps drawing high-cost spells and cannot do much on the first three turns. You have no special plan to accelerate mana.',
    choices: [
      ['Add another expensive finisher.', 'More finishers do not solve the repeated problem of having no early play.'],
      ['Buy the most expensive printing of your best card.', 'The art treatment does not change what your gameplay card normally does.'],
      ['Test replacing a few expensive spells with cheaper useful plays.', 'Start with a specific change to the curve and compare opening hands. The problem may also involve your mana sources.']
    ], correct: 2, mode: 'Decision'
  },
  {
    id: 'draft', topic: 'decks', title: 'Your pool, not your wish list',
    situation: 'You are building a Limited deck from an event pool. You have a very exciting spell in a third color, but your available mana sources do not support it well.',
    choices: [
      ['Include it regardless of the mana.', 'A powerful spell cannot help while stuck in your hand.'],
      ['Compare its payoff with the cost of making that color reliably available.', 'A splash can be worthwhile, but only if the card and mana support justify the risk. Use the pool that actually exists.'],
      ['Every Limited deck must play exactly two colors.', 'Two colors can be a useful starting point; the format and pool may justify a different plan.']
    ], correct: 1, mode: 'Decision'
  },
  {
    id: 'format', topic: 'decks', title: 'Same spell, different table',
    situation: 'You built a fun casual list and want to bring it to a Pioneer event. The deck studio flags an uncertain legality result.',
    choices: [
      ['Check the official format requirements and current card legality.', 'A casual sample and a live card-data check are useful starting points, but you need the event rules before committing to the list.'],
      ['Assume any 60-card list is allowed.', 'Deck size is only one requirement. Card eligibility, bans and other construction rules also matter.'],
      ['Switch the artwork and ignore the warning.', 'Choosing another treatment does not generally solve a gameplay-card eligibility problem.']
    ], correct: 0, mode: 'Decision'
  },
  {
    id: 'same-identity', topic: 'collecting', title: 'Four copies, two kinds of art',
    situation: 'You need four copies of a card. Your binder has two regular copies and two different-printing copies with the same gameplay identity, and all are suitable for your intended game.',
    choices: [
      ['Buy four new copies because the artwork differs.', 'The artwork difference alone does not require a purchase. Check the printings you already own.'],
      ['List the deck as owning only two cards permanently.', 'Ownership can track both printings separately. You can also adjust the deck to include the copies you have.'],
      ['Allocate the owned copies, then review the exact-printing shopping list.', 'You can satisfy the gameplay requirement with the versions you own. The collection view tracks the physical copies separately.']
    ], correct: 2, mode: 'Decision'
  },
  {
    id: 'unknown-price', topic: 'collecting', title: 'The mysterious foil price',
    situation: 'An unowned foil printing has no reference price. The deck has $10 of budget left.',
    choices: [
      ['Treat the blank value as $0.', 'Missing price information is not a free card. The estimate is incomplete.'],
      ['Check an actual listing before relying on the budget.', 'The card may cost more than $10, or not be readily available. Also consider condition, shipping and tax.'],
      ['Assume every foil costs the same as nonfoil.', 'Different finishes can have different prices and availability.']
    ], correct: 1, mode: 'Decision'
  },
  {
    id: 'shared-binder', topic: 'collecting', title: 'One card, two saved decks',
    situation: 'Two decks both use a copy of the same exact printing and finish. You own only one copy and want both decks assembled at the same time.',
    choices: [
      ['Review the allocation conflict before ordering another copy.', 'If you build both simultaneously, a single physical card cannot fill both slots. A different owned printing may cover a shortage if you adjust the list.'],
      ['Saving each deck creates a second owned card.', 'A saved deck is a list, not a physical copy. Ownership stays in the collection.'],
      ['Always buy a second copy even if you only play one deck at a time.', 'If you do not need both decks assembled simultaneously, moving a card between decks may be enough.']
    ], correct: 0, mode: 'Decision'
  }
];

export function challengesFor(topic = 'all') {
  return topic === 'all' ? CHALLENGES.slice() : CHALLENGES.filter(c => c.topic === topic);
}

export function evaluateChoice(id, choiceIndex) {
  const challenge = CHALLENGES.find(c => c.id === id);
  if (!challenge || !Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= challenge.choices.length) return null;
  return { correct: choiceIndex === challenge.correct, explanation: challenge.choices[choiceIndex][1] };
}
