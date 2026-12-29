/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import { FLAVORS, FLAVOR_COUNT, IngredientPartKey } from './data/flavors';
import {
  getNextFlavorIndex,
  getPrevFlavorIndex,
  resolveSwipeDirection,
  wrapFlavorIndex,
} from './utils/flavorMath';
import { soundEngine } from './utils/soundEngine';
import { getLocalizedFlavor, Language, UI_STRINGS } from './i18n/translations';
import { JuiceCanvas3D } from './components/JuiceCanvas3D';
import { DriftingFruitsLayer } from './components/DriftingFruitsLayer';
import { FloatingControlDock, SideFlavorArrows } from './components/GlassUI';
import { VerticalSections } from './components/VerticalSections';
import { TastingBoxModal } from './components/TastingBoxModal';

export default function App() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [activeIngredient, setActiveIngredient] =
    useState<IngredientPartKey>('fruit');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [resetCounter, setResetCounter] = useState<number>(0);
  const [isOrderOpen, setIsOrderOpen] = useState<boolean>(false);
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('solene-lang');
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const t = UI_STRINGS[lang];
  const localizedFlavors = useMemo(
    () => FLAVORS.map((f) => getLocalizedFlavor(f, lang)),
    [lang],
  );

  // Smooth scroll progress ref consumed inside Three.js render loop (zero 60Hz React renders)
  const scrollProgressRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number; ts: number } | null>(null);

  const activeFlavor = localizedFlavors[activeIndex];
  const prevFlavor = localizedFlavors[getPrevFlavorIndex(activeIndex, FLAVOR_COUNT)];
  const nextFlavor = localizedFlavors[getNextFlavorIndex(activeIndex, FLAVOR_COUNT)];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('solene-lang', lang);
    } catch {
      // Ignore storage failures
    }
  }, [lang]);

  const handleToggleLang = useCallback(() => {
    soundEngine.playSoftClick();
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const selectFlavor = useCallback(
    (index: number, direction: 'next' | 'prev' | 'jump' = 'jump') => {
      const targetIdx = wrapFlavorIndex(index, FLAVOR_COUNT);
      if (targetIdx === activeIndex) {
        soundEngine.playSoftClick();
        return;
      }
      setActiveIndex(targetIdx);
      soundEngine.playFlavorTransition(
        FLAVORS[targetIdx].audioChordHz,
        direction,
      );
    },
    [activeIndex],
  );

  const handleNext = useCallback(() => {
    selectFlavor(getNextFlavorIndex(activeIndex, FLAVOR_COUNT), 'next');
  }, [activeIndex, selectFlavor]);

  const handlePrev = useCallback(() => {
    selectFlavor(getPrevFlavorIndex(activeIndex, FLAVOR_COUNT), 'prev');
  }, [activeIndex, selectFlavor]);

  const handleToggleInspect = useCallback(() => {
    setIsInspecting((prev) => {
      const next = !prev;
      soundEngine.playInspectToggle(next);
      return next;
    });
  }, []);

  const handleInspectIngredient = useCallback((key: IngredientPartKey) => {
    setActiveIngredient(key);
    setIsInspecting((prev) => {
      if (!prev) soundEngine.playInspectToggle(true);
      else soundEngine.playSoftClick();
      return true;
    });
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      soundEngine.playIceClink();
      return !prev;
    });
  }, []);

  const handleResetView = useCallback(() => {
    setResetCounter((c) => c + 1);
    soundEngine.playIceClink();
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) {
        soundEngine.playSoftClick();
      }
      return next;
    });
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setIsDockCollapsed((prev) => {
      soundEngine.playSoftClick();
      return !prev;
    });
  }, []);

  // Track vertical scroll progress cleanly without React re-renders
  useEffect(() => {
    const updateScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      scrollProgressRef.current = progress;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Sync body state attribute for easy accessibility & automated test verification
  useEffect(() => {
    document.body.dataset.flavor = activeFlavor.id;
    document.body.dataset.inspecting = isInspecting ? 'true' : 'false';
  }, [activeFlavor.id, isInspecting]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isTyping) return;

      if (e.key === 'Escape' && isOrderOpen) {
        setIsOrderOpen(false);
        return;
      }
      if (isOrderOpen) return;

      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key.toLowerCase() === 'i') {
        handleToggleInspect();
      } else if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
      } else if (e.key.toLowerCase() === 'r') {
        handleResetView();
      } else if (e.key.toLowerCase() === 'h') {
        handleToggleCollapse();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleNext,
    handlePrev,
    handleResetView,
    handleToggleCollapse,
    handleToggleInspect,
    handleToggleMute,
    isOrderOpen,
  ]);

  // Mobile quick horizontal swipe gesture to flip smoothly between flavors
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, ts: performance.now() };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    const dt = performance.now() - start.ts;
    if (dt > 360) return; // Slow drags remain dedicated to rotating the 3D glass
    const t = e.changedTouches[0];
    const dir = resolveSwipeDirection(t.clientX - start.x, t.clientY - start.y, 64);
    if (dir === 'next') handleNext();
    else if (dir === 'prev') handlePrev();
  };

  // Dynamic CSS custom properties drive silky smooth background color transitions
  const themeVars = {
    '--bg-top': activeFlavor.palette.bgTop,
    '--bg-mid': activeFlavor.palette.bgMid,
    '--bg-bottom': activeFlavor.palette.bgBottom,
    '--glow-a': activeFlavor.palette.glowA,
    '--glow-b': activeFlavor.palette.glowB,
    '--accent': activeFlavor.palette.accent,
    '--accent-soft': activeFlavor.palette.accentSoft,
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className="relative min-h-screen w-full text-white"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fixed smoothly transitioning atmospheric backdrop */}
      <div
        className="flavor-atmosphere fixed inset-0 z-0"
        aria-hidden="true"
      />

      {/* Softly drifting botanical fruit silhouettes matching the active flavor */}
      <DriftingFruitsLayer
        flavorId={activeFlavor.id}
        accentColor={activeFlavor.palette.accent}
        accentSoft={activeFlavor.palette.accentSoft}
      />

      {/* Big soft white backlight halo circle behind the juice fading smoothly at the edges */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-[600px] w-[600px] rounded-full sm:h-[760px] sm:w-[760px] lg:h-[920px] lg:w-[920px]"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.36) 22%, rgba(255, 255, 255, 0.11) 44%, rgba(255, 255, 255, 0) 68%)',
          }}
        />
      </div>

      {/* Interactive 3D Crystal Glass & Floating Fruit Scene */}
      <div className="fixed inset-0 z-[2]">
        <JuiceCanvas3D
          activeFlavor={activeFlavor}
          isInspecting={isInspecting}
          autoRotate={autoRotate}
          activeIngredient={activeIngredient}
          resetCounter={resetCounter}
          scrollProgressRef={scrollProgressRef}
          onSelectIngredient={handleInspectIngredient}
        />
      </div>

      {/* Top Navigation Bar — strict 3-zone contract */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-6 py-4 md:gap-8 md:px-10">
        <a
          href="#flavors"
          className="font-display text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          {t.brand}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-white/80 md:flex"
        >
          <a
            href="#flavors"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            {t.nav.flavors}
          </a>
          <a
            href="#notes"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            {t.nav.notes}
          </a>
          <a
            href="#exploded"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            {t.nav.exploded}
          </a>
          <a
            href="#harvest"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            {t.nav.harvest}
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleLang}
            aria-label={t.langToggleAria}
            className="glass-button inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.langToggle}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSoftClick();
              setIsOrderOpen(true);
            }}
            className="glass-button rounded-full px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            {t.reserveBox}
          </button>
        </div>
      </header>

      {/* Left / Right Floating Flavor Switch Arrows */}
      <SideFlavorArrows
        prevFlavor={prevFlavor}
        nextFlavor={nextFlavor}
        strings={t}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* Vertical Parallax Content Layers */}
      <main>
        <VerticalSections
          flavor={activeFlavor}
          flavors={localizedFlavors}
          strings={t}
          activeIngredient={activeIngredient}
          isInspecting={isInspecting}
          onSelectFlavor={(idx) => selectFlavor(idx, 'jump')}
          onInspectIngredient={handleInspectIngredient}
          onOpenOrderModal={() => {
            soundEngine.playSoftClick();
            setIsOrderOpen(true);
          }}
        />
      </main>

      {/* Bottom Floating Control Dock with Flavor Buttons & Pagination Dots */}
      <FloatingControlDock
        activeIndex={activeIndex}
        activeFlavor={activeFlavor}
        flavors={localizedFlavors}
        strings={t}
        isInspecting={isInspecting}
        autoRotate={autoRotate}
        isMuted={isMuted}
        isDockCollapsed={isDockCollapsed}
        onSelectFlavor={(idx) =>
          selectFlavor(idx, idx > activeIndex ? 'next' : 'prev')
        }
        onToggleInspect={handleToggleInspect}
        onToggleAutoRotate={handleToggleAutoRotate}
        onResetView={handleResetView}
        onToggleMute={handleToggleMute}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Tasting Box Reservation Modal */}
      <TastingBoxModal
        isOpen={isOrderOpen}
        activeFlavor={activeFlavor}
        flavors={localizedFlavors}
        strings={t}
        onClose={() => setIsOrderOpen(false)}
      />
    </div>
  );
}
