
'use client';

import {
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  CURRENT_USER_ID,
  isCurrentUserId,
} from '@/lib/current-user';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { useMemo } from 'react';
import { useAppContext } from '@/context/app-context';
import { useRequests } from '@/hooks/use-requests';
import { useUsers } from '@/hooks/use-users';

const SYSTEM_NOTE_PREFIX = '[SYSTEM] ';

export function InboxView() {
  const { openChat, conversations } = useAppContext();
  const { requests } = useRequests();
  const { findUserById } = useUsers();
  const currentUser = findUserById(CURRENT_USER_ID);

  const myConversations = conversations.filter((c) =>
    c.participantIds.some((id) => isCurrentUserId(id))
  );

  const requestById = useMemo(
    () => new Map(requests.map((request) => [request.id, request])),
    [requests]
  );

  const requestConversations = myConversations.filter((conversation) => {
    const request = requestById.get(conversation.requestId);
    return request ? isCurrentUserId(request.createdBy) : false;
  });

  const interestConversations = myConversations.filter((conversation) => {
    const request = requestById.get(conversation.requestId);
    return request ? !isCurrentUserId(request.createdBy) : false;
  });

  if (!currentUser) return null;

  const renderConversationList = (
    conversationList: typeof myConversations,
    emptyMessage: string
  ) => {
    if (conversationList.length === 0) {
      return (
        <div className="mt-8 rounded-lg py-16 text-center">
          <p className="text-muted-foreground">{emptyMessage}</p>
        </div>
      );
    }

    return conversationList.map((convo) => {
      const otherParticipantId = convo.participantIds.find(
        (id) => !isCurrentUserId(id)
      );
      const otherParticipant = findUserById(otherParticipantId);
      const request = requestById.get(convo.requestId);

      if (!otherParticipant || !request) return null;

      const isUnread =
        convo.lastMessage?.senderId !== currentUser.id && !convo.lastMessage?.read;
      const isSystemPreview =
        !!convo.lastMessage &&
        convo.lastMessage.text.startsWith(SYSTEM_NOTE_PREFIX);

      return (
        <div
          key={convo.id}
          onClick={() => openChat(otherParticipant.id, request.id)}
          className="block cursor-pointer"
        >
          <Card
            className={`p-4 transition-all hover:border-primary/50 hover:bg-muted/50 ${
              isUnread ? 'border-primary/80 bg-primary/5' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-1 items-start gap-4">
                <Avatar className="h-12 w-12 border">
                  <AvatarImage
                    src={otherParticipant.profilePictureUrl}
                    alt={otherParticipant.name}
                    data-ai-hint="person portrait"
                  />
                  <AvatarFallback>{otherParticipant.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-grow overflow-hidden">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold">{otherParticipant.name}</p>
                    {isUnread && (
                      <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="line-clamp-1 text-sm text-muted-foreground">
                    Re: {request.title}
                  </p>
                  {convo.lastMessage && (
                    <p
                      className={`mt-1 line-clamp-1 text-sm ${
                        isUnread ? 'font-bold text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {convo.lastMessage.senderId === currentUser.id &&
                        !isSystemPreview &&
                        'You: '}
                      {isSystemPreview
                        ? convo.lastMessage.text.slice(SYSTEM_NOTE_PREFIX.length)
                        : convo.lastMessage.text}
                    </p>
                  )}
                </div>
              </div>
              {convo.lastMessage && (
                <div className="ml-2 text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(convo.lastMessage.timestamp), {
                    addSuffix: true,
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>
      );
    });
  };

  return (
    <>
      <SheetHeader className="space-y-0 border-b px-4 pb-1 pt-3">
        <SheetTitle className="flex items-center gap-3">
          Inbox
        </SheetTitle>
      </SheetHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pb-4 pt-0">
          <Tabs defaultValue="request-chats" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="request-chats">My Requests</TabsTrigger>
              <TabsTrigger value="interest-chats">My Interests</TabsTrigger>
            </TabsList>
            <TabsContent value="request-chats" className="mt-0 space-y-2">
              {renderConversationList(
                requestConversations,
                'No chats yet for requests you created.'
              )}
            </TabsContent>
            <TabsContent value="interest-chats" className="mt-0 space-y-2">
              {renderConversationList(
                interestConversations,
                'No chats yet for requests you are helping with.'
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
