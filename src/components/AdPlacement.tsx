import React, { useEffect, useRef } from 'react';

interface AdPlacementProps {
  type: 'header' | 'sidebar' | 'in-content' | 'mobile';
  className?: string;
}

// Google AdSense Configuration
// Replace these placeholders with your actual publisher and slot IDs from your AdSense Console.
const ADSENSE_CONFIG = {
  publisherId: 'ca-pub-7616117566033055', // e.g. ca-pub-1234567890123456
  slots: {
    header: 'XXXXXXXXXX',        // Leaderboard slot (728x90)
    sidebar: 'XXXXXXXXXX',       // Skyscraper slot (300x600)
    'in-content': 'XXXXXXXXXX',  // In-content slot (336x280)
    mobile: 'XXXXXXXXXX',        // Mobile banner slot (320x50)
  }
};

export const HAS_CONFIGURED_ADSENSE_SLOT = (type: 'header' | 'sidebar' | 'in-content' | 'mobile'): boolean => {
  const slotId = ADSENSE_CONFIG.slots[type];
  return Boolean(slotId && slotId !== 'XXXXXXXXXX');
};

export const AdPlacement: React.FC<AdPlacementProps> = ({ type, className = '' }) => {
  const adDimensions = {
    header: { label: 'Leaderboard (728×90)', dimensions: 'w-full max-w-[728px] h-[90px]' },
    sidebar: { label: 'Skyscraper (300×600)', dimensions: 'w-[260px] h-[600px]' },
    'in-content': { label: 'In-Content (336×280)', dimensions: 'w-full max-w-[336px] h-[280px] mx-auto' },
    mobile: { label: 'Mobile Banner (320×50)', dimensions: 'w-[320px] h-[50px] mx-auto' },
  };
  void adDimensions;

  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Initialize adsbygoogle push for production tags when container is visible & has width > 0
  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (initializedRef.current) return;

    if (!HAS_CONFIGURED_ADSENSE_SLOT(type)) {
      return;
    }

    const initializeAd = () => {
      if (initializedRef.current) return true;
      if (containerRef.current && containerRef.current.offsetWidth > 0) {
        try {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          initializedRef.current = true;
          return true;
        } catch (e) {
          // AdSense script block / pending load
        }
      }
      return false;
    };

    if (initializeAd()) return;

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        if (initializeAd() && observer) {
          observer.disconnect();
        }
      });
      observer.observe(containerRef.current);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [type]);

  // Keep layout pristine and centered whenever no real AdSense slot ID is configured (in both dev & prod)
  if (import.meta.env.DEV || !HAS_CONFIGURED_ADSENSE_SLOT(type)) {
    return null;
  }

  const activeSlotId = ADSENSE_CONFIG.slots[type];

  return (
    <div ref={containerRef} className={`my-6 flex flex-col items-center justify-center ${className}`}>
      <div className="w-full flex flex-col items-center">
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CONFIG.publisherId}
          data-ad-slot={activeSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
};
