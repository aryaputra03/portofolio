import { useCallback, useEffect, useState } from 'react';
import type { ApiNoticeStatus } from '@/components/layout/ApiStatusNotice';
import { getNotes, getProjects, getPublicSettings } from '@/lib/api/endpoints/public';
import { getBundledSnapshot } from '@/lib/api/snapshot';
import type { NoteListItem, ProjectDomain, ProjectListItem, PublicSettings } from '@/lib/api/types';
import { isStaticMode } from '@/lib/config/env';

function filterSnapshotProjects(
  items: ProjectListItem[],
  domain?: ProjectDomain,
  featured?: boolean,
): ProjectListItem[] {
  return items.filter((item) => {
    if (domain && item.domain !== domain) {
      return false;
    }
    if (featured && !item.is_featured) {
      return false;
    }
    return true;
  });
}

export interface AsyncPublicResult<T> {
  data: T;
  notice: ApiNoticeStatus;
  loading: boolean;
  retry: () => void;
  dismissNotice: () => void;
}

export function useProjectsData(
  options: { domain?: ProjectDomain; featured?: boolean } = {},
): AsyncPublicResult<ProjectListItem[]> {
  const { domain, featured } = options;
  const staticMode = isStaticMode();
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<{
    data: ProjectListItem[];
    notice: ApiNoticeStatus;
    loading: boolean;
  }>(() => ({
    data: filterSnapshotProjects(getBundledSnapshot().projects, domain, featured),
    notice: 'hidden',
    loading: !staticMode,
  }));

  useEffect(() => {
    const fallback = filterSnapshotProjects(getBundledSnapshot().projects, domain, featured);

    if (staticMode) {
      setState({ data: fallback, notice: 'hidden', loading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: fallback, notice: 'hidden', loading: true });

    getProjects(
      { domain, featured },
      {
        signal: controller.signal,
        onSlow: () => {
          if (!controller.signal.aborted) {
            setState((prev) => ({ ...prev, notice: 'connecting' }));
          }
        },
      },
    )
      .then((res) => {
        if (!controller.signal.aborted) {
          setState({ data: res.data, notice: 'hidden', loading: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ data: fallback, notice: 'snapshot', loading: false });
        }
      });

    return () => controller.abort();
  }, [domain, featured, reloadTick, staticMode]);

  const retry = useCallback(() => setReloadTick((n) => n + 1), []);
  const dismissNotice = useCallback(() => setState((prev) => ({ ...prev, notice: 'hidden' })), []);

  return { ...state, retry, dismissNotice };
}

export function useNotesData(): AsyncPublicResult<NoteListItem[]> {
  const staticMode = isStaticMode();
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<{
    data: NoteListItem[];
    notice: ApiNoticeStatus;
    loading: boolean;
  }>(() => ({
    data: getBundledSnapshot().notes,
    notice: 'hidden',
    loading: !staticMode,
  }));

  useEffect(() => {
    const fallback = getBundledSnapshot().notes;
    if (staticMode) {
      setState({ data: fallback, notice: 'hidden', loading: false });
      return;
    }

    const controller = new AbortController();

    getNotes({
      signal: controller.signal,
      onSlow: () => {
        if (!controller.signal.aborted) {
          setState((prev) => ({ ...prev, notice: 'connecting' }));
        }
      },
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setState({ data: res.data, notice: 'hidden', loading: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ data: fallback, notice: 'snapshot', loading: false });
        }
      });

    return () => controller.abort();
  }, [reloadTick, staticMode]);

  const retry = useCallback(() => setReloadTick((n) => n + 1), []);
  const dismissNotice = useCallback(() => setState((prev) => ({ ...prev, notice: 'hidden' })), []);

  return { ...state, retry, dismissNotice };
}

export function usePublicSettingsData(): PublicSettings {
  const staticMode = isStaticMode();
  const [settings, setSettings] = useState<PublicSettings>(() => getBundledSnapshot().settings);

  useEffect(() => {
    if (staticMode) {
      setSettings(getBundledSnapshot().settings);
      return;
    }

    const controller = new AbortController();

    getPublicSettings({ signal: controller.signal, retryDelaysMs: [2_000] })
      .then((res) => {
        if (!controller.signal.aborted) {
          setSettings(res.data);
        }
      })
      .catch(() => {
        // Keep bundled settings fallback silently on cold start failure.
      });

    return () => controller.abort();
  }, [staticMode]);

  return settings;
}
