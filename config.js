// API keys for the demo.
//
// This is a static site on GitHub Pages, so any key the browser uses is visible
// to visitors. Protect them in the providers' consoles instead of in code:
//   - Google Cloud: restrict the key to HTTP referrer https://vm1610.github.io/*
//     and to the YouTube Data API v3 only.
//   - TMDB: a v3 read-only key; regenerate it from your TMDB account if abused.
window.APP_CONFIG = {
  tmdbApiKey: "81168ceb8920be5ad050861bb21178f5",
  youtubeApiKey: "PASTE_RESTRICTED_YOUTUBE_KEY_HERE",
};
