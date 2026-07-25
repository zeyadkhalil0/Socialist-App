import React, { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface IconUploaderProps {
  /** Called with the public URL once the upload completes */
  onUpload: (url: string) => void;
  /** Called when the user clears the uploaded image */
  onClear: () => void;
  /** Currently set URL (e.g. from an existing platform being edited) */
  currentUrl?: string | null;
}

const ACCEPTED = 'image/svg+xml,image/png,image/jpeg,image/webp';
const MAX_SIZE_MB = 2;

export function IconUploader({ onUpload, onClear, currentUrl }: IconUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep preview in sync when currentUrl changes (e.g. edit modal reopened)
  React.useEffect(() => {
    setPreview(currentUrl ?? null);
    setError(null);
  }, [currentUrl]);

  const handleFile = async (file: File) => {
    setError(null);

    // Validate type
    const allowed = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Only SVG, PNG, JPG, and WEBP files are allowed.');
      return;
    }

    // Validate size
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_SIZE_MB} MB.`);
      return;
    }

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const ext = file.name.split('.').pop() ?? 'png';
      const fileName = `icons/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, file, { upsert: false, contentType: file.type });

      if (uploadError) {
        setError('Upload failed: ' + uploadError.message);
        setPreview(currentUrl ?? null);
        return;
      }

      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      const publicUrl = data.publicUrl;

      setPreview(publicUrl);
      onUpload(publicUrl);
    } catch {
      setError('Unexpected error during upload.');
      setPreview(currentUrl ?? null);
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset input so the same file can be re-selected
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setPreview(null);
    setError(null);
    onClear();
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={handleInputChange}
      />

      {preview ? (
        /* Preview state */
        <div className="relative inline-flex items-center gap-3 p-3 rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5">
          <div className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center bg-black/5 dark:bg-white/5 flex-shrink-0">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-[var(--color-primary)]" />
            ) : (
              <img src={preview} alt="Icon preview" className="w-full h-full object-contain" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[var(--color-text)]">
              {uploading ? 'Uploading…' : 'Custom icon uploaded'}
            </p>
            {!uploading && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-xs text-[var(--color-primary)] hover:underline mt-0.5"
              >
                Replace
              </button>
            )}
          </div>
          {!uploading && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex-shrink-0"
              title="Remove custom icon"
            >
              <X className="w-4 h-4 opacity-60" />
            </button>
          )}
        </div>
      ) : (
        /* Drop zone */
        <div
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/5 transition-all cursor-pointer"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <Upload className="w-5 h-5 text-[var(--color-text)] opacity-40" />
          <p className="text-xs text-[var(--color-text)] opacity-50 text-center">
            Drop an image here or <span className="text-[var(--color-primary)] opacity-100">browse</span>
          </p>
          <p className="text-xs text-[var(--color-text)] opacity-30">SVG, PNG, JPG, WEBP — max {MAX_SIZE_MB} MB</p>
        </div>
      )}

      {error && (
        <p className="text-xs text-[var(--color-accent)]">{error}</p>
      )}
    </div>
  );
}
