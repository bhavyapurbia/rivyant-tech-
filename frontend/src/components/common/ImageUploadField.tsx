import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'https://... or upload an image',
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const res = await api.post('/files/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(res.data.data.url);
      showToast('Image uploaded successfully.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to upload image.'), 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-brand-text">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="nx-input flex-1"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="nx-btn-secondary shrink-0 !px-3"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          <span className="hidden sm:inline">{uploading ? 'Uploading' : 'Upload'}</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear image"
            className="nx-btn-secondary shrink-0 !px-2.5 text-red-500"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={resolveAssetUrl(value)}
            alt={label}
            className="h-14 w-20 rounded-lg border object-cover bg-brand-secondary"
          />
          <span className="truncate text-xs text-brand-muted">{value}</span>
        </div>
      )}
    </div>
  );
};
