
'use client';

import Header from '@/components/layout/header';
import { isCurrentUserId } from '@/lib/current-user';
import { RequestCard } from '@/components/requests/request-card';
import type { HelpRequest, Interest } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, Heart } from 'lucide-react';
import { useState, useMemo, Suspense } from 'react';
import { RequestDetailDialog } from '@/components/requests/request-detail-dialog';
import { useToast } from '@/hooks/use-toast';
import { InterestDialog } from '@/components/requests/interest-dialog';
import { useAppContext } from '@/context/app-context';
import { useSearchParams, useRouter } from 'next/navigation';
import { useRequests } from '@/hooks/use-requests';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useUsers } from '@/hooks/use-users';

function MyInterestsContent() {
  const { toast } = useToast();
  const { interests, setInterests, openChat } = useAppContext();
  const { currentUserId } = useCurrentUser();
  const { findUserById } = useUsers();
  const { requests, isLoading, error } = useRequests();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isInterestDialogOpen, setIsInterestDialogOpen] = useState(false);
  const [requestForInterest, setRequestForInterest] =
    useState<HelpRequest | null>(null);

  const interestedRequestIds = useMemo(
    () =>
      interests
        .filter((interest) => isCurrentUserId(interest.userId))
        .map((interest) => interest.requestId),
    [interests]
  );

  const displayedRequests = useMemo(
    () => requests.filter((req) => interestedRequestIds.includes(req.id)),
    [requests, interestedRequestIds]
  );

  const selectedRequestId = useMemo(() => searchParams.get('requestId'), [searchParams]);

  const selectedRequest = useMemo(() => {
    return displayedRequests.find((r) => r.id === selectedRequestId) || null;
  }, [displayedRequests, selectedRequestId]);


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


  const handleWithdrawInterest = (requestId: string) => {
    const request = displayedRequests.find((r) => r.id === requestId);
    setInterests((prev) =>
      prev.filter(
        (i) => !(i.userId === currentUserId && i.requestId === requestId)
      )
    );
    setIsInterestDialogOpen(false);
    if (request) {
      toast({
        title: 'Interest Withdrawn',
        description: `You have withdrawn your interest from "${request.title}".`,
      });
    }
  };

  const handleSaveInterest = (requestId: string, note: string) => {
    const existingInterestIndex = interests.findIndex(
      (i) =>
        isCurrentUserId(i.userId) && i.requestId === requestId
    );

    if (existingInterestIndex > -1) {
      setInterests((prev) =>
        prev.map((i, index) =>
          index === existingInterestIndex ? { ...i, note } : i
        )
      );
      toast({
        title: 'Interest Updated',
        description: 'Your note has been saved.',
      });
    }
    // This page only shows requests you are already interested in, so no "create" logic needed.
    setIsInterestDialogOpen(false);
  };

  const handleOpenInterestDialog = (
    e: React.MouseEvent,
    request: HelpRequest
  ) => {
    e.stopPropagation();
    setRequestForInterest(request);
    setIsInterestDialogOpen(true);
  };

  const handleChat = (e: React.MouseEvent, request: HelpRequest) => {
    e.stopPropagation();
    const interest = interests.find(
      (i) => i.requestId === request.id && isCurrentUserId(i.userId)
    );
    openChat(request.createdBy, request.id, interest?.note, interest?.userId);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="space-y-1">
            <h1 className="font-headline text-3xl font-bold tracking-tight">
              My Interests
            </h1>
            <p className="text-muted-foreground">
              These are the requests you've expressed interest in.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayedRequests.map((request: HelpRequest) => {
              const user = findUserById(request.createdBy);
              const interest = interests.find(
                (i) =>
                  i.userId === currentUserId && i.requestId === request.id
              );
              const isAcceptedHelper = interest?.status === 'accepted';

              let actionContent: React.ReactNode = null;
              if (isAcceptedHelper) {
                actionContent = (
                  <Button className="mt-4 w-full" onClick={(e) => handleChat(e, request)}>
                    <MessageSquare />
                    Chat with Requester
                  </Button>
                );
              } else {
                actionContent = (
                  <Button
                    variant="secondary"
                    className="mt-4 w-full"
                    onClick={(e) => handleOpenInterestDialog(e, request)}
                  >
                    <Heart />
                    Edit Interest
                  </Button>
                );
              }

              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  user={user}
                  onClick={() => handleOpenRequest(request.id)}
                  statusContent={
                    <div className="flex w-full items-center justify-end">
                      <Badge
                        variant={
                          isAcceptedHelper
                            ? 'default'
                            : request.status === 'open'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className="capitalize"
                      >
                        {isAcceptedHelper ? 'Accepted' : interest?.status ?? 'Pending'}
                      </Badge>
                    </div>
                  }
                  actionContent={actionContent}
                />
              );
            })}
          </div>

          {isLoading && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-muted-foreground">Loading your interests...</p>
            </div>
          )}

          {error && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-destructive">
                Could not load requests from backend API: {error}
              </p>
            </div>
          )}

          {!isLoading && !error && displayedRequests.length === 0 && (
            <div className="mt-8 rounded-lg border py-16 text-center">
              <p className="text-muted-foreground">
                You haven't expressed interest in any requests yet.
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
        />
        {requestForInterest && (
          <InterestDialog
            isOpen={isInterestDialogOpen}
            onOpenChange={setIsInterestDialogOpen}
            request={requestForInterest}
            interest={interests.find(
              (i) =>
                i.userId === currentUserId &&
                i.requestId === requestForInterest.id
            )}
            onSaveInterest={handleSaveInterest}
            onWithdrawInterest={handleWithdrawInterest}
            onAcceptInterest={() => {}}
            onChat={() => {}}
          />
        )}
      </main>
    </div>
  );
}

export default function MyInterestsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <MyInterestsContent />
    </Suspense>
  );
}
