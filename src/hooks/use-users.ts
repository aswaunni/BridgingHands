'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@/lib/types';

type UsersResponse = {
  users: User[];
};

function normalizeUserId(userId?: string | null): string {
  if (!userId) return '';
  return userId.trim().toLowerCase().replaceAll('_', '');
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/users', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as UsersResponse;
      setUsers(data.users);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load users from the API.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const usersByNormalizedId = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((user) => {
      map.set(normalizeUserId(user.id), user);
    });
    return map;
  }, [users]);

  const findUserById = useCallback(
    (userId?: string | null) => usersByNormalizedId.get(normalizeUserId(userId)),
    [usersByNormalizedId]
  );

  return {
    users,
    isLoading,
    error,
    reload,
    findUserById,
  };
}
