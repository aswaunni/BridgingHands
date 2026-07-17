
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAppContext } from '@/context/app-context';
import {
  CURRENT_USER_ID,
  isCurrentUserId,
} from '@/lib/current-user';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRequests } from '@/hooks/use-requests';
import { useUsers } from '@/hooks/use-users';

const SYSTEM_NOTE_PREFIX = '[SYSTEM] ';

export function ChatView() {
  const { requests } = useRequests();
  const { findUserById } = useUsers();
  const {
    closePanel,
    activeConversation,
    activeConversationId,
    showInbox,
    messages,
    sendMessage,
    markConversationRead,
  } = useAppContext();

  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversationMessages = useMemo(() => {
    if (!activeConversationId) return [];
    return messages
      .filter((m) => m.conversationId === activeConversationId)
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
  }, [activeConversationId, messages]);

  useEffect(() => {
    if (activeConversationId) {
      markConversationRead(activeConversationId);
    }
  }, [activeConversationId, markConversationRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !activeConversationId) return;

    sendMessage(activeConversationId, newMessage.trim());
    setNewMessage('');
  };

  const otherParticipant = activeConversation
    ? findUserById(
        activeConversation.participantIds.find((id) => !isCurrentUserId(id))
      )
    : undefined;

  const request = activeConversation
    ? requests.find((r) => r.id === activeConversation.requestId)
    : undefined;

  if (!activeConversation || !otherParticipant || !request) {
    return (
        <div className="flex flex-1 items-center justify-center p-4">
          <p className="text-muted-foreground">
            Could not load conversation.
          </p>
        </div>
      )
  }

  return (
    <>
      <SheetHeader className="border-b p-4">
        <SheetTitle className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className='-ml-2' onClick={showInbox}>
            <ArrowLeft />
          </Button>
          <Link
            href={`/profile/${otherParticipant.id}`}
            onClick={closePanel}
          >
            <Avatar>
              <AvatarImage
                src={otherParticipant.profilePictureUrl}
                alt={otherParticipant.name}
                data-ai-hint="person portrait"
              />
              <AvatarFallback>
                {otherParticipant.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div>
            <Link
              href={`/profile/${otherParticipant.id}`}
              onClick={closePanel}
              className="hover:underline"
            >
              <p className="font-semibold">{otherParticipant.name}</p>
            </Link>
            <p className="line-clamp-1 text-sm text-muted-foreground">
              Re: {request.title}
            </p>
          </div>
        </SheetTitle>
      </SheetHeader>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex flex-col gap-4">
          {conversationMessages.map((message, index) => {
            const isSystemMessage =
              message.senderId === 'system' ||
              message.text.startsWith(SYSTEM_NOTE_PREFIX);
            const isCurrentUser =
              !isSystemMessage && isCurrentUserId(message.senderId);
            const showAvatar =
              index === conversationMessages.length - 1 ||
              conversationMessages[index + 1]?.senderId !== message.senderId;

            if (isSystemMessage) {
              return (
                <div key={message.id} className="flex justify-center">
                  <p className="text-center text-xs italic text-muted-foreground">
                    {message.text.startsWith(SYSTEM_NOTE_PREFIX)
                      ? message.text.slice(SYSTEM_NOTE_PREFIX.length)
                      : message.text}
                  </p>
                </div>
              );
            }

            return (
              <div
                key={message.id}
                className={cn(
                  'flex items-end gap-3',
                  isCurrentUser ? 'justify-end' : 'justify-start'
                )}
              >
                {!isCurrentUser && (
                  <Avatar
                    className={cn('h-8 w-8', !showAvatar && 'invisible')}
                  >
                    <AvatarImage src={otherParticipant.profilePictureUrl} />
                    <AvatarFallback>
                      {otherParticipant.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-[75%] rounded-lg px-4 py-2',
                    isCurrentUser
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <p className="text-sm">{message.text}</p>
                  <p
                    className={cn(
                      'mt-1 text-xs',
                      isCurrentUser
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground'
                    )}
                  >
                    {format(new Date(message.timestamp), 'h:mm a')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t p-4">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center gap-2"
        >
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            autoComplete="off"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!newMessage.trim()}
          >
            <Send />
          </Button>
        </form>
      </div>
    </>
  );
}
