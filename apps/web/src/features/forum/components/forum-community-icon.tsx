import { Code2, GraduationCap, Palette, Sparkles } from 'lucide-react';
import type * as React from 'react';

import type { ForumCommunityIconName } from '../forum-community';

interface ForumCommunityIconProps {
  icon: ForumCommunityIconName;
}

export const ForumCommunityIcon: React.FC<ForumCommunityIconProps> = ({ icon }) => {
  if (icon === 'code') return <Code2 aria-hidden="true" />;
  if (icon === 'palette') return <Palette aria-hidden="true" />;
  if (icon === 'sparkles') return <Sparkles aria-hidden="true" />;
  return <GraduationCap aria-hidden="true" />;
};
