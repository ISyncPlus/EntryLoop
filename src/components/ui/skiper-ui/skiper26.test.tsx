import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggleButton } from './skiper26';
const setTheme = vi.hoisted(() => vi.fn());
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'system', resolvedTheme: 'dark', setTheme }),
}));
it('toggles from a dark system theme to light', async () => {
  render(<ThemeToggleButton />);
  await userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Toggle theme' }));
  expect(setTheme).toHaveBeenCalledWith('light');
});
