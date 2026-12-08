/**
 * @vitest-environment jsdom
 */
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GaPageViewTracker, { GA4_MEASUREMENT_ID } from '../GaPageViewTracker';

function NavButton() {
  const navigate = useNavigate();
  return <button onClick={() => navigate('/about?ref=nav')}>Go</button>;
}

function renderWithRouter() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <GaPageViewTracker />
      <Routes>
        <Route path="/" element={<NavButton />} />
        <Route path="/about" element={<div>About</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GaPageViewTracker', () => {
  beforeEach(() => {
    window.gtag = vi.fn();
  });

  afterEach(() => {
    delete window.gtag;
    vi.clearAllMocks();
  });

  it('does not fire on initial render (index.html config already sent the first page_view)', () => {
    renderWithRouter();
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('fires a page_view config with the new path on route change', async () => {
    const user = userEvent.setup();
    const { getByText } = renderWithRouter();
    await user.click(getByText('Go'));

    expect(window.gtag).toHaveBeenCalledTimes(1);
    expect(window.gtag).toHaveBeenCalledWith('config', GA4_MEASUREMENT_ID, {
      page_path: '/about?ref=nav',
      page_title: document.title,
    });
  });

  it('does not throw when gtag is not loaded', async () => {
    delete window.gtag;
    const user = userEvent.setup();
    const { getByText } = renderWithRouter();
    await expect(user.click(getByText('Go'))).resolves.not.toThrow();
  });
});
