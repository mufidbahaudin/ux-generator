import React from 'react';
import Link from 'next/link';
import ThemeToggle from '../molecules/ThemeToggle';
import Button from '../atoms/Button';
import IconButton from '../atoms/IconButton';

/**
 * Organism: Navbar
 * Top navigation bar containing logo, theme toggle, and main actions.
 */
export default function Navbar({ toggleSidebar, onNewChat, isDarkMode, toggleDarkMode }) {
  return (
    <nav className={`border-b px-4 py-3 flex justify-between items-center sticky top-0 z-50 transition-colors duration-300 ${
      isDarkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-800'
    }`}>
      <div className="flex items-center gap-3">
        <div className="lg:hidden">
          <IconButton 
            onClick={toggleSidebar}
            title="Toggle Sidebar"
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </IconButton>
        </div>
        
        <h1 className={`text-xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          <span>⚛️</span> <a href="#">Atomic Design UI</a>
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <ThemeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

        <Button 
            onClick={onNewChat}
            variant="primary"
            size="sm"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14"/>
            </svg>
            <span className="hidden sm:inline">New Chat</span>
        </Button>

        <Link 
          href="/help" 
          className={`text-sm font-semibold transition-colors flex items-center gap-1 ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
          </svg>
          <span className="hidden sm:inline">Bantuan</span>
        </Link>

        <a 
          href="https://github.com/mufid/ux-generator" 
          target="_blank" 
          rel="noopener noreferrer"
          className={`text-sm transition-colors ${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-800'}`}
        >
          GitHub
        </a>
      </div>
    </nav>
  );
}
