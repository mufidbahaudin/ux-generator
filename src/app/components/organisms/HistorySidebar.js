import React, { useState } from 'react';
import HistoryItem from '../molecules/HistoryItem';
import ModalDelete from '../molecules/ModalDelete';
import IconButton from '../atoms/IconButton';

/**
 * Organism: HistorySidebar
 * Displays list of past generations.
 */
export default function HistorySidebar({ history, onSelect, onClear, onDelete, isOpen, onClose, isDarkMode }) {
  const [deleteId, setDeleteId] = useState(null);
  
  const handleConfirm = () => {
    if (deleteId !== null) {
        onDelete(deleteId, { stopPropagation: () => {} });
        setDeleteId(null);
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full w-80 z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto border-r
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:h-[calc(100vh-65px)]
        ${isDarkMode 
            ? 'bg-gray-900 border-gray-800 text-gray-200' 
            : 'bg-white border-gray-200 text-gray-800'}
      `}>
        <div className={`p-4 border-b flex justify-between items-center ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
          <h2 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Riwayat Chat</h2>
          <div className="lg:hidden">
            <IconButton onClick={onClose}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </IconButton>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {history.length === 0 ? (
            <div className={`text-center py-8 text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Belum ada riwayat generate.
            </div>
          ) : (
            history.map((item, index) => (
              <HistoryItem
                key={index}
                index={index}
                item={item}
                onSelect={onSelect}
                onDelete={(idx, e) => {
                     // Intercept delete to show modal
                     e.stopPropagation();
                     setDeleteId(idx);
                }}
                isDarkMode={isDarkMode}
                onCloseSidebar={() => {
                   if (window.innerWidth < 1024) onClose();
                }}
              />
            ))
          )}
        </div>
      </div>

      <ModalDelete 
        isOpen={deleteId !== null} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleConfirm} 
      />
    </>
  );
}
