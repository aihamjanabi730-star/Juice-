import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, Check, Layers } from 'lucide-react';
import { FlavorSpec, IngredientPartKey } from '../data/flavors';
import { UIStrings } from '../i18n/translations';

interface VerticalSectionsProps {
  flavor: FlavorSpec;
  flavors: FlavorSpec[];
  strings: UIStrings;
  activeIngredient: IngredientPartKey;
  isInspecting: boolean;
  onSelectFlavor: (index: number) => void;
  onInspectIngredient: (key: IngredientPartKey) => void;
  onOpenOrderModal: () => void;
}

export function VerticalSections({
  flavor,
  flavors,
  strings,
  activeIngredient,
  isInspecting,
  onSelectFlavor,
  onInspectIngredient,
  onOpenOrderModal,
}: VerticalSectionsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll('.reveal-section'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const selectedDetail =
    flavor.ingredients.find((item) => item.key === activeIngredient) ||
    flavor.ingredients[0];

  const sensoryRows = [
    { label: strings.notes.sweetness, value: flavor.sensory.sweetness },
    { label: strings.notes.acidity, value: flavor.sensory.acidity },
    { label: strings.notes.body, value: flavor.sensory.body },
    { label: strings.notes.aroma, value: flavor.sensory.aroma },
  ];

  return (
    <div ref={containerRef} className="relative z-10 w-full">
      {/* Section 1: Hero Viewport framing the unobstructed central 3D glass */}
      <section
        id="flavors"
        className="pointer-events-none flex min-h-screen flex-col justify-between px-5 pb-40 pt-20 md:px-16 md:pb-36 md:pt-24 lg:px-24"
      >
        <div
          key={flavor.id}
          className="flavor-copy-enter mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-end"
        >
          <div className="max-w-sm pointer-events-auto">
            <p className="text-xs font-medium tracking-wide text-white/80 drop-shadow-sm">
              <span>{flavor.originRegion}</span>
              <span className="mx-2 text-white/45" aria-hidden="true">·</span>
              <span>{flavor.latinName}</span>
            </p>
            <h1 className="font-display mt-1.5 text-4xl font-normal leading-[1.03] tracking-tight text-white drop-shadow-sm [text-wrap:balance] sm:text-6xl lg:text-7xl">
              {flavor.name}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/85 drop-shadow-sm sm:text-base">
              {flavor.tagline}
            </p>
          </div>

          <div className="pointer-events-auto hidden text-end lg:block">
            <p className="text-xs font-medium text-white/75">
              {strings.dragToRotate}
            </p>
            <p className="mt-1 text-xs text-white/60 tabular-nums">
              <span dir="ltr">0{flavor.index + 1} / 0{flavors.length}</span>
              <span className="mx-2 text-white/40" aria-hidden="true">·</span>
              <span>{flavor.volumeMl} {strings.mlChilled}</span>
            </p>
          </div>
        </div>

        {/* Subtle bottom-left / bottom-right hint aligned cleanly around the open center */}
        <div className="mx-auto hidden w-full max-w-6xl items-end justify-between md:flex">
          <div className="pointer-events-auto max-w-xs space-y-1.5">
            <p className="text-xs text-white/65">
              {flavor.tastingNotes.join(' · ')}
            </p>
            <a
              href="#exploded"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 transition-colors hover:text-white"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.scrollToExplode}
            </a>
          </div>
          {isInspecting && (
            <div className="glass-panel pointer-events-auto max-w-xs rounded-2xl px-4 py-3 text-start">
              <p className="text-[11px] font-medium text-white/65">
                {selectedDetail.role} · {selectedDetail.ratio}
              </p>
              <p className="font-display mt-0.5 text-lg text-white">
                {selectedDetail.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                {selectedDetail.description}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Sections 2-5 get a soft editorial depth scrim so glass cards remain effortlessly legible over the 3D parallax glass */}
      <div className="bg-gradient-to-b from-transparent via-black/32 to-black/58">
      {/* Section 1.5: Scroll-Driven Exploded Anatomy Stage (unobstructed center reveals real 3D separated layers) */}
      <section
        id="exploded"
        className="mx-auto flex min-h-[78vh] w-full max-w-6xl flex-col justify-center px-6 py-24 md:min-h-[92vh] md:px-12"
      >
        <div className="reveal-section mb-10 max-w-md lg:mb-12">
          <p className="text-xs font-medium text-white/75">
            <span>{strings.exploded.eyebrow}</span>
            <span className="mx-2 text-white/40" aria-hidden="true">·</span>
            <span>{strings.exploded.eyebrowSub}</span>
          </p>
          <h2 className="font-display mt-2 text-3xl leading-tight text-white [text-wrap:balance] sm:text-4xl">
            {strings.exploded.title}
          </h2>
        </div>

        {/* Outer flanking columns leave the central 3D exploded glass fully open on desktop */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:items-center lg:gap-y-6">
          {/* Start column: Primary Fruit & Ice */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            {(['fruit', 'ice'] as IngredientPartKey[]).map((key, idx) => {
              const item =
                flavor.ingredients.find((i) => i.key === key) ||
                flavor.ingredients[0];
              const isSelected = activeIngredient === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onInspectIngredient(key)}
                  className={`reveal-section glass-panel group rounded-2xl p-4 text-start transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isSelected ? 'ring-1 ring-white/75' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-white/60 tabular-nums">
                      0{idx === 0 ? 1 : 2} · {item.role}
                    </span>
                    <span className="text-[11px] font-semibold text-white/90 tabular-nums">
                      {item.ratio}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    {key === 'fruit' && (
                      <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/25 bg-black/30">
                        <img
                          src={flavor.thumbUrl}
                          alt={flavor.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </span>
                    )}
                    <h3 className="font-display text-lg leading-tight text-white">
                      {item.name}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Open center stage for the live exploded 3D crystal glass & fruits */}
          <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />

          {/* Right column: Botanical Garnish, Cold-Pressed Core & Tumbler */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            {(['garnish', 'juice', 'glass'] as IngredientPartKey[]).map(
              (key, idx) => {
                const item =
                  flavor.ingredients.find((i) => i.key === key) ||
                  flavor.ingredients[0];
                const isSelected = activeIngredient === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onInspectIngredient(key)}
                    className={`reveal-section glass-panel group rounded-2xl p-4 text-start transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isSelected ? 'ring-1 ring-white/75' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-white/60 tabular-nums">
                        0{idx + 3} · {item.role}
                      </span>
                      <span className="text-[11px] font-semibold text-white/90 tabular-nums">
                        {item.ratio}
                      </span>
                    </div>
                    <h3 className="font-display mt-2 text-lg leading-tight text-white">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                      {item.description}
                    </p>
                  </button>
                );
              },
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Tasting Notes & Sensory Profile */}
      <section
        id="notes"
        className="mx-auto w-full max-w-6xl px-6 py-20 md:px-12 lg:py-28"
      >
        <div className="reveal-section grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="glass-panel flex flex-col justify-between rounded-3xl p-8 lg:col-span-7 md:p-10">
            <div>
              <p className="text-xs font-medium text-white/70">
                <span>{strings.notes.eyebrow}</span>
                <span className="mx-2 text-white/40" aria-hidden="true">·</span>
                <span>{flavor.harvestSeason}</span>
              </p>
              <h2 className="font-display mt-3 text-3xl leading-tight text-white [text-wrap:balance] sm:text-4xl">
                {flavor.shortNote}
              </h2>
              <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-white/80">
                {flavor.description}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/12 pt-6">
              <div>
                <p className="text-xs text-white/60">{strings.notes.pressTemp}</p>
                <p className="mt-1 text-xl font-semibold text-white tabular-nums" dir="ltr">
                  {flavor.pressTemp}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/60">{strings.notes.vitaminC}</p>
                <p className="mt-1 text-xl font-semibold text-white tabular-nums">
                  {flavor.vitaminCPercent}% {strings.notes.dv}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/60">{strings.notes.energy}</p>
                <p className="mt-1 text-xl font-semibold text-white tabular-nums">
                  {flavor.calories} {strings.notes.kcal}
                </p>
              </div>
            </div>
          </div>

          <div className="glass-panel flex flex-col justify-between rounded-3xl p-8 lg:col-span-5 md:p-10">
            <div>
              <h3 className="font-display text-2xl text-white">{strings.notes.sensoryTitle}</h3>
              <p className="mt-2 text-sm text-white/70">
                {strings.notes.sensorySub}
              </p>

              <div className="mt-7 space-y-5">
                {sensoryRows.map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-white/85">{row.label}</span>
                      <span className="text-white/65 tabular-nums">{row.value}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${row.value}%`,
                          backgroundColor: flavor.palette.accent,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-white/12 pt-5">
              <p className="text-xs text-white/60">{strings.notes.pairings}</p>
              <p className="mt-1.5 text-sm font-medium text-white/90">
                {flavor.pairings.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Ingredient Breakdown */}
      <section
        id="craft"
        className="mx-auto w-full max-w-6xl px-6 py-20 md:px-12 lg:py-28"
      >
        <div className="reveal-section flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-white/70">
              <span>{strings.craft.eyebrow}</span>
              <span className="mx-2 text-white/40" aria-hidden="true">·</span>
              <span>{strings.craft.eyebrowSub}</span>
            </p>
            <h2 className="font-display mt-3 text-3xl text-white [text-wrap:balance] sm:text-4xl">
              {strings.craft.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onInspectIngredient(activeIngredient);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="glass-button inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-medium text-white whitespace-nowrap shrink-0 md:self-auto"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {strings.craft.openExploded}
          </button>
        </div>

        <div className="reveal-section mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {flavor.ingredients.map((item) => {
            const isSelected = activeIngredient === item.key && isInspecting;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onInspectIngredient(item.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-pressed={isSelected}
                className={`glass-panel group flex h-full flex-col justify-between rounded-2xl p-5 text-start transition-all duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected ? 'ring-1 ring-white/70' : ''
                }`}
              >
                <div>
                  <p className="text-xs text-white/60">
                    {item.role}
                  </p>
                  <h3 className="font-display mt-2 text-lg leading-snug text-white">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className="font-semibold text-white tabular-nums">
                    {item.ratio}
                  </span>
                  <span className="text-white/60 group-hover:text-white">
                    {strings.craft.inspect}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 4: Full Collection Selector & Tasting Box CTA */}
      <section
        id="harvest"
        className="mx-auto w-full max-w-6xl px-6 py-20 pb-36 md:px-12 lg:py-24 lg:pb-44"
      >
        <div className="reveal-section glass-panel rounded-3xl p-8 md:p-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-white/70">
                <span>{strings.harvest.eyebrow}</span>
                <span className="mx-2 text-white/40" aria-hidden="true">·</span>
                <span>{strings.harvest.eyebrowSub}</span>
              </p>
              <h2 className="font-display mt-3 text-3xl text-white [text-wrap:balance] sm:text-4xl">
                {strings.harvest.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenOrderModal}
              className="inline-flex items-center gap-2 self-start rounded-full px-6 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap shrink-0 md:self-auto"
              style={{
                backgroundColor: flavor.palette.accent,
                color: flavor.palette.buttonInk,
              }}
            >
              {strings.harvest.reserveCta}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {flavors.map((item, idx) => {
              const active = item.id === flavor.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectFlavor(idx);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-start transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    active
                      ? 'border-white/55 bg-white/14'
                      : 'border-white/12 bg-white/5 hover:border-white/28 hover:bg-white/10'
                  }`}
                >
                  <div className="flex w-full items-center gap-2.5">
                    <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/25 bg-black/30">
                      <img
                        src={item.thumbUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-display block truncate text-[15px] leading-tight text-white">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-white/65 tabular-nums">
                        {item.naturalSugarG}{strings.harvest.sugarSuffix}
                      </span>
                    </div>
                  </div>
                  <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-white/80">
                    {active ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {strings.harvest.viewingNow}
                      </>
                    ) : (
                      strings.harvest.switchFlavor
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean minimal footer */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-8 text-xs text-white/55 sm:flex-row">
          <p className="font-display text-sm text-white/85">{strings.brand}</p>
          <p>
            <span>{strings.footer.line1}</span>
            <span className="mx-2 text-white/30" aria-hidden="true">·</span>
            <span>{strings.footer.line2}</span>
            <span className="mx-2 text-white/30" aria-hidden="true">·</span>
            <span>{strings.footer.copyright}</span>
          </p>
        </footer>
      </section>
      </div>
    </div>
  );
}
