import fs from 'fs';

const HOST = 'imageplumber.com';
const KEY = '8f3c4e2a9b1d7065c8e4f1a2d9b3706e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

async function submitIndexNow() {
  const sitemapXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const urlList = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

  if (urlList.length === 0) {
    console.error('No URLs found in public/sitemap.xml');
    process.exit(1);
  }

  console.log(`Submitting ${urlList.length} canonical URLs to IndexNow (${ENDPOINT})...`);
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => '');
  console.log(`IndexNow HTTP Status: ${res.status} ${res.statusText}`);
  if (text) console.log(`Response: ${text}`);

  if (res.status === 200 || res.status === 202) {
    console.log(`✅ Successfully submitted ${urlList.length} URLs to IndexNow (Bing, Yandex, Seznam, Naver, ChatGPT Search).`);
  } else {
    console.error('❌ IndexNow submission failed. Verify key file is live at:', KEY_LOCATION);
    process.exit(1);
  }
}

submitIndexNow().catch((err) => {
  console.error('IndexNow error:', err);
  process.exit(1);
});
