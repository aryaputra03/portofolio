import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import en from '@/lib/i18n/locales/en.json';
import id from '@/lib/i18n/locales/id.json';
import { resolveInitialLocale } from '@/lib/i18n/storage';

// Lazy-loaded admin chunk placeholder (NFR-02). Full login & CMS arrive in Phase 7.
export default function AdminPlaceholderPage() {
  const dict = resolveInitialLocale() === 'id' ? id : en;

  return (
    <main className="mx-auto flex min-h-screen max-w-[1180px] flex-col gap-5 px-4 py-12 sm:px-8">
      <Tag>{dict.pages.admin.eyebrow}</Tag>
      <h1 className="m-0 text-[34px] font-semibold text-text-primary">{dict.pages.admin.title}</h1>
      <Card>
        <p className="m-0 text-text-muted">{dict.pages.admin.description}</p>
      </Card>
    </main>
  );
}
