
'use client';

import ProfileView from '@/components/profile/profile-view';
import { isCurrentUserId } from '@/lib/current-user';
import { useParams } from 'next/navigation';
import { useMemo } from 'react';

export default function UserProfilePage() {
  const params = useParams();
  const userId = useMemo(() => {
    if (typeof params.userId === 'string') {
      return params.userId;
    }
    return '';
  }, [params]);

  const isCurrentUser = isCurrentUserId(userId);

  if (!userId) {
    // You might want to render a loading state or a not found page here
    return null; 
  }

  return <ProfileView userId={userId} isCurrentUser={isCurrentUser} />;
}
