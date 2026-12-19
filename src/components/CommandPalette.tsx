import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getLocaleFromPath, getLocalizedToolPath, getShortToolMeta } from '../utils/i18n';
import {
  TOOL_CATALOG,
  CATEGORY_THEMES,
  CATEGORY_ORDER,
  type ToolCategoryId,
} from '../data/toolsCatalog';
import {
  Search,
  X,
  ArrowRight,
  Sun,
  Moon,
  ShieldCheck,
  HelpCircle,
  BookOpen,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  toggleTheme: () => void;
  currentTheme: string;
}

interface SearchItem {
  id: string;
  name: string;
  description: string;
  path?: string;
  groupId: ToolCategoryId | 'quick-actions';
  groupLabel: string;
  icon: React.ElementType;
  badge?: string;
  iconBoxClass: string;
  dotClass: string;
  action?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  toggleTheme,
  currentTheme,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const locale = getLocaleFromPath(location.pathname);

  const toolItems: SearchItem[] = CATEGORY_ORDER.flatMap((catId) => {
    const theme = CATEGORY_THEMES[catId];
    return TOOL_CATALOG.filter((t) => t.category === catId).map((tool) => {
      const shortMeta = getShortToolMeta(tool.path, locale);
      return {
        id: tool.id,
        name: shortMeta.name,
        description: tool.description,
        path: tool.path,
        groupId: catId,
        groupLabel: theme.name[locale] || theme.name.en,
        icon: tool.icon,
        badge: tool.badge,
        iconBoxClass: tool.alertAccent
          ? 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-400/30'
          : theme.iconBox,
        dotClass: theme.dot,
      };
    });
  });

  const actionItems: SearchItem[] = [
    {
      id: 'toggle-theme',
      name: currentTheme === 'light' ? 'Switch to Obsidian Dark Mode' : 'Switch to Lumina Light Mode',
      description: 'Instantly switch between light and dark studio themes',
      groupId: 'quick-actions',
      groupLabel: 'Quick Actions & Help',
      icon: currentTheme === 'light' ? Moon : Sun,
      badge: 'Theme',
      iconBoxClass: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-400/30',
      dotClass: 'bg-amber-500',
      action: toggleTheme,
    },
    {
      id: 'guides-hub',
      name: 'Privacy & Workflow Guides',
      description: 'Exam photo charts, offline PDF signing, and EXIF privacy playbooks',
      path: '/guides',
      groupId: 'quick-actions',
      groupLabel: 'Quick Actions & Help',
      icon: BookOpen,
      badge: 'Guides',
      iconBoxClass: 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-400/30',
      dotClass: 'bg-indigo-500',
    },
    {
      id: 'about-us',
      name: 'About ImagePlumber',
      description: 'Learn about our zero-upload offline WebAssembly architecture',
      path: '/about',
      groupId: 'quick-actions',
      groupLabel: 'Quick Actions & Help',
      icon: ShieldCheck,
      iconBoxClass: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-400/30',
      dotClass: 'bg-emerald-500',
    },
    {
      id: 'faq-help',
      name: 'Frequently Asked Questions',
      description: 'Answers about local privacy, offline mode, and file limits',
      path: '/faq',
      groupId: 'quick-actions',
      groupLabel: 'Quick Actions & Help',
      icon: HelpCircle,
      iconBoxClass: 'text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
      dotClass: 'bg-slate-400',
    },
  ];

  const allItems = [...toolItems, ...actionItems];

  const filteredItems = allItems.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.groupLabel.toLowerCase().includes(q) ||
      (item.badge && item.badge.toLowerCase().includes(q))
    );
  });

  // Lock background scroll & focus input when opened
  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    if (item.action) {
      item.action();
    } else if (item.path) {
      const isUtilityPage = ['/guides', '/about', '/faq', '/privacy', '/contact'].includes(item.path);
      const destination = isUtilityPage ? item.path : getLocalizedToolPath(item.path, locale);
      navigate(destination);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : Math.max(0, filteredItems.length - 1)));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredItems]);

  if (!isOpen) return null;

  // Group filtered items while preserving flat index mapping for arrow keys
  const groupedSections: Array<{ groupLabel: string; dotClass: string; items: Array<{ item: SearchItem; flatIndex: number }> }> = [];
  filteredItems.forEach((item, flatIndex) => {
    let section = groupedSections.find((s) => s.groupLabel === item.groupLabel);
    if (!section) {
      section = { groupLabel: item.groupLabel, dotClass: item.dotClass, items: [] };
      groupedSections.push(section);
    }
    section.items.push({ item, flatIndex });
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search all 30 ImagePlumber tools and actions"
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-slate-950/65 backdrop-blur-md animate-fade-in"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0e1526] border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82dvh] z-10">
        {/* Top 4-Spectrum Micro Accent Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-emerald-500 via-60% to-sky-500" />

        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
          <Search className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="command-palette-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tools, formats, or actions"
            placeholder="Search 30 tools or actions... (e.g. compress, background, pdf, exif)"
            className="w-full bg-transparent border-0 outline-none text-base sm:text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="hidden sm:inline-flex items-center px-2 py-1 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-300 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Grouped Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="py-14 text-center text-slate-500 dark:text-slate-400">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No tools matching "{query}"</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Try keywords like <em>background</em>, <em>20kb</em>, <em>sign</em>, <em>palette</em>, or <em>mosaic</em>.
              </p>
            </div>
          ) : (
            groupedSections.map((section) => (
              <div key={section.groupLabel} className="space-y-1">
                <div className="px-2.5 py-1 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  <span className={`w-2 h-2 rounded-full ${section.dotClass}`} />
                  <span>{section.groupLabel}</span>
                </div>
                {section.items.map(({ item, flatIndex }) => {
                  const Icon = item.icon;
                  const isSelected = flatIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[52px] rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-500/15 ring-1 ring-indigo-200 dark:ring-indigo-500/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${item.iconBoxClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs sm:text-sm font-bold truncate ${
                                isSelected
                                  ? 'text-indigo-700 dark:text-indigo-300'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.badge && (
                              <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected
                            ? 'text-indigo-600 dark:text-indigo-400 translate-x-0.5'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          <div className="hidden sm:flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↵</kbd>
              <span>Open</span>
            </span>
          </div>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5 ml-auto sm:ml-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>30 Tools · 100% Local RAM</span>
          </span>
        </div>
      </div>
    </div>
  );
};
