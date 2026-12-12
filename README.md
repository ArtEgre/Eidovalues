# HyperValuesForked 5.4.1

This branch imports the full [Kia Hypervalues 4.21.1 snapshot](https://github.com/kiatheprogrammr/Hypervalues/tree/448d6f86671851178686b3c17c88296f589f447f), matching the uploaded archive's Git tree, while keeping the complete preceding release under [legacy-4.1/](legacy-4.1/index.html).

The new application includes the philosophy category, expanded political data, Bayesian ranking, ideology matrix, 3D map, custom axes, comparison and tension analysis, share links, image downloads, historical imagery and mobile interface. The original signed Legionarism profile is retained (Regionalism +1.00, no explicit Centralism stance). Its old Representative Democracy opposition is migrated to the three replacement democratic values. The complete original profiles remain in legacy-4.1; the 5.1 integration preserves existing weights and adds new source-defined positions. The complete scoring matrix is regenerated from the current model. Stated stances, bounded estimates and unassigned values remain distinct. The custom profile's excluded Centralism and Disciplinarianism are not inferred back into that profile.

Quiz and custom answers use independent versioned storage keys and a tab-local mode; valid legacy value IDs migrate by their current category, and obsolete values stay in the untouched classic storage. Named saved sets can be restored or deleted locally; clearing the active result first saves a backup. English, Ukrainian, Russian, German, Spanish, Finnish and Albanian are selectable. The live NeoValues questionnaire and seven dictionaries from 5.1 preserve their value IDs. Fork-specific questions, some definitions and advanced tools still use English fallback. The previous multilingual version remains accessible. The 5.0.2 release adds tab-local mode, a regenerated matrix, visible score provenance, and additional regression checks.

## Attribution
- [NeoValues by neomediavalist](https://github.com/neomediavalist/neovalues)
- [HyperValues by hyperzen2773](https://github.com/hyperzen2773/Hypervalues)
- [Hypervalues by kiatheprogrammr](https://github.com/kiatheprogrammr/Hypervalues), including incorporated contributions from other forks documented in the donor changelog
- [HyperValuesForked by ArtEgre](https://github.com/ArtEgre/HyperValuesForked)

[CC BY-NC-SA 4.0](LICENSE); see [credits](CREDITS.md), [picture credits](pictures/ATTRIBUTION.md), and the upstream changelog for individual contributors and third-party asset licenses.

## Checks
Run `node tools/check_pages.js`, `node tools/check_scoring.js`, `node tools/check_matrix.js`, `node tools/check_share.js`, and `node tools/check_axes.js`. The imported CI workflow runs these on pushes and pull requests.

## Classic interface

The default UI restores the original NeoValues 4.0 (commit `758731216547ae66ae7259309cb791305778e315`) stylesheet, centered menu, corner theme toggle, and single-column quiz controls. Modern tools and scoring remain intact and use the original neutral palette. `style-neovalues-4.0.css` is the unmodified upstream stylesheet; `style-hv.css` adapts additional features to it. The advanced tools are accessible from the home menu and quick search.

## Live NeoValues content (5.1)

Integrates the user-supplied NeoValues.app exports of 12 December 2026: 9 new values, 24 new profiles, 29 profiles with newly listed values, eight original new SVGs, and seven language dictionaries. All existing weights (including the custom Legionarism profile) and the original 4.0 UI remain. New upstream unweighted assignments are converted to +1, not independently verified historical positions. See [integration notes](LIVE_INTEGRATION.md) and [source questionnaire](upstream/neovalues-live-2026-12-12/README.md).

## NeoBetterValues expansion (5.2)

The 5.2 release expanded the main quiz and [Values catalog](values.html) with 60 Philosophical Values, 25 Ethical Values, and 23 Praxis Ideologies. Existing value IDs and artwork carry forward. Utilitarianism and Deontology appear under Ethical Values, and saved answers follow them there. Ethical Statism, Individualism, and Counter-Economics stay in their existing categories because each value has a single scoring ID.

The expansion keeps existing signed scores and adds NeoBetterValues associations for the new entries. Associations added to existing profiles count as support at +0.60, and the scoring model counts the expansion separately when measuring how many choices a profile offers. Five donor profiles provide coverage for values absent from the existing ideology profiles. Donor questions and translations are used where supplied, with English fallback. [NeoBetterValues credits](NEOBETTERVALUES_ARTWORK.md).

## NeoBetterValues questionnaire and ideologies (5.3)

The main quiz uses NeoBetterValues questions across all 12 categories. The Authority questionnaire directs constitutional republic answers to the existing parliamentary, semi-presidential, and presidential choices. The catalog has 320 unique values and 412 ideology profiles.

The update adds 95 profiles and 30 values, keeping existing signed stances and using donor associations for the added values. The donor’s Legionarianism corresponds to the existing custom Legionarism profile. Slavery System is retained as a questionnaire option with no ranking effect because the source assigns it to no profile. Donor translations are used where supplied, with English fallback.

## Positive-first ranking (5.3.1)

When you answer with positive ratings, ranking starts with how strongly an ideology shares that support. Its unanswered opposition positions stay out of the positive-fit calculation. Matching explicit opposition, conflicts, and neutral ratings refine close matches. Together these adjustments can scale an ideology's likelihood by at most a factor of two in either direction. If you enter only negative or neutral ratings, the signed probability model uses those ratings as the available evidence.

## Guided quiz (5.4)

Start opens a guided questionnaire across all 12 categories. Each path ends at a value preview and a choice to rate it or skip. The category picker lets you revisit any category, and progress resumes in the same tab. The results page supports editing or leaving a value unanswered directly on its card. The 5.4.1 update places fork-specific choices directly under their related questions.
