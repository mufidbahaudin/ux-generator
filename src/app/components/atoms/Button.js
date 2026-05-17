import React from 'react';

/**
 * Atom: Button
 * A basic interactive element.
 */
export default function Button({ 
  children, 
  onClick, 
  variant = 'primary', // primary, secondary, danger, ghost
  size = 'md', // sm, md, lg
  className = '',
  disabled = false,
  title
}) {
  const baseStyles = "rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center";
  
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm focus:ring-blue-500",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-800 focus:ring-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-sm focus:ring-red-500",
    ghost: "bg-transparent hover:bg-gray-100 text-gray-600 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
    icon: "p-2", // Special size for icon-only buttons if needed
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      title={title}
    >
      {children}
    </button>
  );
}
