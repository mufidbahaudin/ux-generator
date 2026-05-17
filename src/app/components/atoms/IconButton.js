import React from 'react';

/**
 * Atom: IconButton
 * A button specifically designed for icons.
 */
export default function IconButton({ 
  onClick, 
  children, 
  className = '', 
  title,
  variant = 'ghost', // ghost, dangerous
  size = 'md' 
}) {
  const baseStyles = "rounded-lg transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-1";
  
  const variants = {
    ghost: "hover:bg-gray-100 text-gray-600 dark:hover:bg-gray-800 dark:text-gray-300",
    dangerous: "text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20",
    primary: "bg-blue-600 hover:bg-blue-700 text-white"
  };

  const sizes = {
    sm: "p-1",
    md: "p-2",
  };

  return (
    <button 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.ghost} ${sizes[size] || sizes.md} ${className}`}
      title={title}
      type="button"
    >
      {children}
    </button>
  );
}
