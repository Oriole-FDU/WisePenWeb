export interface PublicProfile {
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
}

const publicProfiles: Readonly<Record<string, PublicProfile>> = {
  zhouyuan: {
    username: 'zhouyuan',
    displayName: '周予安',
    bio: '关注界面设计与交互细节。',
  },
  linzhiyuan: {
    username: 'linzhiyuan',
    displayName: '林知远',
    bio: '记录前端工程与组件设计实践。',
  },
  chenyu: {
    username: 'chenyu',
    displayName: '陈屿',
    bio: '在校园里记录一些日常。',
  },
  suhe: {
    username: 'suhe',
    displayName: '苏禾',
    bio: '喜欢清晰、安静的界面。',
  },
};

export function getPublicProfile(username: string): PublicProfile | undefined {
  return publicProfiles[username];
}
