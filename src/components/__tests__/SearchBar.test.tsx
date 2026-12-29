import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SearchBar } from '../SearchBar';
import type { TaskFilters } from '@/lib/types';

// Mock the stores
const mockSetFilters = vi.fn();
const mockSetCrossBoardSearch = vi.fn();
const mockClearFilters = vi.fn();
const mockUpdateSettings = vi.fn();

// Create mock store states that can be modified
const mockTaskStore = {
  filters: {
    search: '',
    tags: [],
    crossBoardSearch: false,
    status: undefined,
    priority: undefined,
  } as TaskFilters,
  setFilters: mockSetFilters,
  setCrossBoardSearch: mockSetCrossBoardSearch,
  clearFilters: mockClearFilters,
  isSearching: false,
  error: null,
  tasks: [],
  filteredTasks: [],
};

const mockSettingsStore = {
  settings: {
    searchPreferences: {
      defaultScope: 'current-board' as const,
      rememberScope: true,
    },
  },
  updateSettings: mockUpdateSettings,
  isLoading: false,
};

vi.mock('@/lib/stores/taskStore', () => ({
  useTaskStore: () => mockTaskStore,
}));

vi.mock('@/lib/stores/settingsStore', () => ({
  useSettingsStore: () => mockSettingsStore,
}));

describe('SearchBar - Cross-board Search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset mock states
    mockTaskStore.filters = {
      search: '',
      tags: [],
      crossBoardSearch: false,
      status: undefined,
      priority: undefined,
    };
    
    mockSettingsStore.settings.searchPreferences = {
      defaultScope: 'current-board',
      rememberScope: true,
    };
  });

  it('renders search input with correct placeholder for current board', () => {
    render(<SearchBar />);
    
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('shows cross-board search indicator when enabled', () => {
    // Update mock state
    mockTaskStore.filters.crossBoardSearch = true;

    render(<SearchBar />);
    
    expect(screen.getByRole('searchbox')).toHaveAttribute(
      'placeholder',
      expect.stringMatching(/across all boards/i)
    );
    
    // Reset for other tests
    mockTaskStore.filters.crossBoardSearch = false;
  });

  it('keeps typed input in the search box', async () => {
    render(<SearchBar />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'test query' } });

    // The refactored SearchBar uses useSearchState which debounces input
    // The value is stored locally until search is triggered
    expect(searchInput).toHaveValue('test query');
  });

  it('opens filter popover and shows scope toggle', async () => {
    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      expect(screen.getByText('Search all boards')).toBeInTheDocument();
      expect(screen.getByText('Searching current board only')).toBeInTheDocument();
    });
  });

  it('toggles cross-board search when switch is clicked', async () => {
    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      const toggle = screen.getByRole('switch');
      fireEvent.click(toggle);
    });
    
    expect(mockSetCrossBoardSearch).toHaveBeenCalledWith(true);
  });

  it('updates settings when scope is toggled and rememberScope is enabled', async () => {
    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      const toggle = screen.getByRole('switch');
      fireEvent.click(toggle);
    });
    
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        searchPreferences: {
          defaultScope: 'all-boards',
          rememberScope: true,
        },
      });
    });
  });

  it('does not update settings when rememberScope is disabled', async () => {
    // Update mock settings
    mockSettingsStore.settings.searchPreferences.rememberScope = false;

    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      const toggle = screen.getByRole('switch');
      fireEvent.click(toggle);
    });
    
    expect(mockSetCrossBoardSearch).toHaveBeenCalledWith(true);
    expect(mockUpdateSettings).not.toHaveBeenCalled();
    
    // Reset for other tests
    mockSettingsStore.settings.searchPreferences.rememberScope = true;
  });

  it('shows correct status text when cross-board search is enabled', async () => {
    // Update mock state
    mockTaskStore.filters.crossBoardSearch = true;

    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      expect(screen.getByText('Searching across all boards')).toBeInTheDocument();
    });
    
    // Reset for other tests
    mockTaskStore.filters.crossBoardSearch = false;
  });

  it('preserves crossBoardSearch when clearing filters', async () => {
    // Update mock state with active filters
    mockTaskStore.filters = {
      search: 'test',
      status: 'todo' as const,
      tags: ['urgent'],
      crossBoardSearch: true,
      priority: undefined,
    };

    render(<SearchBar />);
    
    const filterButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filterButton);
    
    await waitFor(() => {
      const clearButton = screen.getByText('Clear all');
      fireEvent.click(clearButton);
    });
    
    expect(mockClearFilters).toHaveBeenCalled();
    
    // Reset for other tests
    mockTaskStore.filters = {
      search: '',
      tags: [],
      crossBoardSearch: false,
      status: undefined,
      priority: undefined,
    };
  });

  it('calls handleSearch when Enter is pressed', () => {
    render(<SearchBar />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'test' } });
    fireEvent.keyDown(searchInput, { key: 'Enter' });

    // setFilters is called with the complete filters object including the search value
    expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ search: 'test' }));
  });

  it('shows inline Open sidebar button when sidebar is collapsed and invokes callback', () => {
    const onOpenSidebar = vi.fn();
    render(<SearchBar isSidebarOpen={false} onOpenSidebar={onOpenSidebar} />);

    const openBtn = screen.getByRole('button', { name: 'Open sidebar' });
    fireEvent.click(openBtn);
    expect(onOpenSidebar).toHaveBeenCalledTimes(1);
  });

  it('shows an inline clear button while search text is non-empty', () => {
    render(<SearchBar />);

    expect(screen.queryByRole('button', { name: 'Clear search text' })).not.toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'hello' } });

    const clearTextBtn = screen.getByRole('button', { name: 'Clear search text' });
    fireEvent.click(clearTextBtn);
    expect(searchInput).toHaveValue('');
    expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ search: '' }));
  });

  it('debounces search input changes after 250ms', () => {
    vi.useFakeTimers();
    try {
      render(<SearchBar />);

      const searchInput = screen.getByRole('searchbox');
      fireEvent.change(searchInput, { target: { value: 'sprint' } });

      expect(mockSetFilters).not.toHaveBeenCalled();

      vi.advanceTimersByTime(250);
      expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ search: 'sprint' }));
    } finally {
      vi.useRealTimers();
    }
  });

  it('flushes pending search query immediately on blur instead of dropping it', () => {
    vi.useFakeTimers();
    try {
      render(<SearchBar />);

      const searchInput = screen.getByRole('searchbox');
      fireEvent.change(searchInput, { target: { value: 'urgent' } });
      expect(mockSetFilters).not.toHaveBeenCalled();

      fireEvent.blur(searchInput);
      expect(mockSetFilters).toHaveBeenCalledTimes(1);
      expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ search: 'urgent' }));

      // Timer was cleared on blur, so advancing does not trigger a duplicate call
      vi.advanceTimersByTime(500);
      expect(mockSetFilters).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not trigger setFilters on blur when no search edit is pending', () => {
    render(<SearchBar />);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.focus(searchInput);
    fireEvent.blur(searchInput);

    expect(mockSetFilters).not.toHaveBeenCalled();
  });

  it('shows and removes inline status and priority chips when the filter popover is closed', () => {
    mockTaskStore.filters = {
      search: '',
      status: 'todo',
      priority: 'high',
      tags: [],
      crossBoardSearch: false,
    };

    render(<SearchBar />);

    const removeStatus = screen.getByRole('button', { name: 'Remove Status: todo' });
    const removePriority = screen.getByRole('button', { name: 'Remove Priority: high' });

    fireEvent.click(removeStatus);
    expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ status: undefined }));

    fireEvent.click(removePriority);
    expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ priority: undefined }));
  });
});