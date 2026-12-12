# HyperValuesForked 5.1.0

This branch imports the full [Kia Hypervalues 4.21.1 snapshot](https://github.com/kiatheprogrammr/Hypervalues/tree/448d6f86671851178686b3c17c88296f589f447f), matching the uploaded archive's Git tree, while keeping the complete preceding release under [legacy-4.1/](legacy-4.1/index.html).

The new application includes the philosophy category, expanded political data, Bayesian ranking, ideology matrix, 3D map, custom axes, comparison and tension analysis, share links, image downloads, historical imagery and mobile interface. The original signed Legionarism profile is retained (Regionalism +1.00, no explicit Centralism stance). Its old Representative Democracy opposition is migrated to the three replacement democratic values. The complete original profiles remain in legacy-4.1; the 5.1 integration preserves existing weights and adds new source-defined positions. The complete scoring matrix is regenerated from the current model. Stated stances, bounded estimates and unassigned values remain distinct. The custom profile's excluded Centralism and Disciplinarianism are not inferred back into that profile.

Quiz and custom answers use independent versioned storage keys and a tab-local mode; valid legacy value IDs migrate by their current category, and obsolete values stay in the untouched classic storage. Named saved sets can be restored or deleted locally; clearing the active result first saves a backup. English, Ukrainian, Russian, German, Spanish, Finnish and Albanian are selectable. The live NeoValues questionnaire and seven dictionaries are integrated; the 204-value catalog preserves existing IDs. Fork-specific questions, some definitions and advanced tools still use English fallback. The previous multilingual version remains accessible. The 5.0.2 release adds tab-local mode, a regenerated matrix, visible score provenance, and additional regression checks.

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

## NeoBetterValues companion edition

The complete user-supplied NeoBetterValues static distribution is available at [neobettervalues/](neobettervalues/index.html). Its 12 dimensions, matching rules, languages, artwork and documentation are preserved in an isolated edition with separate local-storage keys. The existing HyperValues Bayesian model, custom profiles, tools, icons and legacy release are unchanged. Source: [incelibate/NeoBetterValues](https://github.com/incelibate/NeoBetterValues/tree/c9977070e8d506a2af8ae3cee4726ee89dc9c197). See [integration notes](NEOBETTERVALUES_INTEGRATION.md).
