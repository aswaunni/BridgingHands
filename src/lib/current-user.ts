export const CURRENT_USER_ID =
  process.env.NEXT_PUBLIC_CURRENT_USER_ID ?? 'user1';

const CURRENT_USER_ALIASES = [CURRENT_USER_ID, 'user_1'];

export function normalizeUserId(userId?: string | null): string {
  if (!userId) return '';
  return userId.trim().toLowerCase().replaceAll('_', '');
}

export function isCurrentUserId(userId?: string | null): boolean {
  const normalized = normalizeUserId(userId);
  return CURRENT_USER_ALIASES.some(
    (id) => normalizeUserId(id) === normalized
  );
}
