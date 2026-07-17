'use client';

import { useMemo } from 'react';
import { CURRENT_USER_ID } from '@/lib/current-user';
import { useUsers } from '@/hooks/use-users';

export function useCurrentUser() {
  const { users, isLoading, error, findUserById } = useUsers();
  const user = useMemo(() => findUserById(CURRENT_USER_ID), [findUserById]);

  return {
    currentUserId: CURRENT_USER_ID,
    currentUser: user,
    users,
    findUserById,
    isLoading,
    error,
  };
}
