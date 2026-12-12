# NeoBetterValues implementation notes

NeoBetterValues is an expanded derivative of NeoValues (https://github.com/neomediavalist/neovalues), licensed CC BY-NC-SA 4.0. The original `LICENSE` and attribution are kept; this derivative stays noncommercial and ShareAlike.

## Twelve dimensions

The website retains its original nine dimensions plus Philosophical Values (11 existing values), Ethical Values (16 values after this expansion), and Praxis Ideologies (6 existing values). Ethical Statism remains an Ethical Value; existing descriptions, references, and artwork are preserved.

## Questionnaire

The original quiz remains a branching decision tree (no numeric questionnaire scoring), with previous-question navigation, automatic progression, and one tree per category. The Ethical Values tree now reaches all 16 ethical positions, including the 12 new entries. The new question text is authored in English; existing language fallback behavior remains in place.

## Ideology profiles and matching

The existing 240-ideology database and its conventional category profiles are retained. Specific philosophical, ethical, and praxis associations are merged into existing profiles; additional conservative family-level defaults fill remaining gaps. These family defaults are explicit in `data.js` and should be treated as broad starting associations for later ideology-by-ideology scholarly review, not as claims that every member of a political family shares one doctrine.

The results matcher now scores every answered category in an ideology profile. Exact category matches score 1.0; same-subcategory compatibility scores 0.35; philosophical, ethical, and praxis dimensions receive a modest 1.2 weight and a small bonus when multiple new dimensions match together. Existing incompatibility rules remain active. A full exact result requires all 12 questionnaire dimensions and at least two matching profile categories. Partial saved results can still produce a closest-match result when at least two dimensions are available, but are never labeled exact.

## Black sheep

An ideology with no philosophical, ethical, or praxis associations is classified as a black sheep. Four deliberately unassigned fictional/experimental entries currently meet that definition. Black sheep receive an 18-point rarity deduction followed by a 0.72 multiplier; they remain in the candidate pool and can still be returned when their conventional profile is a sufficiently strong fit.

## Icons and translations

All existing artwork and icon paths are preserved. Twelve new ethical-value SVG icons were added. New ethical value names have English, Ukrainian, Russian, German, and Spanish labels. English descriptions are supplied for the new entries and use the existing description fallback in other languages. New question wording uses the quiz's existing English fallback behavior.

## Main menu and accelerationist update

The main screen now shows only Start, Custom Results, Values, and Ideologies. The Change log, Contact, License, and Other Tests buttons and the Support, Discord, and GitHub footer icons were removed from `index.html`. The pages and assets themselves (`changelog.html`, `contact.html`, `licpage.html`, `support.html`, `LICENSE`, and the SVGs) are still in the archive but no longer linked from the main screen; the CC BY-NC-SA 4.0 `LICENSE` file and attribution above still apply.

Landianism was removed (data and all five languages) and replaced by two Accelerationist-group ideologies:

- Xenocapitalism (Nick Land's earlier work): Minarchism (Authority) with Counter-Economics (Praxis).
- Dark Enlightenment (Nick Land's later work): Neocameralism plus Autocracy (Authority), more authoritarian Social Control, Revolutionary Vanguardism (Praxis).

Nine further Accelerationist ideologies were added, each with explicit Philosophical, Ethical, and Praxis values: Defensive Accelerationism, Techno-Optimism, Xenofeminism, Fully Automated Luxury Communism, Network State, Singularitarianism, Marxist Accelerationism, Stoic Accelerationism (a hybrid), and Paradise Engineering. Names are translated in all five languages; descriptions are provided in English (plus uk/ru/de/es for the two Land entries) and fall back to English elsewhere. These profiles are conceptual associations, not claims that every adherent shares one doctrine.

## Traditional Progressivism in the questionnaire

Traditional Progressivism (Culture) is now reachable as one added option on the existing Culture question "What should be the main goal of cultural reform?" (`c_prog_1`), with text in all five languages. No other questions or nodes changed.

## Philosophical expansion, ethical icons, and ideology expansion

Philosophical Values grew from 11 to 52. Added (with icons, descriptions, quiz paths, and subcategories): Kantianism, Nietzscheanism, German Idealism, Actual Idealism, Spinozism, Machiavellianism, Hegelianism, Rousseauianism, Platonism / Neo-Platonism, Aristotelianism, Fichteanism, Cynicism, Relativism, Solipsism, Fatalism, Determinism, Skepticism, Confucianism, Daoism, Legalism, Thomism, Hobbesianism, Lockeanism, Positivism, Phenomenology, Dialectical Materialism, Transcendentalism, Objectivism (Philosophy), Stirnerism, Pantheism, Buddhism, Mohism, Ubuntu, Pessimism, Perennialism, Personalism, Gnosticism, Naturalism, Cartesianism, Humeanism, and Burkeanism. Epicureanism, Utilitarianism, Deontology, and Asceticism already existed (the last three as Ethical Values) and were not duplicated.

The quiz reaches the new values through seven new philosophical branches (`p_german`, `p_forms`, `p_critique`, `p_polis`, `p_fate`, `p_necessity`, `p_living`) plus extra options on existing questions. Every value is reachable.

`philosophicalSchoolAssociations` in `data.js` maps the new schools onto the ideologies they correspond to; it adds to, and never replaces, existing values. Existentialism and Absurdism, which no ideology previously held, were also assigned.

The twelve placeholder Ethical Values icons were redrawn in the badge style (see `ICON_CREDITS.md`).

61 ideologies were added (311 in total), including Siegeism, which intentionally has no philosophical, ethical, or praxis values. Also fixed: Russian Imperial Cult's taxation value (wrong letter case made it unreachable) and an invalid philosophical value on Libertarianism.

## Ethical values expansion and icon sources

Ethical Values grew from 16 to 27: Contractualism, Care Ethics, Divine Command Ethics, Natural Law, Eudaimonism, Natural Rights, Ecocentrism, Authenticity Ethics, Nonviolence, Moral Sentimentalism, and Honor Ethics. They have icons, five-language names, English descriptions, a new "Rights, law, and what people are owed" branch (`e_rights`) plus options on existing ethical questions, a new `rights_and_law` subcategory, and assignments to matching ideologies through `ethicalSchoolAssociations` in `data.js`.

All "AI generated" labels were removed. Every icon that carried one now cites a reference for the idea its glyph depicts (mostly Wikipedia articles) in `iconSources`, following the Postmodernism / chaos star example.

## Remade formerly AI-labelled icons

The 20 icons that used to carry an "AI generated" label were redrawn as badge-style SVGs with open-licensed glyphs (see `ICON_CREDITS.md`). Hierarchical Communism no longer needs its `png` entry in `valueIconExtensions`, and its old PNG was removed. Each icon's `iconSources` link still points to the concept it depicts.

## Praxis expansion and icon restyle

Praxis Values grew from 6 to 24 (Civil Disobedience, Guerrilla Struggle, Community Organizing, Entryism, Metapolitics, Prefigurative Politics, Mutual Aid, Trade Unionism, Secession and Exit, Coup d'État, Populist Mobilization, Acceleration Strategy, Strategic Withdrawal, Restorationism, Mass Party Building, Popular Education, Agitation and Propaganda, Boycott and Divestment). Quiz paths: `r_mobilize` and `r_culture` are new branches, plus options on `r1`, `r_reform`, `r_rupture`, `r_build`, and `r_withdraw`.

`praxisAssignments` in `data.js` REPLACES the praxis values that ideologies had received from group defaults (298 ideologies), because six values were too few to describe most movements accurately. Dystopian entries and Siegeism intentionally keep no praxis value.

All icons made for this project (philosophical, ethical, praxis, and the 20 remade older icons) were restyled to resemble the original artwork: gold or colored rings, two-tone splits, sunbursts, glyphs inside cogs, laurel wreaths, and light-background variants. Collective Distribution is now the supplied hammer and sickle, fitted inside a circle; Hierarchical Communism is back to the original artwork.

## Main menu rework, values for the original categories, and more ideologies

`index.html` was rebuilt: a hero (eyebrow, title, tagline, live counts of dimensions, values, and ideologies read from `data.js`), a prominent Start button, and Custom results, Values, and Ideologies as cards. It reuses the existing theme variables, fonts, and corner theme toggle; new rules are in the "Main menu" section at the end of `style.css`, and the new text is in the `ui` block of all five languages. A small non-clickable attribution line (NeoValues, CC BY-NC-SA 4.0) sits at the bottom.

29 values were added to the original nine categories: Islamic Economics, Gift Economy, Energy Accounting, Stakeholder Capitalism; Wealth Tax, Basic Income Dividend, Sovereign Wealth Fund; Libertinism, Puritanism, Folk Traditionalism; Epistocracy, Kritarchy, Elective Monarchy, Participatory Democracy; Constitutional Patriotism, Localism, Assimilationism; Non-Alignment, Collective Security, Autarky; Appropriate Technology, Open-Source Commons, Degrowth; Rehabilitationism, Harm Reduction, Zero Tolerance; City-State, Bioregionalism, Supranational Union. They are defined in the `ADDED VALUES` block at the end of `data.js` (values, subcategories, sources, and associations with existing ideologies) and reached in the quiz through one new "more specific" option and node per category (`e_more`, `r_more`, `c_more`, `a_more`, `n_more`, `f_more`, `t_more`, `sc_more`, `to_more`).

35 more ideologies were added (346 in total). Fair Tax and Traditional Progressivism, which no ideology previously held, were also assigned.

## Slavery System, Futurism, counter-economics, and fascist-era profiles

- New Economics value: Slavery System (reached from the "alternative or specific model" question, with a shackles icon). No ideology holds it yet.
- New Culture value: Futurism, using the supplied dagger-and-oak icon and the supplied description.
- Counter-economics was removed from Economics (its quiz option, node, value text, and icon source) and now lives only in Praxis. Agorism, Left-Agorism, Crypto-Anarchism, Avaritionism, Agorist Minarchism, Right-Accelerationism, and Xenocapitalism had their Economics value replaced (Mutualism for Left-Agorism, Laissez-Faire for the rest), and Right-Accelerationism gained Counter-Economics as a Praxis.
- Applied in the `CORRECTIONS` block at the end of `data.js`: Italian Fascism gained Alternative Modernism (culture) and Regimentalism (social control); National-Socialism gained Alternative Modernism; Sansepolcrismo now has Corporatism + Social Corporatism, Alternative Modernism + Futurism (replacing Progressivism), and Civic + Romantic Nationalism; the Futurism ideology gained the Futurism value; Juche and Stalinism have no cultural value, and Juche gained Totalism.
- The Italian Fascism, National-Socialism, and Sansepolcrismo descriptions (all five languages) now name the terms used in their own doctrines and anthems.
- Supranational Union's icon was redrawn as the European flag's circle of stars. Alternative Modernism keeps its original ouroboros icon (a redraw as Italian Rationalist architecture was tried and reverted at the author's request); its source link points to the Ouroboros article.
