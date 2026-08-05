const ADMIN_UIDS = new Set([
  'KIdKlLAmMCSsDjrMRdGbVlcymRZ2',
  'D1AQB8Hjmzf3ZUVxtdvwSueVhKf1',
]);

export function isAdminUid(uid?: string | null): boolean {
  return Boolean(uid && ADMIN_UIDS.has(uid));
}
