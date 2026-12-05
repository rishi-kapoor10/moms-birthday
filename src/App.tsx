import { ImagePlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ChapterFourLetters } from './chapters/ChapterFourLetters';
import { ChapterOneOpening } from './chapters/ChapterOneOpening';
import { ChapterThreeStars } from './chapters/ChapterThreeStars';
import { ChapterTwoBirthday } from './chapters/ChapterTwoBirthday';
import { FloatingParticles } from './components/FloatingParticles';
import { PersonaliseModal } from './components/PersonaliseModal';
import { TopNav } from './components/TopNav';
import { ChapterId, MemoryPhoto } from './types/experience';
import {
  clearAllStoredPhotos,
  loadPublicPhotos,
  loadStoredPhotos,
  readAndOptimizeImageFile,
  saveAllStoredPhotos,
} from './utils/photoStorage';
import { soundEngine } from './utils/soundEngine';

const HIDE_PERSONALISE_KEY = 'maa_hide_personalise_v1';

function parseChapterFromHash(): ChapterId {
  if (typeof window === 'undefined') return 1;
  const match = window.location.hash.match(/^#chapter-([1-4])$/);
  if (match) {
    return Number(match[1]) as ChapterId;
  }
  return 1;
}

export default function App() {
  const [currentChapter, setCurrentChapter] = useState<ChapterId>(1);
  const [maxUnlockedChapter, setMaxUnlockedChapter] = useState<ChapterId>(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [personaliseOpen, setPersonaliseOpen] = useState(false);
  const [showPersonaliseControls, setShowPersonaliseControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === '1') {
      try {
        window.localStorage.removeItem(HIDE_PERSONALISE_KEY);
      } catch {
        // Ignore storage errors
      }
      return true;
    }
    try {
      return window.localStorage.getItem(HIDE_PERSONALISE_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  // Load local IndexedDB photos and optional /public/photos/manifest.json on mount
  useEffect(() => {
    let active = true;
    Promise.all([loadStoredPhotos(), loadPublicPhotos()]).then(
      ([stored, publicItems]) => {
        if (!active) return;
        if (stored.status.warning) {
          setStorageWarning(stored.status.warning);
        }
        setPhotos([...stored.photos, ...publicItems]);
      }
    );

    return () => {
      active = false;
      soundEngine.dispose();
    };
  }, []);

  // Keyboard shortcut Alt+P to toggle/restore Personalise controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setShowPersonaliseControls(true);
        try {
          window.localStorage.removeItem(HIDE_PERSONALISE_KEY);
        } catch {
          // Ignore
        }
        setPersonaliseOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Respect browser back/forward button within unlocked chapters
  useEffect(() => {
    const onPopState = () => {
      const requested = parseChapterFromHash();
      setCurrentChapter((prev) => {
        if (requested <= maxUnlockedChapter) {
          return requested;
        }
        return prev;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [maxUnlockedChapter]);

  const navigateToChapter = useCallback((chapter: ChapterId) => {
    setCurrentChapter(chapter);
    setMaxUnlockedChapter((prev) => (chapter > prev ? chapter : prev));

    if (typeof window !== 'undefined') {
      const targetHash = `#chapter-${chapter}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({ chapter }, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleSound = async () => {
    const next = !soundEnabled;
    const active = await soundEngine.setEnabled(next);
    setSoundEnabled(active);
  };

  const triggerBurst = useCallback(() => {
    setBurstKey((prev) => prev + 1);
  }, []);

  const persistPhotos = useCallback(async (nextPhotos: MemoryPhoto[]) => {
    const status = await saveAllStoredPhotos(nextPhotos);
    if (status.warning) {
      setStorageWarning(status.warning);
    } else {
      setStorageWarning(null);
    }
  }, []);

  const handleAddPhotos = useCallback(
    (newPhotos: MemoryPhoto[]) => {
      setPhotos((prev) => {
        const hasNewCover = newPhotos.some((p) => p.isCover);
        const normalizedPrev = hasNewCover
          ? prev.map((p) => ({ ...p, isCover: false }))
          : prev;
        const next = [...normalizedPrev, ...newPhotos];
        void persistPhotos(next);
        return next;
      });
    },
    [persistPhotos]
  );

  const handleUpdatePhoto = useCallback(
    (id: string, patch: Partial<MemoryPhoto>) => {
      setPhotos((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
        void persistPhotos(next);
        return next;
      });
    },
    [persistPhotos]
  );

  const handleReplacePhoto = useCallback(
    (id: string, file: File) => {
      void readAndOptimizeImageFile(file)
        .then((src) => {
          setPhotos((prev) => {
            const next = prev.map((p) => (p.id === id ? { ...p, src } : p));
            void persistPhotos(next);
            return next;
          });
        })
        .catch(() => {
          setStorageWarning('Could not replace that photograph. Please try another JPEG, PNG, or WebP file.');
        });
    },
    [persistPhotos]
  );

  const handleRemovePhoto = useCallback(
    (id: string) => {
      setPhotos((prev) => {
        const next = prev
          .filter((p) => p.id !== id)
          .map((p, idx) => ({ ...p, order: idx }));
        void persistPhotos(next);
        return next;
      });
    },
    [persistPhotos]
  );

  const handleMovePhoto = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setPhotos((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return prev;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= prev.length) return prev;

        const copy = [...prev];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);
        const reindexed = copy.map((p, i) => ({ ...p, order: i }));
        void persistPhotos(reindexed);
        return reindexed;
      });
    },
    [persistPhotos]
  );

  const handleSetCover = useCallback(
    (id: string) => {
      setPhotos((prev) => {
        const next = prev.map((p) => ({ ...p, isCover: p.id === id }));
        void persistPhotos(next);
        return next;
      });
    },
    [persistPhotos]
  );

  const handleClearAllPhotos = useCallback(() => {
    void clearAllStoredPhotos().then((status) => {
      if (status.warning) setStorageWarning(status.warning);
      setPhotos((prev) => prev.filter((p) => p.source === 'public'));
    });
  }, []);

  const handleHidePersonalise = useCallback(() => {
    setShowPersonaliseControls(false);
    try {
      window.localStorage.setItem(HIDE_PERSONALISE_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleRestartExperience = useCallback(() => {
    navigateToChapter(1);
  }, [navigateToChapter]);

  const isNightChapter = currentChapter === 3;

  return (
    <div
      className={`relative flex min-h-screen flex-col transition-colors duration-1000 ${
        isNightChapter
          ? 'midnight-nebula text-[#FAF6EF]'
          : currentChapter === 4
            ? 'paper-texture sunlight-wash bg-[#FAF6EF] text-[#514038]'
            : 'paper-texture bg-[#FAF6EF] text-[#514038]'
      }`}
    >
      <FloatingParticles
        mode={isNightChapter ? 'stars' : currentChapter === 1 ? 'petals' : 'warm-dust'}
        burstKey={burstKey}
      />

      <TopNav
        currentChapter={currentChapter}
        maxUnlockedChapter={maxUnlockedChapter}
        soundEnabled={soundEnabled}
        onSelectChapter={navigateToChapter}
        onToggleSound={() => void handleToggleSound()}
      />

      <main className="relative z-10 flex-1">
        {currentChapter === 1 && (
          <ChapterOneOpening
            photos={photos}
            showPersonaliseButton={showPersonaliseControls}
            onContinue={() => navigateToChapter(2)}
            onTriggerBurst={triggerBurst}
            onAddPhotos={handleAddPhotos}
            onUpdatePhoto={handleUpdatePhoto}
            onReplacePhoto={handleReplacePhoto}
            onRemovePhoto={handleRemovePhoto}
            onOpenPersonalise={() => setPersonaliseOpen(true)}
          />
        )}

        {currentChapter === 2 && (
          <ChapterTwoBirthday
            photos={photos}
            onTriggerBurst={triggerBurst}
            onContinue={() => navigateToChapter(3)}
          />
        )}

        {currentChapter === 3 && (
          <ChapterThreeStars
            onTriggerBurst={triggerBurst}
            onContinue={() => navigateToChapter(4)}
          />
        )}

        {currentChapter === 4 && (
          <ChapterFourLetters photos={photos} onRestart={handleRestartExperience} />
        )}
      </main>

      {/* Quiet Discreet Footer */}
      <footer
        className={`relative z-10 border-t px-6 py-5 text-center text-xs transition-colors duration-700 ${
          isNightChapter
            ? 'border-[#FAF6EF]/10 text-[#FAF6EF]/55'
            : 'border-[#514038]/8 text-[#756156]'
        }`}
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-4">
          <span className="font-handwritten text-lg">
            Made with all my heart, for Maa ♡
          </span>
          {showPersonaliseControls && !isNightChapter && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setPersonaliseOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs underline-offset-4 hover:underline"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Personalise Our Memories</span>
              </button>
            </>
          )}
        </div>
      </footer>

      <PersonaliseModal
        isOpen={personaliseOpen}
        photos={photos}
        storageWarning={storageWarning}
        onClose={() => setPersonaliseOpen(false)}
        onAddPhotos={handleAddPhotos}
        onUpdatePhoto={handleUpdatePhoto}
        onReplacePhoto={handleReplacePhoto}
        onRemovePhoto={handleRemovePhoto}
        onMovePhoto={handleMovePhoto}
        onSetCover={handleSetCover}
        onClearAll={handleClearAllPhotos}
        onHideControls={handleHidePersonalise}
      />
    </div>
  );
}
