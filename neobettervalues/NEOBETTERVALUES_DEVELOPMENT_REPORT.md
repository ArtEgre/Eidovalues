# NeoBetterValues — Development Report

## Scope and preservation

The supplied archive was extracted and inspected before changes. The project uses `data.js` for categories and ideology profiles, `results.html` for matching, `quiz.js` plus `questions_tree.json` for the branching questionnaire, and `translations.js` / `i18n.js` for localization. The existing layout, pages, 240 ideology entries, original category values, descriptions, navigation, and original assets were retained.

## 1. Ethical values added

Twelve distinct ethical frameworks were added (16 total, including the four pre-existing entries):

- Deontology
- Virtue Ethics
- Altruism
- Collectivism
- Individualism
- Reciprocal Ethics
- Consequentialism
- Moral Relativism
- Moral Absolutism
- Compassionism
- Perfectionism
- Asceticism

Each has a unique identifier, display name, English description, subcategory placement, questionnaire endpoint, and a dedicated SVG icon. Display names were added in English, Ukrainian, Russian, German, and Spanish. Other-language descriptions use the site's existing English fallback.

## 2. Existing ideology associations expanded

Philosophical, ethical, and praxis associations were merged into existing ideology definitions rather than replacing their conventional political profiles. Specific associations include, among others:

- Agorism — Pragmatism; Ethical Egoism and Individualism; Counter-Economics.
- Syndicalist traditions — Materialism; Collectivism and Reciprocal Ethics; General Strike and/or Dual Power.
- Marxist traditions — Materialism and Collectivism; Revolutionary Vanguardism where appropriate to the profile.
- Social-democratic traditions — Humanism; Utilitarianism and/or Compassionism; Reformism.
- Liberal traditions — Rationalism; Deontology and Individualism; Reformism.
- Anarchist traditions — associations vary by economic orientation, with Dual Power, General Strike, or Counter-Economics used where appropriate.
- Technocratic traditions — Rationalism and Empiricism; Consequentialism; Reformism.

Twenty-three ideology names receive individually specified association overlays. Remaining gaps are filled by explicit, limited profiles for the existing ideology families. Those family-level defaults are a practical baseline, not a substitute for further individual historical review; the code comments and implementation notes identify this limitation.

## 3. New ideologies

No new ideology entries were created. The existing database already contains 240 entries and has sufficient coverage for the requested illustrative combinations; adding near-duplicates would have reduced clarity.

## 4. Matching algorithm

The results matcher now considers all 12 categories defined in an ideology profile:

- Exact category match: 1.0 points.
- Same-subcategory compatibility: 0.35 points.
- Philosophical, ethical, and praxis categories: 1.2 weighting each.
- A small bonus rewards a match spanning more than one of the three newer dimensions.
- Existing incompatible-subcategory penalties remain active.
- Ideologies may retain multiple allowed values within a category.
- At least two profile categories must match before an ideology is considered.
- A full exact result requires a complete 12-dimension questionnaire result; partial saved results can still produce a closest match once at least two dimensions are available.

The three newer dimensions are therefore part of scoring rather than display-only questionnaire results.

## 5. Black sheep

An ideology is classified as black sheep when it has no philosophical, ethical, or praxis association. Four deliberately unassigned fictional/experimental entries currently qualify. Their score receives an 18-point deduction and a 0.72 multiplier. They remain eligible for results; a targeted test confirmed that a black sheep profile can still become the primary result when its conventional profile is a strong fit.

## 6. Tests performed

- JavaScript syntax validation (`node --check`) for `data.js`, `quiz.js`, `i18n.js`, `translations.js`, `theme.js`, and the inline results script.
- JSON parsing of `questions_tree.json`.
- Questionnaire tree inspection confirming all 12 new ethical values are reachable as endpoints and all pre-existing ethical endpoints remain present.
- Data integrity audit across the 240 ideology profiles. The newly added philosophical, ethical, and praxis associations use values in their corresponding category lists.
- Icon asset audit across every category value: no missing local icon paths were found.
- Executed the actual results script in a lightweight mocked DOM environment:
  - Agorism-aligned answers returned Agorism as the primary result.
  - Changing the philosophical, ethical, and praxis answers changed the result ranking.
  - A partial saved result returned a closest-match result without claiming an exact match.
  - A black sheep ideology remained obtainable as a primary result.

## 7. Remaining issues and limitations

- No real browser automation or manual browser testing was available in this run. The tests above are static validation and JavaScript execution with a mocked DOM, not a claim that all visual/browser behavior has been verified.
- Family-level defaults improve coverage but are necessarily broad. A future editorial pass should review individual ideology associations against primary historical and theoretical sources, especially for composite, fictional, or contested labels.
- New question wording is English-first and relies on existing fallback behavior; localized ethical value names are supplied in all five supported languages, while new descriptions fall back to English.
