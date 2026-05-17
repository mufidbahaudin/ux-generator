import React from 'react';
import Button from '../atoms/Button';

export default function ModalDelete({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-sm w-full p-6 transform transition-all scale-100">
        <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                <svg className="h-6 w-6 text-red-600 dark:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100 mb-2">Hapus Item History?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Item yang dihapus tidak dapat dikembalikan lagi.
            </p>
            <div className="flex justify-center gap-3">
                <Button
                    onClick={onClose}
                    variant="secondary"
                >
                    Batal
                </Button>
                <Button
                    onClick={onConfirm}
                    variant="danger"
                >
                    Ya, Hapus
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
