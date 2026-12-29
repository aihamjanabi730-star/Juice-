import { FormEvent, useState } from 'react';
import { Check, X } from 'lucide-react';
import { FlavorSpec } from '../data/flavors';
import { UIStrings } from '../i18n/translations';

interface TastingBoxModalProps {
  isOpen: boolean;
  activeFlavor: FlavorSpec;
  flavors: FlavorSpec[];
  strings: UIStrings;
  onClose: () => void;
}

export function TastingBoxModal({
  isOpen,
  activeFlavor,
  flavors,
  strings,
  onClose,
}: TastingBoxModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [packSize, setPackSize] = useState<'5' | '10'>('5');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setError(strings.modal.errorName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(strings.modal.errorEmail);
      return;
    }
    setError('');
    const code = `SL-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tasting-box-title"
      onClick={resetAndClose}
    >
      <div
        className="glass-panel-deep relative w-full max-w-md rounded-3xl p-7 text-white md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label={strings.modal.close}
          className="absolute end-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {submittedRef ? (
          <div className="py-4 text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
              style={{
                backgroundColor: activeFlavor.palette.accent,
                color: activeFlavor.palette.buttonInk,
              }}
            >
              <Check className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2
              id="tasting-box-title"
              className="font-display mt-5 text-3xl text-white"
            >
              {strings.modal.savedTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              {strings.modal.savedBody(name.trim(), packSize, submittedRef)}
            </p>
            <p className="mt-3 text-xs text-white/55">
              {strings.modal.includedLine}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="glass-button mt-7 w-full rounded-full py-2.5 text-sm font-medium text-white"
            >
              {strings.modal.returnBtn}
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs font-medium text-white/65">
              {strings.modal.eyebrowPrefix} · {strings.modal.eyebrowSuffix}
            </p>
            <h2
              id="tasting-box-title"
              className="font-display mt-1.5 text-3xl text-white"
            >
              {strings.modal.title}
            </h2>
            <p className="mt-2 text-sm text-white/75">
              {strings.modal.subtitle}
            </p>
            <div className="mt-4 flex items-center gap-2" aria-label={strings.modal.eyebrowSuffix}>
              {flavors.map((f) => (
                <span
                  key={f.id}
                  title={f.name}
                  className="h-9 w-9 overflow-hidden rounded-full ring-1 ring-white/25 bg-black/30"
                >
                  <img
                    src={f.thumbUrl}
                    alt={f.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </span>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="tb-pack"
                  className="block text-xs font-medium text-white/80"
                >
                  {strings.modal.flightSize}
                </label>
                <div
                  id="tb-pack"
                  className="mt-2 grid grid-cols-2 gap-2"
                  role="group"
                  aria-label={strings.modal.flightSize}
                >
                  {(['5', '10'] as const).map((size) => {
                    const active = packSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPackSize(size)}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2.5 text-start text-xs transition-colors ${
                          active
                            ? 'border-white/70 bg-white/16 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
                        }`}
                      >
                        <span className="block text-sm font-semibold tabular-nums">
                          {size} {strings.modal.bottles}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-white/60 tabular-nums">
                          {size === '5' ? '$38' : '$68'} · {strings.modal.eachVolume}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tb-name"
                  className="block text-xs font-medium text-white/80"
                >
                  {strings.modal.fullName}
                </label>
                <input
                  id="tb-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={strings.modal.namePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/8 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/60 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="tb-email"
                  className="block text-xs font-medium text-white/80"
                >
                  {strings.modal.email}
                </label>
                <input
                  id="tb-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={strings.modal.emailPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/8 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/60 focus:outline-none"
                  required
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-300/40 bg-rose-500/20 px-3 py-2 text-xs text-rose-100"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 w-full rounded-full py-3 text-sm font-semibold transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: activeFlavor.palette.accent,
                  color: activeFlavor.palette.buttonInk,
                }}
              >
                {strings.modal.submit}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
