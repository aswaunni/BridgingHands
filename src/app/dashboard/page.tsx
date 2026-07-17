'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { RequestCard } from '@/components/requests/request-card';
import { RequestFilters } from '@/components/requests/request-filters';
import { isCurrentUserId } from '@/lib/current-user';
import type { HelpRequest } from '@/lib/types';
import Header from '@/components/layout/header';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CreateRequestForm } from '@/components/requests/create-request-form';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { RequestDetailDialog } from '@/components/requests/request-detail-dialog';
import { useAppContext } from '@/context/app-context';
import { Heart } from 'lucide-react';
import { useRequests } from '@/hooks/use-requests';
import { useUsers } from '@/hooks/use-users';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { interests } = useAppContext();
  const { findUserById } = useUsers();
  const { requests, isLoading, error, reload } = useRequests();
  // Filter out own requests from the dashboard
  const openRequests = requests.filter(
    (req) => req.status === 'open' && !isCurrentUserId(req.createdBy)
  );
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(
    searchParams.get('create') === 'true'
  );

  const selectedRequestId = useMemo(() => searchParams.get('requestId'), [searchParams]);

  const selectedRequest = useMemo(() => {
    return openRequests.find((r) => r.id === selectedRequestId) || null;
  }, [openRequests, selectedRequestId]);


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
  
  const isInterested = (requestId: string) => {
    return interests.some(
      (i) => i.requestId === requestId && isCurrentUserId(i.userId)
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="space-y-1">
              <h1 className="font-headline text-3xl font-bold tracking-tight">
                Community Requests
              </h1>
              <p className="text-muted-foreground">
                Browse and respond to help requests from your neighbors.
              </p>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Request
            </Button>
          </div>

          <RequestFilters />

          <div className="mt-8 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {isLoading && (
              <div className="col-span-full py-10 text-center text-muted-foreground">
                Loading requests...
              </div>
            )}
            {error && (
              <div className="col-span-full py-10 text-center text-destructive">
                Could not load requests from backend API: {error}
              </div>
            )}
            {openRequests.map((request: HelpRequest) => {
              const user = findUserById(request.createdBy);
              const interested = isInterested(request.id);
              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  user={user}
                  onClick={() => handleOpenRequest(request.id)}
                  actionContent={
                    interested ? (
                      <div className="mt-4 flex w-full items-center justify-end text-xs font-semibold text-primary">
                        <Heart className="mr-2 h-4 w-4 fill-primary" />
                        INTEREST EXPRESSED
                      </div>
                    ) : null
                  }
                />
              );
            })}
          </div>
          {!isLoading && !error && openRequests.length === 0 && (
            <div className="col-span-full py-16 text-center">
              <p className="text-muted-foreground">
                No open requests match your filters.
              </p>
            </div>
          )}
        </div>

        {/* Create Request Dialog */}
        <Dialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        >
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="font-headline text-3xl font-bold tracking-tight">
                Create a New Request
              </DialogTitle>
            </DialogHeader>
            <CreateRequestForm
              onSubmitted={async () => {
                setIsCreateDialogOpen(false);
                await reload();
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Request Detail Dialog */}
        <RequestDetailDialog
          request={selectedRequest}
          onOpenChange={(open) => {
            if (!open) {
              handleCloseRequest();
            }
          }}
        />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
