import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_THREE_DATA } from '../data/experienceData';
import { StarMessage } from '../types/experience';
import { soundEngine } from '../utils/soundEngine';

interface ChapterThreeStarsProps {
  onTriggerBurst: () => void;
  onContinue: () => void;
}

export function ChapterThreeStars({ onTriggerBurst, onContinue }: ChapterThreeStarsProps) {
  const [discoveredIds, setDiscoveredIds] = useState<number[]>([]);
  const [activeStar, setActiveStar] = useState<StarMessage | null>(null);
  const completionFiredRef = useRef(false);

  const stars = CHAPTER_THREE_DATA.stars;
  const totalStars = stars.length;
  const allDiscovered = discoveredIds.length === totalStars;

  useEffect(() => {
    if (!activeStar) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStar(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStar]);

  // Unique undirected constellation edges for SVG line drawing
  const constellationEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: Array<{ from: StarMessage; to: StarMessage; key: string }> = [];
    for (const star of stars) {
      for (const targetId of star.connections) {
        const minId = Math.min(star.id, targetId);
        const maxId = Math.max(star.id, targetId);
        const key = `${minId}-${maxId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const target = stars.find((s) => s.id === targetId);
        if (target) {
          edges.push({ from: star, to: target, key });
        }
      }
    }
    return edges;
  }, [stars]);

  useEffect(() => {
    if (allDiscovered && !completionFiredRef.current) {
      completionFiredRef.current = true;
      const timer = window.setTimeout(() => {
        onTriggerBurst();
        soundEngine.playFinalChord();
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [allDiscovered, onTriggerBurst]);

  const selectStar = (star: StarMessage) => {
    setActiveStar(star);
    soundEngine.playStarChime();

    setDiscoveredIds((prev) => {
      if (prev.includes(star.id)) return prev;
      return [...prev, star.id];
    });
  };

  const handleNextStar = () => {
    if (!activeStar) return;
    const undiscovered = stars.find(
      (s) => s.id !== activeStar.id && !discoveredIds.includes(s.id)
    );
    if (undiscovered) {
      selectStar(undiscovered);
      return;
    }
    const currentIndex = stars.findIndex((s) => s.id === activeStar.id);
    const nextStar = stars[(currentIndex + 1) % stars.length];
    selectStar(nextStar);
  };

  return (
    <section
      aria-labelledby="chapter-three-heading"
      className="animate-chapter-enter relative z-10 mx-auto max-w-5xl px-5 py-12 text-center text-[#FAF6EF] sm:px-10 sm:py-16"
    >
      {/* Heading & Story */}
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-xs font-medium tracking-[0.22em] text-[#C6A66B] uppercase">
          Chapter III · Under a Sky Full of Gratitude
        </p>
        <h1
          id="chapter-three-heading"
          className="font-serif-display text-balance text-4xl font-medium leading-[1.14] tracking-[0.01em] text-[#FAF6EF] sm:text-5xl"
        >
          {CHAPTER_THREE_DATA.heading}
        </h1>
        <p className="font-serif-display text-xl italic text-[#E7C7C3] sm:text-2xl">
          {CHAPTER_THREE_DATA.supportingMessage}
        </p>
        <div className="space-y-2.5 pt-1 text-sm leading-relaxed text-[#FAF6EF]/80 sm:text-base">
          {CHAPTER_THREE_DATA.introParagraphs.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>

      {/* Discovery Counter */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs tracking-wide text-[#FAF6EF]/75 sm:text-sm">
        <span className="tabular-nums">
          You&apos;ve discovered{' '}
          <strong className="font-medium text-[#E7C7C3]">{discoveredIds.length}</strong> of{' '}
          <strong className="font-medium text-[#E7C7C3]">{totalStars}</strong> little thank-yous.
        </span>
        <span aria-hidden="true" className="text-[#C6A66B]/60">
          ·
        </span>
        <span className="text-[#FAF6EF]/65">Tap any glowing star</span>
      </div>

      {/* Interactive Constellation Sky */}
      <div
        className={`relative mt-6 h-[440px] w-full overflow-hidden rounded-3xl border transition-all duration-1000 sm:h-[500px] ${
          allDiscovered
            ? 'border-[#C6A66B]/55 bg-[#151E3B]/75 shadow-[0_0_80px_-15px_rgba(198,166,107,0.32)]'
            : 'border-[#FAF6EF]/12 bg-[#0D1326]/65 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]'
        }`}
      >
        {/* Golden aurora wash upon completion */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
            allDiscovered ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(198,166,107,0.18) 0%, rgba(231,199,195,0.06) 45%, transparent 75%)',
          }}
        />

        {/* SVG Constellation Lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {constellationEdges.map(({ from, to, key }) => {
            const fromSeen = discoveredIds.includes(from.id);
            const toSeen = discoveredIds.includes(to.id);
            const bothSeen = fromSeen && toSeen;
            const eitherSeen = fromSeen || toSeen;

            return (
              <line
                key={key}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={bothSeen ? '#C6A66B' : '#FAF6EF'}
                strokeOpacity={bothSeen ? 0.65 : eitherSeen ? 0.2 : 0.06}
                strokeWidth={bothSeen ? 0.34 : 0.2}
                strokeDasharray={bothSeen ? undefined : '0.8 0.8'}
                className="transition-all duration-700"
              />
            );
          })}
        </svg>

        {/* 16 Interactive Stars */}
        {stars.map((star, index) => {
          const isDiscovered = discoveredIds.includes(star.id);
          const isActive = activeStar?.id === star.id;
          const coreSize =
            star.size === 'lg'
              ? 'h-3.5 w-3.5'
              : star.size === 'md'
                ? 'h-2.5 w-2.5'
                : 'h-2 w-2';

          return (
            <button
              key={star.id}
              type="button"
              onClick={() => selectStar(star)}
              aria-label={`Star ${star.id} of ${totalStars}${isDiscovered ? ' (discovered)' : ''}`}
              aria-pressed={isActive}
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                animationDelay: `${(index % 6) * 0.45}s`,
              }}
              className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-[#C6A66B]"
            >
              {/* Soft outer halo */}
              <span
                className={`absolute rounded-full transition-all duration-500 ${
                  isActive
                    ? 'h-9 w-9 bg-[#C6A66B]/40 blur-[3px]'
                    : isDiscovered
                      ? 'h-6 w-6 bg-[#C6A66B]/25 group-hover:h-8 group-hover:w-8'
                      : 'h-5 w-5 bg-[#FAF6EF]/15 group-hover:h-7 group-hover:w-7 group-hover:bg-[#C6A66B]/25'
                }`}
              />

              {/* Subtle ring on discovered stars */}
              {isDiscovered && (
                <span
                  aria-hidden="true"
                  className="absolute h-6 w-6 rounded-full border border-[#C6A66B]/55 transition-transform duration-300 group-hover:scale-110"
                />
              )}

              {/* Star core */}
              <span
                className={`animate-star-twinkle relative block rounded-full transition-transform duration-300 ${coreSize} ${
                  isActive
                    ? 'scale-150 bg-[#FFF8E4] shadow-[0_0_16px_rgba(255,244,200,0.95)]'
                    : isDiscovered
                      ? 'scale-115 bg-[#F4D99A] shadow-[0_0_12px_rgba(198,166,107,0.85)]'
                      : 'bg-[#FAF6EF] shadow-[0_0_8px_rgba(250,246,239,0.75)] group-hover:scale-125'
                }`}
              />
            </button>
          );
        })}

        {/* Active Star Message Overlay Card */}
        {activeStar && (
          <div
            role="dialog"
            aria-label={`Star ${activeStar.id} message`}
            className="absolute inset-x-4 bottom-4 z-20 mx-auto max-w-xl rounded-2xl border border-[#C6A66B]/40 bg-[#141D38]/95 p-5 text-left shadow-2xl backdrop-blur-md animate-fade-up sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-full sm:-translate-x-1/2 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium tracking-[0.18em] text-[#C6A66B] uppercase tabular-nums">
                Star {activeStar.id} of {totalStars}
              </span>
              <button
                type="button"
                onClick={() => setActiveStar(null)}
                aria-label="Close star message"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#FAF6EF]/70 transition-colors hover:bg-[#FAF6EF]/10 hover:text-[#FAF6EF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-serif-display mt-3 text-xl leading-relaxed text-[#FAF6EF] sm:text-2xl">
              “{activeStar.message}”
            </p>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#FAF6EF]/10 pt-3.5">
              <button
                type="button"
                onClick={() => setActiveStar(null)}
                className="cursor-pointer text-xs text-[#FAF6EF]/65 transition-colors hover:text-[#FAF6EF]"
              >
                Return to sky
              </button>
              <button
                type="button"
                onClick={handleNextStar}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#C6A66B]/20 px-4 py-1.5 text-xs font-medium text-[#F4D99A] transition-colors hover:bg-[#C6A66B]/30"
              >
                <span>
                  {allDiscovered ? 'Next Star' : 'Discover Next Star'}
                </span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Completion State */}
      {allDiscovered && (
        <div className="mx-auto mt-12 max-w-2xl space-y-6 animate-fade-up">
          <p className="font-serif-display text-balance text-2xl italic leading-relaxed text-[#F4D99A] sm:text-3xl">
            {CHAPTER_THREE_DATA.completionHeadline}
          </p>
          <p className="text-base text-[#FAF6EF]/80">{CHAPTER_THREE_DATA.completionTransition}</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onContinue}
              className="group inline-flex min-h-[48px] cursor-pointer items-center gap-3 rounded-full bg-[#FAF6EF] px-8 py-3.5 text-sm font-medium tracking-wide text-[#10172D] shadow-[0_12px_32px_-8px_rgba(250,246,239,0.3)] transition-all hover:bg-[#F2E8DA]"
            >
              <span>{CHAPTER_THREE_DATA.nextChapterCta}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
