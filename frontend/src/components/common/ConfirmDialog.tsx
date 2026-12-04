import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
  loading = false,
}) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    <div className="flex items-start gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          variant === 'danger'
            ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
            : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
        }`}
      >
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm leading-relaxed text-brand-muted">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <button type="button" onClick={onClose} className="nx-btn-secondary" disabled={loading}>
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={loading}
        className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
          variant === 'danger'
            ? 'bg-red-600 hover:bg-red-700 disabled:opacity-60'
            : 'bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60'
        }`}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);
