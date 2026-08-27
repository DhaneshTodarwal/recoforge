# RecoForge

A recommendation studio that makes preference signals, candidate ranking, and the cold-start trade-off easy to inspect.

**[Open the live demo](https://dhaneshtodarwal.github.io/recoforge/)** · **[Back to the portfolio](https://dhanesh-todarwal-portfolio.yogi-workspace-in.chatgpt.site/#work)**

## Why this exists

Built an explainable recommendation studio that balances relevance, discovery, and cold-start behavior in the ranking surface. This repository is intentionally small enough to inspect: the product surface, data boundary, interaction, and next production step are all visible without a service account.

## Demo workflow

01. **Learn** — Represent what a viewer likes without reducing the profile to one genre.
02. **Rank** — Blend preference similarity with freshness and catalog coverage.
03. **Reflect** — Expose why a title appears and invite the next signal.

## Data card

- **Reference source:** [MovieLens 25M](https://grouplens.org/datasets/movielens/25m/)
- **Access:** The source benchmark is public; the static demo uses a small movie and preference fixture.
- **License / terms:** Follow the reference source’s current terms. This repository does not redistribute restricted source data.
- **Privacy:** No credentials, personal data, or uploaded user files are sent anywhere by the static demo.
- **Honest status:** The displayed ranking is a transparent demo score, not a claim about the full MovieLens benchmark. Production work would add offline evaluation, diversity constraints, and feedback loops.

## What is implemented

- A responsive, accessible static experience with keyboard-friendly controls.
- Deterministic demo fixtures in `data/demo.json` for reproducible review.
- A project-specific interactive proof: filters, routing, ranking, drafting, local preview, monitoring, or triage.
- A GitHub Pages workflow in `.github/workflows/pages.yml`.

## Production path

1. Add the optional source adapter behind environment-backed credentials or a scheduled ingestion job.
2. Add a time-aware evaluation split, model card, error analysis, and monitoring thresholds.
3. Keep the static demo and data card as the reviewable fallback when live sources are unavailable.

## Local preview

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173/`.

## License

MIT. Reference datasets and APIs remain subject to their own terms.
