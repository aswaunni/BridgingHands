'use client';

import { useCallback, useEffect, useState } from 'react';
import type { HelpRequest } from '@/lib/types';

type RequestsResponse = {
  requests: HelpRequest[];
};

export function useRequests() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/requests', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as RequestsResponse;
      setRequests(data.requests);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load requests from the local API.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    requests,
    isLoading,
    error,
    reload,
  };
}
