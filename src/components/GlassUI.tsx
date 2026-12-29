import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  RotateCcw,
  Volume2,
  VolumeX,
  Pause,
  Play,
} from 'lucide-react';
import { FlavorSpec } from '../data/flavors';
import { UIStrings } from '../i18n/translations';

interface SideFlavorArrowsProps {
  prevFlavor: FlavorSpec;
  nextFlavor: FlavorSpec;
  strings: UIStrings;
  onPrev: () => void;
  onNext: () => void;
}

export function SideFlavorArrows({
  prevFlavor,
  nextFlavor,
  strings,
  onPrev,
  onNext,
}: SideFlavorArrowsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        aria-label={`${strings.dock.prevLabel}: ${prevFlavor.name}`}
        className="glass-button fixed left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white md:left-6 md:h-12 md:w-12"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label={`${strings.dock.nextLabel}: ${nextFlavor.name}`}
        className="glass-button fixed right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white md:right-6 md:h-12 md:w-12"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </>
  );
}

interface FloatingControlDockProps {
  activeIndex: number;
  activeFlavor: FlavorSpec;
  flavors: FlavorSpec[];
  strings: UIStrings;
  isInspecting: boolean;
  autoRotate: boolean;
  isMuted: boolean;
  isDockCollapsed: boolean;
  onSelectFlavor: (index: number) => void;
  onToggleInspect: () => void;
  onToggleAutoRotate: () => void;
  onResetView: () => void;
  onToggleMute: () => void;
  onToggleCollapse: () => void;
}

export function FloatingControlDock({
  activeIndex,
  activeFlavor,
  flavors,
  strings,
  isInspecting,
  autoRotate,
  isMuted,
  isDockCollapsed,
  onSelectFlavor,
  onToggleInspect,
  onToggleAutoRotate,
  onResetView,
  onToggleMute,
  onToggleCollapse,
}: FloatingControlDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-1.5 px-3 md:bottom-5">
      {/* Pagination dots + compact hide toggle row */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-black/55 px-3.5 py-1">
        <nav
          aria-label={strings.dock.paginationNav}
          className="flex items-center gap-2"
        >
          {flavors.map((flavor, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={flavor.id}
                type="button"
                onClick={() => onSelectFlavor(idx)}
                aria-label={`${strings.dock.showLabel}: ${flavor.name}`}
                aria-current={active ? 'true' : undefined}
                className="group flex h-5 items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span
                  className="block rounded-full transition-all duration-300"
                  style={{
                    width: active ? '24px' : '7px',
                    height: '7px',
                    backgroundColor: active
                      ? flavor.palette.accent
                      : 'rgba(255,255,255,0.42)',
                  }}
                />
              </button>
            );
          })}
        </nav>

        <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!isDockCollapsed}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90 whitespace-nowrap shrink-0 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isDockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.dock.controls}
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.dock.hide}
            </>
          )}
        </button>
      </div>

      {/* Unified glassmorphic bottom dock */}
      {!isDockCollapsed && (
        <div
          className="glass-panel-deep pointer-events-auto flex w-auto max-w-[94vw] flex-col items-center gap-2.5 rounded-2xl px-2.5 py-2.5 transition-transform duration-300 sm:flex-row sm:gap-3 sm:rounded-full sm:px-3 sm:py-2"
          role="region"
          aria-label={strings.dock.dockRegion}
        >
          {/* Flavor buttons strip */}
          <div
            className="no-scrollbar flex max-w-[86vw] items-center gap-1 overflow-x-auto sm:max-w-none"
            role="group"
            aria-label={strings.dock.selectFlavorGroup}
          >
            {flavors.map((flavor, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={flavor.id}
                  type="button"
                  onClick={() => onSelectFlavor(idx)}
                  aria-pressed={selected}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full py-1 ps-1 pe-3 text-xs font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:pe-3.5 sm:text-[13px] ${
                    selected
                      ? 'text-white shadow-sm'
                      : 'text-white/78 hover:bg-white/10 hover:text-white'
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: flavor.palette.swatch,
                        }
                      : undefined
                  }
                >
                  <span className="h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1 ring-white/40 bg-black/30">
                    <img
                      src={flavor.thumbUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  {flavor.name}
                </button>
              );
            })}
          </div>

          <span
            className="hidden h-5 w-px shrink-0 bg-white/18 sm:block"
            aria-hidden="true"
          />

          {/* Interactive 3D & Audio floating control buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleInspect}
              aria-pressed={isInspecting}
              aria-label={
                isInspecting
                  ? strings.dock.exitInspect
                  : `${strings.dock.inspectIngredients}: ${activeFlavor.name}`
              }
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isInspecting
                  ? 'bg-white text-neutral-950'
                  : 'bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isInspecting ? strings.dock.assemble : strings.dock.inspect}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoRotate}
              aria-pressed={autoRotate}
              aria-label={autoRotate ? strings.dock.pauseRotation : strings.dock.resumeRotation}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {autoRotate ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onResetView}
              aria-label={strings.dock.resetView}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={isMuted}
              aria-label={isMuted ? strings.dock.unmute : strings.dock.mute}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
