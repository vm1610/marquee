// Marquee: a streaming-style browse page backed by the TMDB API, with trailer previews on
// hover. Plain JavaScript, no build step.

const { tmdbApiKey } = window.APP_CONFIG || {};
const apiEndpoint = "https://api.themoviedb.org/3";
const imgPath = "https://image.tmdb.org/t/p/original";
const thumbPath = "https://image.tmdb.org/t/p/w500";

const apiPaths = {
    fetchAllCategories: `${apiEndpoint}/genre/movie/list?api_key=${tmdbApiKey}`,
    fetchMoviesList: (id) => `${apiEndpoint}/discover/movie?api_key=${tmdbApiKey}&with_genres=${id}`,
    fetchTrending: `${apiEndpoint}/trending/all/day?api_key=${tmdbApiKey}&language=en-US`,
    // TMDB lists each title's trailers with their YouTube video ids, so no
    // YouTube API key (or its 10,000-unit daily quota) is needed.
    fetchVideos: (mediaType, id) => `${apiEndpoint}/${mediaType}/${id}/videos?api_key=${tmdbApiKey}`,
};

// Look up each title's trailer at most once per page load.
const trailerCache = new Map();

// TMDB "trending/all" mixes movies (title, release_date) and TV (name, first_air_date).
const titleOf = (item) => item.title || item.name || "Untitled";
const dateOf = (item) => item.release_date || item.first_air_date || "";

function init() {
    if (!tmdbApiKey || tmdbApiKey.startsWith("PASTE_")) {
        showError("Add a TMDB API key in config.js to load movies.");
        return;
    }
    fetchTrendingMovies();
    fetchAndBuildAllSections();
}

function showError(message) {
    const p = document.createElement("p");
    p.className = "error-message";
    p.textContent = message;
    document.getElementById("movies-cont").append(p);
}

function fetchTrendingMovies() {
    fetchAndBuildMovieSection(apiPaths.fetchTrending, "Trending Now")
        .then((list) => {
            if (list && list.length) {
                buildBannerSection(list[Math.floor(Math.random() * list.length)]);
            }
        })
        .catch((err) => console.error(err));
}

function buildBannerSection(movie) {
    const bannerCont = document.getElementById("banner-section");
    if (movie.backdrop_path) {
        bannerCont.style.backgroundImage = `url('${imgPath}${movie.backdrop_path}')`;
    }

    const overview = movie.overview || "";
    const div = document.createElement("div");
    div.className = "banner-content container";
    div.innerHTML = `
            <h2 class="banner__title"></h2>
            <p class="banner__info"></p>
            <p class="banner__overview"></p>
            <div class="action-buttons-cont">
                <button class="action-button"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 2.69127C4 1.93067 4.81547 1.44851 5.48192 1.81506L22.4069 11.1238C23.0977 11.5037 23.0977 12.4963 22.4069 12.8762L5.48192 22.1849C4.81546 22.5515 4 22.0693 4 21.3087V2.69127Z" fill="currentColor"></path></svg> &nbsp;&nbsp; Play</button>
                <button class="action-button"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3ZM1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23C5.92487 23 1 18.0751 1 12ZM13 10V18H11V10H13ZM12 8.5C12.8284 8.5 13.5 7.82843 13.5 7C13.5 6.17157 12.8284 5.5 12 5.5C11.1716 5.5 10.5 6.17157 10.5 7C10.5 7.82843 11.1716 8.5 12 8.5Z" fill="currentColor"></path></svg> &nbsp;&nbsp; More Info</button>
            </div>`;
    // Text from the API goes in via textContent, never as HTML.
    div.querySelector(".banner__title").textContent = titleOf(movie);
    div.querySelector(".banner__info").textContent =
        `Trending today${dateOf(movie) ? ` | Released ${dateOf(movie)}` : ""}`;
    div.querySelector(".banner__overview").textContent =
        overview.length > 200 ? overview.slice(0, 200).trim() + "..." : overview;

    bannerCont.append(div);
}

function fetchAndBuildAllSections() {
    fetch(apiPaths.fetchAllCategories)
        .then((res) => res.json())
        .then((res) => {
            const categories = res.genres;
            if (Array.isArray(categories)) {
                categories.forEach((category) =>
                    fetchAndBuildMovieSection(apiPaths.fetchMoviesList(category.id), category.name)
                );
            }
        })
        .catch((err) => console.error(err));
}

function fetchAndBuildMovieSection(fetchUrl, categoryName) {
    return fetch(fetchUrl)
        .then((res) => res.json())
        .then((res) => {
            const movies = (res.results || []).filter((m) => m.backdrop_path);
            if (movies.length) buildMoviesSection(movies.slice(0, 6), categoryName);
            return movies;
        })
        .catch((err) => console.error(err));
}

function buildMoviesSection(list, categoryName) {
    const section = document.createElement("div");
    section.className = "movies-section";

    const heading = document.createElement("h2");
    heading.className = "movie-section-heading";
    heading.textContent = categoryName + " ";
    const nudge = document.createElement("span");
    nudge.className = "explore-nudge";
    nudge.textContent = "Explore All";
    heading.append(nudge);

    const row = document.createElement("div");
    row.className = "movies-row";

    list.forEach((item) => {
        const card = document.createElement("div");
        card.className = "movie-item";

        const img = document.createElement("img");
        img.className = "move-item-img";
        img.src = `${thumbPath}${item.backdrop_path}`;
        img.alt = titleOf(item);
        img.loading = "lazy";

        const frameWrap = document.createElement("div");
        frameWrap.className = "iframe-wrap";

        card.append(img, frameWrap);
        card.addEventListener("mouseenter", () => showTrailer(item, frameWrap));
        card.addEventListener("mouseleave", () => frameWrap.replaceChildren());
        row.append(card);
    });

    section.append(heading, row);
    document.getElementById("movies-cont").append(section);
}

function pickTrailer(videos) {
    const youtube = (videos || []).filter((v) => v.site === "YouTube");
    const trailer =
        youtube.find((v) => v.type === "Trailer" && v.official) ||
        youtube.find((v) => v.type === "Trailer") ||
        youtube.find((v) => v.type === "Teaser") ||
        youtube[0];
    return trailer ? trailer.key : null;
}

async function showTrailer(item, container) {
    // "trending/all" includes TV shows; genre rows are all movies.
    const mediaType = item.media_type === "tv" ? "tv" : "movie";
    const cacheKey = `${mediaType}:${item.id}`;

    if (!trailerCache.has(cacheKey)) {
        trailerCache.set(
            cacheKey,
            fetch(apiPaths.fetchVideos(mediaType, item.id))
                .then((res) => res.json())
                .then((res) => pickTrailer(res.results))
                .catch(() => null)
        );
    }

    const videoId = await trailerCache.get(cacheKey);
    if (!videoId || !container.isConnected || container.firstChild) return;

    const iframe = document.createElement("iframe");
    iframe.width = "245";
    iframe.height = "150";
    iframe.allow = "autoplay; encrypted-media";
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&mute=1&controls=0`;
    container.append(iframe);
}

window.addEventListener("load", () => {
    init();
    const header = document.getElementById("header");
    window.addEventListener("scroll", () => {
        header.classList.toggle("black-bg", window.scrollY > 5);
    });
});
