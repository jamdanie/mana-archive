# I have three lands. Why can't I cast my spell?

[Start here](start-here.md) · [Try the mana planner](https://jamdanie.github.io/mana-archive/#mana-planner)

Picture a white-and-blue deck. You have a Plains, two Islands, and an Angel that costs one generic and two white mana. Three lands. Three mana. It looks like everything should work.

The problem is that the Angel needs two white sources. An Island can cover the generic portion, but another Island cannot cover that second white symbol. That's a color problem, not a shortage of mana.

## Give the lands a job

Try the new mana planner using these hypothetical 60-card decks.

| Source group | First deck | Second deck |
| --- | ---: | ---: |
| White only | 12 | 9 |
| Blue only | 12 | 9 |
| Either white or blue | 0 | 6 |
| Other sources | 0 | 0 |
| Non-sources | 36 | 36 |

Set the cost to one white and one blue, see seven cards, and compare the two presets. Both lists have the same number of mana sources. The flexible sources give the second list more ways to produce the required colors.

The calculated results for those opening-seven samples are:

| Outcome | First deck | Second deck |
| --- | ---: | ---: |
| Enough sources with the right colors | 64.0% | 75.6% |
| Too few sources | 14.3% | 14.3% |
| Enough sources, wrong colors | 21.7% | 10.1% |

The flexible sources improve modeled color availability by about 11.6 percentage points without changing the overall source count. This is a hypothetical calculation, not an observed win rate.

One flexible source still can't pay both colors by itself. If you have one flexible land and a source that produces only black, the two-color spell may remain uncastable even though you have two lands.

## Read the result

- **Enough sources with the right colors:** the drawn cards contain enough modeled sources to pay the cost if all are immediately available.
- **Too few mana sources:** the sample doesn't even have enough total sources.
- **Enough sources, wrong colors:** there is enough total mana, but no way to allocate it to the colored requirements.

These outcomes don't overlap. The percentages describe cards drawn without replacement, before mulligans or card selection. The planner doesn't inspect your deck or infer which cards are mana sources; enter your own counts.

## Take it to the practice table

A land that enters tapped can produce the right color and still be unavailable this turn. A mana creature may need time to become usable. The calculator does not account for the land-per-turn restriction, timing, conditional costs, special mana, or those delays.

Try the Angels preset, then change the cards seen from seven to nine. Ask what would have to happen to make the assumed sources available. Draw actual hands from your saved deck, and look at how often the land you need is the land you can play now.

For a reference on mana costs and basic gameplay, see [Wizards' how-to-play guide](https://magic.wizards.com/en/how-to-play).
