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
      name: currentTheme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode',
      description: 'Switch between light archival paper and matte darkroom themes',
      groupId: 'quick-actions',
      groupLabel: 'Actions & Help',
      icon: currentTheme === 'light' ? Moon : Sun,
      badge: 'Theme',
      iconBoxClass: 'text-[#8a5008] bg-[#fdf6e8] border-[#ecd5a9] dark:text-[#eab55d] dark:bg-[#282012] dark:border-[#52401e]',
      dotClass: 'bg-[#b45309]',
      action: toggleTheme,
    },
    {
      id: 'guides-hub',
      name: 'Privacy & Workflow Guides',
      description: 'Exam photo charts, offline PDF signing, and EXIF privacy playbooks',
      path: '/guides',
      groupId: 'quick-actions',
      groupLabel: 'Actions & Help',
      icon: BookOpen,
      badge: 'Guides',
      iconBoxClass: 'text-[#1b4d7a] bg-[#eff5fa] border-[#c2d7ea] dark:text-[#80b4e0] dark:bg-[#15222e] dark:border-[#2a455e]',
      dotClass: 'bg-[#1d5b8f]',
    },
    {
      id: 'about-us',
      name: 'About ImagePlumber',
      description: 'How our on-device Canvas and WebAssembly architecture works',
      path: '/about',
      groupId: 'quick-actions',
      groupLabel: 'Actions & Help',
      icon: ShieldCheck,
      iconBoxClass: 'text-[#0f5e4b] bg-[#eef7f4] border-[#bdded4] dark:text-[#63c7ad] dark:bg-[#142621] dark:border-[#264d43]',
      dotClass: 'bg-[#0f766e]',
    },
    {
      id: 'faq-help',
      name: 'Frequently Asked Questions',
      description: 'Answers about local privacy, offline mode, and file limits',
      path: '/faq',
      groupId: 'quick-actions',
      groupLabel: 'Actions & Help',
      icon: HelpCircle,
      iconBoxClass: 'text-[#47443d] bg-[#f6f4ef] border-[#161513]/14 dark:text-[#c4c0b6] dark:bg-[#232320] dark:border-[#f3f1ec]/14',
      dotClass: 'bg-[#787369]',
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-[#161513]/60 backdrop-blur-[3px] animate-fade-in"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82dvh] z-10">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#161513]/10 dark:border-[#f3f1ec]/10 bg-[#f6f4ef]/80 dark:bg-[#181816]">
          <Search className="w-5 h-5 text-[#635f56] dark:text-[#969288] shrink-0" />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="command-palette-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tools, formats, or actions"
            placeholder="Search 30 tools or actions (compress, background, pdf, exif)..."
            className="w-full bg-transparent border-0 outline-none text-base sm:text-sm font-medium text-[#161513] dark:text-[#f3f1ec] placeholder-[#787369] dark:placeholder-[#8a867e]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-2 rounded-lg text-[#635f56] hover:text-[#161513] dark:text-[#969288] dark:hover:text-[#f3f1ec] hover:bg-[#ece8df] dark:hover:bg-[#252522] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="hidden sm:inline-flex items-center px-2 py-1 text-[10px] font-mono font-semibold text-[#635f56] dark:text-[#969288] bg-white dark:bg-[#232320] border border-[#161513]/14 dark:border-[#f3f1ec]/15 rounded-md hover:border-[#161513]/30 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Grouped Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="py-14 text-center text-[#635f56] dark:text-[#969288]">
              <p className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec]">No tools match "{query}"</p>
              <p className="text-xs text-[#635f56] dark:text-[#969288] mt-1">
                Try keywords like <em>background</em>, <em>20kb</em>, <em>sign</em>, <em>palette</em>, or <em>mosaic</em>.
              </p>
            </div>
          ) : (
            groupedSections.map((section) => (
              <div key={section.groupLabel} className="space-y-1">
                <div className="px-2.5 py-1 flex items-center gap-2 text-[11px] font-semibold text-[#635f56] dark:text-[#969288]">
                  <span className={`w-1.5 h-1.5 rounded-full ${section.dotClass}`} />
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
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[52px] rounded-xl text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#fdf2ee] dark:bg-[#2b1b15] ring-1 ring-[#f0cec2] dark:ring-[#593527]'
                          : 'hover:bg-[#f6f4ef] dark:hover:bg-[#232320]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${item.iconBoxClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs sm:text-sm font-semibold truncate ${
                                isSelected
                                  ? 'text-[#a83512] dark:text-[#f59471]'
                                  : 'text-[#161513] dark:text-[#f3f1ec]'
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.badge && (
                              <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#f6f4ef] dark:bg-[#232320] text-[#47443d] dark:text-[#c4c0b6] border border-[#161513]/10 dark:border-[#f3f1ec]/10">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#635f56] dark:text-[#969288] truncate mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected
                            ? 'text-[#b83b14] dark:text-[#f59471] translate-x-0.5'
                            : 'text-[#b8b3a8] dark:text-[#57544d]'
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
        <div className="px-4 py-2.5 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 bg-[#f6f4ef]/80 dark:bg-[#181816] flex items-center justify-between text-xs text-[#635f56] dark:text-[#969288]">
          <div className="hidden sm:flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#232320] border border-[#161513]/14 dark:border-[#f3f1ec]/14 font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#232320] border border-[#161513]/14 dark:border-[#f3f1ec]/14 font-mono text-[10px]">↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#232320] border border-[#161513]/14 dark:border-[#f3f1ec]/14 font-mono text-[10px]">↵</kbd>
              <span>Open</span>
            </span>
          </div>
          <span className="text-xs text-[#0f5e4b] dark:text-[#63c7ad] font-medium ml-auto sm:ml-0">
            30 tools · On-device processing
          </span>
        </div>
      </div>
    </div>
  );
};
