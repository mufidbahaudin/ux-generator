import React from 'react';

/**
 * Atom: Badge
 * Used to display metadata or status.
 */
export default function Badge({ children, variant = 'default', className = '' }) {
  const baseStyles = "text-xs px-2 py-1 rounded-md border inline-block select-none";
  
  const variants = {
    default: "bg-gray-100 border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400",
    primary: "bg-blue-50 border-blue-100 text-blue-600 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400",
    outline: "bg-transparent border-gray-300 text-gray-500 dark:border-gray-600 dark:text-gray-400",
  };
  
  return (
    <span className={`${baseStyles} ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
