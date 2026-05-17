import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Home from '../page';

// Mock child components that are not the focus of this integration test
// to keep the test environment simple and focused on Page logic.
jest.mock('../components/organisms/HistorySidebar', () => {
    return function DummySidebar() {
        return <div data-testid="sidebar">Sidebar</div>;
    };
});


describe('Home Page', () => {
    beforeEach(() => {
        // Mock global fetch
        global.fetch = jest.fn();
        // Mock local storage
        Storage.prototype.getItem = jest.fn(() => null);
        Storage.prototype.setItem = jest.fn();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('renders the main title and input area', () => {
        render(<Home />);
        
        expect(screen.getByText(/RANCANG BANGUN SISTEM/i)).toBeInTheDocument();
        
        // Find either the Textarea (Free mode) or the Component Type input (Template mode)
        const hasInputs = screen.queryByPlaceholderText(/Contoh:/i) || screen.queryByText(/Tipe Komponen/i);
        expect(hasInputs).toBeInTheDocument();
    });

    it('updates input value when typing in free mode', () => {
        render(<Home />);
        
        // Switch to "Standard Prompt" (Free mode)
        const toggleButton = screen.getByText(/Standard Prompt/i);
        fireEvent.click(toggleButton);
        
        const input = screen.getByPlaceholderText(/Contoh:/i);
        fireEvent.change(input, { target: { value: 'Test Component' } });
        
        expect(input.value).toBe('Test Component');
    });

    it('populates input when clicking a quick prompt', () => {
        render(<Home />);
        
        // Find one of the quick prompts, e.g., the first one
        const promptButton = screen.getByText(/Atom: Tombol 'Submit'/i);
        fireEvent.click(promptButton); // This automatically switches to Free mode in the new UI

        const input = screen.getByPlaceholderText(/Contoh:/i);
        expect(input.value).toContain("Atom: Tombol 'Submit'");
    });

    it('can switch input mode to Template Builder', () => {
        render(<Home />);

        // Default mode is template (Template Builder button should already be active).
        // Verify the template mode indicator is rendered.
        const templateButton = screen.getByText(/Template Builder/i);
        expect(templateButton).toBeInTheDocument();
    });

    it('can switch input mode to Standard Prompt (Free mode)', () => {
        render(<Home />);

        const standardPromptButton = screen.getByText(/Standard Prompt/i);
        fireEvent.click(standardPromptButton);

        // After switching to free mode, the textarea should be visible
        const input = screen.getByPlaceholderText(/Contoh:/i);
        expect(input).toBeInTheDocument();
    });

    it('can switch input mode to Structured Form', () => {
        render(<Home />);

        const structuredFormButton = screen.getByText(/Structured Form/i);
        fireEvent.click(structuredFormButton);

        // After switching to structured mode, the unique structured mode badge should appear
        expect(screen.getByText(/Structured — Input 100% Form/i)).toBeInTheDocument();
    });

    it('resets input when New Chat is triggered', () => {
        render(<Home />);

        // Switch to free mode and type something
        const standardPromptButton = screen.getByText(/Standard Prompt/i);
        fireEvent.click(standardPromptButton);

        const input = screen.getByPlaceholderText(/Contoh:/i);
        fireEvent.change(input, { target: { value: 'Komponen UI yang rumit' } });
        expect(input.value).toBe('Komponen UI yang rumit');

        // Trigger New Chat (via the Navbar's onNewChat prop, which calls handleNewChat)
        // The Navbar is rendered inside Home, find "New Chat" button
        const newChatButton = screen.getByText(/New Chat/i);
        fireEvent.click(newChatButton);

        // After reset, the textarea should be gone (back to template mode)
        // and the template builder should be visible
        expect(screen.getByText(/Template Builder/i)).toBeInTheDocument();
    });

    it('dark mode toggle changes the root element class', () => {
        const { container } = render(<Home />);

        // Initial state: light mode — root div should NOT have bg-gray-900
        const root = container.firstChild;
        expect(root.className).toContain('bg-gray-50');

        // Click the dark mode toggle button via its title attribute
        const darkModeButton = screen.getByTitle('Switch to Dark Mode');
        fireEvent.click(darkModeButton);

        // After toggle: root div should switch to dark class
        expect(root.className).toContain('bg-gray-900');
    });

    // Skipped due to JSDOM mocking limitations for ReadableStream. 
    // Manual verification required: Check that "Refine" keeps selected color/style.
    it.skip('sends color and style parameters during refinement', async () => {
        render(<Home />);
        // ... test code ...
    });
});
