import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { useTheme } from 'next-themes';

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => `translate:${key}`,
}));

const setTheme = vi.fn();

vi.mock('next-themes', () => ({
  useTheme: () => ({
    resolvedTheme: 'dark',
    setTheme,
  }),
}));

describe('ThemeToggle', () => {
  it('shows its translated label and switches to the other theme', async () => {
    const userEvent = (await import('@testing-library/user-event')).default;
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: /translate:toggleTheme/i });
    expect(button).toBeInTheDocument();
    await user.click(button);
    expect(setTheme).toHaveBeenCalledWith('light');
  });
});
