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
    <div
      role="group"
      aria-label={t('projects.filterAria')}
      className="flex flex-wrap items-center gap-2.5"
    >
      {FILTER_OPTIONS.map((option) => {
        const isSelected = active === option;
        return (
          <Button
            key={option}
            variant={isSelected ? 'primary' : 'secondary'}
            aria-pressed={isSelected}
            onClick={() => onChange(option)}
          >
            {t(`domains.${option}`)}
          </Button>
        );
      })}
      <span className="text-[13px] text-text-muted">{t('projects.urlSyncNote')}</span>
    </div>
  );
}
