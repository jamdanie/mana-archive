# Guided budget build

The first solver covers five casual mono-color 60-card recipes. Each recipe specifies disjoint role slots and alternative card names. The browser requests the bounded union of names in one Scryfall search, optionally requests a preferred-art result page, and combines candidates with the local collection. It allocates owned printing/finish quantities, selects the lowest known-cost option per slot, then prefers the primary recipe option if the remaining budget permits. It verifies final quantity, cost and basic duplicate warnings.

All currency arithmetic uses integer cents. Unknown purchase prices are not zero. Additional-purchase mode allows fully owned unpriced cards; total-value mode does not. The individual card cap applies to purchased copies in additional-purchase mode and all selected copies in total-value mode. Art is a tie-breaker among available candidates, not an override of budget.

Preview does not replace the workspace until applied. The solver rechecks the result when settings or ownership change. It does not search every printing, enforce a tournament format, or estimate win rate. The role alternatives trade gameplay properties; they are not mechanically equivalent. Prices exclude shipping, taxes and availability.

## Example workflow

1. Select an additional-purchase or entire-deck budget and a maximum card price.
2. Choose a mono-color recipe.
3. Preview the result, review costs, role alternatives and unavailable estimates.
4. Apply the preview only if it suits the intended playstyle.
5. Review the shopping list, curve and opening-hand probabilities.

Run `node --test tests/generator.test.mjs` to exercise cost, caps, color, ownership, unknown prices and infeasible inputs.
