// BOT ŠTIT (korisnik 27.12.2026: „zaštiti svaki sajt od botova, da ne troše kredite"). Kopija za svaki Netlify sajt:
// netlify/edge-functions/bot-stit.ts — Netlify je sam pokupi pri objavi, ništa drugo ne treba (ni paket, ni netlify.toml).
// Radi na samom ulazu (edge), PRE nego što se pošalje strana/slika: bot dobije prazan 403, sajt ne troši bandwidth
// (20 kredita/GB — najskuplja stavka) ni serverske funkcije.
// PROPUŠTA: Google (pretraga, Search Console, PageSpeed/Lighthouse), Bing, DuckDuckGo, Apple, Yandex i preglede linka
// (Instagram/Facebook, WhatsApp, Viber, Telegram, X, LinkedIn, Discord, Slack, Pinterest) — bez njih sajt ispada iz
// Google-a i link u poruci nema sliku.
// BLOKIRA: AI skrejpere (GPTBot, ClaudeBot, CCBot, Bytespider, Perplexity…), SEO skrejpere (Ahrefs, Semrush, MJ12…),
// alate za skidanje (curl, wget, python, Go, Scrapy, headless pregledače) i prazan User-Agent; probe hakovanja
// (/wp-admin, .env, .git, .php…) bilo ko da ih šalje. Ko pošalje više od 600 zahteva u minuti sa iste IP adrese dobije 429.
// MOJI TESTOVI (puppeteer/headless Brave) moraju da pošalju običan User-Agent: page.setUserAgent(...) — vidi web-znanje.
// (bez importa tipova: projekti nemaju paket @netlify/edge-functions, a tsc projekta bi pukao)

const DOBRI =
  /googlebot|google-inspectiontool|googleother|google-site-verification|mediapartners-google|adsbot-google|storebot-google|feedfetcher-google|apis-google|chrome-lighthouse|bingbot|bingpreview|adidxbot|msnbot|duckduckbot|duckassistbot|applebot|yandex|facebookexternalhit|facebookcatalog|whatsapp|viber|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|skypeuripreview|pinterest|redditbot|embedly|iframely/i;

const LOSI =
  /gptbot|chatgpt|oai-searchbot|openai|claudebot|claude-web|claude-searchbot|claude-user|anthropic|ccbot|bytespider|bytedance|tiktokspider|perplexity|amazonbot|meta-externalagent|meta-externalfetcher|meta-webindexer|facebookbot|cohere|diffbot|imagesiftbot|omgili|youbot|timpibot|ai2bot|novaact|petalbot|ahrefs|semrush|mj12bot|dotbot|dataforseo|blexbot|serpstat|seokicks|megaindex|barkrowler|sogou|yisouspider|mauibot|zoominfo|seznambot|awariobot|brightbot|scrapy|python|aiohttp|httpx|go-http-client|curl\/|wget|libwww|java\/|okhttp|axios|node-fetch|undici|got \(|httpclient|headlesschrome|phantomjs|puppeteer|playwright|selenium|zgrab|masscan|nmap|nikto|sqlmap|censys|expanse|nuclei|crawler|spider|scraper/i;

const PROBE =
  /\.(php\d?|asp|aspx|jsp|cgi|env|git|svn|sql|bak|old|ini|log|sh|yml|yaml)(\/|$)|\/(wp-|wordpress|xmlrpc|phpmyadmin|pma\/|cgi-bin|\.aws|\.ssh|\.vscode|\.idea|vendor\/phpunit|actuator|server-status|owa\/|autodiscover)/i;

const NE = () =>
  new Response(null, { status: 403, headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });

export default async (request: Request) => {
  const ua = request.headers.get("user-agent") ?? "";
  if (PROBE.test(new URL(request.url).pathname)) return NE();
  if (DOBRI.test(ua)) return; // pretraživači i pregled linka: normalno
  if (!ua.trim() || LOSI.test(ua)) return NE();
  return; // čovek u pregledaču: normalno
};

export const config = {
  path: "/*",
  rateLimit: { windowLimit: 600, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
