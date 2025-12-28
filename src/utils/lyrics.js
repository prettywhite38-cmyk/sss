/** @format */

const axios = require("axios");
const config = require("../config");

const GENIUS_ACCESS_TOKEN = process.env.GENIUS_ACCESS_TOKEN || config?.GeniusAccessToken || null;

const geniusClient = axios.create({ baseURL: "https://api.genius.com" });
if (GENIUS_ACCESS_TOKEN) {
  geniusClient.defaults.headers.common["Authorization"] = `Bearer ${GENIUS_ACCESS_TOKEN}`;
}

const cache = new Map();
const CACHE_EXPIRY = 1000 * 60 * 60;

async function searchGenius(query) {
  try {
    const cacheKey = `genius:${query}`;
    if (cache.has(cacheKey)) {
      const cached = cache.get(cacheKey);
      if (Date.now() - cached.timestamp < CACHE_EXPIRY) {
        return cached.data;
      }
    }

    const response = await geniusClient.get("/search", {
      params: { q: query },
    });

    const hits = response.data.response.hits || [];
    const results = hits
      .filter((hit) => {
        const url = hit.result.url || "";
        const title = (hit.result.title || "").toLowerCase();
        return (
          !url.includes("/articles/") &&
          !url.includes("/news/") &&
          !title.includes("article") &&
          !title.includes("interview") &&
          !title.includes("billboard")
        );
      })
      .map((hit) => ({
        id: hit.result.id,
        title: hit.result.title,
        artist: hit.result.primary_artist.name,
        url: hit.result.url,
        thumbnail: hit.result.song_art_image_thumbnail_url || hit.result.song_art_image_url,
        pyongs: hit.result.pyongs_count || 0,
        pageViews: hit.result.stats?.pageviews || 0,
      }));

    cache.set(cacheKey, {
      data: results,
      timestamp: Date.now(),
    });

    return results;
  } catch (error) {
    console.error("Error searching Genius:", error.message);
    return [];
  }
}

async function getLyrics(title, artist) {
  try {
    const query = `${artist} ${title}`;
    const results = await searchGenius(query);

    if (results.length === 0) {
      return null;
    }

    const song = results[0];
    const response = await axios.get(song.url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    const html = response.data;

    const divRegex = /<div[^>]*data-lyrics-container="true"[^>]*>([\s\S]*?)<\/div>/g;
    const matches = [];
    let match;

    while ((match = divRegex.exec(html)) !== null) {
      matches.push(match[1]);
    }

    if (matches.length === 0) {
      return null;
    }

    let lyrics = matches.join("\n\n");
    lyrics = lyrics.replace(/<br\s*\/?>/gi, "\n");
    lyrics = lyrics.replace(/<\/p>/gi, "\n");
    lyrics = lyrics.replace(/<p[^>]*>/gi, "");
    lyrics = lyrics.replace(/<[^>]+>/g, "");
    lyrics = lyrics.replace(/&quot;/g, '"');
    lyrics = lyrics.replace(/&amp;/g, "&");
    lyrics = lyrics.replace(/&lt;/g, "<");
    lyrics = lyrics.replace(/&gt;/g, ">");
    lyrics = lyrics.replace(/&apos;/g, "'");
    lyrics = lyrics.replace(/&#x27;/g, "'");
    lyrics = lyrics.replace(/\n{3,}/g, "\n\n");
    lyrics = lyrics.trim();

    if (!lyrics || lyrics.length < 10) {
      return null;
    }

    return {
      lyrics: lyrics,
      title: song.title,
      artist: song.artist,
      url: song.url,
      thumbnail: song.thumbnail,
    };
  } catch (error) {
    console.error("Error fetching lyrics:", error.message);
    return null;
  }
}

module.exports = {
  searchGenius,
  getLyrics,
};
