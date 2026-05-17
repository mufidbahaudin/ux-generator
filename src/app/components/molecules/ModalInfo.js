import React from 'react';
import IconButton from '../atoms/IconButton';
import Button from '../atoms/Button';

export default function ModalInfo({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full p-6 transform transition-all scale-100 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <div className="absolute top-4 right-4">
            <IconButton 
                onClick={onClose}
                variant="ghost"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </IconButton>
        </div>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 pr-8">
            {title}
        </h3>
        
        <div className="text-gray-600 dark:text-gray-300 space-y-4 text-sm leading-relaxed">
            {children}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
             <Button
                onClick={onClose}
                variant="primary"
            >
                Mengerti
            </Button>
        </div>
      </div>
    </div>
  );
}
