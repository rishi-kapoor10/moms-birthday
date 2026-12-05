import { Volume2, VolumeX } from 'lucide-react';
import { CHAPTER_INFO } from '../data/experienceData';
import { ChapterId } from '../types/experience';

interface TopNavProps {
  currentChapter: ChapterId;
  maxUnlockedChapter: ChapterId;
  soundEnabled: boolean;
  onSelectChapter: (chapter: ChapterId) => void;
  onToggleSound: () => void;
}

const CHAPTER_ORDER: ChapterId[] = [1, 2, 3, 4];

export function TopNav({
  currentChapter,
  maxUnlockedChapter,
  soundEnabled,
  onSelectChapter,
  onToggleSound,
}: TopNavProps) {
  const isNight = currentChapter === 3;

  return (
    <header
      className={`sticky top-0 z-30 w-full transition-colors duration-700 ${
        isNight
          ? 'bg-[#10172D]/80 text-[#FAF6EF] border-b border-[#FAF6EF]/10 backdrop-blur-md'
          : 'bg-[#FAF6EF]/85 text-[#514038] border-b border-[#514038]/10 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:gap-8 sm:px-8">
        {/* Zone 1: Single-line brand mark */}
        <button
          type="button"
          onClick={() => onSelectChapter(1)}
          className="font-serif-display text-lg font-medium tracking-wide whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 cursor-pointer"
          aria-label="Return to Chapter 1: A World That Begins With You"
        >
          For Maa
        </button>

        {/* Zone 2: Unobtrusive 4-chapter progress marker */}
        <nav aria-label="Birthday journey chapters" className="flex items-center gap-3 sm:gap-5">
          {CHAPTER_ORDER.map((chapterId) => {
            const unlocked = chapterId <= maxUnlockedChapter;
            const active = chapterId === currentChapter;
            const info = CHAPTER_INFO[chapterId];

            return (
              <button
                key={chapterId}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectChapter(chapterId)}
                aria-current={active ? 'step' : undefined}
                aria-label={
                  unlocked
                    ? `${info.label}: ${info.shortTitle}`
                    : `${info.label} (unlocks as you continue)`
                }
                title={unlocked ? info.shortTitle : 'Unlocks as you continue'}
                className={`group flex min-h-[36px] min-w-[28px] items-center justify-center gap-1.5 px-1 transition-all whitespace-nowrap shrink-0 ${
                  unlocked ? 'cursor-pointer' : 'cursor-default opacity-35'
                }`}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? isNight
                        ? 'h-2.5 w-6 bg-[#C6A66B]'
                        : 'h-2.5 w-6 bg-[#C98F8C]'
                      : unlocked
                        ? isNight
                          ? 'h-2 w-2 bg-[#FAF6EF]/55 group-hover:bg-[#FAF6EF]'
                          : 'h-2 w-2 bg-[#514038]/40 group-hover:bg-[#514038]'
                        : isNight
                          ? 'h-1.5 w-1.5 bg-[#FAF6EF]/25'
                          : 'h-1.5 w-1.5 bg-[#514038]/20'
                  }`}
                />
                <span
                  className={`hidden text-xs tracking-wide md:inline ${
                    active
                      ? 'font-medium opacity-100'
                      : unlocked
                        ? 'opacity-65 group-hover:opacity-100'
                        : 'opacity-40'
                  }`}
                >
                  {info.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Optional sound toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute ambient sound' : 'Enable gentle ambient sound'}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isNight
                ? soundEnabled
                  ? 'border-[#C6A66B]/60 bg-[#C6A66B]/15 text-[#FAF6EF] hover:bg-[#C6A66B]/25'
                  : 'border-[#FAF6EF]/20 text-[#FAF6EF]/80 hover:border-[#FAF6EF]/40 hover:text-[#FAF6EF]'
                : soundEnabled
                  ? 'border-[#C98F8C] bg-[#E7C7C3]/35 text-[#514038] hover:bg-[#E7C7C3]/50'
                  : 'border-[#514038]/20 text-[#514038]/80 hover:border-[#514038]/40 hover:text-[#514038]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
