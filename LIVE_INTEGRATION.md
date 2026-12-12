# Live NeoValues content integration (candidate)

Source: user-provided live exports from neovalues.app on 12 December 2026. Preserve original NeoValues 4.0 UI and original assets, all pre-existing explicit stance weights, stable value IDs and Philosophy. New values listed by upstream in category-based profiles are converted to +1 (an adaptation, not original numeric weights). No invented opposition weights. Existing profiles only receive explicitly listed new values; Legionarism is unchanged. Republic labels map to existing democratic-system IDs; the existing SVGs remain. Question wording for upstream nodes uses all seven dictionaries; additional fork-only branches retain the older English wording where translations are unavailable. Amoralism and Egoism stay in Philosophy. English fallback for fork-exclusive descriptions and UI; mojibake repaired where reversible. Original icon source notices retained, individual licenses not independently audited.

```json
{
  "added": [
    {
      "cat": "economics",
      "id": "barter_trade"
    },
    {
      "cat": "economics",
      "id": "integral_humanism"
    },
    {
      "cat": "resource_management",
      "id": "negative_income_taxation"
    },
    {
      "cat": "resource_management",
      "id": "tributary_system"
    },
    {
      "cat": "authority",
      "id": "anocracy"
    },
    {
      "cat": "authority",
      "id": "scientocracy"
    },
    {
      "cat": "nation",
      "id": "dynastic_loyalty"
    },
    {
      "cat": "foreign",
      "id": "settlerism"
    },
    {
      "cat": "social_control",
      "id": "rehabilitationism"
    }
  ],
  "newProfiles": [
    "Revolutionary Nationalism",
    "Social Authoritarianism",
    "State Liberalism",
    "Gay Techno-Fascism",
    "Dattopanti Hindutva",
    "Platonism",
    "Social Credit",
    "Kraterocracy",
    "Legitimism",
    "Jacksonianism",
    "Monroeism",
    "Friedmanism",
    "Saint-Simonianism",
    "Inca Socialism",
    "Labor Zionism",
    "Revisionist Zionism",
    "Religious Zionism",
    "General Zionism",
    "Maximalist Revisionism",
    "Kahanism",
    "Hayekism",
    "Ballism",
    "Zogism",
    "Nolism"
  ],
  "extended": [
    [
      "Italian Fascism",
      [
        "settlerism"
      ]
    ],
    [
      "National-Socialism",
      [
        "settlerism"
      ]
    ],
    [
      "National Primitivism",
      [
        "barter_trade"
      ]
    ],
    [
      "Optimateism",
      [
        "tributary_system"
      ]
    ],
    [
      "Carlism",
      [
        "dynastic_loyalty"
      ]
    ],
    [
      "Autocratic Monarchism",
      [
        "tributary_system",
        "dynastic_loyalty"
      ]
    ],
    [
      "Reactionary Feudalism",
      [
        "tributary_system",
        "dynastic_loyalty"
      ]
    ],
    [
      "Neo-Absolutism",
      [
        "dynastic_loyalty"
      ]
    ],
    [
      "Feudal Monarchism",
      [
        "tributary_system",
        "dynastic_loyalty"
      ]
    ],
    [
      "Clerical Monarchism",
      [
        "dynastic_loyalty"
      ]
    ],
    [
      "Conservative Technoliberalism",
      [
        "negative_income_taxation"
      ]
    ],
    [
      "Right-Social Authoritarianism",
      [
        "anocracy"
      ]
    ],
    [
      "Putinism",
      [
        "anocracy"
      ]
    ],
    [
      "Post-Soviet Autocracy",
      [
        "anocracy"
      ]
    ],
    [
      "Davos System",
      [
        "scientocracy"
      ]
    ],
    [
      "Nordic Model",
      [
        "rehabilitationism"
      ]
    ],
    [
      "Social Democracy",
      [
        "rehabilitationism"
      ]
    ],
    [
      "Neoliberalism",
      [
        "negative_income_taxation"
      ]
    ],
    [
      "Social Liberalism",
      [
        "rehabilitationism"
      ]
    ],
    [
      "Bleeding-Heart Liberalism",
      [
        "negative_income_taxation"
      ]
    ],
    [
      "Liberal Social Authoritarianism",
      [
        "anocracy"
      ]
    ],
    [
      "Techno-Neoliberalism",
      [
        "scientocracy"
      ]
    ],
    [
      "Liberal Imperialism",
      [
        "settlerism"
      ]
    ],
    [
      "Democratic Socialism",
      [
        "rehabilitationism"
      ]
    ],
    [
      "Cyber-Communism",
      [
        "scientocracy"
      ]
    ],
    [
      "Bleeding-Heart Libertarianism",
      [
        "negative_income_taxation"
      ]
    ],
    [
      "Anarcho-Primitivism",
      [
        "barter_trade"
      ]
    ],
    [
      "World State Fordism",
      [
        "scientocracy"
      ]
    ],
    [
      "One State Benefactorism",
      [
        "scientocracy"
      ]
    ]
  ],
  "skipped": [],
  "aliases": {
    "presidential": "presidential_democracy",
    "semi_presidential": "semi_presidential_democracy",
    "parliamentary_republic": "parliamentary_democracy"
  },
  "extrasByCat": {
    "economics": [
      "state_corporatism",
      "cyberunionism"
    ],
    "resource_management": [
      "protectionism"
    ],
    "culture": [
      "futurism"
    ],
    "authority": [
      "deliberative_democracy",
      "organic_democracy",
      "productive_democracy",
      "organic_statism"
    ],
    "nation": [
      "individualism"
    ],
    "foreign": [
      "containment"
    ],
    "technology": [],
    "social_control": [
      "social_autonomy"
    ],
    "territorial_organization": [
      "panarchy",
      "decentralised_unitarism"
    ]
  },
  "values": 204,
  "ideologies": 312,
  "stats": {
    "S": 5512,
    "E": 50873,
    "N": 7263
  },
  "questions": 87,
  "terminal": 204
}
```

## Final quiz routing correction

Fork-only choices are placed in their closest upstream question using the previous fork's original explicit answer wording, not generic one-click shortcuts. The nation root wording is adapted to refer to individual autonomy rather than Egoism (kept in Philosophy). The 13 fork-only answer texts retain English with translated value-name prefixes where available. Final counts: {"questions":82,"answers":276,"terminals":204}. All 204 values are reachable.

## Encoding and cache review

Recovered 24 remaining Ukrainian/Russian strings whose copied UTF-8 bytes had been misread as Windows-1252 and nonbreaking-space bytes normalized to ordinary spaces. No remaining matching mojibake signatures were found in the active localization catalog. The quiz data URL is release-versioned so browser caches do not retain the prior question tree.

## Follow-up icon refresh

All eleven supplied replacements are installed under existing stable value IDs. The three republic icons are mapped to the existing democratic-system filenames; see [ICON_REFRESH.md](ICON_REFRESH.md).
