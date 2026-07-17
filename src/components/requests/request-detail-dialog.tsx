'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { HelpRequest } from '@/lib/types';
import { RequestDetailView } from './request-detail-view';

interface RequestDetailDialogProps {
  request: HelpRequest | null;
  onOpenChange: (open: boolean) => void;
  onEditRequest?: (request: HelpRequest) => void;
}

export function RequestDetailDialog({
  request,
  onOpenChange,
  onEditRequest,
}: RequestDetailDialogProps) {
  if (!request) {
    return null;
  }

  return (
    <Dialog open={!!request} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          {/* The title is inside the RequestDetailView for better layout control */}
          {/* We add a screen-reader-only title here to satisfy accessibility requirements. */}
          <DialogTitle className="sr-only">{request.title}</DialogTitle>
        </DialogHeader>
        <RequestDetailView
          request={request}
          onEditRequest={onEditRequest}
        />
      </DialogContent>
    </Dialog>
  );
}
