# Netflix UI clone

A portfolio project that recreates the look of the Netflix browse page with plain HTML, CSS and JavaScript (no framework, no build step). Not affiliated with Netflix, Inc.

**Live demo:** https://vm1610.github.io/netflix-clone/

## What it does

- Loads today's trending titles and a row per movie genre from the [TMDB API](https://developer.themoviedb.org/).
- Picks a random trending title for the hero banner.
- On hover, looks up the title's trailer with the YouTube Data API and plays a muted preview in the card. Each title is searched at most once per visit, because a YouTube search costs 100 of the default 10,000 daily quota units.
- The header turns solid when you scroll.

Text from the APIs is inserted with `textContent`, not `innerHTML`, so titles with quotes or HTML in them can't break the page.

## Run it locally

```sh
git clone https://github.com/vm1610/netflix-clone.git
cd netflix-clone
python3 -m http.server 8000   # then open http://localhost:8000
```

API keys live in `config.js`. Because this is a static site, the browser can see them, so restrict them where they're issued: limit the Google key to your site's HTTP referrer and to the YouTube Data API v3. Trailers are skipped if no YouTube key is set.

## Not included

There's no sign-in, playback or "My List"; the nav items and Play/More Info buttons are visual only.
