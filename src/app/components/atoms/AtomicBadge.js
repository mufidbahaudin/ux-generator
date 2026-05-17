import React from 'react';

const AtomicBadge = ({ type, isDarkMode, reason }) => {
  let badgeColor = isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600';
  
  if (type === 'ATOM') badgeColor = 'bg-blue-100 text-blue-700 border-blue-200';
  if (type === 'MOLECULE') badgeColor = 'bg-purple-100 text-purple-700 border-purple-200';
  if (type === 'ORGANISM') badgeColor = 'bg-orange-100 text-orange-700 border-orange-200';
  if (type === 'TEMPLATE') badgeColor = 'bg-gray-100 text-gray-700 border-gray-300';
  if (type === 'PAGE') badgeColor = 'bg-emerald-100 text-emerald-700 border-emerald-200';

  return (
    <div className={`group relative px-3 py-1 rounded-md border text-xs font-bold shadow-sm ${badgeColor} animate-in zoom-in duration-300 w-fit cursor-help`}>
      {type === 'ATOM' && '⚛️ '}
      {type === 'MOLECULE' && '🔗 '}
      {type === 'ORGANISM' && '🏗️ '}
      {type === 'TEMPLATE' && '📐 '}
      {type === 'PAGE' && '📄 '}
      {type || 'DETECTING...'}
      
      {reason && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 p-2.5 text-[10px] leading-relaxed font-normal bg-gray-900 text-gray-100 rounded-md shadow-xl z-[100] whitespace-normal text-left">
          <div className="font-bold text-gray-300 mb-1 border-b border-gray-700 pb-1 flex items-center gap-1">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 text-blue-400">
               <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
             </svg>
             Alasan Deteksi:
          </div>
          {reason}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
};

export default AtomicBadge;
