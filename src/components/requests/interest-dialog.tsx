
'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useState, useEffect } from 'react';
import type { HelpRequest, Interest, User } from '@/lib/types';
import { MessageSquare } from 'lucide-react';
import { useAppContext } from '@/context/app-context';


interface InterestDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  request: HelpRequest;
  interest?: Interest;
  interestedUser?: User;
  isRequesterView?: boolean;
  onSaveInterest: (requestId: string, note: string) => void;
  onWithdrawInterest: (requestId: string) => void;
  onAcceptInterest: (userId: string) => void;
  onRejectInterest?: (userId: string) => void;
  onChat?: (otherUserId: string, requestId: string) => void;
}

export function InterestDialog({
  isOpen,
  onOpenChange,
  request,
  interest,
  interestedUser,
  isRequesterView = false,
  onSaveInterest,
  onWithdrawInterest,
  onAcceptInterest,
  onRejectInterest,
  onChat,
}: InterestDialogProps) {
  const [note, setNote] = useState('');
  const { openChat } = useAppContext();

  useEffect(() => {
    if (interest?.note) {
      setNote(interest.note);
    } else {
      setNote('');
    }
  }, [interest]);

  const handleSubmit = () => {
    onSaveInterest(request.id, note);
  };

  const handleWithdraw = () => {
    onWithdrawInterest(request.id);
  };
  
  const handleAccept = () => {
    if (interestedUser) {
        onAcceptInterest(interestedUser.id);
    }
  }

  const handleReject = () => {
    if (interestedUser && onRejectInterest) {
      onRejectInterest(interestedUser.id);
    }
  }
  
  const handleChat = () => {
    if (interestedUser) {
        onOpenChange(false);
        const noteAuthorId = interest?.userId;
        openChat(interestedUser.id, request.id, interest?.note, noteAuthorId);
    }
  }

  const isAccepted = interest?.status === 'accepted';

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        {isRequesterView && interestedUser ? (
          <>
            <DialogHeader>
              <DialogTitle>Note from {interestedUser.name.split(' ')[0]}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
               <div>
                 <p className="text-sm text-muted-foreground mt-1 italic">
                    {interest?.note || "No note provided."}
                </p>
               </div>
            </div>
            <DialogFooter>
                {isAccepted ? (
                    <>
                      <Button onClick={handleChat} className='w-full'>
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Chat
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleReject}
                        className='w-full'
                      >
                        Reject
                      </Button>
                    </>
                ) : (
                    <Button onClick={handleAccept} className='w-full'>Accept Interest</Button>
                )}
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                {interest ? 'Edit Interest' : 'Express Interest'}
              </DialogTitle>
              <DialogDescription>
                Let {interest ? 'them know if anything has changed.' : `the requester know why you're a good fit.`}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="note" className="text-right">
                  Note
                </Label>
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="col-span-3"
                  placeholder="Add an optional note... (e.g., I have a truck and can help move heavy items)"
                />
              </div>
            </div>
            <DialogFooter>
              {interest && (
                <Button variant="destructive" onClick={handleWithdraw}>
                  Withdraw Interest
                </Button>
              )}
              <Button type="submit" onClick={handleSubmit}>
                {interest ? 'Save Changes' : 'Submit Interest'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
