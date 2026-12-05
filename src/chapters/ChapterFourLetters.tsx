import { Heart, MailOpen, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PolaroidGallery } from '../components/PolaroidGallery';
import { CHAPTER_FOUR_DATA } from '../data/experienceData';
import { LetterItem, MemoryPhoto } from '../types/experience';
import { soundEngine } from '../utils/soundEngine';

interface ChapterFourLettersProps {
  photos: MemoryPhoto[];
  onRestart: () => void;
}

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'All four'];

export function ChapterFourLetters({ photos, onRestart }: ChapterFourLettersProps) {
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [activeLetter, setActiveLetter] = useState<LetterItem | null>(null);

  const letters = CHAPTER_FOUR_DATA.letters;
  const allLettersOpened = openedIds.length === letters.length;
  const isFinalQuietMode = Boolean(activeLetter?.isFinal);

  useEffect(() => {
    if (!activeLetter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLetter(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLetter]);

  const handleOpenEnvelope = (letter: LetterItem) => {
    if (openingId) return;
    setOpeningId(letter.id);

    if (letter.isFinal) {
      soundEngine.playFinalChord();
    } else {
      soundEngine.playEnvelopeOpen();
    }

    window.setTimeout(() => {
      setOpeningId(null);
      setActiveLetter(letter);
      setOpenedIds((prev) => (prev.includes(letter.id) ? prev : [...prev, letter.id]));
    }, 380);
  };

  const chapterPhotos = photos.filter(
    (p) => p.chapter === 'chapter4' || p.chapter === 'all'
  );

  const countLabel =
    openedIds.length === 0
      ? 'Four sealed letters waiting for you.'
      : openedIds.length === 1
        ? 'One little letter discovered.'
        : openedIds.length < letters.length
          ? `${NUMBER_WORDS[openedIds.length]} little letters discovered.`
          : 'All four letters discovered.';

  return (
    <section
      aria-labelledby="chapter-four-heading"
      className={`animate-chapter-enter relative z-10 mx-auto max-w-4xl px-6 py-12 text-center transition-all duration-1000 sm:px-10 sm:py-16 ${
        isFinalQuietMode ? 'opacity-95' : 'opacity-100'
      }`}
    >
      {/* Heading & Opening Reflection */}
      <div className="mx-auto max-w-2xl space-y-5">
        <p className="text-xs font-medium tracking-[0.22em] text-[#756156] uppercase">
          Chapter IV · From My Heart to Yours
        </p>
        <h1
          id="chapter-four-heading"
          className="font-serif-display text-balance text-4xl font-medium leading-[1.14] text-[#514038] sm:text-5xl"
        >
          {CHAPTER_FOUR_DATA.heading}
        </h1>
        <div className="space-y-3 pt-2 text-base leading-[1.85] text-[#514038]/85 sm:text-lg">
          {CHAPTER_FOUR_DATA.openingParagraphs.map((line, i) => (
            <p
              key={i}
              className={
                i >= 2 ? 'font-serif-display text-xl italic text-[#514038] sm:text-2xl' : ''
              }
            >
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* Subtle Progress Indicator */}
      <p className="mt-9 text-xs font-medium tracking-wide text-[#756156] sm:text-sm">
        {countLabel}
      </p>

      {/* Four Interactive Wax-Sealed Envelopes */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {letters.map((letter) => {
          const isOpened = openedIds.includes(letter.id);
          const isOpening = openingId === letter.id;

          return (
            <button
              key={letter.id}
              type="button"
              onClick={() => handleOpenEnvelope(letter)}
              aria-label={`Open ${letter.number}: ${letter.title}${isOpened ? ' (already read)' : ''}`}
              className={`envelope-card envelope-perspective group relative flex min-h-[210px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-6 text-left transition-all duration-300 ${
                isOpening ? 'is-opening' : ''
              } ${
                letter.isFinal
                  ? 'border-[#C6A66B]/60 bg-gradient-to-br from-[#FBF7F0] via-[#F4E9DA] to-[#EDD9D4]/70 shadow-[0_16px_36px_-18px_rgba(81,64,56,0.25)]'
                  : 'border-[#514038]/12 bg-gradient-to-br from-[#FCF9F3] to-[#F2E8DA]/80 shadow-[0_12px_28px_-16px_rgba(81,64,56,0.18)]'
              } hover:-translate-y-1 hover:border-[#C6A66B]`}
            >
              {/* Decorative Envelope Top Flap */}
              <div
                aria-hidden="true"
                className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-20 border-b border-[#C6A66B]/25 bg-gradient-to-b from-[#EFE3D2]/90 to-[#F6EFE4]/75"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 88%)',
                }}
              />

              {/* Top Row */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-medium tracking-[0.18em] text-[#756156] uppercase">
                  {letter.number}
                </span>
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
                    isOpened
                      ? 'border-[#C6A66B]/45 bg-[#FAF6EF] text-[#C6A66B]'
                      : 'border-[#C98F8C]/50 bg-[#C98F8C] text-[#FAF6EF] shadow-sm'
                  }`}
                >
                  {isOpened ? (
                    <MailOpen className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  )}
                </span>
              </div>

              {/* Letter Title */}
              <div className="relative z-10 mt-8 space-y-1.5">
                <h2 className="font-serif-display text-2xl font-medium text-[#514038]">
                  {letter.title}
                </h2>
                <p className="text-xs text-[#756156]">{letter.subtitle}</p>
              </div>

              {/* Footer Action Hint */}
              <div className="relative z-10 mt-5 flex items-center justify-between border-t border-[#514038]/10 pt-3 text-xs">
                <span className="font-medium text-[#8D5A57]">
                  {isOpened ? 'Read again' : 'Open envelope'}
                </span>
                <span className="font-handwritten text-base text-[#756156]">
                  {isOpened ? 'Opened ♡' : 'Tap to unseal'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Concluding Sanctuary after all 4 letters are opened */}
      {allLettersOpened && (
        <div className="mx-auto mt-16 max-w-2xl space-y-7 border-t border-[#C6A66B]/30 pt-14 animate-fade-up">
          <p className="font-handwritten text-3xl text-[#C98F8C]">
            {CHAPTER_FOUR_DATA.finalRevealLead}
          </p>

          <blockquote className="font-serif-display text-balance text-2xl italic leading-relaxed text-[#514038] sm:text-3xl">
            “{CHAPTER_FOUR_DATA.finalRevealQuote}”
          </blockquote>

          <div className="space-y-2 pt-2">
            <p className="font-serif-display text-2xl font-medium text-[#514038]">
              {CHAPTER_FOUR_DATA.finalBirthday}
            </p>
            <p className="font-handwritten text-2xl text-[#756156]">
              {CHAPTER_FOUR_DATA.finalSignature}
            </p>
          </div>

          {chapterPhotos.length > 0 && (
            <div className="pt-6 text-left">
              <PolaroidGallery photos={chapterPhotos} />
            </div>
          )}

          <div className="pt-4">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#514038]/25 bg-[#FFFEFA] px-7 py-3 text-sm font-medium text-[#514038] shadow-sm transition-colors hover:bg-[#F2E8DA]"
            >
              <RotateCcw className="h-4 w-4 text-[#C98F8C]" aria-hidden="true" />
              <span>{CHAPTER_FOUR_DATA.restartCta}</span>
            </button>
          </div>
        </div>
      )}

      {/* Open Letter Paper Modal */}
      {activeLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="open-letter-title"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors duration-700 sm:p-6 ${
            activeLetter.isFinal
              ? 'bg-[#251C18]/70 backdrop-blur-md'
              : 'bg-[#514038]/45 backdrop-blur-sm'
          }`}
          onClick={() => setActiveLetter(null)}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="letter-paper relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#C6A66B]/35 px-6 py-8 text-left text-[#514038] animate-fade-up sm:px-12 sm:py-11"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#C6A66B]/25 pb-5">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-[#756156] uppercase">
                  {activeLetter.number}
                </p>
                <h2
                  id="open-letter-title"
                  className="font-serif-display mt-1 text-3xl font-medium text-[#514038] sm:text-4xl"
                >
                  {activeLetter.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveLetter(null)}
                aria-label="Close letter"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#514038]/15 text-[#514038] transition-colors hover:bg-[#F2E8DA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-base leading-[1.9] text-[#514038]/92 sm:text-[17px]">
              {activeLetter.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'font-serif-display text-2xl italic text-[#514038]'
                      : activeLetter.isFinal && paragraph === 'You are so, so loved.'
                        ? 'font-serif-display py-1 text-2xl font-medium italic text-[#8D4A47]'
                        : ''
                  }
                >
                  {paragraph}
                </p>
              ))}

              {activeLetter.closing && (
                <p className="font-handwritten pt-4 text-3xl text-[#8D4A47]">
                  {activeLetter.closing}
                </p>
              )}
            </div>

            <div className="mt-9 flex justify-end border-t border-[#C6A66B]/25 pt-5">
              <button
                type="button"
                onClick={() => setActiveLetter(null)}
                className="cursor-pointer rounded-full bg-[#514038] px-6 py-2.5 text-sm font-medium text-[#FAF6EF] transition-colors hover:bg-[#3f312b]"
              >
                Close Letter
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
