'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAppContext } from '@/context/app-context';
import { ChatView } from './chat-view';
import { InboxView } from './inbox-view';


export function ChatPanel() {
  const {
    isPanelOpen,
    closePanel,
    panelView,
  } = useAppContext();


  return (
    <Sheet open={isPanelOpen} onOpenChange={(open) => !open && closePanel()}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="sr-only">
          <SheetTitle>Messages</SheetTitle>
        </SheetHeader>
        {panelView === 'inbox' && <InboxView />}
        {panelView === 'chat' && <ChatView />}
      </SheetContent>
    </Sheet>
  );
}
