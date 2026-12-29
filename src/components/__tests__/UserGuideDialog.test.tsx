import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { UserGuideDialog } from '@/components/UserGuideDialog';

describe('UserGuideDialog', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the guide masthead, chapter navigation, and initial step', () => {
    render(<UserGuideDialog open onOpenChange={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Cascade User Guide' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Welcome to Cascade' })).toBeInTheDocument();
    expect(screen.getByText('1 of 7')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('supports sequential Next/Previous stepping and finishes with Get Started', () => {
    const onOpenChange = vi.fn();
    render(<UserGuideDialog open onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Boards & Sidebar Appearance' })).toBeInTheDocument();
    expect(screen.getByText('2 of 7')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByRole('heading', { name: 'Welcome to Cascade' })).toBeInTheDocument();

    // Advance to the last step
    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(
      screen.getByRole('heading', { name: 'Shortcuts, Themes, PWA & Agent Tools' })
    ).toBeInTheDocument();
    expect(screen.getByText('7 of 7')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Get Started' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('allows jumping directly to any chapter via navigation links', () => {
    render(<UserGuideDialog open onOpenChange={vi.fn()} />);

    const searchChapterButtons = screen.getAllByRole('button', { name: 'Search & Filters' });
    fireEvent.click(searchChapterButtons[0]);

    expect(
      screen.getByRole('heading', { name: 'Search & Cross-Board Filtering' })
    ).toBeInTheDocument();
    expect(screen.getByText('5 of 7')).toBeInTheDocument();
  });

  it('opens the Privacy Policy from the Welcome callout and Keyboard Shortcuts from the final chapter', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const shortcutListener = vi.fn();
    const onOpenChange = vi.fn();
    document.addEventListener('show-keyboard-shortcuts', shortcutListener);

    try {
      render(<UserGuideDialog open onOpenChange={onOpenChange} />);

      fireEvent.click(screen.getByRole('button', { name: /read privacy policy/i }));
      expect(openSpy).toHaveBeenCalledWith('/privacy/', '_blank', 'noopener,noreferrer');

      const shortcutChapters = screen.getAllByRole('button', { name: 'Shortcuts & App' });
      fireEvent.click(shortcutChapters[0]);

      fireEvent.click(screen.getByRole('button', { name: /open keyboard shortcuts/i }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(shortcutListener).toHaveBeenCalledTimes(1);
    } finally {
      document.removeEventListener('show-keyboard-shortcuts', shortcutListener);
    }
  });
});
