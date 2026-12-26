// Image sources for the self-hosted pipeline: Wikimedia Commons and NASA.
import { fetchJson, stripHtml, licenseOk, titleOk, aspectScore, sleep } from './assets.mjs';

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const NASA_SEARCH = 'https://images-api.nasa.gov/search';
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/tiff', 'image/webp']);

export function fileTitle(value) {
  return typeof value === 'string' ? value.replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '') : '';
}

// Resolves an exact Commons file title to download metadata, license and attribution.
export async function resolveCommonsFile(title) {
  const url = new URL(COMMONS_API);
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    titles: `File:${title}`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1920',
  }).toString();
  let json = null;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    json = await fetchJson(url.toString());
    if (!json.error) break;
    if (attempt === 4) throw new Error(`commons api: ${json.error.code ?? json.error.info}`);
    await sleep(3000 * attempt);
  }
  const pages = Object.values(json?.query?.pages ?? {});
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    const license = stripHtml(info.extmetadata?.LicenseShortName?.value);
    if (!licenseOk(license)) throw new Error(`lisensi ditolak: ${license || 'kosong'}`);
    if (info.mime && !ALLOWED_MIME.has(info.mime)) throw new Error(`mime ditolak: ${info.mime}`);
    const meta = info.extmetadata ?? {};
    return {
      key: `commons:${page.pageid}`,
      url: info.thumburl ?? info.url,
      page: info.descriptionurl,
      title: fileTitle(page.title),
      license,
      artist: stripHtml(meta.Artist?.value).slice(0, 120) || 'Tidak diketahui',
    };
  }
  throw new Error(`berkas tidak ditemukan: ${title}`);
}

// Wikimedia Commons search with license and shape filters. Retries when CirrusSearch is busy.
export async function searchCommons(query, ratio) {
  const url = new URL(COMMONS_API);
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: '6',
    gsrlimit: '24',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1920',
  }).toString();
  let json = null;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    json = await fetchJson(url.toString());
    if (!json.error) break;
    if (attempt === 5) throw new Error(`commons api: ${json.error.code ?? json.error.info}`);
    await sleep(4000 * attempt);
  }
  const pages = Object.values(json?.query?.pages ?? {});
  const candidates = [];
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    const license = stripHtml(info.extmetadata?.LicenseShortName?.value);
    if (!licenseOk(license)) continue;
    if (!titleOk(page.title)) continue;
    if (info.mime && !ALLOWED_MIME.has(info.mime)) continue;
    if (!info.width || !info.height) continue;
    if (info.width < 700 || info.height < 400) continue;
    candidates.push({
      page,
      info,
      license,
      score: aspectScore(info.width, info.height, ratio) * 2 + Math.min(1, info.width / 4000),
    });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, 6).map((item) => {
    const meta = item.info.extmetadata ?? {};
    return {
      key: `commons:${item.page.pageid}`,
      url: item.info.thumburl ?? item.info.url,
      page: item.info.descriptionurl,
      title: fileTitle(item.page.title),
      license: item.license,
      artist: stripHtml(meta.Artist?.value).slice(0, 120) || 'Tidak diketahui',
    };
  });
}

// NASA image library: search returns items, the item href lists the asset files.
export async function searchNasa(query, ratio) {
  const url = new URL(NASA_SEARCH);
  url.search = new URLSearchParams({ q: query, media_type: 'image', page_size: '20' }).toString();
  const json = await fetchJson(url.toString());
  const items = json.collection?.items ?? [];
  const ranked = items.filter((item) => item?.href && item?.data?.[0]?.title).slice(0, 10);
  const candidates = [];
  for (const item of ranked) {
    const data = item.data[0];
    try {
      const files = await fetchJson(item.href);
      if (!Array.isArray(files)) continue;
      const pick =
        files.find((file) => /~large\.jpe?g$/i.test(file)) ??
        files.find((file) => /~orig\.jpe?g$/i.test(file)) ??
        files.find((file) => /~medium\.jpe?g$/i.test(file));
      if (!pick) continue;
      const title = String(data.title);
      if (/logo|insignia|patch|graphic|chart|poster|infographic/i.test(title)) continue;
      candidates.push({
        key: `nasa:${data.nasa_id ?? pick}`,
        url: pick.replace(/^http:/, 'https:'),
        title,
        license: 'Public domain (NASA)',
        artist: data.center ? `NASA ${data.center}` : 'NASA',
        page: `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id ?? '')}`,
        score: aspectScore(Number(data.width ?? 0), Number(data.height ?? 0), ratio) + 0.5,
      });
    } catch {
      continue;
    }
    await sleep(120);
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, 6);
}
