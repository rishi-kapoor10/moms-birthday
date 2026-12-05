import { ArrowRight, ChevronDown, ChevronUp, ImagePlus, SlidersHorizontal } from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { PolaroidGallery } from '../components/PolaroidGallery';
import { CHAPTER_ONE_DATA, DEFAULT_PHOTO_CAPTIONS } from '../data/experienceData';
import { MemoryPhoto } from '../types/experience';
import { readAndOptimizeImageFile, validateImageFile } from '../utils/photoStorage';

interface ChapterOneOpeningProps {
  photos: MemoryPhoto[];
  showPersonaliseButton: boolean;
  onContinue: () => void;
  onTriggerBurst: () => void;
  onAddPhotos: (newPhotos: MemoryPhoto[]) => void;
  onUpdatePhoto: (id: string, patch: Partial<MemoryPhoto>) => void;
  onReplacePhoto: (id: string, file: File) => void;
  onRemovePhoto: (id: string) => void;
  onOpenPersonalise: () => void;
}

export function ChapterOneOpening({
  photos,
  showPersonaliseButton,
  onContinue,
  onTriggerBurst,
  onAddPhotos,
  onUpdatePhoto,
  onReplacePhoto,
  onRemovePhoto,
  onOpenPersonalise,
}: ChapterOneOpeningProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const chapterPhotos = photos.filter(
    (p) => p.chapter === 'chapter1' || p.chapter === 'all'
  );
  const coverPhoto = photos.find((p) => p.isCover);

  const handleStepInside = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    onTriggerBurst();
    window.setTimeout(() => {
      onContinue();
    }, 620);
  };

  const handleQuickUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadError(null);
    setIsUploading(true);
    const errors: string[] = [];
    const added: MemoryPhoto[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const msg = validateImageFile(file);
      if (msg) {
        errors.push(msg);
        continue;
      }
      try {
        const src = await readAndOptimizeImageFile(file);
        const capIdx = (photos.length + added.length) % DEFAULT_PHOTO_CAPTIONS.length;
        added.push({
          id: `mem-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          src,
          caption: DEFAULT_PHOTO_CAPTIONS[capIdx],
          date: '',
          chapter: 'chapter1',
          isCover: photos.length === 0 && added.length === 0,
          source: 'uploaded',
          order: photos.length + added.length,
          createdAt: Date.now() + i,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Could not read "${file.name}".`);
      }
    }

    if (errors.length > 0) setUploadError(errors.join(' '));
    if (added.length > 0) {
      onAddPhotos(added);
      setGalleryOpen(true);
    }
    setIsUploading(false);
  };

  return (
    <section
      aria-labelledby="chapter-one-heading"
      className={`relative z-10 mx-auto flex min-h-[calc(100vh-65px)] max-w-4xl flex-col items-center justify-center px-6 py-14 text-center transition-all duration-700 sm:px-10 sm:py-20 ${
        isLeaving ? 'pointer-events-none opacity-0 -translate-y-3' : 'animate-chapter-enter opacity-100'
      }`}
    >
      {/* Delicate gold botanical flourish */}
      <div aria-hidden="true" className="mb-7 flex items-center justify-center gap-3 opacity-80">
        <span className="h-px w-10 bg-[#C6A66B]/60 sm:w-14" />
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" className="text-[#C6A66B]">
          <path
            d="M14 3C14 9.5 18.5 14 25 14C18.5 14 14 18.5 14 25C14 18.5 9.5 14 3 14C9.5 14 14 9.5 14 3Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="14" cy="14" r="2" fill="currentColor" fillOpacity="0.55" />
        </svg>
        <span className="h-px w-10 bg-[#C6A66B]/60 sm:w-14" />
      </div>

      {/* Kicker */}
      <p className="mb-4 text-xs font-medium tracking-[0.22em] text-[#756156] uppercase">
        {CHAPTER_ONE_DATA.kicker}
      </p>

      {/* Main Title */}
      <h1
        id="chapter-one-heading"
        className="font-serif-display text-balance max-w-3xl text-4xl font-medium leading-[1.12] tracking-tight text-[#514038] sm:text-5xl md:text-6xl"
      >
        {CHAPTER_ONE_DATA.heading}
      </h1>

      {/* Optional Cover Photo Frame when selected */}
      {coverPhoto && (
        <div className="mt-10 w-full max-w-[260px] animate-fade-up">
          <div className="polaroid-frame -rotate-1 rounded-sm">
            <div className="aspect-[4/3] overflow-hidden bg-[#F2E8DA]">
              <img
                src={coverPhoto.src}
                alt={coverPhoto.caption || 'Cover photograph for Maa'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="font-handwritten mt-2.5 text-lg text-[#514038]">
              {coverPhoto.caption}
            </p>
          </div>
        </div>
      )}

      {/* Opening Note */}
      <div className="mt-9 max-w-[62ch] space-y-4 text-base leading-[1.85] text-[#514038]/90 sm:text-lg">
        {CHAPTER_ONE_DATA.openingParagraphs.map((paragraph, idx) => (
          <p
            key={idx}
            className={
              idx === 0
                ? 'font-serif-display text-2xl italic text-[#514038]'
                : idx === CHAPTER_ONE_DATA.openingParagraphs.length - 1
                  ? 'font-serif-display pt-1 text-xl italic text-[#514038]'
                  : ''
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Primary CTA */}
      <div className="mt-11 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={handleStepInside}
          className="group inline-flex min-h-[48px] cursor-pointer items-center gap-3 rounded-full bg-[#514038] px-8 py-3.5 text-sm font-medium tracking-wide text-[#FAF6EF] shadow-[0_12px_30px_-10px_rgba(81,64,56,0.45)] transition-all duration-200 hover:bg-[#3f312b] hover:shadow-[0_16px_36px_-10px_rgba(81,64,56,0.55)] active:scale-[0.99] sm:text-base"
        >
          <span>{CHAPTER_ONE_DATA.primaryCta}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>

        <p className="font-handwritten text-xl text-[#756156]">
          {CHAPTER_ONE_DATA.handwrittenCaption}
        </p>
      </div>

      {/* Subtle Optional Photo Memory Gallery Toggle */}
      {(showPersonaliseButton || chapterPhotos.length > 0) && (
        <div className="mt-14 w-full max-w-4xl border-t border-[#514038]/10 pt-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setGalleryOpen((prev) => !prev)}
              aria-expanded={galleryOpen}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#514038]/20 bg-[#F2E8DA]/50 px-5 py-2 text-xs font-medium tracking-wide text-[#514038] transition-colors hover:bg-[#F2E8DA]"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#C98F8C]" aria-hidden="true" />
              <span>
                {chapterPhotos.length > 0
                  ? `${CHAPTER_ONE_DATA.memoriesButton} (${chapterPhotos.length})`
                  : CHAPTER_ONE_DATA.memoriesButton}
              </span>
              {galleryOpen ? (
                <ChevronUp className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              )}
            </button>
          </div>

          {galleryOpen && (
            <div className="mt-8 space-y-6 text-left animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#514038]/10 bg-[#F2E8DA]/40 px-5 py-4">
                <p className="text-sm text-[#756156]">
                  Photographs you choose stay privately on this device.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-[#514038] px-4 py-2 text-xs font-medium text-[#FAF6EF] transition-colors hover:bg-[#3f312b]">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isUploading ? 'Adding...' : 'Select Photographs'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={isUploading}
                      onChange={handleQuickUpload}
                      className="sr-only"
                    />
                  </label>
                  {showPersonaliseButton && (
                    <button
                      type="button"
                      onClick={onOpenPersonalise}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#514038]/20 px-4 py-2 text-xs font-medium text-[#514038] transition-colors hover:bg-[#FAF6EF]"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Organise All</span>
                    </button>
                  )}
                </div>
              </div>

              {uploadError && (
                <p role="alert" className="text-sm text-[#8D4A47]">
                  {uploadError}
                </p>
              )}

              {chapterPhotos.length > 0 ? (
                <PolaroidGallery
                  photos={chapterPhotos}
                  editable={showPersonaliseButton}
                  onUpdatePhoto={onUpdatePhoto}
                  onReplacePhoto={onReplacePhoto}
                  onRemovePhoto={onRemovePhoto}
                />
              ) : (
                <p className="py-4 text-center text-sm italic text-[#756156]">
                  Select one or more favourite photographs above to place them here like keepsake
                  Polaroids.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
