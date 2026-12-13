/*
 * Hayase subtitle extension: OpenSubtitles V3 (public Stremio addon)
 * No user account or API key is configured by this extension.
 *
 * Hayase's documented SubtitleSource interface calls single(query), where
 * query contains imdbId, tmdbId, titles, episode and a CORS-aware fetch().
 *
 * Important limitation:
 * The public Stremio V3 route for series needs season + episode. Hayase's
 * documented AnimeQuery exposes episode but not a season number. We therefore
 * only request series subtitles when a season value is actually present in
 * the runtime query/media object; we do not guess season 1.
 */

const BASE = "https://opensubtitles-v3.strem.io";

function getSeason(query) {
  const candidates = [
    query?.season,
    query?.seasonNumber,
    query?.media?.season,
    query?.media?.seasonNumber,
    query?.media?.season_number
  ];
  for (const value of candidates) {
    const n = Number(value);
    if (Number.isInteger(n) && n >= 0) return n;
  }
  return null;
}

function normalizeLanguage(value) {
  return String(value || "").trim().toLowerCase().replaceAll("_", "-");
}

function isBrazilianPortuguese(sub) {
  const lang = normalizeLanguage(
    sub?.lang || sub?.language || sub?.languageCode || sub?.langCode
  );
  const name = normalizeLanguage(sub?.name || sub?.label || "");
  // OpenSubtitles commonly uses "pob" for Brazilian Portuguese and "por"
  // for generic/European Portuguese. Keep both, but rank pob first.
  return ["pob", "pt-br", "pt_br", "brazilian portuguese", "por", "pt"].includes(lang)
    || name.includes("pt-br")
    || name.includes("brazilian portuguese")
    || name.includes("portuguese (brazil)");
}

function score(sub) {
  const lang = normalizeLanguage(sub?.lang || sub?.language || sub?.langCode);
  if (lang === "pob" || lang === "pt-br") return 0;
  if (lang === "por" || lang === "pt") return 1;
  return 2;
}

export default new class extends SubtitleSource {
  async test() {
    const res = await fetch(`${BASE}/manifest.json`);
    if (!res.ok) throw new Error(`OpenSubtitles V3 indisponível: HTTP ${res.status}`);
    return true;
  }

  async single(query) {
    const fetcher = query?.fetch || fetch;
    const imdbId = String(query?.imdbId || "").trim();
    const episode = Number(query?.episode);
    if (!imdbId.startsWith("tt")) return [];

    let type = "movie";
    let mediaId = imdbId;

    // Hayase's public AnimeQuery schema documents episode but not season.
    // If an episode is present, only build the series route when we can also
    // obtain a real season value. Never silently assume S01.
    if (Number.isInteger(episode) && episode > 0) {
      const season = getSeason(query);
      if (season === null) return [];
      type = "series";
      mediaId = `${imdbId}:${season}:${episode}`;
    }

    const endpoint = `${BASE}/subtitles/${type}/${encodeURIComponent(mediaId)}.json`;
    const response = await fetcher(endpoint, {
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`OpenSubtitles V3 respondeu HTTP ${response.status}`);
    }

    const payload = await response.json();
    const subtitles = Array.isArray(payload?.subtitles) ? payload.subtitles : [];

    return subtitles
      .filter(sub => sub && typeof sub.url === "string" && /^https?:\/\//i.test(sub.url))
      .filter(isBrazilianPortuguese)
      .sort((a, b) => score(a) - score(b))
      .map(sub => ({
        url: sub.url,
        language: "BR"
      }));
  }
};
