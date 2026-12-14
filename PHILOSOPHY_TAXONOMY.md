# Philosophical values taxonomy

Philosophy remains the single `philosophy` storage/scoring category. Its eight subject-based display subcategories partition the 57 retained values exactly once. The quiz's root branches into those same groups; rating another philosophy value is optional. Broad positions and narrower philosophical schools remain distinct unless explicitly consolidated.

## Retired value IDs

| Retired ID | Canonical ID |
|---|---|
| `stirnerism` | `egoism` |
| `hegelianism` | `absolute_idealism` |
| `german_idealism` | `idealism` |

These are navigation and scoring consolidations, not assertions that the historical doctrines are wholly synonymous. Historical Materialism and Dialectical Materialism are intentionally separate: production, class and historical development versus material reality, contradiction and transformation.

The three IDs remain valid aliases in scoring. Old saved profiles and shared links are canonicalized when restored or imported, without counting duplicate ratings; an explicitly saved canonical rating (including zero or a negative rating) wins over the alias. Old description URLs resolve to the retained value. Custom axis weights migrate with the same precedence. Original archived data, historical release notes, original artwork and the separate ideology names (including Young Hegelianism, Right Hegelianism and Stirnerite Egoism) are retained for provenance.

For ideology stances, merge duplicate associations using the stronger numeric stance under the existing scale (Matches=1, Matches Highly=0.67, Leans Match=0.33); no new inferred stance is promoted to a stated one. 23 ideology profiles changed, 11 duplicate associations were removed, and 3 merged associations had unequal ratings. All 412 ideology names remain. The matrix was rebuilt with the repository's existing algorithm: 379 values × 412 ideologies = 156,148 mappings (6,267 stated, 110,278 estimated, 39,603 unassigned).

## Maintenance

- `data.js` defines `philosophySubcategories`, `philosophySubcategoryOf` and `valueDisplayGroups`.
- `questions_tree.json` contains the root, eight branches and exactly 57 terminal values.
- `locale-data.js` contains all subgroup and quiz translations for the supported languages. Updated full descriptions without verified translations fall back to the revised English source instead of stale text.
- The catalog, picker, results, ideology descriptions, comparison, shared profile and custom axes display these groups. Image exports keep groups separated.
- `node tools/check_integration.js`, `node tools/check_live_quiz.js`, `node tools/check_locale.js`, `node tools/check_share.js`, `node tools/check_axes.js`, `node tools/check_matrix.js` and the browser suite validate migration, taxonomy, translations, link compatibility and matrix parity.
- If the live catalog changes, regenerate the matrix with `node tools/build_matrix.js`; maintain score JSON export parity.
