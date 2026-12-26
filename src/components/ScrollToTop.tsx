import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 360);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={`fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 w-11 h-11 rounded-full bg-white dark:bg-[#1c1c1a] text-[#161513] dark:text-[#f3f1ec] border border-[#161513]/14 dark:border-[#f3f1ec]/16 shadow-md active:scale-95 cursor-pointer flex items-center justify-center transition-[opacity,transform,border-color,color] duration-200 ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100 hover:border-[#b83b14] dark:hover:border-[#e05a2b] hover:text-[#b83b14] dark:hover:text-[#f59471]'
          : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
      }`}
      style={{
        bottom: 'max(1.25rem, calc(0.75rem + env(safe-area-inset-bottom, 0px)))',
        transitionTimingFunction: 'var(--ease-out)',
      }}
    >
      <ChevronUp className="w-5 h-5" />
    </button>
  );
};
