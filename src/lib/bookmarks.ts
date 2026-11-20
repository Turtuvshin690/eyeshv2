export const BOOKMARKS_CHANGED = 'eyesh:bookmarks-changed';
export const bookmarkKey = (userId: string | null) => `eyesh:bookmarks:v1:${userId ?? 'guest'}`;

export function bookmarkSubject(id: string): string | null {
  return /^([a-z]+(?:-[a-z]+)*?)-[a-d]?[1-9]\d{0,3}$/.exec(id)?.[1] ?? null;
}

function normalizeIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 1000) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && bookmarkSubject(id) !== null))];
}

export function parseBookmarks(raw: string | null): string[] {
  try {
    const value = JSON.parse(raw ?? 'null');
    return value?.version === 1 ? normalizeIds(value.ids) : [];
  } catch { return []; }
}

export function readBookmarks(userId: string | null): { ids: string[]; available: boolean } {
  let legacyIds: string[] = [];
  try {
    const raw = localStorage.getItem(bookmarkKey(userId));
    if (raw !== null) return { ids: parseBookmarks(raw), available: true };

    // The original star button used one device-wide array. Claim it once for
    // the first active profile, only removing the old key after the copy succeeds.
    try { legacyIds = normalizeIds(JSON.parse(localStorage.getItem('bookmarks') ?? 'null')); } catch {}
    if (legacyIds.length) {
      localStorage.setItem(bookmarkKey(userId), JSON.stringify({ version: 1, ids: legacyIds }));
      localStorage.removeItem('bookmarks');
    }
    return { ids: legacyIds, available: true };
  } catch { return { ids: legacyIds, available: false }; }
}

/** Omit `saved` to toggle; pass false to remove without affecting other ids. */
export function changeBookmark(userId: string | null, questionId: string, saved?: boolean): boolean {
  if (bookmarkSubject(questionId) === null) return false;
  const current = readBookmarks(userId);
  if (!current.available) return false;
  const ids = new Set(current.ids);
  if (saved ?? !ids.has(questionId)) ids.add(questionId);
  else ids.delete(questionId);
  if (ids.size > 1000) return false;
  try {
    localStorage.setItem(bookmarkKey(userId), JSON.stringify({ version: 1, ids: [...ids] }));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(BOOKMARKS_CHANGED));
    return true;
  } catch { return false; }
}
