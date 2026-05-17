import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Navbar from '../organisms/Navbar';

describe('Navbar Component', () => {
    const mockToggleSidebar = jest.fn();
    const mockOnNewChat = jest.fn();
    const mockToggleDarkMode = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the logo and title correctly', () => {
        render(
            <Navbar 
                toggleSidebar={mockToggleSidebar}
                onNewChat={mockOnNewChat}
                isDarkMode={false}
                toggleDarkMode={mockToggleDarkMode}
            />
        );

        expect(screen.getByText('Atomic Design UI')).toBeInTheDocument();
        expect(screen.getByText('⚛️')).toBeInTheDocument();
    });

    it('renders buttons and handles clicks', () => {
        render(
            <Navbar 
                toggleSidebar={mockToggleSidebar}
                onNewChat={mockOnNewChat}
                isDarkMode={false}
                toggleDarkMode={mockToggleDarkMode}
            />
        );

        const newChatButton = screen.getByText('New Chat');
        fireEvent.click(newChatButton);
        expect(mockOnNewChat).toHaveBeenCalledTimes(1);

        const darkModeButton = screen.getByTitle('Switch to Dark Mode');
        fireEvent.click(darkModeButton);
        expect(mockToggleDarkMode).toHaveBeenCalledTimes(1);

        const toggleSidebarButton = screen.getByTitle('Toggle Sidebar');
        fireEvent.click(toggleSidebarButton);
        expect(mockToggleSidebar).toHaveBeenCalledTimes(1);
    });

    it('applies dark mode styles correctly', () => {
        const { rerender, container } = render(
            <Navbar 
                toggleSidebar={mockToggleSidebar}
                onNewChat={mockOnNewChat}
                isDarkMode={false}
                toggleDarkMode={mockToggleDarkMode}
            />
        );

        // Check light mode class (bg-white)
        const nav = container.querySelector('nav');
        expect(nav).toHaveClass('bg-white');

        // Rerender with dark mode
        rerender(
            <Navbar 
                toggleSidebar={mockToggleSidebar}
                onNewChat={mockOnNewChat}
                isDarkMode={true}
                toggleDarkMode={mockToggleDarkMode}
            />
        );
        
        expect(nav).toHaveClass('bg-gray-900');
    });

    it('renders GitHub link', () => {
         render(
            <Navbar 
                toggleSidebar={mockToggleSidebar}
                onNewChat={mockOnNewChat}
                isDarkMode={false}
                toggleDarkMode={mockToggleDarkMode}
            />
        );
        const githubLink = screen.getByRole('link', { name: /github/i });
        expect(githubLink).toHaveAttribute('href', 'https://github.com/mufid/ux-generator');

        const bantuanLink = screen.getByRole('link', { name: /bantuan/i });
        expect(bantuanLink).toHaveAttribute('href', '/help');
    });
});
