import { ImageOff, RefreshCw, Trash2 } from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { MemoryPhoto } from '../types/experience';

interface PolaroidGalleryProps {
  photos: MemoryPhoto[];
  editable?: boolean;
  onUpdatePhoto?: (id: string, patch: Partial<MemoryPhoto>) => void;
  onReplacePhoto?: (id: string, file: File) => void;
  onRemovePhoto?: (id: string) => void;
}

const ROTATIONS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

export function PolaroidGallery({
  photos,
  editable = false,
  onUpdatePhoto,
  onReplacePhoto,
  onRemovePhoto,
}: PolaroidGalleryProps) {
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  if (photos.length === 0) return null;

  const handleReplace = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onReplacePhoto) {
      onReplacePhoto(id, file);
    }
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo, index) => {
        const tilt = ROTATIONS[index % ROTATIONS.length];
        const isBroken = Boolean(brokenIds[photo.id]);

        return (
          <figure
            key={photo.id}
            className={`polaroid-frame relative flex flex-col rounded-sm ${tilt}`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2E8DA]">
              {!isBroken ? (
                <img
                  src={photo.src}
                  alt={photo.caption || 'A cherished family photograph'}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F2E8DA] to-[#E7C7C3]/40 p-4 text-center text-[#756156]">
                  <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                  <span className="text-xs">Image unavailable</span>
                </div>
              )}

              {editable && photo.source === 'uploaded' && (
                <div className="absolute right-2 top-2 flex items-center gap-1.5">
                  {onReplacePhoto && (
                    <label
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FAF6EF]/90 text-[#514038] shadow-sm transition-colors hover:bg-[#FAF6EF]"
                      title="Replace photograph"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">Replace photograph</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleReplace(photo.id, e)}
                      />
                    </label>
                  )}
                  {onRemovePhoto && (
                    <button
                      type="button"
                      onClick={() => onRemovePhoto(photo.id)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FAF6EF]/90 text-[#8D4A47] shadow-sm transition-colors hover:bg-[#FAF6EF]"
                      title="Remove photograph"
                      aria-label="Remove photograph"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <figcaption className="mt-3 flex flex-col gap-1.5 px-1">
              {editable && onUpdatePhoto && photo.source === 'uploaded' ? (
                <>
                  <input
                    type="text"
                    value={photo.caption}
                    maxLength={120}
                    onChange={(e) => onUpdatePhoto(photo.id, { caption: e.target.value })}
                    aria-label="Photo caption"
                    placeholder="Write a gentle note..."
                    className="font-handwritten w-full border-b border-transparent bg-transparent text-xl leading-snug text-[#514038] transition-colors focus:border-[#C6A66B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={photo.date ?? ''}
                    maxLength={40}
                    onChange={(e) => onUpdatePhoto(photo.id, { date: e.target.value })}
                    aria-label="Optional photo date"
                    placeholder="Optional date (e.g. Summer)"
                    className="w-full border-b border-transparent bg-transparent text-xs text-[#756156] transition-colors placeholder:text-[#756156]/55 focus:border-[#C6A66B] focus:outline-none"
                  />
                </>
              ) : (
                <>
                  <p className="font-handwritten text-xl leading-snug text-[#514038]">
                    {photo.caption}
                  </p>
                  {photo.date && (
                    <p className="text-xs tracking-wide text-[#756156]">{photo.date}</p>
                  )}
                </>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
