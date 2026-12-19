import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Cpu,
  Zap,
  Image as ImageIcon,
  Files,
  X,
  Sparkles,
  Layout,
  Table,
  Search,
  ChevronRight,
  Flame,
  Clock,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { HeroDropZone } from '../components/HeroDropZone';
import {
  getLocaleFromPath,
  getLocalizedToolPath,
  getShortToolMeta,
  UI_TRANSLATIONS,
} from '../utils/i18n';
import {
  TOOL_CATALOG,
  CATEGORY_THEMES,
  CATEGORY_ORDER,
  type ToolCatalogItem,
  type ToolCategoryId,
} from '../data/toolsCatalog';

export const Home: React.FC = () => {
  const location = useLocation();
  const locale = getLocaleFromPath(location.pathname);
  const t = UI_TRANSLATIONS[locale] || UI_TRANSLATIONS.en;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ToolCategoryId>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>(() => {
    return typeof window !== 'undefined' && window.innerWidth < 640 ? 'compact' : 'grid';
  });
  const [openHomeFaq, setOpenHomeFaq] = useState<number | null>(0);
  const [recentTools, setRecentTools] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('imagecraft_recent_tools');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setRecentTools(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const trackToolVisit = (path: string) => {
    try {
      const stored = localStorage.getItem('imagecraft_recent_tools');
      const list: string[] = stored ? JSON.parse(stored) : [];
      const updated = [path, ...list.filter((p) => p !== path)].slice(0, 5);
      localStorage.setItem('imagecraft_recent_tools', JSON.stringify(updated));
      setRecentTools(updated);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (location.hash === '#tools-grid') {
      const scrollTimer = setTimeout(() => {
        const el = document.getElementById('tools-grid');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(scrollTimer);
    }
  }, [location.hash]);

  const homeFaqs = t.faqs;

  const homeFaqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  const spotlightTools = TOOL_CATALOG.filter((tool) => tool.spotlight);

  const quickSearchTags = ['Compress', 'AI Background', 'Passport', 'Redact', 'PDF', 'Palette', 'Watermark', 'EXIF'];

  const filteredTools = TOOL_CATALOG.filter((tool) => {
    const shortMeta = getShortToolMeta(tool.path, locale);
    const catTheme = CATEGORY_THEMES[tool.category];
    const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      shortMeta.name.toLowerCase().includes(q) ||
      shortMeta.desc.toLowerCase().includes(q) ||
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.badge.toLowerCase().includes(q) ||
      tool.formatTag.toLowerCase().includes(q) ||
      catTheme.name.en.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Futuristic Color-Coded Studio Card
  const renderToolCard = (tool: ToolCatalogItem) => {
    const Icon = tool.icon;
    const cat = CATEGORY_THEMES[tool.category];
    const shortMeta = getShortToolMeta(tool.path, locale);
    const toolUrl = getLocalizedToolPath(tool.path, locale);
    const iconBoxClass = tool.alertAccent
      ? 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-400/30'
      : cat.iconBox;

    return (
      <Link
        key={tool.path}
        to={toolUrl}
        onClick={() => trackToolVisit(tool.path)}
        className={`crisp-tool-card group flex flex-col justify-between p-5 pt-5.5 text-left cursor-pointer ${cat.cardHoverBorder}`}
      >
        {/* Top Luminous 2px Category Spectrum Bar */}
        <div className={`absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${cat.topBar} opacity-75 group-hover:opacity-100 transition-opacity`} />

        <div>
          {/* Card Top: Color-Coded Icon Capsule + Category Pill + Arrow */}
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 shadow-2xs ${iconBoxClass} group-hover:scale-105 transition-transform duration-200`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border truncate ${cat.badge}`}
              >
                {tool.badge}
              </span>
              <span className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Card Body */}
          <h3 className="font-extrabold text-[15px] text-slate-900 dark:text-white tracking-tight mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
            {shortMeta.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium line-clamp-2">
            {shortMeta.desc}
          </p>
        </div>

        {/* Card Footer: Format tags + Studio dot + CTA */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between text-[11px] gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-500 dark:text-slate-400 truncate">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cat.dot}`} />
            <span className="truncate">{tool.formatTag}</span>
          </span>
          <span className={`font-bold flex items-center gap-0.5 shrink-0 transition-colors ${cat.accentText}`}>
            Open <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </Link>
    );
  };

  // Mobile Ergonomic List Mode Card (h3 heading — fixes h2→h4 skip!)
  const renderCompactToolRow = (tool: ToolCatalogItem) => {
    const Icon = tool.icon;
    const cat = CATEGORY_THEMES[tool.category];
    const shortMeta = getShortToolMeta(tool.path, locale);
    const toolUrl = getLocalizedToolPath(tool.path, locale);
    const iconBoxClass = tool.alertAccent
      ? 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-400/30'
      : cat.iconBox;

    return (
      <Link
        key={tool.path}
        to={toolUrl}
        onClick={() => trackToolVisit(tool.path)}
        className={`crisp-tool-card flex items-center justify-between p-3.5 sm:p-4 pl-4 text-left group min-h-[68px] ${cat.cardHoverBorder}`}
      >
        {/* Left Category Accent Edge */}
        <div className={`absolute left-0 inset-y-0 w-1 bg-gradient-to-b ${cat.topBar}`} />

        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${iconBoxClass}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors truncate">
                {shortMeta.name}
              </h3>
              <span className={`hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${cat.badge}`}>
                {tool.badge}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium line-clamp-1 mt-0.5">
              {shortMeta.desc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-3">
          <span className="hidden md:inline-block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
            {tool.formatTag}
          </span>
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    );
  };

  const renderEmptyState = () => (
    <div className="text-center py-14 px-6 w-full col-span-full studio-card rounded-2xl">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
        <Search className="w-6 h-6 text-slate-500 dark:text-slate-400" />
      </div>
      <p className="text-base font-extrabold text-slate-900 dark:text-white">No tools found matching "{searchQuery}"</p>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 mb-4">
        Try keywords like <em>crop</em>, <em>censor</em>, <em>pdf</em>, <em>palette</em>, or <em>compress</em>.
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery('');
          setActiveCategory('all');
        }}
        className="px-4 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="w-full relative">
      <SEO
        title="Free Privacy-First Image & PDF Tools"
        description="Free browser-based suite of 30 image and PDF tools: compress images, remove backgrounds with AI, crop, rotate, redact, convert batch images, strip EXIF metadata, extract palettes, and sign PDFs 100% locally with zero uploads."
        keywords="free image tools, image compressor, AI background remover, crop image, rotate image, censor photo, EXIF metadata stripper, watermark tool, pixel art generator, ascii art, glitch photo editor, pdf signer"
        schema={homeFaqSchema}
      />

      {/* Subtle Architectural Dot Grid Texture */}
      <div className="absolute -top-6 inset-x-0 h-[460px] bg-dot-grid opacity-60 pointer-events-none -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />

      {/* HERO SECTION */}
      <section className="text-center pt-5 pb-4 md:pt-10 md:pb-6 flex flex-col items-center justify-center relative">
        {/* Futuristic Local Engine Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/80 rounded-full text-[11px] sm:text-xs font-extrabold text-slate-700 dark:text-slate-200 tracking-wide mb-4 shadow-xs max-w-full">
          <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-sky-700 text-white font-extrabold text-[10px] tracking-wider whitespace-nowrap shrink-0">
            30 TOOLS
          </span>
          <span className="truncate sm:whitespace-normal">Local WebAssembly Studio · Zero Cloud Uploads</span>
        </div>

        {/* Display Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-[3.65rem] font-black tracking-tight text-slate-950 dark:text-white mb-3.5 max-w-4xl leading-[1.1]">
          Every image &amp; PDF tool you need.{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 dark:from-violet-400 dark:via-indigo-300 dark:to-cyan-300">
            100% private in your browser.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mb-4 leading-relaxed font-medium px-2">
          Compress, remove backgrounds with on-device AI, redact sensitive info, convert formats, and sign PDFs at native hardware speed — your files never leave your RAM.
        </p>

        {/* Interactive Color-Coded 4-Studio Quick Legend (Instant Visual Navigation!) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-2 px-2">
          {CATEGORY_ORDER.map((catId) => {
            const cat = CATEGORY_THEMES[catId];
            const CatIcon = cat.icon;
            const count = TOOL_CATALOG.filter((tool) => tool.category === catId).length;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => {
                  setActiveCategory(catId);
                  document.getElementById('tools-grid')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full border text-xs font-bold transition-all cursor-pointer hover:scale-[1.03] active:scale-[0.98] ${cat.badge}`}
              >
                <CatIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.shortName[locale] || cat.shortName.en}</span>
                <span className="font-mono text-[10px] opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Hero Craft Dock */}
        <HeroDropZone />

        {/* High-Contrast Trust Telemetry Strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-2 mb-6 text-xs font-semibold text-slate-700 dark:text-slate-300">
          {[
            { icon: Zap, text: '0.0s Upload Latency', tone: 'text-sky-600 dark:text-sky-400' },
            { icon: ShieldCheck, text: '100% Local RAM Privacy', tone: 'text-emerald-600 dark:text-emerald-400' },
            { icon: Cpu, text: 'WebGPU & Multi-Core WASM', tone: 'text-violet-600 dark:text-violet-400' },
            { icon: Files, text: 'WebP · AVIF · SVG · PDF', tone: 'text-fuchsia-600 dark:text-fuchsia-400' },
          ].map((item) => {
            const ItemIcon = item.icon;
            return (
              <div key={item.text} className="inline-flex items-center gap-2">
                <span className={`w-6 h-6 rounded-lg bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shadow-2xs ${item.tone}`}>
                  <ItemIcon className="w-3.5 h-3.5" />
                </span>
                <span>{item.text}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY USED RIBBON */}
      {recentTools.length > 0 && (
        <section className="w-full mb-8 text-left animate-fade-in">
          <div className="p-3.5 sm:p-4 rounded-2xl studio-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Jump Back In:
              </span>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {recentTools.map((path) => {
                const tool = TOOL_CATALOG.find((item) => item.path === path);
                if (!tool) return null;
                const Icon = tool.icon;
                const cat = CATEGORY_THEMES[tool.category];
                const shortMeta = getShortToolMeta(tool.path, locale);
                return (
                  <Link
                    key={tool.path}
                    to={getLocalizedToolPath(tool.path, locale)}
                    onClick={() => trackToolVisit(tool.path)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 text-xs font-bold text-slate-800 dark:text-slate-100 transition-all"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                    <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>{shortMeta.name}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('imagecraft_recent_tools');
                  setRecentTools([]);
                }}
                className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 px-3 py-2 min-h-[38px] rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </section>
      )}

      {/* CURATED FLAGSHIP SPOTLIGHT */}
      {!searchQuery && activeCategory === 'all' && (
        <section className="py-6 mb-8 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/90 dark:border-amber-400/30 text-[11px] font-extrabold uppercase tracking-wider mb-2">
                <Flame className="w-3.5 h-3.5" />
                <span>Curated Essentials</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                Most Popular Workflows
              </h2>
            </div>
            <a
              href="#tools-grid"
              className="text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
            >
              <span>Browse All 30 Tools</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {spotlightTools.map((tool) => renderToolCard(tool))}
          </div>
        </section>
      )}

      {/* COMPLETE 30-TOOL COLOR-CODED DIRECTORY */}
      <section
        id="tools-grid"
        className="py-10 border-t border-slate-200/80 dark:border-slate-800/90 scroll-mt-24 text-left"
      >
        <div className="text-center mb-7">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mb-2">
            Complete 30-Tool Studio Directory
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto font-medium">
            Color-coded by studio workflow so you can spot Photo &amp; AI, Privacy &amp; Docs, Creative FX, and Layout &amp; Formats at a glance.
          </p>
        </div>

        {/* Search Input + Quick Search Chips */}
        <div className="w-full max-w-2xl mx-auto mb-6">
          <div className="relative mb-3">
            <label htmlFor="directory-search" className="sr-only">
              Search all 30 tools
            </label>
            <input
              id="directory-search"
              name="directory-search"
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 min-h-[48px] bg-white dark:bg-[#0e1526] border border-slate-200 dark:border-slate-700 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 focus:outline-none transition-all shadow-xs text-base sm:text-sm text-slate-900 dark:text-white font-medium placeholder-slate-400 dark:placeholder-slate-500"
            />
            <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mr-1">
              Quick Filter:
            </span>
            {quickSearchTags.map((tag) => {
              const isSelected = searchQuery.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(isSelected ? '' : tag)}
                  className={`text-xs font-bold px-3 py-1.5 min-h-[36px] rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Color-Coded Category Filter Bar + Grid/List Toggle */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-7 bg-white/90 dark:bg-[#0e1526] p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <div className="w-full lg:w-auto flex flex-wrap items-center gap-1.5">
            {/* All Tools Pill */}
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-2 min-h-[42px] rounded-xl text-xs font-extrabold tracking-tight transition-all cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-sm'
                  : 'bg-transparent border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.allTools}</span>
              <span className="font-mono text-[10px] opacity-80">30</span>
            </button>

            {/* 4 Color-Coded Studio Pills */}
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const CatIcon = cat.icon;
              const count = TOOL_CATALOG.filter((tool) => tool.category === catId).length;
              const isActive = activeCategory === catId;

              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveCategory(catId)}
                  className={`px-3 py-2 min-h-[42px] rounded-xl text-xs font-extrabold tracking-tight transition-all cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? cat.pillActive
                      : 'bg-transparent border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-white' : cat.dot}`} />
                  <CatIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{cat.shortName[locale] || cat.shortName.en}</span>
                  <span className="font-mono text-[10px] opacity-85">{count}</span>
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 shrink-0 self-end lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              aria-pressed={viewMode === 'compact'}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Active Filter Status */}
        {(searchQuery || activeCategory !== 'all') && (
          <div className="mb-4 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-between">
            <span>
              Showing <strong className="font-mono text-slate-900 dark:text-white">{filteredTools.length}</strong> of 30 tools
              {searchQuery ? ` matching "${searchQuery}"` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold cursor-pointer"
            >
              Show all 30
            </button>
          </div>
        )}

        {/* Directory Grid / List */}
        {filteredTools.length === 0 ? (
          renderEmptyState()
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredTools.map((tool) => renderToolCard(tool))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 max-w-4xl mx-auto">
            {filteredTools.map((tool) => renderCompactToolRow(tool))}
          </div>
        )}
      </section>

      {/* THE CLIENT-SIDE ADVANTAGE BENTO (Balanced 3-Card Metric Showcase) */}
      <section className="py-12 border-t border-slate-200/80 dark:border-slate-800/90 text-left">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-400/30">
            The Client-Side Advantage
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-3 mb-2">
            Engineered for speed. Built for absolute privacy.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Traditional image sites upload your photos to remote servers. ImagePlumber executes every byte directly inside your local hardware memory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Zero Server Storage (Emerald Privacy Accent) */}
          <div className="studio-card p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-500" />
            <div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white tracking-tight mb-1.5">
                Zero Server Storage
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                Every file decodes directly into local WebAssembly RAM buffers. It is physically impossible for our servers to inspect or store your photos or PDFs.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 space-y-2 text-xs font-semibold">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">ImagePlumber Latency</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold tabular-nums">0.02s (RAM)</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Cloud Upload Sites</span>
                <span className="text-rose-700 dark:text-rose-400 font-mono font-bold tabular-nums">8.4s (Upload)</span>
              </div>
            </div>
          </div>

          {/* Card 2: Parallel Web Workers (Violet AI Accent) */}
          <div className="studio-card p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 to-indigo-500" />
            <div>
              <div className="w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 flex items-center justify-center text-violet-700 dark:text-violet-300 mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white tracking-tight mb-1.5">
                Parallel Web Workers
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                AI background matting, OCR scanning, and bulk conversions execute in background threads so your browser stays fluid even on 100-image batches.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 space-y-2 text-xs font-semibold">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">AI Models</span>
                <span className="text-violet-700 dark:text-violet-300 font-mono font-bold">ONNX · WASM</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Batch Capacity</span>
                <span className="text-violet-700 dark:text-violet-300 font-mono font-bold tabular-nums">100+ Files</span>
              </div>
            </div>
          </div>

          {/* Card 3: Next-Gen Codecs (Sky Format Accent) */}
          <div className="studio-card p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-sky-500 to-cyan-500" />
            <div>
              <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 flex items-center justify-center text-sky-700 dark:text-sky-300 mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white tracking-tight mb-1.5">
                Precision Codecs &amp; Targets
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                Hit exact 20KB, 50KB, or 100KB form requirements automatically via binary-search tuning, or export crisp WebP, PNG, SVG, and PDF files offline.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 space-y-2 text-xs font-semibold">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Compression</span>
                <span className="text-sky-700 dark:text-sky-300 font-mono font-bold tabular-nums">Up to -90%</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Formats</span>
                <span className="text-sky-700 dark:text-sky-300 font-mono font-bold">WebP · SVG · PDF</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR FORMATS & QUICK CONVERSION MATRIX */}
      <section className="py-10 border-t border-slate-200/80 dark:border-slate-800/90 text-left">
        <div className="text-center mb-8">
          <span className="inline-flex items-center text-[11px] font-extrabold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 px-3 py-1 rounded-full border border-sky-200 dark:border-sky-400/30 uppercase tracking-widest">
            Preset Matrix
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2.5 mb-2">
            1-Click Format &amp; Target Size Presets
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto font-medium">
            Jump straight into pre-configured conversion and strict KB compression workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Format Converters',
              icon: Files,
              cat: CATEGORY_THEMES['layout-formats'],
              links: [
                { label: 'PNG to JPG', path: '/png-to-jpg' },
                { label: 'JPG to PNG', path: '/jpg-to-png' },
                { label: 'WebP to JPG', path: '/webp-to-jpg' },
                { label: 'WebP to PNG', path: '/webp-to-png' },
                { label: 'Batch to PDF', path: '/batch-converter' },
                { label: 'PNG to SVG Vector', path: '/svg-vectorizer' },
              ],
            },
            {
              title: 'Exact Target Size Compression',
              icon: ImageIcon,
              cat: CATEGORY_THEMES['privacy-security'],
              links: [
                { label: 'Compress to 100KB', path: '/compress-image-to-100kb' },
                { label: 'Compress to 50KB', path: '/compress-image-to-50kb' },
                { label: 'Compress to 20KB', path: '/compress-image-to-20kb' },
                { label: 'Smart Compressor', path: '/image-compressor' },
                { label: 'Aspect Resizer', path: '/aspect-resizer' },
              ],
            },
            {
              title: 'Specialized Studio Tasks',
              icon: Sparkles,
              cat: CATEGORY_THEMES['photo-editing'],
              links: [
                { label: 'Photo & Duotone Filters', path: '/photo-filters' },
                { label: 'Invert Colors & B&W', path: '/invert-colors' },
                { label: 'Passport Photo (2×2)', path: '/passport-photo-cropper' },
                { label: 'Color Palette HEX', path: '/color-palette-extractor' },
                { label: 'Photo Mosaic', path: '/photo-mosaic-generator' },
                { label: 'Sign PDF Offline', path: '/sign-pdf' },
              ],
            },
          ].map((col) => {
            const ColIcon = col.icon;
            return (
              <div key={col.title} className="studio-card p-5 rounded-2xl space-y-3.5 relative overflow-hidden">
                <div className={`absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${col.cat.topBar}`} />
                <div className="flex items-center gap-2 font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <ColIcon className={`w-4 h-4 ${col.cat.accentText}`} />
                  <span>{col.title}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {col.links.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      className="text-xs font-bold px-3 py-2 min-h-[38px] inline-flex items-center rounded-xl bg-slate-50 dark:bg-slate-800/90 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-300 border border-slate-200/80 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* PRIVACY GUIDES & WORKFLOW PLAYBOOKS (Balanced 6-Card 3×2 Grid) */}
      <section className="py-10 border-t border-slate-200/80 dark:border-slate-800/90 text-left">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-400/30 uppercase tracking-widest">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guides &amp; Playbooks</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2.5">
              Privacy-First How-To Guides
            </h2>
          </div>
          <Link
            to="/guides"
            className="text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            <span>View All Guides</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              tag: 'Exam & Visa Forms',
              title: 'Compress Photos & Signatures to 20KB–50KB (SSC, UPSC, JEE, Visa)',
              path: '/guides/compress-photo-20kb-50kb-exam-forms',
              cat: CATEGORY_THEMES['layout-formats'],
            },
            {
              tag: 'Document Privacy',
              title: 'How to Electronically Sign Sensitive PDFs 100% Offline',
              path: '/guides/sign-pdf-offline-without-uploading',
              cat: CATEGORY_THEMES['privacy-security'],
            },
            {
              tag: 'Photo Privacy',
              title: 'How to Strip Hidden GPS & Camera EXIF Metadata from Photos',
              path: '/guides/remove-exif-gps-data-from-photos',
              cat: CATEGORY_THEMES['privacy-security'],
            },
            {
              tag: 'Financial Privacy',
              title: 'Convert Bank Statement PDFs to Excel/CSV Without Uploading',
              path: '/guides/convert-bank-statement-pdf-to-excel-offline',
              cat: CATEGORY_THEMES['privacy-security'],
            },
            {
              tag: 'On-Device AI',
              title: 'Local Browser AI vs. Cloud Background Removers Compared',
              path: '/guides/local-ai-background-remover-vs-cloud',
              cat: CATEGORY_THEMES['photo-editing'],
            },
          ].map((g) => (
            <Link
              key={g.path}
              to={g.path}
              className={`crisp-tool-card p-5 flex flex-col justify-between gap-3 group ${g.cat.cardHoverBorder}`}
            >
              <div>
                <span className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border mb-2.5 ${g.cat.badge}`}>
                  {g.tag}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 leading-snug transition-colors">
                  {g.title}
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 inline-flex items-center gap-1">
                Read Playbook <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}

          {/* 6th Balanced Hub Card */}
          <Link
            to="/guides"
            className="crisp-tool-card p-5 flex flex-col justify-between gap-3 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 dark:from-indigo-950/40 dark:via-[#0e1526] dark:to-sky-950/30 border-indigo-200/80 dark:border-indigo-500/30 hover:border-indigo-400 group"
          >
            <div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-400/30 mb-2.5">
                Full Library
              </span>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 leading-snug">
                Explore All Privacy Playbooks, Portal Specs &amp; Tutorials
              </h3>
            </div>
            <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
              Browse Guide Hub <ArrowUpRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* FAQ ACCORDION SECTION */}
      <section className="py-12 border-t border-slate-200/80 dark:border-slate-800/90 max-w-4xl mx-auto text-left">
        <div className="text-center mb-8">
          <span className="inline-flex items-center text-[11px] font-extrabold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 px-3 py-1 rounded-full border border-violet-200 dark:border-violet-400/30 uppercase tracking-widest">
            FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2.5 mb-2">
            {t.faqTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            {t.faqSubtitle}
          </p>
        </div>

        <div className="space-y-3">
          {homeFaqs.map((faq, index) => {
            const isOpen = openHomeFaq === index;
            return (
              <div
                key={index}
                className="studio-card rounded-2xl overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenHomeFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[52px] flex items-center justify-between px-5 py-3.5 text-left text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-90 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium border-t border-slate-100 dark:border-slate-800/80 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
