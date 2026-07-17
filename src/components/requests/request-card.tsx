
'use client';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { HelpRequest, User } from '@/lib/types';
import { MapPin, Tag } from 'lucide-react';

interface RequestCardProps {
  request: HelpRequest;
  user?: User;
  statusContent?: React.ReactNode;
  actionContent?: React.ReactNode;
  onClick?: () => void;
}

export function RequestCard({
  request,
  user,
  statusContent,
  actionContent,
  onClick,
}: RequestCardProps) {
  return (
    <Card
      onClick={onClick}
      className={`flex flex-col transition-all duration-200 hover:border-primary hover:shadow-lg ${onClick ? 'cursor-pointer' : ''}`}
    >
      <CardHeader>
        <CardTitle className="line-clamp-2 min-h-[2.5rem] text-base leading-tight">
          {request.title}
        </CardTitle>
        <div className="flex flex-col gap-2 pt-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            <Badge variant="secondary">{request.category}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{request.location.address}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pb-4 text-sm text-muted-foreground">
        <p className="line-clamp-3">{request.description}</p>
      </CardContent>
      <CardFooter className="min-h-[4rem] flex-col items-start gap-4 pt-0">
        <div className="flex w-full items-center justify-between pt-2 text-xs">
          {user && (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage
                  src={user.profilePictureUrl}
                  data-ai-hint="person portrait"
                />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="font-medium text-muted-foreground">
                {user.name}
              </span>
            </div>
          )}
          {statusContent && <div className="flex-1">{statusContent}</div>}
        </div>
        {actionContent && <div className="w-full">{actionContent}</div>}
      </CardFooter>
    </Card>
  );
}
