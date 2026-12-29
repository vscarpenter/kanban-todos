import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { addDays, addMonths, format, startOfMonth } from 'date-fns';
import { DateTimePicker } from '../date-time-picker';

describe('DateTimePicker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders custom placeholder and respects disabled state', () => {
    render(<DateTimePicker placeholder="Pick due date" disabled />);
    const trigger = screen.getByRole('button', { name: /pick due date/i });
    expect(trigger).toBeDisabled();
  });

  it('formats Today, Tomorrow, and arbitrary dates in trigger text', () => {
    const todayAtNine = new Date();
    todayAtNine.setHours(9, 0, 0, 0);

    const { rerender } = render(<DateTimePicker value={todayAtNine} />);
    expect(screen.getByRole('button')).toHaveTextContent('Today at 9:00 AM');

    const tomorrowAtTwo = addDays(todayAtNine, 1);
    tomorrowAtTwo.setHours(14, 30, 0, 0);
    rerender(<DateTimePicker value={tomorrowAtTwo} />);
    expect(screen.getByRole('button')).toHaveTextContent('Tomorrow at 2:30 PM');

    const futureDate = new Date(2030, 4, 15, 11, 15, 0, 0);
    rerender(<DateTimePicker value={futureDate} />);
    expect(screen.getByRole('button')).toHaveTextContent('May 15, 2030 at 11:15 AM');
  });

  it('navigates between months using Previous month and Next month buttons and picks a day', () => {
    const initial = new Date(2026, 11, 15, 9, 0, 0, 0); // Dec 2026
    const onChange = vi.fn();

    render(<DateTimePicker value={initial} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('December 2026')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('January 2027')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByText('December 2026')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('January 2027')).toBeInTheDocument();

    // Select Jan 20, 2027 from the grid (avoid disabled:opacity-50 base utility false match)
    const dayButtons = screen
      .getAllByRole('button', { name: '20' })
      .filter((btn) => !btn.className.split(/\s+/).includes('opacity-50'));
    expect(dayButtons.length).toBeGreaterThan(0);
    fireEvent.click(dayButtons[0]);

    expect(onChange).toHaveBeenCalledTimes(1);
    const chosen = onChange.mock.calls[0][0] as Date;
    expect(chosen.getFullYear()).toBe(2027);
    expect(chosen.getMonth()).toBe(0);
    expect(chosen.getDate()).toBe(20);
    expect(chosen.getHours()).toBe(9);
  });

  it('supports quick select presets, time changes, minDate disabling, Clear, and Apply date', () => {
    const onChange = vi.fn();
    const minDate = new Date(2026, 11, 10, 0, 0, 0, 0);
    const initial = new Date(2026, 11, 15, 9, 0, 0, 0);

    render(<DateTimePicker value={initial} minDate={minDate} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button'));

    // Dates before Dec 10 are disabled
    const disabledFifth = screen
      .getAllByRole('button', { name: '5' })
      .find((btn) => btn.hasAttribute('disabled'));
    expect(disabledFifth).toBeDefined();

    // Change time to 10:30 AM
    const timeTrigger = screen.getByRole('combobox');
    fireEvent.click(timeTrigger);
    fireEvent.click(screen.getByRole('option', { name: '10:30 AM' }));

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        getHours: expect.any(Function),
      })
    );
    const updatedTime = onChange.mock.calls[onChange.mock.calls.length - 1][0] as Date;
    expect(updatedTime.getHours()).toBe(10);
    expect(updatedTime.getMinutes()).toBe(30);

    // Quick select Next Week updates and closes
    fireEvent.click(screen.getByRole('button', { name: 'Next Week' }));
    expect(screen.queryByRole('button', { name: 'Apply date' })).not.toBeInTheDocument();
    const quickDate = onChange.mock.calls[onChange.mock.calls.length - 1][0] as Date;
    expect(quickDate.getHours()).toBe(9);

    // Reopen and verify Clear
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText(format(startOfMonth(addMonths(new Date(), 0)), 'MMMM yyyy'))).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(screen.queryByRole('button', { name: 'Apply date' })).not.toBeInTheDocument();

    // Reopen, pick Today preset, then reopen and Apply date
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.queryByRole('button', { name: 'Apply date' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Apply date' }));
    expect(screen.queryByRole('button', { name: 'Apply date' })).not.toBeInTheDocument();
  });
});
