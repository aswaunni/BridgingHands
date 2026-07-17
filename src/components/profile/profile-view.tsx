'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Header from '@/components/layout/header';
import { Star, Award, Cake } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import Link from 'next/link';
import { useUsers } from '@/hooks/use-users';
import { useRatings } from '@/hooks/use-ratings';

interface ProfileViewProps {
  userId: string;
  isCurrentUser: boolean;
}

export default function ProfileView({ userId, isCurrentUser }: ProfileViewProps) {
  const { findUserById, isLoading: usersLoading } = useUsers();
  const user = findUserById(userId);
  const { ratings: userRatings, isLoading: ratingsLoading } = useRatings(userId);

  if (!user) {
    if (usersLoading) {
      return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>;
    }
    return <div className="p-8 text-center text-muted-foreground">User not found.</div>;
  }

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

  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-4">
            {/* Left Sidebar */}
            <div className="md:col-span-1 lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader className="items-center text-center">
                  <Avatar className="mb-4 h-24 w-24">
                    <AvatarImage
                      src={user.profilePictureUrl}
                      alt={user.name}
                      data-ai-hint="person portrait"
                    />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <CardTitle>{user.name}</CardTitle>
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
                      <span>
                        {user.totalTasksCompleted} tasks
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Content */}
            <div className="md:col-span-2 lg:col-span-3">
              <div className="space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {isCurrentUser
                        ? 'About Me'
                        : `About ${user.name.split(' ')[0]}`}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isCurrentUser ? (
                      <Textarea
                        id="description"
                        placeholder="Tell the community a little about yourself."
                        defaultValue={user.description}
                        className="min-h-[100px]"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {user.description || 'No description provided.'}
                      </p>
                    )}
                  </CardContent>
                </Card>
                
                {isCurrentUser && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Account Information</CardTitle>
                      <CardDescription>
                        This information is private and will not be shown on your
                        public profile.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input id="name" defaultValue={user.name} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            defaultValue={user.email}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="dob">Date of Birth</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={'outline'}
                                className={cn(
                                  'w-full justify-start text-left font-normal',
                                  !user.dateOfBirth && 'text-muted-foreground'
                                )}
                              >
                                <Cake className="mr-2 h-4 w-4" />
                                {user.dateOfBirth ? (
                                  format(new Date(user.dateOfBirth), 'PPP')
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                captionLayout="dropdown-buttons"
                                fromYear={1900}
                                toYear={new Date().getFullYear()}
                                selected={
                                  user.dateOfBirth
                                    ? new Date(user.dateOfBirth)
                                    : undefined
                                }
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="languages">Languages Spoken</Label>
                        <Input
                          id="languages"
                          defaultValue={user.languages?.join(', ')}
                          placeholder="e.g., English, Spanish"
                        />
                      </div>
                      <Button>Save Changes</Button>
                    </CardContent>
                  </Card>
                )}

                {/* Reviews Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {isCurrentUser
                        ? 'My Reviews'
                        : `${user.name.split(' ')[0]}'s Reviews`}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {userRatings.map((rating) => {
                      const reviewer = findUserById(rating.fromUserId);
                      const {
                        fullStars: rFull,
                        halfStar: rHalf,
                        emptyStars: rEmpty,
                      } = getStars(rating.rating);

                      if (!reviewer) return null;

                      return (
                        <div key={rating.id} className="flex gap-4">
                          <Link href={`/profile/${reviewer.id}`}>
                            <Avatar>
                              <AvatarImage
                                src={reviewer.profilePictureUrl}
                                alt={reviewer.name}
                                data-ai-hint="person portrait"
                              />
                              <AvatarFallback>
                                {reviewer.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                          </Link>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <Link href={`/profile/${reviewer.id}`}>
                                <p className="font-semibold hover:underline">{reviewer.name}</p>
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(
                                  new Date(rating.timestamp),
                                  { addSuffix: true }
                                )}
                              </p>
                            </div>
                            <div className="my-1 flex items-center">
                              {[...Array(rFull)].map((_, i) => (
                                <Star
                                  key={`full-${i}`}
                                  className="h-4 w-4 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                              {rHalf && (
                                <Star
                                  key="half"
                                  className="h-4 w-4 fill-yellow-400 text-yellow-400"
                                  style={{
                                    clipPath:
                                      'polygon(0 0, 50% 0, 50% 100%, 0 100%)',
                                  }}
                                />
                              )}
                              {[...Array(rEmpty)].map((_, i) => (
                                <Star
                                  key={`empty-${i}`}
                                  className="h-4 w-4 text-yellow-400"
                                />
                              ))}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {rating.comment}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                      {!ratingsLoading && userRatings.length === 0 && (
                       <p className="text-sm text-muted-foreground">No reviews yet.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
