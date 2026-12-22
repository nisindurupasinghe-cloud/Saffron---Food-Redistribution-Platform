import React, { useRef } from 'react';
import { Camera, X } from 'lucide-react';

interface CameraCaptureButtonProps {
  label: string;
  previewUrl?: string | null;
  onSelectFile: (file: File, previewUrl: string) => void;
  onClear?: () => void;
  onError?: (msg: string) => void;
  variant?: 'default' | 'compact';
}

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase bucket limit)

export const CameraCaptureButton: React.FC<CameraCaptureButtonProps> = ({
  label,
  previewUrl,
  onSelectFile,
  onClear,
  onError,
  variant = 'default',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onError?.('Please choose an image file (JPG, PNG, or WebP).');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_BYTES) {
      onError?.('Photo must be smaller than 5 MB.');
      e.target.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    onSelectFile(file, url);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/70 shadow-md">
          <img
            src={previewUrl}
            alt="Captured food"
            className={`w-full object-cover ${variant === 'compact' ? 'h-36' : 'h-44 sm:h-52'}`}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 text-stone-900 text-xs font-bold shadow-sm hover:bg-white"
            >
              <Camera className="w-3.5 h-3.5" /> Retake
            </button>
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Remove photo"
                className="p-1.5 rounded-xl bg-black/60 text-white hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`w-full rounded-2xl border-2 border-dashed border-amber-400/80 dark:border-amber-500/50 bg-amber-50/50 dark:bg-amber-500/10 hover:bg-amber-50 dark:hover:bg-amber-500/15 flex items-center justify-center gap-2.5 text-sm font-bold text-amber-900 dark:text-amber-200 transition ${
            variant === 'compact' ? 'py-5 px-4' : 'py-6 px-4'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>{label}</span>
        </button>
      )}
    </div>
  );
};
