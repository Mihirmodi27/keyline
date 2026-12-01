# Dashboards on the web

The code behind `domains/patterns/dashboards.md`: one pipeline for every scope, and figures that filter.

## A scoped overview reuses the pipeline

```ts
// one pipeline, two scopes
const overview = (sources: Source[]) => buildOverview(sources);
const global = overview(allSources);
const project = overview(allSources.filter((s) => s.projectId === id));
```

## Figures that filter

A figure that filters the table below is a `<button>` with `aria-pressed="true"` while its filter is on. Its count comes from the same query as the table's rows, so the two always match.
