import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Cpu,
  Zap,
  Image as ImageIcon,
  Files,
  X,
  Layout,
  Table,
  Search,
  ChevronRight,
  Clock,
  ArrowUpRight,
  Lock,
  WifiOff,
  Check,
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

  const quickSearchTags = ['Compress', 'Background', 'Passport', 'Redact', 'PDF', 'Palette', 'Watermark', 'EXIF'];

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

  // Clean Workbench Tool Card (no rainbow top bar, single hairline elevation)
  const renderToolCard = (tool: ToolCatalogItem) => {
    const Icon = tool.icon;
    const cat = CATEGORY_THEMES[tool.category];
    const shortMeta = getShortToolMeta(tool.path, locale);
    const toolUrl = getLocalizedToolPath(tool.path, locale);
    const iconBoxClass = tool.alertAccent
      ? 'text-[#a83512] bg-[#fdf2ee] border-[#f0cec2] dark:text-[#f59471] dark:bg-[#2b1b15] dark:border-[#593527]'
      : cat.iconBox;

    return (
      <Link
        key={tool.path}
        to={toolUrl}
        onClick={() => trackToolVisit(tool.path)}
        className={`crisp-tool-card group flex flex-col justify-between p-5 text-left cursor-pointer ${cat.cardHoverBorder}`}
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${iconBoxClass}`}
            >
              <Icon className="w-4.5 h-4.5" />
            </div>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-md border truncate ${cat.badge}`}
            >
              {tool.badge}
            </span>
          </div>

          <h3 className="font-semibold text-base text-[#161513] dark:text-[#f3f1ec] tracking-tight mb-1.5 group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] transition-colors">
            {shortMeta.name}
          </h3>
          <p className="text-xs text-[#47443d] dark:text-[#b7b3a8] leading-relaxed line-clamp-2">
            {shortMeta.desc}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#161513]/8 dark:border-[#f3f1ec]/8 flex items-center justify-between text-[11px] gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[#635f56] dark:text-[#969288] truncate">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cat.dot}`} />
            <span className="truncate">{tool.formatTag}</span>
          </span>
          <span className="font-semibold text-[#47443d] dark:text-[#c4c0b6] group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] flex items-center gap-0.5 shrink-0 transition-colors">
            Open <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </Link>
    );
  };

  // Compact List Row (no side accent stripe on rounded box)
  const renderCompactToolRow = (tool: ToolCatalogItem) => {
    const Icon = tool.icon;
    const cat = CATEGORY_THEMES[tool.category];
    const shortMeta = getShortToolMeta(tool.path, locale);
    const toolUrl = getLocalizedToolPath(tool.path, locale);
    const iconBoxClass = tool.alertAccent
      ? 'text-[#a83512] bg-[#fdf2ee] border-[#f0cec2] dark:text-[#f59471] dark:bg-[#2b1b15] dark:border-[#593527]'
      : cat.iconBox;

    return (
      <Link
        key={tool.path}
        to={toolUrl}
        onClick={() => trackToolVisit(tool.path)}
        className={`crisp-tool-card flex items-center justify-between p-3.5 sm:p-4 text-left group min-h-[68px] ${cat.cardHoverBorder}`}
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${iconBoxClass}`}>
            <Icon className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] transition-colors truncate">
                {shortMeta.name}
              </h3>
              <span className={`hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md border shrink-0 ${cat.badge}`}>
                {tool.badge}
              </span>
            </div>
            <p className="text-xs text-[#47443d] dark:text-[#b7b3a8] line-clamp-1 mt-0.5">
              {shortMeta.desc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-3">
          <span className="hidden md:inline-block text-[11px] font-mono text-[#635f56] dark:text-[#969288] bg-[#f6f4ef] dark:bg-[#232320] px-2.5 py-1 rounded-md">
            {tool.formatTag}
          </span>
          <div className="w-9 h-9 rounded-lg bg-[#f6f4ef] dark:bg-[#232320] flex items-center justify-center text-[#47443d] dark:text-[#c4c0b6] group-hover:bg-[#b83b14] group-hover:text-white transition-colors">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    );
  };

  const renderEmptyState = () => (
    <div className="text-center py-14 px-6 w-full col-span-full studio-card rounded-xl">
      <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#f6f4ef] dark:bg-[#232320] flex items-center justify-center border border-[#161513]/10 dark:border-[#f3f1ec]/10">
        <Search className="w-5 h-5 text-[#635f56] dark:text-[#969288]" />
      </div>
      <p className="text-base font-semibold text-[#161513] dark:text-[#f3f1ec]">
        No tools match "{searchQuery}"
      </p>
      <p className="text-xs sm:text-sm text-[#635f56] dark:text-[#969288] mt-1 mb-5">
        Try searching for <em>crop</em>, <em>redact</em>, <em>pdf</em>, <em>palette</em>, or <em>compress</em>.
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery('');
          setActiveCategory('all');
        }}
        className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#b83b14] hover:bg-[#9e310f] text-white text-xs font-semibold cursor-pointer transition-colors"
      >
        Show all 30 tools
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

      {/* OPENING WORKBENCH SECTION — Clear in 3 seconds, zero eyebrow clutter */}
      <section className="text-center pt-6 pb-4 md:pt-12 md:pb-8 flex flex-col items-center justify-center">
        <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#161513] dark:text-[#f3f1ec] mb-4 max-w-3xl leading-[1.08]">
          Edit images and PDFs locally in your browser.
        </h1>

        <p className="text-sm sm:text-base text-[#47443d] dark:text-[#c4c0b6] max-w-[60ch] mb-2 leading-relaxed px-2">
          30 free tools to compress, crop, remove backgrounds, redact documents, and sign PDFs. Every file stays on your device and never uploads to a server.
        </p>

        {/* Primary Action Immediately Above the Fold */}
        <HeroDropZone />

        {/* Quiet Factual Summary Strip (honest architectural facts, no fake timings) */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-1 mb-4 text-xs font-medium text-[#47443d] dark:text-[#b7b3a8]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#0f5e4b] dark:text-[#63c7ad]" />
            <span>No server uploads</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5 text-[#1b4d7a] dark:text-[#80b4e0]" />
            <span>Works offline after load</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#b83b14] dark:text-[#f59471]" />
            <span>Free &amp; open-source (MIT)</span>
          </span>
        </div>
      </section>

      {/* RECENTLY USED RIBBON */}
      {recentTools.length > 0 && (
        <section className="w-full mb-8 text-left animate-fade-in">
          <div className="p-3.5 sm:p-4 rounded-xl studio-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#635f56] dark:text-[#969288] shrink-0" />
              <span className="text-xs font-semibold text-[#47443d] dark:text-[#c4c0b6]">
                Recently used:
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#f6f4ef] dark:bg-[#232320] border border-[#161513]/10 dark:border-[#f3f1ec]/10 hover:border-[#b83b14]/50 text-xs font-medium text-[#161513] dark:text-[#f3f1ec] transition-colors"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                    <Icon className="w-3.5 h-3.5 text-[#635f56] dark:text-[#969288]" />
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
                className="text-xs font-medium text-[#635f56] dark:text-[#969288] hover:text-[#a83512] dark:hover:text-[#f59471] px-2.5 py-1.5 min-h-[38px] rounded-lg transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MOST-USED WORKFLOWS */}
      {!searchQuery && activeCategory === 'all' && (
        <section className="py-8 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight">
                Most-used tools
              </h2>
              <p className="text-sm text-[#635f56] dark:text-[#969288] mt-1">
                Start with the six everyday workflows people open most.
              </p>
            </div>
            <a
              href="#tools-grid"
              className="text-xs sm:text-sm font-semibold text-[#b83b14] dark:text-[#f59471] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse all 30 tools</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {spotlightTools.map((tool) => renderToolCard(tool))}
          </div>
        </section>
      )}

      {/* COMPLETE 30-TOOL DIRECTORY */}
      <section
        id="tools-grid"
        className="py-12 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 scroll-mt-20 text-left"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight">
              All 30 tools
            </h2>
            <p className="text-sm text-[#635f56] dark:text-[#969288] mt-1">
              Filter by category or search by task, format, or file-size limit.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-[360px]">
            <div className="relative">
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
                className="w-full pl-10 pr-10 py-2.5 min-h-[44px] bg-white dark:bg-[#1c1c1a] border border-[#161513]/16 dark:border-[#f3f1ec]/16 rounded-xl focus:border-[#b83b14] dark:focus:border-[#e05a2b] focus:outline-none transition-colors text-base sm:text-sm text-[#161513] dark:text-[#f3f1ec] placeholder-[#787369] dark:placeholder-[#8a867e]"
              />
              <Search className="w-4 h-4 text-[#787369] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#635f56] hover:text-[#161513] dark:text-[#969288] dark:hover:text-[#f3f1ec] rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Unified Category Filter Bar + View Toggle */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-4 bg-[#ece8df]/70 dark:bg-[#181816] p-2 rounded-xl border border-[#161513]/10 dark:border-[#f3f1ec]/10">
          <div className="w-full lg:w-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-[#161513] dark:bg-[#f3f1ec] text-white dark:text-[#141413] border-[#161513] dark:border-[#f3f1ec]'
                  : 'bg-transparent border-transparent text-[#47443d] dark:text-[#c4c0b6] hover:bg-white/80 dark:hover:bg-[#232320]'
              }`}
            >
              <span>{t.allTools}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">30</span>
            </button>

            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const count = TOOL_CATALOG.filter((tool) => tool.category === catId).length;
              const isActive = activeCategory === catId;

              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveCategory(catId)}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? cat.pillActive
                      : 'bg-transparent border-transparent text-[#47443d] dark:text-[#c4c0b6] hover:bg-white/80 dark:hover:bg-[#232320]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-[#d94f22]' : cat.dot}`} />
                  <span>{cat.shortName[locale] || cat.shortName.en}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 bg-white dark:bg-[#111110] p-1 rounded-lg border border-[#161513]/10 dark:border-[#f3f1ec]/10 shrink-0 self-end lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#ece8df] dark:bg-[#252522] text-[#161513] dark:text-[#f3f1ec]'
                  : 'text-[#635f56] dark:text-[#969288] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              aria-pressed={viewMode === 'compact'}
              className={`px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-[#ece8df] dark:bg-[#252522] text-[#161513] dark:text-[#f3f1ec]'
                  : 'text-[#635f56] dark:text-[#969288] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Quick-Filter Terms */}
        <div className="flex flex-wrap items-center gap-1.5 mb-7">
          <span className="text-xs font-medium text-[#635f56] dark:text-[#969288] mr-1">
            Quick filter:
          </span>
          {quickSearchTags.map((tag) => {
            const isSelected = searchQuery.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(isSelected ? '' : tag)}
                className={`text-xs font-medium px-2.5 py-1 min-h-[34px] rounded-md border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#b83b14] text-white border-[#b83b14]'
                    : 'bg-white dark:bg-[#1c1c1a] hover:bg-[#ece8df]/60 dark:hover:bg-[#252522] text-[#47443d] dark:text-[#c4c0b6] border-[#161513]/12 dark:border-[#f3f1ec]/12'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Active Filter Status */}
        {(searchQuery || activeCategory !== 'all') && (
          <div className="mb-4 text-xs font-medium text-[#47443d] dark:text-[#c4c0b6] flex items-center justify-between">
            <span>
              Showing <strong className="font-mono tabular-nums text-[#161513] dark:text-[#f3f1ec]">{filteredTools.length}</strong> of 30 tools
              {searchQuery ? ` for "${searchQuery}"` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="text-[#b83b14] dark:text-[#f59471] hover:underline font-semibold cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        )}

        {/* Directory Grid / List */}
        {filteredTools.length === 0 ? (
          renderEmptyState()
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTools.map((tool) => renderToolCard(tool))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 max-w-4xl">
            {filteredTools.map((tool) => renderCompactToolRow(tool))}
          </div>
        )}
      </section>

      {/* HOW LOCAL PROCESSING WORKS (Honest architectural facts, no fabricated timings) */}
      <section className="py-12 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 text-left">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#161513] dark:text-[#f3f1ec] mb-2">
            How local processing works
          </h2>
          <p className="text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
            Most online converters upload your photos and PDFs to remote servers. ImagePlumber executes every edit inside your browser tab.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="studio-card p-6 rounded-xl flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#eef7f4] dark:bg-[#142621] border border-[#bdded4] dark:border-[#264d43] flex items-center justify-center text-[#0f5e4b] dark:text-[#63c7ad] mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#161513] dark:text-[#f3f1ec] mb-1.5">
                Zero server storage
              </h3>
              <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed mb-5">
                Files decode directly into local browser memory via the File API and HTML5 Canvas. Closing the tab clears every byte.
              </p>
            </div>
            <div className="bg-[#f6f4ef] dark:bg-[#181816] border border-[#161513]/8 dark:border-[#f3f1ec]/8 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">File transfer</span>
                <span className="text-[#0f5e4b] dark:text-[#63c7ad] font-mono font-medium">0 bytes uploaded</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">Offline support</span>
                <span className="text-[#161513] dark:text-[#f3f1ec] font-mono font-medium">After initial load</span>
              </div>
            </div>
          </div>

          <div className="studio-card p-6 rounded-xl flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#fdf2ee] dark:bg-[#2b1b15] border border-[#f0cec2] dark:border-[#593527] flex items-center justify-center text-[#a83512] dark:text-[#f59471] mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#161513] dark:text-[#f3f1ec] mb-1.5">
                Background Web Workers
              </h3>
              <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed mb-5">
                AI background matting, OCR scanning, and batch conversions run on background threads so the interface stays responsive.
              </p>
            </div>
            <div className="bg-[#f6f4ef] dark:bg-[#181816] border border-[#161513]/8 dark:border-[#f3f1ec]/8 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">Runtime</span>
                <span className="text-[#a83512] dark:text-[#f59471] font-mono font-medium">ONNX · WASM</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">Batch queue</span>
                <span className="text-[#161513] dark:text-[#f3f1ec] font-mono font-medium tabular-nums">Up to 100 files</span>
              </div>
            </div>
          </div>

          <div className="studio-card p-6 rounded-xl flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#eff5fa] dark:bg-[#15222e] border border-[#c2d7ea] dark:border-[#2a455e] flex items-center justify-center text-[#1b4d7a] dark:text-[#80b4e0] mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#161513] dark:text-[#f3f1ec] mb-1.5">
                Exact file-size targets
              </h3>
              <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed mb-5">
                Meet strict 20 KB, 50 KB, or 100 KB form limits via binary-search compression, or export clean WebP, PNG, SVG, and PDF files.
              </p>
            </div>
            <div className="bg-[#f6f4ef] dark:bg-[#181816] border border-[#161513]/8 dark:border-[#f3f1ec]/8 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">Target presets</span>
                <span className="text-[#1b4d7a] dark:text-[#80b4e0] font-mono font-medium tabular-nums">20 · 50 · 100 KB</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#635f56] dark:text-[#969288]">Export formats</span>
                <span className="text-[#161513] dark:text-[#f3f1ec] font-mono font-medium">WebP · SVG · PDF</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1-CLICK FORMAT & TARGET SIZE PRESETS */}
      <section className="py-12 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 text-left">
        <div className="max-w-2xl mb-7">
          <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight mb-1.5">
            Direct format and size presets
          </h2>
          <p className="text-sm text-[#47443d] dark:text-[#b7b3a8]">
            Jump straight into pre-configured converters and exact KB targets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Format converters',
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
              title: 'Exact target size',
              icon: ImageIcon,
              cat: CATEGORY_THEMES['privacy-security'],
              links: [
                { label: 'Compress to 100 KB', path: '/compress-image-to-100kb' },
                { label: 'Compress to 50 KB', path: '/compress-image-to-50kb' },
                { label: 'Compress to 20 KB', path: '/compress-image-to-20kb' },
                { label: 'Image Compressor', path: '/image-compressor' },
                { label: 'Aspect Resizer', path: '/aspect-resizer' },
              ],
            },
            {
              title: 'Document & photo tasks',
              icon: ShieldCheck,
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
              <div key={col.title} className="studio-card p-5 rounded-xl space-y-3.5">
                <div className="flex items-center gap-2 font-semibold text-sm text-[#161513] dark:text-[#f3f1ec] border-b border-[#161513]/8 dark:border-[#f3f1ec]/8 pb-2.5">
                  <ColIcon className={`w-4 h-4 ${col.cat.accentText}`} />
                  <span>{col.title}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {col.links.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      className="text-xs font-medium px-3 py-1.5 min-h-[36px] inline-flex items-center rounded-lg bg-[#f6f4ef] dark:bg-[#232320] hover:bg-[#fdf2ee] dark:hover:bg-[#2b1b15] text-[#161513] dark:text-[#f3f1ec] hover:text-[#a83512] dark:hover:text-[#f59471] border border-[#161513]/10 dark:border-[#f3f1ec]/10 hover:border-[#f0cec2] dark:hover:border-[#593527] transition-colors"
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

      {/* PRIVACY GUIDES & PLAYBOOKS */}
      <section className="py-12 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 text-left">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight">
              Privacy-first how-to guides
            </h2>
            <p className="text-sm text-[#635f56] dark:text-[#969288] mt-1">
              Portal photo specs, offline PDF signing, and EXIF scrubbing walkthroughs.
            </p>
          </div>
          <Link
            to="/guides"
            className="text-xs sm:text-sm font-semibold text-[#b83b14] dark:text-[#f59471] hover:underline inline-flex items-center gap-1"
          >
            <span>View all guides</span>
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
                <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-md border mb-2.5 ${g.cat.badge}`}>
                  {g.tag}
                </span>
                <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] leading-snug transition-colors">
                  {g.title}
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#635f56] dark:text-[#969288] group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] inline-flex items-center gap-1 transition-colors">
                Read guide <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}

          <Link
            to="/guides"
            className="crisp-tool-card p-5 flex flex-col justify-between gap-3 bg-[#ece8df]/70 dark:bg-[#232320] border-[#161513]/14 dark:border-[#f3f1ec]/14 hover:border-[#b83b14]/60 group"
          >
            <div>
              <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-md border text-[#47443d] bg-white border-[#161513]/12 dark:text-[#c4c0b6] dark:bg-[#181816] dark:border-[#f3f1ec]/12 mb-2.5">
                Full Library
              </span>
              <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] leading-snug transition-colors">
                Browse all privacy playbooks, portal specs, and tutorials
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#b83b14] dark:text-[#f59471] inline-flex items-center gap-1">
              Open guide hub <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* FAQ ACCORDION SECTION */}
      <section className="py-12 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 max-w-4xl text-left">
        <div className="mb-7">
          <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight mb-1.5">
            {t.faqTitle}
          </h2>
          <p className="text-sm text-[#47443d] dark:text-[#b7b3a8]">
            {t.faqSubtitle}
          </p>
        </div>

        <div className="studio-card rounded-xl divide-y divide-[#161513]/10 dark:divide-[#f3f1ec]/10 overflow-hidden">
          {homeFaqs.map((faq, index) => {
            const isOpen = openHomeFaq === index;
            return (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => setOpenHomeFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[52px] flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] hover:text-[#b83b14] dark:hover:text-[#f59471] transition-colors cursor-pointer"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-[#787369] transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-90 text-[#b83b14] dark:text-[#f59471]' : ''
                    }`}
                  />
                </button>
                <div className="accordion-panel" data-open={isOpen}>
                  <div className="accordion-inner">
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed max-w-[70ch]">
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
