import { Button } from '@/components/ui/Button';
import type { ProjectDomain } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

const FILTER_OPTIONS: Array<ProjectDomain | 'all'> = [
  'all',
  'software-engineering',
  'data-science',
  'control-systems',
];

export interface DomainFilterProps {
  active: ProjectDomain | 'all';
  onChange: (domain: ProjectDomain | 'all') => void;
}

export function DomainFilter({ active, onChange }: DomainFilterProps) {
  const { t } = useLocale();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border-card bg-bg-surface p-2">
      <div
        role="group"
        aria-label={t('projects.filterAria')}
        className="flex flex-wrap items-center gap-1.5"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected = active === option;
          return (
            <Button
              key={option}
              variant={isSelected ? 'primary' : 'ghost'}
              aria-pressed={isSelected}
              onClick={() => onChange(option)}
              className="min-h-[38px] px-3.5 py-2 text-[12.5px]"
            >
              {t(`domains.${option}`)}
            </Button>
          );
        })}
      </div>
      <span className="px-2 font-mono text-[11.5px] text-text-muted">
        {t('projects.urlSyncNote')}
      </span>
    </div>
  );
}
