# HyperValuesForked 5.0.3

This branch imports the full [Kia Hypervalues 4.21.1 snapshot](https://github.com/kiatheprogrammr/Hypervalues/tree/448d6f86671851178686b3c17c88296f589f447f), matching the uploaded archive's Git tree, while keeping the complete preceding release under [legacy-4.1/](legacy-4.1/index.html).

The new application includes the philosophy category, expanded political data, Bayesian ranking, ideology matrix, 3D map, custom axes, comparison and tension analysis, share links, image downloads, historical imagery and mobile interface. The original signed Legionarism profile is retained (Regionalism +1.00, no explicit Centralism stance). Its old Representative Democracy opposition is migrated to the three replacement democratic values. Other ideology profiles follow the donor's dataset; the complete original profiles remain in legacy-4.1. The complete scoring matrix is regenerated from the current model. Stated stances, bounded estimates and unassigned values remain distinct. The custom profile's excluded Centralism and Disciplinarianism are not inferred back into that profile.

Quiz and custom answers use independent versioned storage keys and a tab-local mode; valid legacy value IDs migrate by their current category, and obsolete values stay in the untouched classic storage. Named saved sets can be restored or deleted locally; clearing the active result first saves a backup. English, Ukrainian, Russian, German and Spanish are selectable. All 195 value labels are covered; previously translated definitions are used only when their English source still matches. Reworded quiz questions, many definitions and parts of the advanced tools remain in English; the previous multilingual version remains accessible. The 5.0.2 release adds tab-local mode, a regenerated matrix, visible score provenance, and additional regression checks.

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
