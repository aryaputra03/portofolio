import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AdminLocaleProvider } from '@/features/admin/AdminLocaleProvider';
import * as adminApi from '@/lib/api/endpoints/admin';
import type { AdminInquiry } from '@/lib/api/types';
import { InquiriesPage } from '@/pages/admin/InquiriesPage';

const MOCK_INQUIRY: AdminInquiry = {
  id: 10,
  name: 'Rina Putri',
  email: 'rina@example.com',
  category: 'nda',
  message: 'Please share an NDA walkthrough slot.',
  budget_range: null,
  project_id: 3,
  project: {
    id: 3,
    slug: 'client-nda',
    domain: 'control-systems',
    status: 'restricted',
    titles: { en: 'Control NDA' },
  },
  locale: 'id',
  user_agent: 'Mozilla/5.0',
  status: 'new',
  internal_notes: null,
  created_at: '2026-12-21T00:00:00Z',
  updated_at: '2026-12-21T00:00:00Z',
  deleted_at: null,
};

describe('InquiriesPage (FR-17)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('displays inquiry detail and updates status and internal notes', async () => {
    vi.spyOn(adminApi, 'listAdminInquiries').mockResolvedValue({
      data: [MOCK_INQUIRY],
      meta: { request_id: 'i1', page: 1, per_page: 50, total: 1, last_page: 1 },
    });
    const updateSpy = vi.spyOn(adminApi, 'updateAdminInquiry').mockResolvedValue({
      data: { ...MOCK_INQUIRY, status: 'scheduled', internal_notes: 'Booked Tuesday.' },
      meta: { request_id: 'i2' },
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AdminLocaleProvider>
          <InquiriesPage />
        </AdminLocaleProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Please share an NDA walkthrough slot.')).toBeInTheDocument();
    expect(screen.getByText('Related project: client-nda')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Status'), 'scheduled');
    await user.type(screen.getByLabelText('Internal notes (private)'), 'Booked Tuesday.');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Changes saved.')).toBeInTheDocument();
    expect(updateSpy).toHaveBeenCalledWith(10, {
      status: 'scheduled',
      internal_notes: 'Booked Tuesday.',
    });
  });
});
