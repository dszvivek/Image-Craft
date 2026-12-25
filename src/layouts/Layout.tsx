import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Cpu,
  Lock,
  Files,
  Fingerprint,
  Crop,
  ChevronRight,
  Home,
  PenTool,
  Sparkles,
  Sun,
  Moon,
  Search,
  Zap,
  ShieldAlert,
  HelpCircle,
  ChevronDown,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react';
import { AdPlacement, HAS_CONFIGURED_ADSENSE_SLOT } from '../components/AdPlacement';
import { CommandPalette } from '../components/CommandPalette';
import { ScrollToTop } from '../components/ScrollToTop';
import { LanguageSelector } from '../components/LanguageSelector';
import { ErrorBoundary } from '../components/ErrorBoundary';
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
  findToolByPathname,
} from '../data/toolsCatalog';

export const Layout = () => {
  const [theme, setTheme] = useState<string>(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileToolsExpanded, setIsMobileToolsExpanded] = useState(true);
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>('photo-editing');
  const [openFooterCategories, setOpenFooterCategories] = useState<Record<string, boolean>>({
    'photo-editing': true,
    'privacy-security': false,
    'creative-art': false,
    'layout-formats': false,
    company: false,
  });

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const locale = getLocaleFromPath(location.pathname);
  const t = UI_TRANSLATIONS[locale] || UI_TRANSLATIONS.en;

  const toggleFooterCategory = (cat: string) => {
    setOpenFooterCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  const handleExploreAllTools = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    setIsMegaMenuOpen(false);
    const homePath = locale === 'en' ? '/' : `/${locale}`;
    const cleanPath = location.pathname.replace(/\/$/, '') || '/';
    const cleanHomePath = homePath.replace(/\/$/, '') || '/';
    const isHomePage = cleanPath === cleanHomePath;

    if (isHomePage) {
      const el = document.getElementById('tools-grid');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 400, behavior: 'smooth' });
      }
    } else {
      navigate(`${homePath}#tools-grid`);
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Close menus on route change
  useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close Mega Menu on outside click or Escape
  useEffect(() => {
    if (!isMegaMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
        setIsMegaMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMegaMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMegaMenuOpen]);

  // Mobile drawer scroll lock & Escape close
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMobileMenuOpen]);

  // Smooth scroll listener when navigating to #tools-grid from another page
  useEffect(() => {
    if (location.hash === '#tools-grid') {
      const scrollTimer = setTimeout(() => {
        const el = document.getElementById('tools-grid');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
      return () => clearTimeout(scrollTimer);
    }
  }, [location.pathname, location.hash]);

  // Global Cmd+K / Ctrl+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll to top on navigation
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  const SIDEBAR_HIDDEN_PATHS = new Set([
    '/',
    '/about',
    '/privacy',
    '/contact',
    '/faq',
    '/ambient',
    '/es',
    '/es/visuales-ambientales',
    '/pt',
    '/pt/visuais-ambientais',
    '/hi',
    '/hi/ambient-visuals',
    '/fr',
    '/fr/visuels-ambiance',
    '/de',
    '/de/ambient-visuals',
  ]);

  const normalizedPath =
    location.pathname.length > 1 && location.pathname.endsWith('/')
      ? location.pathname.slice(0, -1)
      : location.pathname;

  const currentTool = findToolByPathname(location.pathname, (p) => getLocalizedToolPath(p, locale));
  const currentToolCategory = currentTool ? CATEGORY_THEMES[currentTool.category] : null;
  const currentToolName = currentTool
    ? locale === 'en'
      ? currentTool.name
      : getShortToolMeta(currentTool.path, locale).name || currentTool.name
    : '';

  // Only reserve sidebar space when a real AdSense slot is configured (prevents off-center empty space)
  const hasRealSidebarAd = !import.meta.env.DEV && HAS_CONFIGURED_ADSENSE_SLOT('sidebar');
  const showSidebar =
    hasRealSidebarAd &&
    Boolean(currentTool) &&
    !SIDEBAR_HIDDEN_PATHS.has(normalizedPath) &&
    !normalizedPath.startsWith('/guides');

  // Track visited tool in localStorage for Recently Used ribbon
  useEffect(() => {
    if (currentTool) {
      try {
        const stored = localStorage.getItem('imagecraft_recent_tools');
        const list: string[] = stored ? JSON.parse(stored) : [];
        const updated = [currentTool.path, ...list.filter((p) => p !== currentTool.path)].slice(0, 5);
        localStorage.setItem('imagecraft_recent_tools', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
    }
  }, [currentTool]);

  const homeLabel =
    locale === 'es'
      ? 'Inicio'
      : locale === 'pt'
      ? 'Início'
      : locale === 'hi'
      ? 'होम'
      : locale === 'fr'
      ? 'Accueil'
      : locale === 'de'
      ? 'Start'
      : 'Home';

  const staticPageBreadcrumb: Record<string, string> = {
    '/guides': 'Guides & Playbooks',
    '/about': 'About',
    '/faq': 'FAQ',
    '/privacy': 'Privacy Policy',
    '/contact': 'Contact',
  };
  const currentStaticLabel = staticPageBreadcrumb[normalizedPath] || null;

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-transparent text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/70 selection:text-indigo-950 dark:selection:text-indigo-100">
      {/* Main Floating Glass Navigation Bar */}
      <div className="sticky top-0 z-40 w-full px-3 sm:px-5 lg:px-8 pt-2.5 sm:pt-3.5 pointer-events-none">
        <header className="max-w-7xl mx-auto h-16 glass rounded-2xl px-3.5 sm:px-5 lg:px-6 flex items-center justify-between gap-3 pointer-events-auto relative">
          {/* Left: Brand Logo + Live Local Status Pill */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <Link
              to={locale === 'en' ? '/' : `/${locale}`}
              className="flex items-center gap-2.5 group shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200 shrink-0">
                <svg
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 20l7-10 7 10" />
                  <path d="M9 20l4-6 4 6" />
                  <circle cx="12" cy="16" r="2" fill="currentColor" />
                </svg>
              </div>
              <span className="text-lg font-black tracking-tight text-slate-950 dark:text-white leading-none">
                Image<span className="text-indigo-600 dark:text-indigo-400">Plumber</span>
              </span>
            </Link>

            {/* Live In-RAM Status Badge (shown on xl desktop & sm-md tablet comfortably) */}
            <div className="hidden sm:inline-flex lg:hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/90 dark:border-emerald-400/30 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              <span>100% Local RAM</span>
            </div>
          </div>

          {/* Center: Desktop Navigation (activates cleanly at lg: 1024px — zero iPad 820px collision!) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Main navigation">
            <NavLink
              to={locale === 'en' ? '/' : `/${locale}`}
              end
              className={({ isActive }) =>
                `text-xs font-bold tracking-wide transition-colors py-2 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`
              }
            >
              {homeLabel}
            </NavLink>

            {/* Tools Color-Coded Mega Menu Trigger */}
            <div
              ref={megaMenuRef}
              className="relative"
              onMouseEnter={() => setIsMegaMenuOpen(true)}
              onMouseLeave={() => setIsMegaMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsMegaMenuOpen((prev) => !prev)}
                aria-expanded={isMegaMenuOpen}
                aria-haspopup="true"
                className={`text-xs font-bold tracking-wide flex items-center gap-1.5 py-2 cursor-pointer transition-colors ${
                  isMegaMenuOpen || currentTool
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>{t.nav.tools}</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  30
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isMegaMenuOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                  }`}
                />
              </button>

              {/* Solid Opaque Mega Menu — zero text bleed-through! */}
              {isMegaMenuOpen && (
                <div className="fixed left-1/2 -translate-x-1/2 top-[76px] w-[1120px] max-w-[calc(100vw-32px)] bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-700/90 p-5 rounded-3xl shadow-2xl shadow-slate-900/20 dark:shadow-black/70 z-50 animate-fade-in">
                  {/* Top 4-Spectrum Bar */}
                  <div className="absolute top-0 inset-x-8 h-[3px] rounded-b-full bg-gradient-to-r from-violet-500 via-emerald-500 via-60% to-sky-500" />

                  <div className="grid grid-cols-4 gap-4">
                    {CATEGORY_ORDER.map((catId) => {
                      const cat = CATEGORY_THEMES[catId];
                      const CatIcon = cat.icon;
                      const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);

                      return (
                        <div
                          key={catId}
                          className="flex flex-col gap-2.5 p-2.5 rounded-2xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/80"
                        >
                          {/* Category Header */}
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-800">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                                <CatIcon className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                                  {cat.name[locale] || cat.name.en}
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
                                  {cat.description[locale] || cat.description.en}
                                </p>
                              </div>
                            </div>
                            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${cat.badge}`}>
                              {catTools.length}
                            </span>
                          </div>

                          {/* Category Tools */}
                          <div className="flex flex-col gap-0.5">
                            {catTools.map((tool) => {
                              const Icon = tool.icon;
                              const shortMeta = getShortToolMeta(tool.path, locale);
                              const toolUrl = getLocalizedToolPath(tool.path, locale);
                              const isCurrent = currentTool?.path === tool.path;

                              return (
                                <Link
                                  key={tool.path}
                                  to={toolUrl}
                                  onClick={() => setIsMegaMenuOpen(false)}
                                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-xl transition-all text-left group/item ${
                                    isCurrent
                                      ? 'bg-white dark:bg-slate-800 ring-1 ring-indigo-300 dark:ring-indigo-500/40 shadow-2xs'
                                      : 'hover:bg-white dark:hover:bg-slate-800/90'
                                  }`}
                                >
                                  <div
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                                      tool.alertAccent
                                        ? 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-400/30'
                                        : cat.iconBox
                                    } group-hover/item:scale-105 transition-transform`}
                                  >
                                    <Icon className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[11.5px] font-bold text-slate-800 dark:text-slate-100 leading-tight group-hover/item:text-indigo-600 dark:group-hover/item:text-indigo-300 transition-colors">
                                      {shortMeta.name}
                                    </div>
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight font-medium line-clamp-1">
                                      {shortMeta.desc}
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Mega Menu Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>All 30 tools run 100% in browser RAM · Zero uploads · Offline ready</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleExploreAllTools}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Explore All 30 Tools</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/guides"
              className={({ isActive }) =>
                `text-xs font-bold tracking-wide transition-colors py-2 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`
              }
            >
              Guides
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-xs font-bold tracking-wide transition-colors py-2 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`
              }
            >
              {locale === 'es'
                ? 'Acerca'
                : locale === 'pt'
                ? 'Sobre'
                : locale === 'hi'
                ? 'जानकारी'
                : locale === 'fr'
                ? 'À Propos'
                : locale === 'de'
                ? 'Über Uns'
                : 'About'}
            </NavLink>

            <NavLink
              to="/faq"
              className={({ isActive }) =>
                `text-xs font-bold tracking-wide transition-colors py-2 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`
              }
            >
              FAQ
            </NavLink>
          </nav>

          {/* Right: Desktop Utility Controls (lg+) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <LanguageSelector variant="header" />

            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 text-xs font-semibold transition-all cursor-pointer group"
              title="Search 30 tools (⌘K / Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 transition-all cursor-pointer flex items-center justify-center"
              title={theme === 'light' ? 'Switch to Obsidian Dark Mode' : 'Switch to Lumina Light Mode'}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            <Link
              to={getLocalizedToolPath('/background-remover', locale)}
              className="px-4 py-2 min-h-[40px] bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 hover:from-violet-500 hover:to-sky-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/25 active:scale-[0.98] transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>AI Cutout</span>
            </Link>
          </div>

          {/* Right: Mobile & Tablet Controls (< lg: Mobile 390px + iPad 820px) */}
          <div className="flex items-center gap-1.5 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="h-11 px-2.5 sm:px-3.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer min-w-[44px] flex items-center justify-center gap-2"
              aria-label="Search tools"
              title="Search tools"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline text-xs font-bold">Search</span>
              <kbd className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-11 h-11 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer flex items-center justify-center"
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer flex items-center justify-center shadow-sm"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile & Tablet Slide-Over Drawer Backdrop (< lg) */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-950/55 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile & Tablet Navigation Drawer (< lg) */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-x-3 sm:left-auto sm:right-5 sm:w-[400px] top-[76px] z-50 lg:hidden bg-white dark:bg-[#0e1526] rounded-2xl border border-slate-200 dark:border-slate-700/90 shadow-2xl flex flex-col max-h-[calc(100dvh-5.5rem)] overflow-hidden animate-fade-in"
        >
          {/* Drawer Header (clean dedicated row — never overlaps Home!) */}
          <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/70">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                ImagePlumber Menu
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-10 h-10 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Primary Links */}
            <nav className="flex flex-col gap-1" aria-label="Drawer navigation">
              <Link
                to={locale === 'en' ? '/' : `/${locale}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 px-3 py-2 rounded-xl transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-indigo-500" />
                  {homeLabel}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              {/* Color-Coded 4-Studio Tools Accordion */}
              <button
                type="button"
                onClick={() => setIsMobileToolsExpanded(!isMobileToolsExpanded)}
                aria-expanded={isMobileToolsExpanded}
                className="flex items-center justify-between min-h-[44px] text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-xl transition-all cursor-pointer text-left"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-violet-500" />
                  <span>All 30 Studio Tools</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    isMobileToolsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isMobileToolsExpanded && (
                <div className="pl-1 pr-0.5 py-1 flex flex-col gap-2">
                  {CATEGORY_ORDER.map((catId) => {
                    const cat = CATEGORY_THEMES[catId];
                    const CatIcon = cat.icon;
                    const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);
                    const isCatOpen = openMobileCategory === catId;

                    return (
                      <div
                        key={catId}
                        className="border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/60"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenMobileCategory(isCatOpen ? null : catId)}
                          aria-expanded={isCatOpen}
                          className="w-full min-h-[46px] flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                              <CatIcon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                              {cat.name[locale] || cat.name.en}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${cat.badge}`}>
                              {catTools.length}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                                isCatOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isCatOpen && (
                          <div className="p-2 bg-white dark:bg-[#0b1120] border-t border-slate-200/70 dark:border-slate-800 flex flex-col gap-1">
                            {catTools.map((tool) => {
                              const Icon = tool.icon;
                              const shortMeta = getShortToolMeta(tool.path, locale);
                              const toolUrl = getLocalizedToolPath(tool.path, locale);

                              return (
                                <Link
                                  key={tool.path}
                                  to={toolUrl}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className="flex items-center gap-2.5 px-2.5 py-2 min-h-[44px] rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                                >
                                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                                    <Icon className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                      {shortMeta.name}
                                    </div>
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                      {shortMeta.desc}
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Secondary Pages */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-1.5">
                {[
                  { to: '/guides', label: 'Guides', icon: BookOpen },
                  { to: '/about', label: 'About', icon: Sparkles },
                  { to: '/faq', label: 'FAQ', icon: HelpCircle },
                  { to: '/privacy', label: 'Privacy', icon: Lock },
                  { to: '/contact', label: 'Contact', icon: ArrowUpRight },
                ].map(({ to, label, icon: LinkIcon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 min-h-[44px] text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70 transition-all"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </nav>

            {/* Mobile Language Selector */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <LanguageSelector variant="mobile" />
            </div>

            {/* Direct AI CTA */}
            <div className="pt-2">
              <Link
                to={getLocalizedToolPath('/background-remover', locale)}
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full min-h-[46px] px-4 py-2.5 bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                <Cpu className="w-4 h-4" />
                <span>Launch AI Background Remover</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Optional Header Ad Slot (renders null unless real slot configured) */}
      <AdPlacement type="header" className="px-4" />

      {/* Main Content Stage — Perfectly Centered on All Viewports */}
      <main
        className={`flex-1 min-h-[82dvh] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex flex-col ${
          showSidebar ? 'xl:flex-row' : ''
        } gap-8`}
      >
        <div className="flex-1 min-w-0">
          {/* Unified Color-Coded Breadcrumb + Instant Tool Switcher */}
          {(currentTool || currentStaticLabel) && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-200/70 dark:border-slate-800/80">
              <nav
                className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400"
                aria-label="Breadcrumb"
              >
                <Link
                  to={locale === 'en' ? '/' : `/${locale}`}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{homeLabel}</span>
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                {currentTool && currentToolCategory ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold ${currentToolCategory.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${currentToolCategory.dot}`} />
                      <span>{currentToolCategory.shortName[locale] || currentToolCategory.shortName.en}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                    <span className="text-slate-900 dark:text-white font-bold">{currentToolName}</span>
                  </>
                ) : (
                  <span className="text-slate-900 dark:text-white font-bold">{currentStaticLabel}</span>
                )}
              </nav>

              {currentTool && (
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>Switch Tool</span>
                  <kbd className="text-[10px] font-mono text-slate-400 dark:text-slate-400 ml-0.5">⌘K</kbd>
                </button>
              )}
            </div>
          )}

          <div key={location.pathname} className="animate-fade-in">
            <ErrorBoundary fallbackTitle="Image Tool Error">
              <Outlet />
            </ErrorBoundary>
          </div>
        </div>

        {/* Sidebar Ad Placement — rendered ONLY when real AdSense slot is configured */}
        {showSidebar && (
          <aside className="hidden xl:block w-[260px] shrink-0">
            <div className="sticky top-24">
              <AdPlacement type="sidebar" />
            </div>
          </aside>
        )}
      </main>

      <AdPlacement type="mobile" className="lg:hidden" />

      {/* Unified High-Contrast Lumina & Obsidian Footer */}
      <footer
        className="w-full bg-white/80 dark:bg-[#090f1d] border-t border-slate-200/90 dark:border-slate-800/90 mt-auto pt-10 pb-10 px-4 sm:px-6 lg:px-8 transition-colors"
        style={{ paddingBottom: 'max(2.5rem, calc(1.75rem + env(safe-area-inset-bottom, 0px)))' }}
      >
        <div className="max-w-7xl mx-auto space-y-8">
          {/* 1. Brand & Local Privacy Hero Card (Fixed dark-mode background & contrast!) */}
          <div className="p-6 sm:p-7 rounded-3xl bg-slate-50/90 dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 via-emerald-500 to-sky-500" />
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-2xl">
              <Link to={locale === 'en' ? '/' : `/${locale}`} className="flex items-center gap-3 shrink-0 group">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                  <svg
                    className="w-5 h-5 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 20l7-10 7 10" />
                    <path d="M9 20l4-6 4 6" />
                    <circle cx="12" cy="16" r="2" fill="currentColor" />
                  </svg>
                </div>
                <div>
                  <span className="font-black text-xl text-slate-950 dark:text-white tracking-tight block leading-tight">
                    Image<span className="text-indigo-600 dark:text-indigo-400">Plumber</span>
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                    30 Private On-Device Image &amp; PDF Tools
                  </span>
                </div>
              </Link>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium sm:border-l sm:border-slate-200 dark:sm:border-slate-700 sm:pl-4">
                Full-featured local creative &amp; document utilities. AI background removal, redaction, compression, and PDF signing run 100% inside your browser RAM with zero server storage.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-xl px-3 py-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>100% Client-Side</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/30 rounded-xl px-3 py-1.5">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>Zero Uploads</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>WebAssembly Active</span>
              </span>
            </div>
          </div>

          {/* 2. Quick-Launch Popular Utilities Bar */}
          <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-[#0f172a]/80 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>Quick Launch:</span>
            </div>
            <div className="flex items-center flex-wrap gap-2">
              {[
                { label: 'AI Background Remover', path: '/background-remover', icon: Cpu, cat: 'photo-editing' as const },
                { label: 'Image Compressor', path: '/image-compressor', icon: Files, cat: 'layout-formats' as const },
                { label: 'Photo Redactor', path: '/redact-image', icon: ShieldAlert, cat: 'privacy-security' as const },
                { label: 'PDF Signer', path: '/sign-pdf', icon: PenTool, cat: 'privacy-security' as const },
                { label: 'Passport Cropper', path: '/crop-image', icon: Crop, cat: 'photo-editing' as const },
                { label: 'EXIF Stripper', path: '/metadata-stripper', icon: Fingerprint, cat: 'privacy-security' as const },
              ].map((ql) => {
                const QlIcon = ql.icon;
                const theme = CATEGORY_THEMES[ql.cat];
                return (
                  <Link
                    key={ql.path}
                    to={getLocalizedToolPath(ql.path, locale)}
                    className="px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold bg-white dark:bg-slate-800/90 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 transition inline-flex items-center gap-1.5"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                    <QlIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>{ql.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 3. Mobile Collapsible Color-Coded Accordions (sm:hidden) — ALL 4 Studios + Company */}
          <div className="sm:hidden space-y-2.5">
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const CatIcon = cat.icon;
              const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);
              const isOpen = !!openFooterCategories[catId];

              return (
                <div
                  key={catId}
                  className="rounded-2xl bg-slate-50/90 dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFooterCategory(catId)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[54px]"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${cat.iconBox}`}>
                        <CatIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block truncate">
                          {cat.name[locale] || cat.name.en}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block truncate">
                          {cat.description[locale] || cat.description.en}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${cat.badge}`}>
                        {catTools.length}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-1 gap-1.5 bg-white dark:bg-[#0b1120]">
                      {catTools.map((tool) => {
                        const shortMeta = getShortToolMeta(tool.path, locale);
                        return (
                          <Link
                            key={tool.path}
                            to={getLocalizedToolPath(tool.path, locale)}
                            className="px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/70 transition flex items-center justify-between"
                          >
                            <span className="truncate">{shortMeta.name}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Company & Guides Mobile Accordion */}
            <div className="rounded-2xl bg-slate-50/90 dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleFooterCategory('company')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[54px]"
                aria-expanded={openFooterCategories.company}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white block">Guides &amp; Legal</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block">
                      Guides, privacy policy, about, FAQ, contact
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    openFooterCategories.company ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openFooterCategories.company && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-2 gap-1.5 bg-white dark:bg-[#0b1120]">
                  {[
                    { to: '/guides', label: 'Guides & Tutorials' },
                    { to: '/about', label: 'About Us' },
                    { to: '/faq', label: 'FAQ Helpdesk' },
                    { to: '/privacy', label: 'Privacy Policy' },
                    { to: '/contact', label: 'Contact Support' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between"
                    >
                      <span className="truncate">{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 4. Desktop & Tablet 5-Column Directory Grid (ALL 4 Studios + Guides/Legal) */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-7 pt-2">
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const CatIcon = cat.icon;
              const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);

              return (
                <div key={catId}>
                  <div className="flex items-center gap-2 mb-3.5">
                    <div className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${cat.iconBox}`}>
                      <CatIcon className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
                      {cat.shortName[locale] || cat.shortName.en}
                    </h3>
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-2 font-medium">
                    {catTools.map((tool) => {
                      const shortMeta = getShortToolMeta(tool.path, locale);
                      return (
                        <li key={tool.path}>
                          <Link
                            to={getLocalizedToolPath(tool.path, locale)}
                            className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors inline-flex items-center gap-1.5 group py-0.5"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full opacity-55 group-hover:opacity-100 transition-opacity ${cat.dot}`} />
                            <span>{shortMeta.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}

            {/* Col 5: Guides & Help */}
            <div>
              <div className="flex items-center gap-2 mb-3.5">
                <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                  <HelpCircle className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
                  Guides &amp; Legal
                </h3>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-2 font-medium">
                {[
                  { to: '/guides', label: 'Guides & Tutorials' },
                  { to: '/about', label: 'About ImagePlumber' },
                  { to: '/faq', label: 'FAQ Helpdesk' },
                  { to: '/privacy', label: 'Privacy Policy' },
                  { to: '/contact', label: 'Contact Support' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors inline-flex items-center gap-1.5 py-0.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5. Bottom Meta Bar */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                © {new Date().getFullYear()} ImagePlumber. Open-Source MIT License.
              </p>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              <span>100% Client-Side Local RAM</span>
            </div>

            <div className="flex items-center gap-4 flex-wrap justify-center">
              <LanguageSelector variant="footer" />
              <a
                href="https://github.com/dszvivek/Image-Craft"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-300 transition font-semibold py-1"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
                <span>GitHub</span>
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-indigo-600 dark:hover:text-indigo-300 transition font-semibold py-1"
              >
                Sitemap
              </a>
              <Link to="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-300 transition font-semibold py-1">
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Quick Search & Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        toggleTheme={toggleTheme}
        currentTheme={theme}
      />

      <ScrollToTop />
    </div>
  );
};
