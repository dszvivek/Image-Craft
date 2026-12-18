import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocalizedRouteMeta } from '../utils/localeLoader';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  schema?: Record<string, any> | Record<string, any>[];
  faqs?: Array<{ q: string; a: string }>;
}

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  es: 'es_ES',
  pt: 'pt_BR',
  hi: 'hi_IN',
  fr: 'fr_FR',
  de: 'de_DE',
};

// Module-level deduplication so StrictMode / re-renders never double-count GA4 page_view
let lastTrackedPageKey = '';

export const SEO: React.FC<SEOProps> = ({ title, description, canonicalUrl, schema, faqs }) => {
  const location = useLocation();
  const { locale, cleanPath, meta, isLoaded } = useLocalizedRouteMeta();
  const prevPathRef = useRef<string>('');

  const finalTitle = meta?.title || title;
  const finalDescription = meta?.description || description;
  const finalSchema = meta?.schema || schema;

  const isHome = cleanPath === '' || ['es', 'pt', 'hi', 'fr', 'de'].includes(cleanPath);
  const fullTitle = isHome || finalTitle.includes('ImagePlumber') ? finalTitle : `${finalTitle} | ImagePlumber`;

  const getCleanCanonical = () => {
    let p = location.pathname;
    if (!p.startsWith('/')) p = '/' + p;
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    p = p.replace(/\/+/g, '/');
    return `https://imageplumber.com${p === '/' ? '/' : p}`;
  };

  const defaultCanonical = (canonicalUrl || getCleanCanonical()).replace(/([^:]\/)\/+/g, '$1');

  // Strip any legacy aggregateRating defensively before serializing
  const sanitizedSchema = finalSchema && !Array.isArray(finalSchema)
    ? (() => {
        const copy = { ...finalSchema };
        delete copy.aggregateRating;
        return copy;
      })()
    : finalSchema;
  const schemaString = sanitizedSchema ? JSON.stringify(sanitizedSchema) : '';

  useEffect(() => {
    // Wait for non-English locale JSON to load before overwriting prerendered head tags
    if (locale !== 'en' && !isLoaded) return;

    // 1. Update document title & html lang
    document.title = fullTitle;
    document.documentElement.lang = locale;

    const updateMetaTag = (attributeName: string, attributeValue: string, contentValue: string) => {
      let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentValue);
    };

    const updateLinkTag = (rel: string, hrefValue: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', hrefValue);
    };

    // Ensure robots is indexable on normal routes (in case returning from 404)
    updateMetaTag('name', 'robots', 'max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    updateMetaTag('name', 'description', finalDescription);

    // Open Graph & Twitter
    const imageAlt = isHome
      ? 'ImagePlumber — Free Privacy-First Browser Image & PDF Tools'
      : fullTitle;
    updateMetaTag('property', 'og:title', fullTitle);
    updateMetaTag('property', 'og:description', finalDescription);
    updateMetaTag('property', 'og:url', defaultCanonical);
    updateMetaTag('property', 'og:image', 'https://imageplumber.com/og-image.png');
    updateMetaTag('property', 'og:image:width', '1200');
    updateMetaTag('property', 'og:image:height', '630');
    updateMetaTag('property', 'og:image:alt', imageAlt);
    updateMetaTag('property', 'og:type', 'website');
    updateMetaTag('property', 'og:site_name', 'ImagePlumber');
    updateMetaTag('property', 'og:locale', OG_LOCALE_MAP[locale] || 'en_US');

    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    updateMetaTag('name', 'twitter:title', fullTitle);
    updateMetaTag('name', 'twitter:description', finalDescription);
    updateMetaTag('name', 'twitter:image', 'https://imageplumber.com/og-image.png');
    updateMetaTag('name', 'twitter:image:alt', imageAlt);

    updateLinkTag('canonical', defaultCanonical);

    // Build unified @graph JSON-LD for client-side route transitions
    const graph: Record<string, any>[] = [
      {
        '@type': 'WebPage',
        '@id': `${defaultCanonical}#webpage`,
        name: fullTitle,
        description: finalDescription,
        url: defaultCanonical,
        inLanguage: locale,
        isPartOf: { '@id': 'https://imageplumber.com/#website' },
      },
    ];

    if (!isHome) {
      const homeUrl = locale === 'en' ? 'https://imageplumber.com/' : `https://imageplumber.com/${locale}`;
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${defaultCanonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: homeUrl },
          { '@type': 'ListItem', position: 2, name: finalTitle.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim() },
        ],
      });
    }

    if (schemaString) {
      try {
        const parsed = JSON.parse(schemaString);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const clean = { ...parsed };
          delete clean['@context'];
          delete clean.aggregateRating;
          graph.push({
            ...clean,
            '@type': clean['@type'] === 'SoftwareApplication' ? 'WebApplication' : (clean['@type'] || 'WebApplication'),
            '@id': `${defaultCanonical}#app`,
            url: defaultCanonical,
            inLanguage: locale,
            isAccessibleForFree: true,
            publisher: { '@id': 'https://imageplumber.com/#organization' },
          });
        }
      } catch {
        // Ignore malformed runtime schema
      }
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${defaultCanonical}#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }

    let ldScript = document.getElementById('page-jsonld');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.setAttribute('type', 'application/ld+json');
      ldScript.id = 'page-jsonld';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

    // Remove legacy split script tags if present from older runtime navigations
    for (const oldId of ['page-breadcrumb-jsonld', 'page-howto-jsonld', 'page-faq-jsonld', 'page-extra-jsonld']) {
      document.getElementById(oldId)?.remove();
    }

    // Fire a single, accurately titled GA4 page_view per navigation
    const pageKey = `${location.pathname}${location.search}`;
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function' && lastTrackedPageKey !== pageKey) {
      lastTrackedPageKey = pageKey;
      prevPathRef.current = pageKey;
      (window as any).gtag('event', 'page_view', {
        page_title: fullTitle,
        page_location: window.location.href,
        page_path: pageKey,
      });
    }
  }, [fullTitle, finalDescription, defaultCanonical, isHome, locale, isLoaded, schemaString, faqs, location.pathname, location.search]);

  return null;
};
