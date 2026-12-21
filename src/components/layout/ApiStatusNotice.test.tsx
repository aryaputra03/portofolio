import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { LocaleProvider } from '@/lib/i18n/LocaleContext';

describe('ApiStatusNotice (P4-T06)', () => {
  it('renders cold-start connecting message in Indonesian and supports retry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <MemoryRouter initialEntries={['/id/projects']}>
        <LocaleProvider locale="id">
          <ApiStatusNotice status="connecting" onRetry={onRetry} />
        </LocaleProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Menghubungkan ke server API...');
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when hidden', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/en']}>
        <LocaleProvider locale="en">
          <ApiStatusNotice status="hidden" />
        </LocaleProvider>
      </MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
