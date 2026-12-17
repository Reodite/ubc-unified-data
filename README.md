# Unified UBC Data

Public University of British Columbia data in JSON, CSV, GeoJSON and Markdown:
courses, admissions, fees, campus locations, services and articles. No individual
student records. Aggregate grades come from a third-party mirror.

## Scope

This dataset covers UBC Vancouver and UBC-wide sources shared with Vancouver. UBC
Okanagan sources (`ok.ubc.ca`, `smp.med.ubc.ca`, UBCO) are out of scope.

## Start here

Use Node 24 or newer:

```sh
npm ci
npm run update -- --list
npm run scrape -- --list
```

Refresh selected collections:

```sh
npm run update -- courses events
npm run scrape -- workday.students.ubc.ca
npm run check:documents
```

| Collection          | Index                                                                                |
| ------------------- | ------------------------------------------------------------------------------------ |
| Structured datasets | [`data/catalog.json`](data/catalog.json), [`data/manifest.json`](data/manifest.json) |
| Host documents      | `data/documents/<host>/articles.json`, `_inventory.json` and `_coverage.json`        |
| Documents index     | [`data/documents-index.json`](data/documents-index.json)                             |
| Markdown bodies     | `data/documents/<host>/markdown/<document-id-hash>.md`                               |

Check source URLs and retrieval dates before using fees, rules or availability.
Coverage varies by source. Keep provenance fields and use a safe Markdown
renderer.

## Documentation

- [Querying](docs/querying.md): formats, joins and examples.
- [Collecting](docs/collecting.md): refresh commands, source quirks and development checks.
- [Host collection](docs/hosts.md): document layout, scraping and checks.
