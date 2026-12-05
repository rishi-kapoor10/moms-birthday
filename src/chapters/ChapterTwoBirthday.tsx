import { ArrowRight, Gift, Hand, Mic, MicOff, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BirthdayCake } from '../components/BirthdayCake';
import { PolaroidGallery } from '../components/PolaroidGallery';
import { CHAPTER_TWO_DATA } from '../data/experienceData';
import { useCandleBlowDetector } from '../hooks/useCandleBlowDetector';
import { MemoryPhoto } from '../types/experience';
import { soundEngine } from '../utils/soundEngine';

interface ChapterTwoBirthdayProps {
  photos: MemoryPhoto[];
  onTriggerBurst: () => void;
  onContinue: () => void;
}

export function ChapterTwoBirthday({
  photos,
  onTriggerBurst,
  onContinue,
}: ChapterTwoBirthdayProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [candlesCelebrated, setCandlesCelebrated] = useState(false);
  const [showSurprises, setShowSurprises] = useState(false);
  const [openedGifts, setOpenedGifts] = useState<Record<string, boolean>>({});
  const [isTappingSequence, setIsTappingSequence] = useState(false);

  const sequenceTimersRef = useRef<number[]>([]);
  const celebrationTriggerRef = useRef(false);

  const allExtinguished = litCandles.every((lit) => !lit);

  useEffect(() => {
    if (allExtinguished && !celebrationTriggerRef.current) {
      celebrationTriggerRef.current = true;
      const timer = window.setTimeout(() => {
        setCandlesCelebrated(true);
        onTriggerBurst();
        soundEngine.playCandlesExtinguish();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [allExtinguished, onTriggerBurst]);

  const blowAllRemaining = useCallback(() => {
    const litIndices = litCandles
      .map((lit, idx) => (lit ? idx : -1))
      .filter((idx) => idx !== -1);
    if (litIndices.length === 0 || isTappingSequence) return;

    setIsTappingSequence(true);
    litIndices.forEach((candleIdx, step) => {
      const timer = window.setTimeout(() => {
        setLitCandles((current) => {
          const next = [...current];
          next[candleIdx] = false;
          return next;
        });
        if (step === litIndices.length - 1) {
          setIsTappingSequence(false);
        }
      }, step * 140);
      sequenceTimersRef.current.push(timer);
    });
  }, [isTappingSequence, litCandles]);

  const handleMicBlowDetected = useCallback(() => {
    setLitCandles([false, false, false, false, false]);
  }, []);

  const { status, breathLevel, errorMessage, startListening, stopListening } =
    useCandleBlowDetector({
      onBlowDetected: handleMicBlowDetected,
    });

  useEffect(() => {
    return () => {
      sequenceTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handleExtinguishOne = (index: number) => {
    setLitCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      return next;
    });
  };

  const handleToggleGift = (giftId: string) => {
    setOpenedGifts((prev) => {
      if (prev[giftId]) return prev;
      const next = { ...prev, [giftId]: true };
      soundEngine.playEnvelopeOpen();
      if (Object.keys(next).length === CHAPTER_TWO_DATA.gifts.length) {
        onTriggerBurst();
      }
      return next;
    });
  };

  const openedGiftCount = Object.values(openedGifts).filter(Boolean).length;
  const allGiftsOpened = openedGiftCount === CHAPTER_TWO_DATA.gifts.length;
  const chapterPhotos = photos.filter(
    (p) => p.chapter === 'chapter2' || p.chapter === 'all'
  );
  const isMicActive =
    status === 'requesting' || status === 'calibrating' || status === 'listening';

  return (
    <section
      aria-labelledby="chapter-two-heading"
      className="animate-chapter-enter relative z-10 mx-auto max-w-4xl px-6 py-12 text-center sm:px-10 sm:py-16"
    >
      {/* Birthday Header */}
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-xs font-medium tracking-[0.22em] text-[#756156] uppercase">
          Chapter II · A Birthday Celebration
        </p>
        <h1
          id="chapter-two-heading"
          className="font-serif-display text-balance text-4xl font-medium leading-[1.14] text-[#514038] sm:text-5xl"
        >
          {CHAPTER_TWO_DATA.heading}
        </h1>
        <p className="text-base leading-relaxed text-[#514038]/85 sm:text-lg">
          {CHAPTER_TWO_DATA.supportingMessage}
        </p>
        <p className="font-handwritten pt-1 text-3xl text-[#C98F8C] sm:text-4xl">
          {CHAPTER_TWO_DATA.birthdayLine}
        </p>
      </div>

      {/* Central Interactive Cake */}
      <div className="mt-10 flex flex-col items-center">
        <BirthdayCake
          litCandles={litCandles}
          breathLevel={breathLevel}
          allExtinguished={allExtinguished}
          onExtinguishOne={handleExtinguishOne}
        />

        {!candlesCelebrated ? (
          <div className="mt-6 max-w-lg space-y-5">
            <div className="space-y-1.5">
              <p className="font-serif-display text-2xl font-medium text-[#514038]">
                {CHAPTER_TWO_DATA.wishInstruction}
              </p>
              <p className="text-sm text-[#756156]">{CHAPTER_TWO_DATA.wishSubtext}</p>
            </div>

            {/* Candle Controls: Microphone Option A + Always-Available Tap Option B */}
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              {!isMicActive ? (
                <button
                  type="button"
                  onClick={() => void startListening()}
                  disabled={isTappingSequence}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#514038] px-6 py-3 text-sm font-medium text-[#FAF6EF] shadow-sm transition-colors hover:bg-[#3f312b] disabled:opacity-50 sm:w-auto"
                >
                  <Mic className="h-4 w-4 text-[#E7C7C3]" aria-hidden="true" />
                  <span>{CHAPTER_TWO_DATA.micButtonLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopListening}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#C98F8C] bg-[#E7C7C3]/35 px-6 py-3 text-sm font-medium text-[#514038] transition-colors hover:bg-[#E7C7C3]/55 sm:w-auto"
                >
                  <MicOff className="h-4 w-4 text-[#8D4A47]" aria-hidden="true" />
                  <span>Stop Listening</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isMicActive) stopListening();
                  blowAllRemaining();
                }}
                disabled={isTappingSequence || allExtinguished}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#514038]/25 bg-[#FFFEFA] px-6 py-3 text-sm font-medium text-[#514038] transition-colors hover:bg-[#F2E8DA] disabled:opacity-50 sm:w-auto"
              >
                <Hand className="h-4 w-4 text-[#C6A66B]" aria-hidden="true" />
                <span>{CHAPTER_TWO_DATA.tapButtonLabel}</span>
              </button>
            </div>

            {/* Clear privacy note & live breath meter when listening */}
            {!isMicActive && !errorMessage && (
              <p className="mx-auto max-w-md text-xs leading-relaxed text-[#756156]">
                {CHAPTER_TWO_DATA.micExplanation} You can also tap any individual candle flame.
              </p>
            )}

            {isMicActive && (
              <div
                role="status"
                className="mx-auto max-w-sm space-y-2.5 rounded-xl border border-[#C6A66B]/40 bg-[#FFFEFA]/90 px-5 py-4"
              >
                <p className="text-xs font-medium text-[#514038]">
                  {status === 'requesting'
                    ? 'Waiting for microphone permission...'
                    : status === 'calibrating'
                      ? 'Listening quietly to the room...'
                      : 'Ready — blow gently toward your microphone'}
                </p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2E8DA]">
                  <div
                    className="h-full rounded-full bg-[#C98F8C] transition-all duration-100"
                    style={{ width: `${Math.round(breathLevel * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <p
                role="status"
                className="mx-auto max-w-md rounded-xl border border-[#C98F8C]/40 bg-[#E7C7C3]/25 px-4 py-3 text-xs leading-relaxed text-[#514038]"
              >
                {errorMessage}
              </p>
            )}
          </div>
        ) : (
          /* Post-extinguish Celebration */
          <div className="mt-8 max-w-2xl space-y-6 animate-fade-up">
            <h2 className="font-serif-display text-balance text-3xl font-medium leading-snug text-[#514038] sm:text-4xl">
              {CHAPTER_TWO_DATA.celebrationHeadline}
            </h2>
            <p className="text-base leading-[1.8] text-[#514038]/85 sm:text-lg">
              {CHAPTER_TWO_DATA.celebrationMessage}
            </p>

            {!showSurprises && (
              <div className="space-y-4 pt-2">
                <p className="font-handwritten text-2xl text-[#756156]">
                  {CHAPTER_TWO_DATA.nextPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => setShowSurprises(true)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#514038] px-7 py-3.5 text-sm font-medium text-[#FAF6EF] shadow-md transition-all hover:bg-[#3f312b]"
                >
                  <Gift className="h-4 w-4 text-[#E7C7C3]" aria-hidden="true" />
                  <span>{CHAPTER_TWO_DATA.discoverSurprisesCta}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Three Mini-Surprises */}
      {showSurprises && (
        <div className="mt-14 space-y-8 border-t border-[#514038]/10 pt-12 animate-fade-up">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#756156] uppercase">
              {CHAPTER_TWO_DATA.surprisesIntro}
            </p>
            <p className="text-sm text-[#756156]">
              Tap each little keepsake to open it ({openedGiftCount} of{' '}
              {CHAPTER_TWO_DATA.gifts.length} opened)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {CHAPTER_TWO_DATA.gifts.map((gift, idx) => {
              const isOpened = Boolean(openedGifts[gift.id]);

              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handleToggleGift(gift.id)}
                  aria-expanded={isOpened}
                  className={`group relative flex min-h-[230px] cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-300 ${
                    isOpened
                      ? 'border-[#C6A66B]/45 bg-[#FFFEFA] shadow-[0_14px_34px_-14px_rgba(81,64,56,0.16)]'
                      : 'border-[#C98F8C]/35 bg-gradient-to-b from-[#F2E8DA]/80 to-[#E7C7C3]/35 hover:-translate-y-1 hover:border-[#C6A66B]/60 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium tracking-widest text-[#756156] uppercase">
                      Surprise 0{idx + 1}
                    </span>
                    {isOpened ? (
                      <Sparkles className="h-4 w-4 text-[#C6A66B]" aria-hidden="true" />
                    ) : (
                      <Gift
                        className="h-4 w-4 text-[#C98F8C] transition-transform group-hover:scale-110"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="my-4 space-y-3">
                    <h3 className="font-serif-display text-2xl font-medium text-[#514038]">
                      {gift.title}
                    </h3>
                    {isOpened ? (
                      <p className="text-sm leading-relaxed text-[#514038]/85 animate-fade-up">
                        {gift.message}
                      </p>
                    ) : (
                      <p className="font-handwritten text-xl text-[#756156]">
                        Tap to open this keepsake ♡
                      </p>
                    )}
                  </div>

                  <span className="text-xs font-medium text-[#C98F8C]">
                    {isOpened ? 'Opened with love' : 'Open keepsake'}
                  </span>
                </button>
              );
            })}
          </div>

          {allGiftsOpened && (
            <p className="font-handwritten text-2xl text-[#C98F8C] animate-fade-up">
              {CHAPTER_TWO_DATA.allSurprisesOpenedNote}
            </p>
          )}

          {chapterPhotos.length > 0 && (
            <div className="pt-8 text-left">
              <p className="mb-6 text-center font-serif-display text-2xl italic text-[#514038]">
                Moments worth celebrating today
              </p>
              <PolaroidGallery photos={chapterPhotos} />
            </div>
          )}

          <div className="pt-4">
            <button
              type="button"
              onClick={onContinue}
              className="group inline-flex min-h-[48px] cursor-pointer items-center gap-3 rounded-full bg-[#10172D] px-8 py-3.5 text-sm font-medium tracking-wide text-[#FAF6EF] shadow-[0_14px_30px_-10px_rgba(16,23,45,0.4)] transition-all hover:bg-[#1B2544]"
            >
              <span>{CHAPTER_TWO_DATA.nextChapterCta}</span>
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
