import { buttonVariants } from '@wisepen/base-components/components/button';
import { Separator } from '@wisepen/base-components/components/separator';
import { UserPen } from 'lucide-react';
import type * as React from 'react';
import { Link, useParams } from 'react-router';
import {
  getPublicProfile,
  SETTINGS_PATH,
  UserAvatar,
  useCurrentUserProfile,
} from '@/features/account';
import {
  ForumColumn,
  ForumPostItem,
  forumPostPath,
  getForumPostsByAuthor,
} from '@/features/forum';

import { ProfileCover } from './profile-cover';

export const ProfilePage: React.FC = () => {
  const { username: routeUsername } = useParams();
  const currentProfile = useCurrentUserProfile();
  const isOwnProfile = !routeUsername || routeUsername === currentProfile.username;
  const ownProfile = {
    username: currentProfile.username ?? '',
    displayName: currentProfile.displayName ?? '用户',
    avatar: currentProfile.avatar,
    bio: currentProfile.bio,
  };
  const profile = isOwnProfile
    ? ownProfile
    : routeUsername
      ? getPublicProfile(routeUsername)
      : undefined;

  if (!profile) {
    return (
      <ForumColumn className="py-4 sm:py-6">
        <p className="m-0 px-4 py-14 text-center text-sm text-muted-foreground">用户不存在</p>
      </ForumColumn>
    );
  }

  const posts = profile.username ? getForumPostsByAuthor(profile.username) : [];

  return (
    <ForumColumn className="py-4 sm:py-6">
      <div className="px-4">
        <ProfileCover profile={profile} />
        <header className="mt-4 flex items-start gap-4 pb-4">
          <UserAvatar profile={profile} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="m-0 truncate text-xl font-semibold tracking-tight text-foreground">
                  {profile.displayName}
                </h1>
                {profile.username && (
                  <p className="m-0 mt-1 truncate text-sm text-muted-foreground">
                    @{profile.username}
                  </p>
                )}
              </div>
              {isOwnProfile && (
                <Link
                  to={SETTINGS_PATH}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                    className: 'shrink-0 bg-white',
                  })}
                >
                  <UserPen aria-hidden="true" />
                  编辑资料
                </Link>
              )}
            </div>
            {profile.bio && (
              <p className="m-0 mt-3 text-sm leading-6 text-foreground">{profile.bio}</p>
            )}
          </div>
        </header>
        <Separator />
      </div>
      <section aria-labelledby="profile-posts-heading" className="pt-4">
        <h2
          id="profile-posts-heading"
          className="m-0 px-4 pb-2 text-sm font-semibold text-foreground"
        >
          我发布的帖子
        </h2>
        {posts.length > 0 ? (
          <div className="divide-y divide-border">
            {posts.map((post) => (
              <ForumPostItem key={post.id} post={post} href={forumPostPath(post.id)} />
            ))}
          </div>
        ) : (
          <p className="m-0 px-4 py-14 text-center text-sm text-muted-foreground">
            还没有发布帖子
          </p>
        )}
      </section>
    </ForumColumn>
  );
};
