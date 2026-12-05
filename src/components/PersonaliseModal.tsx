import {
  ArrowDown,
  ArrowUp,
  Check,
  EyeOff,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import { DEFAULT_PHOTO_CAPTIONS } from '../data/experienceData';
import { MemoryPhoto, PhotoChapterPlacement } from '../types/experience';
import { readAndOptimizeImageFile, validateImageFile } from '../utils/photoStorage';

interface PersonaliseModalProps {
  isOpen: boolean;
  photos: MemoryPhoto[];
  storageWarning: string | null;
  onClose: () => void;
  onAddPhotos: (newPhotos: MemoryPhoto[]) => void;
  onUpdatePhoto: (id: string, patch: Partial<MemoryPhoto>) => void;
  onReplacePhoto: (id: string, file: File) => void;
  onRemovePhoto: (id: string) => void;
  onMovePhoto: (id: string, direction: 'up' | 'down') => void;
  onSetCover: (id: string) => void;
  onClearAll: () => void;
  onHideControls: () => void;
}

interface StagedDraft {
  tempId: string;
  src: string;
  caption: string;
  date: string;
  chapter: PhotoChapterPlacement;
  isCover: boolean;
}

const CHAPTER_LABELS: Record<PhotoChapterPlacement, string> = {
  chapter1: 'Chapter I · Opening Gallery',
  chapter2: 'Chapter II · Birthday Keepsake',
  chapter4: 'Chapter IV · Letter Corner',
  all: 'All Memory Galleries',
};

export function PersonaliseModal({
  isOpen,
  photos,
  storageWarning,
  onClose,
  onAddPhotos,
  onUpdatePhoto,
  onReplacePhoto,
  onRemovePhoto,
  onMovePhoto,
  onSetCover,
  onClearAll,
  onHideControls,
}: PersonaliseModalProps) {
  const [staged, setStaged] = useState<StagedDraft[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStageFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadError(null);
    setIsProcessing(true);

    const errors: string[] = [];
    const nextDrafts: StagedDraft[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const validationMsg = validateImageFile(file);
      if (validationMsg) {
        errors.push(validationMsg);
        continue;
      }
      try {
        const src = await readAndOptimizeImageFile(file);
        const captionIndex = (photos.length + staged.length + nextDrafts.length) % DEFAULT_PHOTO_CAPTIONS.length;
        nextDrafts.push({
          tempId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          src,
          caption: DEFAULT_PHOTO_CAPTIONS[captionIndex],
          date: '',
          chapter: 'chapter1',
          isCover: photos.length === 0 && staged.length === 0 && nextDrafts.length === 0,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Could not process "${file.name}".`);
      }
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' '));
    }
    if (nextDrafts.length > 0) {
      setStaged((prev) => [...prev, ...nextDrafts]);
    }
    setIsProcessing(false);
  };

  const handleCommitStaged = () => {
    if (staged.length === 0) return;
    const baseOrder = photos.length;
    const ready: MemoryPhoto[] = staged.map((draft, idx) => ({
      id: `mem-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      src: draft.src,
      caption: draft.caption.trim() || DEFAULT_PHOTO_CAPTIONS[idx % DEFAULT_PHOTO_CAPTIONS.length],
      date: draft.date.trim() || '',
      chapter: draft.chapter,
      isCover: draft.isCover,
      source: 'uploaded',
      order: baseOrder + idx,
      createdAt: Date.now() + idx,
    }));
    onAddPhotos(ready);
    setStaged([]);
  };

  const handleReplaceInput = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      return;
    }
    setUploadError(null);
    onReplacePhoto(id, file);
  };

  const uploadedPhotos = photos.filter((p) => p.source === 'uploaded');
  const publicPhotos = photos.filter((p) => p.source === 'public');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10172D]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalise-modal-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#514038]/15 bg-[#FAF6EF] text-[#514038] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#514038]/10 px-6 py-5 sm:px-8">
          <div>
            <h2
              id="personalise-modal-title"
              className="font-serif-display text-2xl font-medium text-[#514038] sm:text-3xl"
            >
              Personalise Our Memories
            </h2>
            <p className="mt-1 text-sm text-[#756156]">
              Photographs stay privately inside this browser and are never uploaded to any server.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory organiser"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#514038]/15 text-[#514038] transition-colors hover:bg-[#F2E8DA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6 sm:px-8">
          {storageWarning && (
            <div
              role="status"
              className="rounded-xl border border-[#C6A66B]/50 bg-[#F2E8DA]/75 px-4 py-3 text-sm text-[#514038]"
            >
              {storageWarning}
            </div>
          )}

          {uploadError && (
            <div
              role="alert"
              className="rounded-xl border border-[#C98F8C] bg-[#E7C7C3]/35 px-4 py-3 text-sm text-[#514038]"
            >
              {uploadError}
            </div>
          )}

          {/* Upload Picker */}
          <section aria-label="Select photographs">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#C6A66B]/70 bg-[#F2E8DA]/45 px-6 py-7 text-center transition-colors hover:bg-[#F2E8DA]/80">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6EF] text-[#C98F8C] shadow-sm">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-[#514038]">
                  {isProcessing ? 'Preparing photographs...' : 'Choose photographs from your device'}
                </p>
                <p className="mt-1 text-xs text-[#756156]">
                  Select one or multiple JPEG, PNG, or WebP images to preview before adding
                </p>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={isProcessing}
                onChange={handleStageFiles}
                className="sr-only"
              />
            </label>
          </section>

          {/* Staged Preview Section */}
          {staged.length > 0 && (
            <section aria-label="Preview before adding" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif-display text-xl font-medium text-[#514038]">
                  Preview Before Adding ({staged.length})
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStaged([])}
                    className="cursor-pointer rounded-full border border-[#514038]/20 px-4 py-2 text-xs font-medium text-[#756156] transition-colors hover:bg-[#F2E8DA]"
                  >
                    Discard Drafts
                  </button>
                  <button
                    type="button"
                    onClick={handleCommitStaged}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#514038] px-5 py-2 text-xs font-medium text-[#FAF6EF] transition-colors hover:bg-[#3f312b]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to Memories
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {staged.map((draft) => (
                  <div
                    key={draft.tempId}
                    className="flex flex-col gap-4 rounded-xl border border-[#C6A66B]/35 bg-[#FFFEFA] p-4 sm:flex-row"
                  >
                    <img
                      src={draft.src}
                      alt="Staged photograph preview"
                      className="h-28 w-full shrink-0 rounded-lg object-cover sm:w-36"
                    />
                    <div className="flex-1 space-y-2.5">
                      <input
                        type="text"
                        value={draft.caption}
                        maxLength={120}
                        onChange={(e) =>
                          setStaged((prev) =>
                            prev.map((d) =>
                              d.tempId === draft.tempId ? { ...d, caption: e.target.value } : d
                            )
                          )
                        }
                        aria-label="Draft caption"
                        placeholder="Caption"
                        className="w-full rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-3 py-2 text-sm text-[#514038]"
                      />
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={draft.date}
                          maxLength={40}
                          onChange={(e) =>
                            setStaged((prev) =>
                              prev.map((d) =>
                                d.tempId === draft.tempId ? { ...d, date: e.target.value } : d
                              )
                            )
                          }
                          aria-label="Optional date"
                          placeholder="Optional date"
                          className="rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-3 py-1.5 text-xs text-[#514038]"
                        />
                        <select
                          value={draft.chapter}
                          onChange={(e) =>
                            setStaged((prev) =>
                              prev.map((d) =>
                                d.tempId === draft.tempId
                                  ? { ...d, chapter: e.target.value as PhotoChapterPlacement }
                                  : d
                              )
                            )
                          }
                          aria-label="Assign to chapter"
                          className="rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-3 py-1.5 text-xs text-[#514038]"
                        >
                          {Object.entries(CHAPTER_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#514038]">
                          <input
                            type="checkbox"
                            checked={draft.isCover}
                            onChange={(e) =>
                              setStaged((prev) =>
                                prev.map((d) =>
                                  d.tempId === draft.tempId
                                    ? { ...d, isCover: e.target.checked }
                                    : { ...d, isCover: false }
                                )
                              )
                            }
                            className="accent-[#C98F8C]"
                          />
                          Set as cover photograph
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setStaged((prev) => prev.filter((d) => d.tempId !== draft.tempId))
                          }
                          className="cursor-pointer text-xs text-[#8D4A47] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Existing Saved Memories */}
          <section aria-label="Saved memories" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-medium text-[#514038]">
                Your Saved Memories ({photos.length})
              </h3>
              {uploadedPhotos.length > 0 && (
                <div>
                  {!confirmClear ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="cursor-pointer text-xs text-[#8D4A47] hover:underline"
                    >
                      Clear saved uploads
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#756156]">Remove all uploaded photos?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClearAll();
                          setConfirmClear(false);
                        }}
                        className="cursor-pointer rounded-full bg-[#8D4A47] px-3 py-1 text-xs text-white"
                      >
                        Yes, clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="cursor-pointer text-xs text-[#756156] hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {photos.length === 0 ? (
              <p className="rounded-xl border border-[#514038]/10 bg-[#F2E8DA]/35 px-5 py-6 text-center text-sm text-[#756156]">
                No personal photographs have been added yet. The website still looks complete and
                intimate without them, or you can add a few cherished moments above whenever you
                wish.
              </p>
            ) : (
              <div className="space-y-3">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="flex flex-col gap-4 rounded-xl border border-[#514038]/12 bg-[#FFFEFA] p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="h-24 w-full shrink-0 rounded-lg object-cover sm:w-28"
                    />
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={photo.caption}
                        disabled={photo.source === 'public'}
                        maxLength={120}
                        onChange={(e) => onUpdatePhoto(photo.id, { caption: e.target.value })}
                        aria-label="Edit photograph caption"
                        className="w-full rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-3 py-1.5 text-sm text-[#514038] disabled:opacity-70"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={photo.date ?? ''}
                          disabled={photo.source === 'public'}
                          maxLength={40}
                          onChange={(e) => onUpdatePhoto(photo.id, { date: e.target.value })}
                          aria-label="Edit optional date"
                          placeholder="Optional date"
                          className="w-36 rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-2.5 py-1 text-xs text-[#514038] disabled:opacity-70"
                        />
                        <select
                          value={photo.chapter}
                          disabled={photo.source === 'public'}
                          onChange={(e) =>
                            onUpdatePhoto(photo.id, {
                              chapter: e.target.value as PhotoChapterPlacement,
                            })
                          }
                          aria-label="Chapter placement"
                          className="rounded-lg border border-[#514038]/15 bg-[#FAF6EF]/50 px-2.5 py-1 text-xs text-[#514038] disabled:opacity-70"
                        >
                          {Object.entries(CHAPTER_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onSetCover(photo.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                            photo.isCover
                              ? 'border-[#C6A66B] bg-[#C6A66B]/20 font-medium text-[#514038]'
                              : 'border-[#514038]/15 text-[#756156] hover:border-[#C6A66B]'
                          }`}
                        >
                          <Star className="h-3 w-3" aria-hidden="true" />
                          {photo.isCover ? 'Cover Photo' : 'Make Cover'}
                        </button>
                      </div>
                    </div>

                    {photo.source === 'uploaded' && (
                      <div className="flex items-center gap-1.5 sm:flex-col">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onMovePhoto(photo.id, 'up')}
                            aria-label="Move photograph earlier"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#514038]/15 text-[#514038] transition-colors hover:bg-[#F2E8DA] disabled:cursor-default disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={index === photos.length - 1}
                            onClick={() => onMovePhoto(photo.id, 'down')}
                            aria-label="Move photograph later"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#514038]/15 text-[#514038] transition-colors hover:bg-[#F2E8DA] disabled:cursor-default disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <label
                            title="Replace photograph"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#514038]/15 text-[#514038] transition-colors hover:bg-[#F2E8DA]"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="sr-only">Replace photograph</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => handleReplaceInput(photo.id, e)}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => onRemovePhoto(photo.id)}
                            aria-label="Remove photograph"
                            title="Remove photograph"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#514038]/15 text-[#8D4A47] transition-colors hover:bg-[#E7C7C3]/35"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {publicPhotos.length > 0 && (
                  <p className="text-xs text-[#756156]">
                    Note: Photographs loaded from <code>public/photos/manifest.json</code> can be
                    edited directly in that configuration file.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#514038]/10 bg-[#F2E8DA]/45 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => {
              onHideControls();
              onClose();
            }}
            className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#756156] transition-colors hover:text-[#514038]"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            Hide personalise button for gifting (Alt+P to show again)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-[#514038] px-6 py-2.5 text-sm font-medium text-[#FAF6EF] transition-colors hover:bg-[#3f312b]"
          >
            Preview Gift
          </button>
        </div>
      </div>
    </div>
  );
}
