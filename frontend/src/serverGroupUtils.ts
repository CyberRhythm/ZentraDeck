import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'zentradeck.collapsedServerGroups.v1';
const SYNC_EVENT = 'zentradeck:collapsed-groups-sync';

export interface ServerGroupBucket<T> {
  key: string;
  label: string;
  items: T[];
}

export function groupServersByName<T extends { group?: string }>(
  servers: T[],
  ungroupedLabel: string
): ServerGroupBucket<T>[] {
  const map = new Map<string, ServerGroupBucket<T>>();
  for (const srv of servers) {
    const raw = (srv.group || '').trim();
    const key = raw ? raw.toLowerCase() : '__ungrouped__';
    const label = raw || ungroupedLabel;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = { key, label, items: [] };
      map.set(key, bucket);
    }
    bucket.items.push(srv);
  }

  const buckets = Array.from(map.values());
  buckets.sort((a, b) => {
    if (a.key === '__ungrouped__') return 1;
    if (b.key === '__ungrouped__') return -1;
    return a.label.localeCompare(b.label);
  });
  return buckets;
}

function readCollapsedMap(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function useCollapsedServerGroups() {
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>(() => readCollapsedMap());

  useEffect(() => {
    const onSync = () => setCollapsedMap(readCollapsedMap());
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const toggleGroup = useCallback((groupKey: string) => {
    setCollapsedMap((prev) => {
      const next = { ...prev, [groupKey]: !prev[groupKey] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      window.dispatchEvent(new Event(SYNC_EVENT));
      return next;
    });
  }, []);

  const isCollapsed = useCallback(
    (groupKey: string) => Boolean(collapsedMap[groupKey]),
    [collapsedMap]
  );

  return { collapsedMap, isCollapsed, toggleGroup };
}