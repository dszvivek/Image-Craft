import fs from 'fs';
import path from 'path';

function getHtmlFiles(dir) {
  let results = [];
  for (const file of fs.readdirSync(dir)) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      results = results.concat(getHtmlFiles(filePath));
    } else if (file.endsWith('.html')) {
      results.push(filePath);
    }
  }
  return results;
}

const distFiles = getHtmlFiles('./dist');
console.log(`\n======================================================`);
console.log(`🔎 COMPREHENSIVE SEO AUDIT: ${distFiles.length} HTML FILES FOUND`);
console.log(`======================================================\n`);

const errors = [];
const warnings = [];
const titlesSeen = new Map();
const descsSeen = new Map();
const allIndexableUrls = new Set();

const sitemapContent = fs.readFileSync('public/sitemap.xml', 'utf8');
const sitemapUrls = [...sitemapContent.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());
const sitemapSet = new Set(sitemapUrls);

for (const file of distFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const relPath = path.relative('./dist', file).replace(/\\/g, '/');

  // Verify 404.html specifically
  if (relPath === '404.html') {
    if (!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(content)) {
      errors.push('404.html is missing noindex robots meta tag');
    }
    continue;
  }

  const isHome = relPath === 'index.html';
  const urlPath = isHome ? '' : relPath.replace(/\.html$/, '');
  const expectedUrl = isHome ? 'https://imageplumber.com/' : `https://imageplumber.com/${urlPath}`;
  allIndexableUrls.add(expectedUrl);

  // Flag any nested /index.html that would cause Cloudflare Pages 308 trailing-slash redirect loops
  if (!isHome && relPath.endsWith('/index.html')) {
    errors.push(`Nested directory index detected (causes 308 trailing-slash redirect): ${relPath}`);
  }

  // Flag non-standard <meta name="title">
  if (/<meta\s+name="title"/i.test(content)) {
    errors.push(`Non-standard <meta name="title"> found in ${relPath}`);
  }

  // Flag fabricated aggregateRating spam
  if (/"aggregateRating"/i.test(content)) {
    errors.push(`Fabricated aggregateRating detected in ${relPath}`);
  }

  // Title
  const titleMatch = content.match(/<title>(.*?)<\/title>/s);
  if (!titleMatch || !titleMatch[1].trim()) {
    errors.push(`Missing <title> in ${relPath}`);
  } else {
    const title = titleMatch[1].trim();
    if (title.length > 70) warnings.push(`Long title (${title.length} chars) in ${relPath}: ${title}`);
    if (!titlesSeen.has(title)) titlesSeen.set(title, []);
    titlesSeen.get(title).push(relPath);
  }

  // Meta Description
  const descMatch = content.match(/<meta\s+name="description"\s+content="([^"]*)"/s);
  if (!descMatch || !descMatch[1].trim()) {
    errors.push(`Missing meta description in ${relPath}`);
  } else {
    const desc = descMatch[1].trim();
    if (desc.length > 165) warnings.push(`Long description (${desc.length} chars) in ${relPath}`);
    if (!descsSeen.has(desc)) descsSeen.set(desc, []);
    descsSeen.get(desc).push(relPath);
  }

  // Canonical self-reference parity
  const canonMatch = content.match(/<link\s+rel="canonical"\s+href="([^"]*)"/);
  if (!canonMatch) {
    errors.push(`Missing canonical in ${relPath}`);
  } else if (canonMatch[1] !== expectedUrl) {
    errors.push(`Canonical mismatch in ${relPath}: got "${canonMatch[1]}", expected "${expectedUrl}"`);
  }

  // H1 check
  const h1Matches = [...content.matchAll(/<h1[\s>](.*?)<\/h1>/gis)];
  if (h1Matches.length !== 1) {
    errors.push(`Expected 1 <h1> in ${relPath}, found ${h1Matches.length}`);
  }

  // JSON-LD validity check
  const jsonLdTags = [...content.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdTags.length === 0) {
    errors.push(`Missing JSON-LD in ${relPath}`);
  }
  for (const tag of jsonLdTags) {
    try {
      JSON.parse(tag[1]);
    } catch (e) {
      errors.push(`Invalid JSON-LD in ${relPath}: ${e.message}`);
    }
  }
}

// Duplicate titles/descriptions
for (const [t, files] of titlesSeen.entries()) {
  if (files.length > 1) errors.push(`Duplicate title "${t}" across: ${files.join(', ')}`);
}
for (const [d, files] of descsSeen.entries()) {
  if (files.length > 1) errors.push(`Duplicate description across: ${files.join(', ')}`);
}

// Sitemap parity
for (const url of allIndexableUrls) {
  if (!sitemapSet.has(url)) errors.push(`Built URL missing from sitemap.xml: ${url}`);
}
for (const url of sitemapUrls) {
  if (!allIndexableUrls.has(url)) errors.push(`Sitemap URL missing from dist/: ${url}`);
}

console.log(`Indexable HTML pages audited: ${allIndexableUrls.size}`);
console.log(`Sitemap URLs verified:        ${sitemapUrls.length}`);
console.log(`Warnings:                     ${warnings.length}`);
console.log(`Errors:                       ${errors.length}\n`);

if (warnings.length > 0) {
  console.log('⚠️ WARNINGS:');
  warnings.slice(0, 15).forEach(w => console.log('  -', w));
}

if (errors.length > 0) {
  console.error('❌ ERRORS:');
  errors.slice(0, 30).forEach(e => console.error('  -', e));
  process.exit(1);
}

console.log('✅ ALL SEO AUDIT CHECKS PASSED WITH ZERO ERRORS!');
