'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Rating } from '@/lib/types';

type RatingsResponse = {
  ratings: Array<{
    id: string;
    fromUserId: string;
    toUserId: string;
    requestId: string;
    rating: number;
    comment?: string;
    timestamp: string;
  }>;
};

export function useRatings(toUserId?: string) {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const query = toUserId
        ? `?toUserId=${encodeURIComponent(toUserId)}`
        : '';
      const response = await fetch(`/api/ratings${query}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as RatingsResponse;
      setRatings(data.ratings);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load ratings from the API.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [toUserId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    ratings,
    isLoading,
    error,
    reload,
  };
}
