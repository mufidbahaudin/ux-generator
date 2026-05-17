
import React from 'react';
// Corrected import path for Utils (3 levels up)
import { diffLines } from '../../../utils/simpleDiff';

const DiffView = ({ oldCode, newCode }) => {
  if (!oldCode || !newCode) return null;

  const diff = diffLines(oldCode, newCode);

  return (
    <div className="font-mono text-xs bg-gray-50 border rounded-lg overflow-hidden p-4 h-[400px] overflow-y-auto">
        {diff.map((part, index) => {
            const color = part.added ? 'bg-green-100 text-green-800' :
                          part.removed ? 'bg-red-100 text-red-800 opacity-70 select-none' : 'text-gray-500';
            const prefix = part.added ? '+ ' : part.removed ? '- ' : '  ';
            
            return (
                <div key={index} className={`${color} whitespace-pre-wrap flex`}>
                    <span className="w-6 shrink-0 inline-block text-center opacity-50 select-none">{prefix}</span>
                    <span>{part.value}</span>
                </div>
            );
        })}
    </div>
  );
};

export default DiffView;
