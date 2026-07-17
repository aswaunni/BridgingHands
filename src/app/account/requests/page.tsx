
'use client';

import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { isCurrentUserId } from '@/lib/current-user';
import Link from 'next/link';
import { PlusCircle, Users } from 'lucide-react';
import { RequestCard } from '@/components/requests/request-card';
import type { HelpRequest } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { useState, useMemo, Suspense } from 'react';
import { RequestDetailDialog } from '@/components/requests/request-detail-dialog';
import { useSearchParams, useRouter } from 'next/navigation';
import { useRequests } from '@/hooks/use-requests';
import { useAppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';
import { EditRequestDialog } from '@/components/requests/edit-request-dialog';
import { CURRENT_USER_ID } from '@/lib/current-user';


function MyRequestsContent() {
  const { toast } = useToast();
  const { interests } = useAppContext();
  const { requests, isLoading, error, reload } = useRequests();
  const myRequests = requests.filter((req) => isCurrentUserId(req.createdBy));

  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedRequestId = useMemo(() => searchParams.get('requestId'), [searchParams]);

  const selectedRequest = useMemo(() => {
    return myRequests.find((r) => r.id === selectedRequestId) || null;
  }, [myRequests, selectedRequestId]);

  const [editingRequest, setEditingRequest] = useState<HelpRequest | null>(null);


  const handleOpenRequest = (requestId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('requestId', requestId);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleCloseRequest = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('requestId');
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const getInterestCount = (requestId: string) => {
    return interests.filter((i) => i.requestId === requestId).length;
  };

  const handleOpenEditDialog = (
    event: React.MouseEvent,
    request: HelpRequest
  ) => {
    event.stopPropagation();
    setEditingRequest(request);
  };

  const handleSaveRequest = async (
    requestId: string,
    values: {
      title: string;
      description: string;
      category: HelpRequest['category'];
      location: string;
      date: Date;
    }
  ) => {
    const response = await fetch(`/api/requests/${requestId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: values.title,
        description: values.description,
        category: values.category,
        location: values.location,
        date: values.date.toISOString(),
        userId: CURRENT_USER_ID,
      }),
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const payload = (await response.json()) as {
          error?: string;
          details?: unknown;
        };
        detail = payload.error ?? detail;
      } catch {
        // Keep fallback detail when response is not JSON.
      }
      throw new Error(detail);
    }

    await reload();
    toast({
      title: 'Request updated',
      description: 'Your request changes were saved.',
    });
  };

  const handleDeleteRequest = async (requestId: string) => {
    const response = await fetch(`/api/requests/${requestId}`, {
      method: 'DELETE',
      headers: {
        'x-user-id': CURRENT_USER_ID,
      },
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const payload = (await response.json()) as {
          error?: string;
          details?: unknown;
        };
        detail = payload.error ?? detail;
      } catch {
        // Keep fallback detail when response is not JSON.
      }
      throw new Error(detail);
    }

    if (selectedRequestId === requestId) {
      handleCloseRequest();
    }

    await reload();
    toast({
      title: 'Request deleted',
      description: 'Your request has been removed.',
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="font-headline text-3xl font-bold tracking-tight">
                My Requests
              </h1>
              <p className="text-muted-foreground">
                Manage all the requests you have created.
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard?create=true">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Request
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {myRequests.map((request: HelpRequest) => {
              const interestCount = getInterestCount(request.id);
              const displayStatus =
                request.status === 'accepted' ? 'open' : request.status;
              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  onClick={() => handleOpenRequest(request.id)}
                  statusContent={
                    <div className="flex w-full items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>
                          {interestCount} interest
                          {interestCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <Badge
                        variant={
                          displayStatus === 'open'
                            ? 'secondary'
                            : displayStatus === 'completed'
                              ? 'default'
                              : 'destructive'
                        }
                        className="capitalize"
                      >
                        {displayStatus}
                      </Badge>
                    </div>
                  }
                  actionContent={
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={(event) => handleOpenEditDialog(event, request)}
                      >
                        Edit Request
                      </Button>
                    </div>
                  }
                />
              );
            })}
          </div>

          {isLoading && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-muted-foreground">Loading your requests...</p>
            </div>
          )}

          {error && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-destructive">
                Could not load requests from backend API: {error}
              </p>
            </div>
          )}

          {!isLoading && !error && myRequests.length === 0 && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-muted-foreground">
                You haven't created any requests yet.
              </p>
            </div>
          )}
        </div>
        <RequestDetailDialog
          request={selectedRequest}
          onOpenChange={(open) => {
            if (!open) {
              handleCloseRequest();
            }
          }}
          onEditRequest={(request) => {
            handleCloseRequest();
            setEditingRequest(request);
          }}
        />
        <EditRequestDialog
          isOpen={!!editingRequest}
          onOpenChange={(open) => {
            if (!open) {
              setEditingRequest(null);
            }
          }}
          request={editingRequest}
          onSave={handleSaveRequest}
          onDelete={handleDeleteRequest}
        />
      </main>
    </div>
  );
}

export default function MyRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <MyRequestsContent />
    </Suspense>
  );
}

