import React from 'react';
import IconButton from '../atoms/IconButton';

export default function HistoryItem({ item, index, onSelect, onDelete, isDarkMode, onCloseSidebar }) {
  // Helper to handle delete click
  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(index, e);
  };

  const handleSelect = () => {
    onSelect(item);
    if (onCloseSidebar) onCloseSidebar();
  };

  return (
    <div 
      onClick={handleSelect}
      className={`
          p-3 rounded-lg border cursor-pointer transition-all group relative pr-8
          ${isDarkMode 
              ? 'border-gray-800 hover:border-blue-700 hover:bg-gray-800 text-gray-300' 
              : 'border-gray-100 hover:border-blue-200 hover:bg-blue-50 text-gray-800'}
      `}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <IconButton 
            onClick={handleDeleteClick}
            variant="dangerous"
            size="sm"
            title="Hapus item ini"
        >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
            </svg>
        </IconButton>
      </div>
      
      <p className="text-sm font-medium line-clamp-2 mb-1">
        {item.prompt}
      </p>
      <div className={`flex justify-between items-center text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
        <span className="group-hover:text-blue-500 capitalize">{item.format}</span>
      </div>
    </div>
  );
}
