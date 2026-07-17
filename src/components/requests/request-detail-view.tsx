
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  isCurrentUserId,
  CURRENT_USER_ID,
  normalizeUserId,
} from '@/lib/current-user';
import {
  Calendar,
  Heart,
  MapPin,
  Star,
  Users,
  Award,
  Tag,
  MessageSquare,
  XCircle,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { HelpRequest, User, Interest } from '@/lib/types';
import { InterestDialog } from './interest-dialog';
import { useAppContext } from '@/context/app-context';
import Link from 'next/link';
import { useUsers } from '@/hooks/use-users';

interface RequestDetailViewProps {
  request: HelpRequest;
  onEditRequest?: (request: HelpRequest) => void;
}

export function RequestDetailView({ request, onEditRequest }: RequestDetailViewProps) {
  const { toast } = useToast();
  const { interests, setInterests, openChat, conversations, logRequestDecision } = useAppContext();
  const { findUserById } = useUsers();
  // Simulating optimistic UI updates for the request itself
  const [localRequest, setLocalRequest] = useState(request);

  const [dialogState, setDialogState] = useState<{
    open: boolean;
    isRequesterView: boolean;
    interest?: Interest;
    interestedUser?: User;
  }>({ open: false, isRequesterView: false });

  const currentUserInterest = useMemo(
    () =>
      interests.find(
        (i) => isCurrentUserId(i.userId) && i.requestId === localRequest.id
      ),
    [interests, localRequest.id]
  );

  const user = findUserById(localRequest.createdBy);

  if (!user) {
    return <div>User not found.</div>;
  }

  const isMyRequest = isCurrentUserId(localRequest.createdBy);
  const isAcceptedHelper = localRequest.acceptedResponderIds?.includes(
    CURRENT_USER_ID
  );

  const handleOpenInterestDialog = () => {
    setDialogState({
      open: true,
      isRequesterView: false,
      interest: currentUserInterest,
    });
  };

  const handleRequesterViewDialog = (interest: Interest) => {
    const interestedUser = findUserById(interest.userId);
    setDialogState({
      open: true,
      isRequesterView: true,
      interest,
      interestedUser,
    });
  };

  const handleWithdrawInterest = (requestId: string) => {
    setInterests((prev) =>
      prev.filter(
        (i) => !(isCurrentUserId(i.userId) && i.requestId === requestId)
      )
    );
    setDialogState({ open: false, isRequesterView: false });
    toast({
      title: 'Interest Withdrawn',
      description: `You have withdrawn your interest from "${localRequest.title}".`,
    });
  };

  const handleSaveInterest = (requestId: string, note: string) => {
    const existingInterestIndex = interests.findIndex(
      (i) => isCurrentUserId(i.userId) && i.requestId === requestId
    );

    if (existingInterestIndex > -1) {
      setInterests((prev) =>
        prev.map((interest, index) =>
          index === existingInterestIndex ? { ...interest, note } : interest
        )
      );
      toast({
        title: 'Interest Updated',
        description: 'Your note has been saved.',
      });
    } else {
      setInterests((prev) => [
        ...prev,
        {
          userId: CURRENT_USER_ID,
          requestId,
          status: 'pending',
          note,
        },
      ]);
      toast({
        title: 'Interest Registered!',
        description: `You've expressed interest in "${localRequest.title}".`,
      });
    }
    setDialogState({ open: false, isRequesterView: false });
  };
  
  const handleChat = (otherUserId: string) => {
    openChat(otherUserId, request.id);
  };


  const handleAcceptInterest = (responderId: string) => {
    setLocalRequest((prev) => {
      const existingResponders = prev.acceptedResponderIds || [];
      const responderAlreadyAccepted = existingResponders.some(
        (id) => normalizeUserId(id) === normalizeUserId(responderId)
      );
      return {
        ...prev,
        status: 'accepted',
        acceptedResponderIds: responderAlreadyAccepted
          ? existingResponders
          : [...existingResponders, responderId],
      };
    });
    setInterests((prev) =>
      prev.map((i) =>
        normalizeUserId(i.userId) === normalizeUserId(responderId) &&
        i.requestId === localRequest.id
          ? { ...i, status: 'accepted' }
          : i
      )
    );
    setDialogState({ open: false, isRequesterView: false });
    toast({
      title: 'Helper Accepted!',
      description: 'You can now chat with the person who offered to help.',
    });
    const interest = interests.find(
      (i) =>
        normalizeUserId(i.userId) === normalizeUserId(responderId) &&
        i.requestId === localRequest.id
    );
    openChat(responderId, request.id, interest?.note, interest?.userId);
      logRequestDecision(responderId, request.id, 'accepted');
  };

  const handleRejectInterest = (responderId: string) => {
    setLocalRequest((prev) => {
      const remainingResponders = (prev.acceptedResponderIds || []).filter(
        (id) => normalizeUserId(id) !== normalizeUserId(responderId)
      );

      return {
        ...prev,
        status: remainingResponders.length > 0 ? 'accepted' : 'open',
        acceptedResponderIds: remainingResponders,
      };
    });

    setInterests((prev) =>
      prev.map((i) =>
        normalizeUserId(i.userId) === normalizeUserId(responderId) &&
        i.requestId === localRequest.id
          ? { ...i, status: 'rejected' }
          : i
      )
    );

    setDialogState({ open: false, isRequesterView: false });
    toast({
      title: 'Interest Rejected',
      description: 'This helper has been moved back to rejected status.',
    });
    logRequestDecision(responderId, request.id, 'rejected');
  };

  const getStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating - fullStars >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    return { fullStars, halfStar, emptyStars };
  };

  const {
    fullStars: avgFull,
    halfStar: avgHalf,
    emptyStars: avgEmpty,
  } = getStars(user.averageRating);


  const interestedUsers = interests
    .filter((i) => i.requestId === localRequest.id)
    .map((interest) => {
      const interestedUser = findUserById(interest.userId);
      return interestedUser ? { ...interestedUser, interest } : null;
    })
    .filter((u): u is User & { interest: Interest } => !!u);

  let ActionButton: React.ReactNode = null;

  if (isMyRequest) {
    ActionButton = (
      <Button
        size="lg"
        className="w-full md:w-auto"
        variant="secondary"
        onClick={() => onEditRequest?.(localRequest)}
      >
        Edit Request
      </Button>
    );
  } else {
    let buttonProps = {
      variant: 'default' as 'default' | 'destructive' | 'secondary',
      disabled: false,
      onClick: handleOpenInterestDialog,
      text: 'Express Interest',
      icon: <Heart className="mr-2 h-5 w-5" />,
    };

    if (isAcceptedHelper) {
      buttonProps.onClick = () => handleChat(user.id);
      buttonProps.text = 'Chat with Requester';
      buttonProps.icon = <MessageSquare className="mr-2 h-5 w-5" />;
    } else if (currentUserInterest) {
      buttonProps.variant = 'secondary';
      buttonProps.text = 'Edit Interest';
      buttonProps.icon = <Heart className="mr-2 h-5 w-5" />;
    } else if (
      localRequest.status === 'completed' ||
      localRequest.status === 'cancelled'
    ) {
      buttonProps.disabled = true;
      buttonProps.text = 'Request Closed';
      buttonProps.icon = <XCircle className="mr-2 h-5 w-5" />;
    }

    ActionButton = (
      <Button
        size="lg"
        className="w-full md:w-auto"
        variant={buttonProps.variant}
        onClick={buttonProps.onClick}
        disabled={buttonProps.disabled}
      >
        {buttonProps.icon}
        {buttonProps.text}
      </Button>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-muted-foreground" />
            <Badge variant="secondary">{localRequest.category}</Badge>
          </div>
          <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
            {localRequest.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          <div className="space-y-6 md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{format(new Date(localRequest.date), 'PPP p')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{localRequest.location.address}</span>
                  </div>
                </div>
                <p className="leading-relaxed text-foreground/80">
                  {localRequest.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  Posted{' '}
                  {formatDistanceToNow(new Date(localRequest.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {isMyRequest ? (
              interestedUsers.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Interests ({interestedUsers.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {interestedUsers.map((interestedUser) => {
                      const hasConversation = conversations.some((conversation) => {
                        if (conversation.requestId !== localRequest.id) {
                          return false;
                        }

                        const normalizedParticipants = conversation.participantIds
                          .map((id) => normalizeUserId(id));

                        return (
                          normalizedParticipants.includes(
                            normalizeUserId(CURRENT_USER_ID)
                          ) &&
                          normalizedParticipants.includes(
                            normalizeUserId(interestedUser.id)
                          )
                        );
                      });

                      const isAccepted =
                        interestedUser.interest.status === 'accepted' ||
                        (hasConversation &&
                          interestedUser.interest.status !== 'rejected');
                      return (
                        <Card key={interestedUser.id} className="flex min-h-[124px] flex-col justify-between p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex flex-1 items-start gap-4">
                               <Link
                                href={`/profile/${interestedUser.id}`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Avatar className="h-10 w-10">
                                  <AvatarImage
                                    src={interestedUser.profilePictureUrl}
                                    data-ai-hint="person portrait"
                                  />
                                  <AvatarFallback>
                                    {interestedUser.name.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                              </Link>
                              <div className="flex-1 overflow-hidden">
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={`/profile/${interestedUser.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <p className="font-semibold hover:underline">
                                      {interestedUser.name}
                                    </p>
                                  </Link>
                                  {interestedUser.interest.note && (
                                    <MessageCircle
                                      className="h-4 w-4 cursor-pointer text-muted-foreground"
                                      onClick={() =>
                                        handleRequesterViewDialog(
                                          interestedUser.interest
                                        )
                                      }
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex gap-2">
                            {isAccepted ? (
                              <>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="w-full"
                                  onClick={() => handleChat(interestedUser.id)}
                                >
                                  <MessageSquare className="mr-2 h-4 w-4" />
                                  Chat
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="w-full"
                                  onClick={() =>
                                    handleRejectInterest(interestedUser.id)
                                  }
                                >
                                  Reject
                                </Button>
                              </>
                            ) : (
                              <Button
                                size="sm"
                                className="w-full"
                                onClick={() =>
                                  handleAcceptInterest(interestedUser.id)
                                }
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Accept Interest
                              </Button>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      No Interests Yet
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Check back later to see if anyone has expressed interest in
                      helping with your request.
                    </p>
                  </CardContent>
                </Card>
              )
            ) : (
              <Card>
                <CardHeader className="items-center text-center">
                   <Link href={`/profile/${user.id}`}>
                    <Avatar className="mb-2 h-16 w-16">
                      <AvatarImage
                        src={user.profilePictureUrl}
                        data-ai-hint="person portrait"
                      />
                      <AvatarFallback>
                        {user.name.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <Link href={`/profile/${user.id}`}>
                    <CardTitle className="hover:underline">{user.name}</CardTitle>
                  </Link>
                  <CardDescription>
                     Joined{' '}
                    {format(new Date(user.joinedDate || '2023-01-01'), 'yyyy')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm">
                   <div className="flex flex-col items-center gap-2 text-center">
                    <div className="flex items-center gap-1 text-muted-foreground">
                       <div className="flex items-center">
                          {[...Array(avgFull)].map((_, i) => (
                            <Star
                              key={`full-${i}`}
                              className="h-4 w-4 fill-yellow-400 text-yellow-400"
                            />
                          ))}
                          {avgHalf && (
                            <Star
                              key="half"
                              className="h-4 w-4 fill-yellow-400 text-yellow-400"
                              style={{
                                clipPath:
                                  'polygon(0 0, 50% 0, 50% 100%, 0 100%)',
                              }}
                            />
                          )}
                          {[...Array(avgEmpty)].map((_, i) => (
                            <Star
                              key={`empty-${i}`}
                              className="h-4 w-4 text-yellow-400"
                            />
                          ))}
                        </div>
                        <span className="font-semibold">
                          {user.averageRating.toFixed(1)} ({user.totalRatings || 0})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Award className="h-4 w-4 text-primary" />
                        <span>{user.totalTasksCompleted} tasks</span>
                      </div>
                    </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {ActionButton}
      </div>
      <InterestDialog
        isOpen={dialogState.open}
        onOpenChange={(open) => setDialogState({ ...dialogState, open })}
        isRequesterView={dialogState.isRequesterView}
        request={localRequest}
        interest={dialogState.interest}
        interestedUser={dialogState.interestedUser}
        onSaveInterest={handleSaveInterest}
        onWithdrawInterest={handleWithdrawInterest}
        onAcceptInterest={handleAcceptInterest}
        onRejectInterest={handleRejectInterest}
      />
    </>
  );
}
