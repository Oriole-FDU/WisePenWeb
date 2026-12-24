import {
  Binary,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Brush,
  Camera,
  Code2,
  Dumbbell,
  Film,
  Gamepad2,
  GitBranch,
  GraduationCap,
  HeartHandshake,
  LibraryBig,
  Music,
  Palette,
  PenLine,
  Plane,
  Server,
  Smartphone,
  Sparkles,
  Type,
  UsersRound,
  UtensilsCrossed,
} from 'lucide-react';
import type * as React from 'react';

import type { ForumCommunityIconName } from '../forum-community';

const communityIcons: Record<ForumCommunityIconName, typeof Code2> = {
  code: Code2,
  server: Server,
  brain: BrainCircuit,
  smartphone: Smartphone,
  'git-branch': GitBranch,
  binary: Binary,
  palette: Palette,
  sparkles: Sparkles,
  camera: Camera,
  pen: PenLine,
  type: Type,
  brush: Brush,
  campus: GraduationCap,
  users: UsersRound,
  briefcase: Briefcase,
  'book-open': BookOpen,
  plane: Plane,
  'heart-handshake': HeartHandshake,
  gamepad: Gamepad2,
  film: Film,
  music: Music,
  library: LibraryBig,
  dumbbell: Dumbbell,
  utensils: UtensilsCrossed,
};

interface ForumCommunityIconProps {
  icon: ForumCommunityIconName;
}

export const ForumCommunityIcon: React.FC<ForumCommunityIconProps> = ({ icon }) => {
  const Icon = communityIcons[icon];
  return <Icon aria-hidden="true" />;
};
