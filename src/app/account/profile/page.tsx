'use client';

import {
  CURRENT_USER_ID,
} from '@/lib/current-user';
import ProfileView from '@/components/profile/profile-view';

export default function ProfilePage() {
  return <ProfileView userId={CURRENT_USER_ID} isCurrentUser={true} />;
}
