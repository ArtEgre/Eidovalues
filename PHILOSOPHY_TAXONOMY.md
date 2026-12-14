# Philosophical values taxonomy

Philosophy remains the single `philosophy` storage/scoring category. Four subject-based display subcategories partition the 61 values exactly once: **School** (23), **Epistemology** (8), **Metaphysics** (14) and **Social & Political Philosophy** (16). The questionnaire branches into those same groups; additional ratings are optional. The grouping is a primary navigation choice, not an assertion that schools do not cross disciplinary boundaries. No previously retained values have been deleted.

## New values

- Aleatory Materialism (`aleatory_materialism`), Metaphysics: Althusser's materialism of contingent encounters; distinct from Historical Materialism and Dialectical Materialism.
- Palamism (`palamism`), School: Gregory Palamas's theology of the divine essence and uncreated energies, participation by grace, and theosis in Christ.
- Post-Structuralism (`post_structuralism`), Social & Political Philosophy: contingent structures, discourse, subjectivity and power.
- Sophiology (`sophiology`), School: Russian theological and religious-philosophical reflection on divine Wisdom and creation, including differing and disputed formulations.

The existing Post-Anarchism description explicitly identifies its poststructuralist basis; its profile now includes `post_structuralism:Matches`. No other stated stance is added. Aleatory Materialism, Palamism and Sophiology are available to rate, save, share and display, but remain unassigned across the current ideology catalog until supported profile-level evidence is identified. They do not change rankings by themselves. This avoids inferring Palamism from Orthodox identity, Sophiology from Russian Christian thought, or Althusser's late philosophy from Marxism in general. Post-Structuralism can receive ordinary model estimates, distinguished from stated positions.

### Definition references

- [Stanford Encyclopedia of Philosophy: Louis Althusser](https://plato.stanford.edu/entries/althusser/) (materialism of the encounter).
- [St Andrews Encyclopaedia of Theology: Divine Energies](https://www.saet.ac.uk/Christianity/DivineEnergies).
- [Alexis Torrance, Human Perfection in Byzantine Theology, chapter 5](https://doi.org/10.1093/oso/9780198845294.001.0001).
- [Oxford Research Encyclopedia: Poststructuralism and Postmodernism in International Relations](https://academic.oup.com/edited-volume/61835/chapter-abstract/546989763).
- [Andrew Louth, Bulgakov and Russian Sophiology](https://doi.org/10.1093/oso/9780192882820.003.0035).
- [Bulgakov's sophiology and the neopatristic synthesis](https://doi.org/10.1007/s11212-023-09587-1).

The four SVG badges are original generated illustrations, not historical emblems. All four value labels and quiz options and all four group titles are localized in the six non-English interfaces; the new full descriptions fall back to English.

## Retired value IDs from the earlier consolidation

| Retired ID | Canonical ID |
|---|---|
| `stirnerism` | `egoism` |
| `hegelianism` | `absolute_idealism` |
| `german_idealism` | `idealism` |

These are navigation and scoring consolidations, not assertions that the historical doctrines are wholly synonymous. Historical Materialism and Dialectical Materialism remain separate. The aliases continue to work in saved profiles, shared links, old description URLs and custom axis weights. Canonical saved ratings take precedence over aliases. No new aliases or value removals are introduced.

The previous consolidation affected 23 ideology profiles, removing 11 duplicate associations. The current matrix has 383 values × 412 ideologies = 157,796 mappings (6,268 stated, 110,462 estimated, 41,066 unassigned, zero manual overrides). The main category count remains 18.

## Maintenance

- `data.js` defines `philosophySubcategories`, `philosophySubcategoryOf` and `valueDisplayGroups`.
- `questions_tree.json` contains the root, four branches and 61 terminal values.
- `locale-data.js` contains all subgroup and quiz translations.
- The catalog, picker, results, ideology descriptions, comparison, shared profile, custom axes and image exports use the common grouping metadata.
- `node tools/check_integration.js`, `node tools/check_live_quiz.js`, `node tools/check_locale.js`, `node tools/check_share.js`, `node tools/check_axes.js`, `node tools/check_matrix.js` and the browser suite validate migration, taxonomy, translations, link compatibility and matrix parity.
- If the live catalog changes, regenerate the matrix with `node tools/build_matrix.js`; maintain score JSON export parity.
