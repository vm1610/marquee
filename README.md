# Netflix UI clone

A portfolio project that recreates the look of the Netflix browse page with plain HTML, CSS and JavaScript (no framework, no build step). Not affiliated with Netflix, Inc.

**Live demo:** https://vm1610.github.io/netflix-clone/

## What it does

- Loads today's trending titles and a row per movie genre from the [TMDB API](https://developer.themoviedb.org/).
- Picks a random trending title for the hero banner.
- On hover, plays a muted trailer preview in the card. The trailer's YouTube id comes from TMDB's videos endpoint, so no YouTube API key or quota is needed, and each title is looked up at most once per visit.
- The header turns solid when you scroll.

Text from the APIs is inserted with `textContent`, not `innerHTML`, so titles with quotes or HTML in them can't break the page.

## Run it locally

```sh
git clone https://github.com/vm1610/netflix-clone.git
cd netflix-clone
python3 -m http.server 8000   # then open http://localhost:8000
```

The TMDB API key lives in `config.js`. This is a static site, so the browser can see it; use a free read-only key from your own TMDB account.

## Not included

There's no sign-in, playback or "My List"; the nav items and Play/More Info buttons are visual only.
