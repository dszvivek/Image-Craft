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

  useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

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

  const hasRealSidebarAd = !import.meta.env.DEV && HAS_CONFIGURED_ADSENSE_SLOT('sidebar');
  const showSidebar =
    hasRealSidebarAd &&
    Boolean(currentTool) &&
    !SIDEBAR_HIDDEN_PATHS.has(normalizedPath) &&
    !normalizedPath.startsWith('/guides');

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
    '/guides': 'Guides',
    '/about': 'About',
    '/faq': 'FAQ',
    '/privacy': 'Privacy Policy',
    '/contact': 'Contact',
  };
  const currentStaticLabel = staticPageBreadcrumb[normalizedPath] || null;

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-transparent text-[#161513] dark:text-[#f3f1ec] font-sans">
      {/* Docked Studio Workbench Top Navigation */}
      <header className="sticky top-0 z-40 w-full workbench-bar">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 relative">
          {/* Brand Mark */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <Link
              to={locale === 'en' ? '/' : `/${locale}`}
              className="flex items-center gap-2.5 group shrink-0"
            >
              <div className="w-8 h-8 rounded-lg bg-[#161513] dark:bg-[#f3f1ec] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
                <svg
                  className="w-4.5 h-4.5 text-[#f6f4ef] dark:text-[#161513]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 19l6.5-9.5L16 19" />
                  <path d="M10.5 19l3.5-5.5L18 19" />
                  <circle cx="17.5" cy="7.5" r="2.2" fill="#d94f22" stroke="none" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight text-[#161513] dark:text-[#f3f1ec] leading-none">
                ImagePlumber
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            <NavLink
              to={locale === 'en' ? '/' : `/${locale}`}
              end
              className={({ isActive }) =>
                `text-[14px] font-medium transition-colors py-2 ${
                  isActive
                    ? 'text-[#161513] dark:text-[#f3f1ec] font-semibold'
                    : 'text-[#47443d] dark:text-[#b7b3a8] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
                }`
              }
            >
              {homeLabel}
            </NavLink>

            {/* Tools Directory Mega Menu */}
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
                className={`text-[14px] font-medium flex items-center gap-1.5 py-2 cursor-pointer transition-colors ${
                  isMegaMenuOpen || currentTool
                    ? 'text-[#161513] dark:text-[#f3f1ec] font-semibold'
                    : 'text-[#47443d] dark:text-[#b7b3a8] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
                }`}
              >
                <span>{t.nav.tools}</span>
                <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-[#ece8df] dark:bg-[#252522] text-[#47443d] dark:text-[#c4c0b6]">
                  30
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    isMegaMenuOpen ? 'rotate-180 text-[#161513] dark:text-[#f3f1ec]' : 'text-[#787369]'
                  }`}
                />
              </button>

              {isMegaMenuOpen && (
                <div className="popover-enter fixed left-1/2 -translate-x-1/2 top-[64px] w-[1120px] max-w-[calc(100vw-32px)] bg-white dark:bg-[#181816] border border-[#161513]/12 dark:border-[#f3f1ec]/14 p-5 rounded-2xl shadow-[0_20px_48px_-14px_rgba(22,21,19,0.2)] dark:shadow-[0_24px_56px_-14px_rgba(0,0,0,0.75)] z-50">
                  <div className="grid grid-cols-4 gap-4">
                    {CATEGORY_ORDER.map((catId) => {
                      const cat = CATEGORY_THEMES[catId];
                      const CatIcon = cat.icon;
                      const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);

                      return (
                        <div
                          key={catId}
                          className="flex flex-col gap-2 p-3 rounded-xl bg-[#f6f4ef]/80 dark:bg-[#111110]/80 border border-[#161513]/8 dark:border-[#f3f1ec]/8"
                        >
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#161513]/8 dark:border-[#f3f1ec]/8">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                                <CatIcon className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#161513] dark:text-[#f3f1ec] truncate">
                                  {cat.name[locale] || cat.name.en}
                                </p>
                                <p className="text-[11px] text-[#635f56] dark:text-[#969288] truncate">
                                  {cat.description[locale] || cat.description.en}
                                </p>
                              </div>
                            </div>
                            <span className="text-[11px] font-mono tabular-nums text-[#635f56] dark:text-[#969288] shrink-0">
                              {catTools.length}
                            </span>
                          </div>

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
                                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg transition-colors text-left group/item ${
                                    isCurrent
                                      ? 'bg-white dark:bg-[#232320] ring-1 ring-[#b83b14]/35 dark:ring-[#e05a2b]/45'
                                      : 'hover:bg-white dark:hover:bg-[#1c1c1a]'
                                  }`}
                                >
                                  <div
                                    className={`w-7 h-7 rounded-md flex items-center justify-center border shrink-0 ${
                                      tool.alertAccent
                                        ? 'text-[#a83512] bg-[#fdf2ee] border-[#f0cec2] dark:text-[#f59471] dark:bg-[#2b1b15] dark:border-[#593527]'
                                        : cat.iconBox
                                    }`}
                                  >
                                    <Icon className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-semibold text-[#161513] dark:text-[#f3f1ec] leading-tight group-hover/item:text-[#b83b14] dark:group-hover/item:text-[#f59471] transition-colors">
                                      {shortMeta.name}
                                    </div>
                                    <div className="text-[11px] text-[#635f56] dark:text-[#969288] leading-tight line-clamp-1">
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

                  <div className="mt-4 pt-3 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2 text-[#47443d] dark:text-[#b7b3a8] text-xs font-medium">
                      <Lock className="w-3.5 h-3.5 text-[#0f5e4b] dark:text-[#63c7ad]" />
                      <span>All 30 tools run locally in your browser. Files never upload.</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleExploreAllTools}
                      className="text-xs font-semibold text-[#b83b14] dark:text-[#f59471] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>View all 30 tools</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/guides"
              className={({ isActive }) =>
                `text-[14px] font-medium transition-colors py-2 ${
                  isActive
                    ? 'text-[#161513] dark:text-[#f3f1ec] font-semibold'
                    : 'text-[#47443d] dark:text-[#b7b3a8] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
                }`
              }
            >
              Guides
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-[14px] font-medium transition-colors py-2 ${
                  isActive
                    ? 'text-[#161513] dark:text-[#f3f1ec] font-semibold'
                    : 'text-[#47443d] dark:text-[#b7b3a8] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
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
                `text-[14px] font-medium transition-colors py-2 ${
                  isActive
                    ? 'text-[#161513] dark:text-[#f3f1ec] font-semibold'
                    : 'text-[#47443d] dark:text-[#b7b3a8] hover:text-[#161513] dark:hover:text-[#f3f1ec]'
                }`
              }
            >
              FAQ
            </NavLink>
          </nav>

          {/* Right: Desktop Utility Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <LanguageSelector variant="header" />

            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-lg bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/15 text-[#47443d] dark:text-[#c4c0b6] hover:border-[#161513]/30 dark:hover:border-[#f3f1ec]/30 text-xs font-medium transition-colors cursor-pointer"
              title="Search 30 tools (⌘K / Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#635f56] dark:text-[#969288]" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#f6f4ef] dark:bg-[#111110] border border-[#161513]/12 dark:border-[#f3f1ec]/14 text-[#47443d] dark:text-[#c4c0b6] font-medium">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-lg text-[#47443d] dark:text-[#c4c0b6] hover:text-[#161513] dark:hover:text-[#f3f1ec] bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/15 hover:border-[#161513]/30 dark:hover:border-[#f3f1ec]/30 transition-colors cursor-pointer flex items-center justify-center"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#eab55d]" />}
            </button>

            <Link
              to={getLocalizedToolPath('/background-remover', locale)}
              className="px-3.5 py-2 min-h-[40px] bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] dark:hover:bg-[#e05a2b] text-xs font-semibold text-white rounded-lg active:scale-[0.98] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>Remove Background</span>
            </Link>
          </div>

          {/* Right: Mobile & Tablet Controls */}
          <div className="flex items-center gap-1.5 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="h-11 px-2.5 sm:px-3.5 rounded-lg bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/15 text-[#161513] dark:text-[#f3f1ec] hover:border-[#161513]/30 transition-colors cursor-pointer min-w-[44px] flex items-center justify-center gap-2"
              aria-label="Search tools"
              title="Search tools"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline text-xs font-semibold">Search</span>
              <kbd className="hidden sm:inline text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#f6f4ef] dark:bg-[#111110] border border-[#161513]/12 dark:border-[#f3f1ec]/14 text-[#635f56] dark:text-[#969288]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-11 h-11 rounded-lg bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/15 text-[#161513] dark:text-[#f3f1ec] transition-colors cursor-pointer flex items-center justify-center"
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#eab55d]" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="w-11 h-11 rounded-lg bg-[#161513] dark:bg-[#f3f1ec] text-[#f6f4ef] dark:text-[#161513] transition-colors cursor-pointer flex items-center justify-center"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-[#161513]/50 backdrop-blur-[2px] animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile & Tablet Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="drawer-enter fixed inset-x-3 sm:left-auto sm:right-5 sm:w-[400px] top-[72px] z-50 lg:hidden bg-white dark:bg-[#1c1c1a] rounded-2xl border border-[#161513]/14 dark:border-[#f3f1ec]/15 shadow-2xl flex flex-col max-h-[calc(100dvh-5.5rem)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#161513]/10 dark:border-[#f3f1ec]/10 flex items-center justify-between bg-[#f6f4ef] dark:bg-[#181816]">
            <span className="text-xs font-semibold text-[#47443d] dark:text-[#c4c0b6]">
              ImagePlumber Navigation
            </span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-10 h-10 rounded-lg text-[#47443d] dark:text-[#c4c0b6] hover:bg-[#ece8df] dark:hover:bg-[#252522] flex items-center justify-center cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <nav className="flex flex-col gap-1" aria-label="Drawer navigation">
              <Link
                to={locale === 'en' ? '/' : `/${locale}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] hover:bg-[#f6f4ef] dark:hover:bg-[#252522] px-3 py-2 rounded-lg transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-[#635f56] dark:text-[#969288]" />
                  {homeLabel}
                </span>
                <ChevronRight className="w-4 h-4 text-[#787369]" />
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileToolsExpanded(!isMobileToolsExpanded)}
                aria-expanded={isMobileToolsExpanded}
                className="flex items-center justify-between min-h-[44px] text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] hover:bg-[#f6f4ef] dark:hover:bg-[#252522] px-3 py-2 rounded-lg transition-colors cursor-pointer text-left"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#b83b14] dark:text-[#f59471]" />
                  <span>All 30 Tools</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#787369] transition-transform duration-150 ${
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
                        className="border border-[#161513]/10 dark:border-[#f3f1ec]/10 rounded-xl overflow-hidden bg-[#f6f4ef]/70 dark:bg-[#181816]"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenMobileCategory(isCatOpen ? null : catId)}
                          aria-expanded={isCatOpen}
                          className="w-full min-h-[46px] flex items-center justify-between px-3 py-2.5 text-left hover:bg-[#ece8df]/60 dark:hover:bg-[#232320] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-7 h-7 rounded-md flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                              <CatIcon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-semibold text-[#161513] dark:text-[#f3f1ec] truncate">
                              {cat.name[locale] || cat.name.en}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] font-mono tabular-nums text-[#635f56] dark:text-[#969288]">
                              {catTools.length}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#787369] transition-transform duration-150 ${
                                isCatOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isCatOpen && (
                          <div className="p-2 bg-white dark:bg-[#111110] border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 flex flex-col gap-1">
                            {catTools.map((tool) => {
                              const Icon = tool.icon;
                              const shortMeta = getShortToolMeta(tool.path, locale);
                              const toolUrl = getLocalizedToolPath(tool.path, locale);

                              return (
                                <Link
                                  key={tool.path}
                                  to={toolUrl}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className="flex items-center gap-2.5 px-2.5 py-2 min-h-[44px] rounded-lg hover:bg-[#f6f4ef] dark:hover:bg-[#1c1c1a] transition-colors"
                                >
                                  <div className={`w-7 h-7 rounded-md flex items-center justify-center border shrink-0 ${cat.iconBox}`}>
                                    <Icon className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-semibold text-[#161513] dark:text-[#f3f1ec] truncate">
                                      {shortMeta.name}
                                    </div>
                                    <div className="text-[11px] text-[#635f56] dark:text-[#969288] truncate">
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

              <div className="pt-2 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 grid grid-cols-2 gap-1.5">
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
                    className="flex items-center gap-2 min-h-[44px] text-xs font-semibold text-[#47443d] dark:text-[#c4c0b6] bg-[#f6f4ef] dark:bg-[#181816] hover:bg-[#ece8df] dark:hover:bg-[#232320] px-3 py-2 rounded-lg border border-[#161513]/10 dark:border-[#f3f1ec]/10 transition-colors"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-[#635f56] dark:text-[#969288] shrink-0" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </nav>

            <div className="pt-3 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10">
              <LanguageSelector variant="mobile" />
            </div>

            <div className="pt-2">
              <Link
                to={getLocalizedToolPath('/background-remover', locale)}
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2"
              >
                <Cpu className="w-4 h-4" />
                <span>Open Background Remover</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <AdPlacement type="header" className="px-4" />

      {/* Main Content Stage */}
      <main
        className={`flex-1 min-h-[82dvh] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col ${
          showSidebar ? 'xl:flex-row' : ''
        } gap-8`}
      >
        <div className="flex-1 min-w-0">
          {(currentTool || currentStaticLabel) && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-[#161513]/10 dark:border-[#f3f1ec]/10">
              <nav
                className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#635f56] dark:text-[#969288]"
                aria-label="Breadcrumb"
              >
                <Link
                  to={locale === 'en' ? '/' : `/${locale}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#161513] dark:hover:text-[#f3f1ec] transition-colors"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{homeLabel}</span>
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#a39f96] dark:text-[#57544d] shrink-0" />
                {currentTool && currentToolCategory ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${currentToolCategory.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${currentToolCategory.dot}`} />
                      <span>{currentToolCategory.shortName[locale] || currentToolCategory.shortName.en}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#a39f96] dark:text-[#57544d] shrink-0" />
                    <span className="text-[#161513] dark:text-[#f3f1ec] font-semibold">{currentToolName}</span>
                  </>
                ) : (
                  <span className="text-[#161513] dark:text-[#f3f1ec] font-semibold">{currentStaticLabel}</span>
                )}
              </nav>

              {currentTool && (
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1c1c1a] border border-[#161513]/12 dark:border-[#f3f1ec]/14 text-xs font-medium text-[#47443d] dark:text-[#c4c0b6] hover:border-[#161513]/28 dark:hover:border-[#f3f1ec]/28 hover:text-[#161513] dark:hover:text-[#f3f1ec] transition-colors cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>Switch tool</span>
                  <kbd className="text-[11px] font-mono text-[#635f56] dark:text-[#969288] ml-0.5">⌘K</kbd>
                </button>
              )}
            </div>
          )}

          <div key={location.pathname}>
            <ErrorBoundary fallbackTitle="Image Tool Error">
              <Outlet />
            </ErrorBoundary>
          </div>
        </div>

        {showSidebar && (
          <aside className="hidden xl:block w-[260px] shrink-0">
            <div className="sticky top-24">
              <AdPlacement type="sidebar" />
            </div>
          </aside>
        )}
      </main>

      <AdPlacement type="mobile" className="lg:hidden" />

      {/* Grounded Workbench Footer */}
      <footer
        className="w-full bg-white dark:bg-[#161614] border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 mt-auto pt-12 pb-10 px-4 sm:px-6 lg:px-8 transition-colors"
        style={{ paddingBottom: 'max(2.5rem, calc(1.75rem + env(safe-area-inset-bottom, 0px)))' }}
      >
        <div className="max-w-7xl mx-auto space-y-10">
          {/* 1. Brand & Local Processing Summary */}
          <div className="p-6 rounded-2xl bg-[#f6f4ef] dark:bg-[#1c1c1a] border border-[#161513]/10 dark:border-[#f3f1ec]/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-2xl">
              <Link to={locale === 'en' ? '/' : `/${locale}`} className="flex items-center gap-2.5 shrink-0">
                <div className="w-9 h-9 rounded-lg bg-[#161513] dark:bg-[#f3f1ec] flex items-center justify-center shrink-0">
                  <svg
                    className="w-4.5 h-4.5 text-[#f6f4ef] dark:text-[#161513]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 19l6.5-9.5L16 19" />
                    <path d="M10.5 19l3.5-5.5L18 19" />
                    <circle cx="17.5" cy="7.5" r="2.2" fill="#d94f22" stroke="none" />
                  </svg>
                </div>
                <div>
                  <span className="font-bold text-base text-[#161513] dark:text-[#f3f1ec] tracking-tight block leading-tight">
                    ImagePlumber
                  </span>
                  <span className="text-xs text-[#635f56] dark:text-[#969288] block">
                    30 browser-based image &amp; PDF tools
                  </span>
                </div>
              </Link>
              <p className="text-xs text-[#47443d] dark:text-[#b7b3a8] leading-relaxed sm:border-l sm:border-[#161513]/12 dark:sm:border-[#f3f1ec]/12 sm:pl-4">
                Compression, background removal, redaction, OCR, and PDF signing execute directly in your browser using Canvas and WebAssembly. Files are not uploaded to remote servers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0f5e4b] dark:text-[#63c7ad] bg-[#eef7f4] dark:bg-[#142621] border border-[#bdded4] dark:border-[#264d43] rounded-lg px-3 py-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>On-device processing</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#47443d] dark:text-[#c4c0b6] bg-white dark:bg-[#111110] border border-[#161513]/12 dark:border-[#f3f1ec]/12 rounded-lg px-3 py-1.5">
                <span>Open-source MIT</span>
              </span>
            </div>
          </div>

          {/* 2. Quick-Launch Popular Utilities Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-2 border-b border-[#161513]/10 dark:border-[#f3f1ec]/10">
            <span className="text-xs font-semibold text-[#635f56] dark:text-[#969288] shrink-0">
              Common tasks:
            </span>
            <div className="flex items-center flex-wrap gap-2">
              {[
                { label: 'AI Background Remover', path: '/background-remover', icon: Cpu, cat: 'photo-editing' as const },
                { label: 'Image Compressor', path: '/image-compressor', icon: Files, cat: 'layout-formats' as const },
                { label: 'Photo Redactor', path: '/redact-image', icon: ShieldAlert, cat: 'privacy-security' as const },
                { label: 'PDF Signer', path: '/sign-pdf', icon: PenTool, cat: 'privacy-security' as const },
                { label: 'Image Cropper', path: '/crop-image', icon: Crop, cat: 'photo-editing' as const },
                { label: 'EXIF Stripper', path: '/metadata-stripper', icon: Fingerprint, cat: 'privacy-security' as const },
              ].map((ql) => {
                const QlIcon = ql.icon;
                const themeCfg = CATEGORY_THEMES[ql.cat];
                return (
                  <Link
                    key={ql.path}
                    to={getLocalizedToolPath(ql.path, locale)}
                    className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-medium bg-[#f6f4ef] dark:bg-[#1c1c1a] hover:bg-[#ece8df] dark:hover:bg-[#252522] text-[#161513] dark:text-[#f3f1ec] border border-[#161513]/10 dark:border-[#f3f1ec]/10 transition-colors inline-flex items-center gap-1.5"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${themeCfg.dot}`} />
                    <QlIcon className="w-3.5 h-3.5 text-[#635f56] dark:text-[#969288]" />
                    <span>{ql.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 3. Mobile Collapsible Accordions */}
          <div className="sm:hidden space-y-2.5">
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const CatIcon = cat.icon;
              const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);
              const isOpen = !!openFooterCategories[catId];

              return (
                <div
                  key={catId}
                  className="rounded-xl bg-[#f6f4ef] dark:bg-[#1c1c1a] border border-[#161513]/10 dark:border-[#f3f1ec]/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFooterCategory(catId)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[54px]"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${cat.iconBox}`}>
                        <CatIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-sm text-[#161513] dark:text-[#f3f1ec] block truncate">
                          {cat.name[locale] || cat.name.en}
                        </span>
                        <span className="text-xs text-[#635f56] dark:text-[#969288] block truncate">
                          {cat.description[locale] || cat.description.en}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono tabular-nums text-[#635f56] dark:text-[#969288]">
                        {catTools.length}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#787369] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 grid grid-cols-1 gap-1.5 bg-white dark:bg-[#111110]">
                        {catTools.map((tool) => {
                          const shortMeta = getShortToolMeta(tool.path, locale);
                          return (
                            <Link
                              key={tool.path}
                              to={getLocalizedToolPath(tool.path, locale)}
                              className="px-3 py-2.5 min-h-[44px] rounded-lg bg-[#f6f4ef] dark:bg-[#1c1c1a] text-xs font-medium text-[#161513] dark:text-[#f3f1ec] border border-[#161513]/8 dark:border-[#f3f1ec]/8 flex items-center justify-between"
                            >
                              <span className="truncate">{shortMeta.name}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#787369]" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl bg-[#f6f4ef] dark:bg-[#1c1c1a] border border-[#161513]/10 dark:border-[#f3f1ec]/10 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleFooterCategory('company')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[54px]"
                aria-expanded={openFooterCategories.company}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#232320] border border-[#161513]/12 dark:border-[#f3f1ec]/14 flex items-center justify-center text-[#47443d] dark:text-[#c4c0b6]">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-sm text-[#161513] dark:text-[#f3f1ec] block">Guides &amp; Legal</span>
                    <span className="text-xs text-[#635f56] dark:text-[#969288] block">
                      Guides, privacy policy, about, FAQ, contact
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#787369] transition-transform duration-200 ${
                    openFooterCategories.company ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="accordion-panel" data-open={!!openFooterCategories.company}>
                <div className="accordion-inner">
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 grid grid-cols-2 gap-1.5 bg-white dark:bg-[#111110]">
                    {[
                      { to: '/guides', label: 'Guides & Tutorials' },
                      { to: '/about', label: 'About Us' },
                      { to: '/faq', label: 'FAQ' },
                      { to: '/privacy', label: 'Privacy Policy' },
                      { to: '/contact', label: 'Contact' },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="px-3 py-2.5 min-h-[44px] rounded-lg bg-[#f6f4ef] dark:bg-[#1c1c1a] text-xs font-medium text-[#161513] dark:text-[#f3f1ec] border border-[#161513]/8 dark:border-[#f3f1ec]/8 flex items-center justify-between"
                      >
                        <span className="truncate">{item.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#787369] shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Desktop & Tablet 5-Column Directory Grid */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_THEMES[catId];
              const CatIcon = cat.icon;
              const catTools = TOOL_CATALOG.filter((tool) => tool.category === catId);

              return (
                <div key={catId}>
                  <div className="flex items-center gap-2 mb-3.5">
                    <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${cat.iconBox}`}>
                      <CatIcon className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="font-semibold text-xs text-[#161513] dark:text-[#f3f1ec]">
                      {cat.shortName[locale] || cat.shortName.en}
                    </h3>
                  </div>
                  <ul className="text-xs text-[#47443d] dark:text-[#b7b3a8] flex flex-col gap-2">
                    {catTools.map((tool) => {
                      const shortMeta = getShortToolMeta(tool.path, locale);
                      return (
                        <li key={tool.path}>
                          <Link
                            to={getLocalizedToolPath(tool.path, locale)}
                            className="hover:text-[#b83b14] dark:hover:text-[#f59471] transition-colors inline-flex items-center gap-1.5 py-0.5"
                          >
                            <span>{shortMeta.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}

            <div>
              <div className="flex items-center gap-2 mb-3.5">
                <div className="w-6 h-6 rounded-md bg-[#f6f4ef] dark:bg-[#232320] border border-[#161513]/12 dark:border-[#f3f1ec]/12 flex items-center justify-center text-[#47443d] dark:text-[#c4c0b6]">
                  <HelpCircle className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-semibold text-xs text-[#161513] dark:text-[#f3f1ec]">
                  Guides &amp; Legal
                </h3>
              </div>
              <ul className="text-xs text-[#47443d] dark:text-[#b7b3a8] flex flex-col gap-2">
                {[
                  { to: '/guides', label: 'Guides & Tutorials' },
                  { to: '/about', label: 'About ImagePlumber' },
                  { to: '/faq', label: 'FAQ' },
                  { to: '/privacy', label: 'Privacy Policy' },
                  { to: '/contact', label: 'Contact' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="hover:text-[#b83b14] dark:hover:text-[#f59471] transition-colors inline-flex items-center gap-1.5 py-0.5"
                    >
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5. Bottom Meta Bar */}
          <div className="border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#635f56] dark:text-[#969288]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
              <p className="font-medium text-[#47443d] dark:text-[#c4c0b6]">
                © {new Date().getFullYear()} ImagePlumber · MIT License
              </p>
              <span className="hidden sm:inline text-[#b8b3a8] dark:text-[#57544d]">·</span>
              <span>Client-side browser processing</span>
            </div>

            <div className="flex items-center gap-4 flex-wrap justify-center">
              <LanguageSelector variant="footer" />
              <a
                href="https://github.com/dszvivek/Image-Craft"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#161513] dark:hover:text-[#f3f1ec] transition-colors font-medium py-1"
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
                className="hover:text-[#161513] dark:hover:text-[#f3f1ec] transition-colors font-medium py-1"
              >
                Sitemap
              </a>
              <Link to="/privacy" className="hover:text-[#161513] dark:hover:text-[#f3f1ec] transition-colors font-medium py-1">
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </footer>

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
