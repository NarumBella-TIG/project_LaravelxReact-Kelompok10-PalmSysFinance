import Modal from '@/Components/Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({
    show,
    onClose,
    onConfirm,
    title = 'Hapus Data',
    message = 'Tindakan ini tidak dapat dibatalkan. Yakin ingin melanjutkan?',
    confirmLabel = 'Hapus',
    processing = false,
}) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <div className="p-6 dark:bg-gray-800">
                <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/15">
                        <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    </span>
                    <div className="pt-0.5">
                        <h3 className="font-bold text-gray-900 dark:text-white">
                            {title}
                        </h3>
                        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                    >
                        {processing && (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        )}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
