import { afterEach, beforeEach, describe, expect, it } from '@rstest/core';

import {
  canArchiveForumCommunity,
  canEditForumCommunity,
  canModerateForumCommunity,
  canTransferForumCommunity,
  defaultJoinedCommunities,
  type ForumCommunity,
  type ForumCommunityDraft,
  forumCommunities,
  forumCommunityCategories,
  getForumCommunityById,
  isForumCommunityJoined,
  searchForumCommunities,
  searchForumCommunityCategories,
  useForumCommunityStore,
  validateForumCommunityDraft,
} from './forum-community';

function createCommunity(overrides: Partial<ForumCommunity> = {}): ForumCommunity {
  return {
    id: 'test-community',
    slug: 'test-community',
    name: '测试社区',
    description: '用于单元测试的社区',
    categoryId: 'tech',
    memberCount: 3,
    tags: ['测试'],
    rules: [],
    ownerUid: 'owner-1',
    moderatorUids: ['moderator-1'],
    memberUids: ['owner-1', 'moderator-1', 'member-1'],
    status: 'active',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastActiveAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function resetForumCommunityStore() {
  window.localStorage.clear();
  useForumCommunityStore.setState({
    communities: forumCommunities.map((community) => ({
      ...community,
      tags: [...community.tags],
      rules: community.rules.map((rule) => ({ ...rule })),
      moderatorUids: [...community.moderatorUids],
      memberUids: [...community.memberUids],
    })),
    joinedIds: [...defaultJoinedCommunities],
  });
}

function createValidDraft(overrides: Partial<ForumCommunityDraft> = {}): ForumCommunityDraft {
  return {
    name: '测试社区',
    description: '这是一个用于测试的社区',
    categoryId: 'tech',
    tags: [],
    ...overrides,
  };
}

beforeEach(() => {
  resetForumCommunityStore();
});

afterEach(() => {
  window.localStorage.clear();
});

describe('社区搜索相关度', () => {
  it('名称精确匹配优先于名称前缀、标签和简介匹配', () => {
    const communities = [
      createCommunity({
        id: 'description-match',
        slug: 'description-match',
        name: '综合讨论',
        description: '这里讨论前端相关内容',
        tags: ['综合'],
      }),
      createCommunity({
        id: 'tag-match',
        slug: 'tag-match',
        name: '技术小组',
        description: '技术经验交流',
        tags: ['前端'],
      }),
      createCommunity({
        id: 'prefix-match',
        slug: 'prefix-match',
        name: '前端开发',
        description: '工程实践',
      }),
      createCommunity({
        id: 'exact-name',
        slug: 'exact-name',
        name: '前端',
        description: '界面与交互',
      }),
    ];

    const results = searchForumCommunities(communities, '前端');

    expect(results.map(({ community }) => community.id)).toEqual([
      'exact-name',
      'prefix-match',
      'tag-match',
      'description-match',
    ]);
    expect(results[0]?.score).toBeGreaterThan(results[1]?.score ?? 0);
    expect(results[1]?.score).toBeGreaterThan(results[2]?.score ?? 0);
    expect(results[2]?.score).toBeGreaterThan(results[3]?.score ?? 0);
  });

  it('链接标识精确匹配优先于前缀、标签和简介匹配', () => {
    const communities = [
      createCommunity({
        id: 'description-match',
        slug: 'general-discussion',
        name: '综合讨论',
        description: '关注 ai 行业动态',
        tags: ['综合'],
      }),
      createCommunity({
        id: 'tag-match',
        slug: 'tag-community',
        name: '技术小组',
        description: '技术经验交流',
        tags: ['AI'],
      }),
      createCommunity({
        id: 'prefix-match',
        slug: 'ai-lab',
        name: '智能实验室',
        description: '实验与分享',
      }),
      createCommunity({
        id: 'exact-slug',
        slug: 'ai',
        name: '智能社区',
        description: '模型与应用',
      }),
    ];

    const results = searchForumCommunities(communities, 'AI');

    expect(results.map(({ community }) => community.id)).toEqual([
      'exact-slug',
      'prefix-match',
      'tag-match',
      'description-match',
    ]);
  });
});

describe('社区分类与草稿校验', () => {
  it('分类库提供大量分类并支持关键词搜索', () => {
    expect(forumCommunityCategories.length).toBeGreaterThan(60);
    expect(searchForumCommunityCategories('react').map((item) => item.id)).toContain(
      'frontend',
    );
    expect(searchForumCommunityCategories('心理学').map((item) => item.id)).toContain(
      'psychology',
    );
  });

  it('要求选择有效分类', () => {
    const errors = validateForumCommunityDraft(createValidDraft({ categoryId: '' }));
    expect(errors.categoryId).toBe('请选择社区分类');
  });

  it('拒绝未知分类', () => {
    const errors = validateForumCommunityDraft(
      createValidDraft({ categoryId: 'not-a-category' }),
    );
    expect(errors.categoryId).toBe('请选择社区分类');
  });

  it('校验名称和简介长度', () => {
    const errors = validateForumCommunityDraft(
      createValidDraft({ name: '社', description: '短' }),
    );
    expect(errors.name).toBe('社区名称需为 2–24 个字符');
    expect(errors.description).toBe('简介需为 4–120 个字符');
  });
});

describe('社区角色与权限', () => {
  it('拥有者即使不在已加入列表中，也自动视为已加入', () => {
    const community = createCommunity();

    expect(isForumCommunityJoined(community, [], 'owner-1')).toBe(true);
    expect(isForumCommunityJoined(community, [], 'member-1')).toBe(false);
  });

  it('拥有者调用 setJoined(false) 后不能退出社区', () => {
    const community = createCommunity();
    useForumCommunityStore.setState({
      communities: [community],
      joinedIds: [community.id],
    });

    useForumCommunityStore.getState().setJoined(community.id, false, 'owner-1');

    const state = useForumCommunityStore.getState();
    expect(state.joinedIds).toContain(community.id);
    expect(getForumCommunityById(community.id)).toMatchObject({
      ownerUid: 'owner-1',
      memberCount: 3,
      memberUids: ['owner-1', 'moderator-1', 'member-1'],
    });
  });

  it('版主可以管理内容与规则，但不能编辑设置、归档或转让所有权', () => {
    const community = createCommunity();
    useForumCommunityStore.setState({
      communities: [community],
      joinedIds: [],
    });
    const store = useForumCommunityStore.getState();

    expect(canModerateForumCommunity(community, 'moderator-1')).toBe(true);
    expect(canEditForumCommunity(community, 'moderator-1')).toBe(false);
    expect(canArchiveForumCommunity(community, 'moderator-1')).toBe(false);
    expect(canTransferForumCommunity(community, 'moderator-1')).toBe(false);

    expect(
      store.updateCommunityRules(community.id, 'moderator-1', [
        { id: 'rule-1', text: '版主可以更新社区规则' },
      ]),
    ).toBe(true);
    expect(
      store.updateCommunity(community.id, 'moderator-1', { name: '越权改名' }),
    ).toBe(false);
    expect(
      store.setCommunityStatus(community.id, 'moderator-1', 'archived'),
    ).toBe(false);
    expect(
      store.transferOwnership(community.id, 'moderator-1', 'member-1'),
    ).toBe(false);

    expect(getForumCommunityById(community.id)).toMatchObject({
      name: '测试社区',
      status: 'active',
      ownerUid: 'owner-1',
      rules: [{ id: 'rule-1', text: '版主可以更新社区规则' }],
    });
  });

  it('归档社区不能继续管理内容或规则', () => {
    const community = createCommunity({ status: 'archived' });
    useForumCommunityStore.setState({
      communities: [community],
      joinedIds: [],
    });

    expect(canModerateForumCommunity(community, 'owner-1')).toBe(false);
    expect(
      useForumCommunityStore
        .getState()
        .updateCommunityRules(community.id, 'owner-1', [
          { id: 'rule-1', text: '归档后不应生效' },
        ]),
    ).toBe(false);
    expect(getForumCommunityById(community.id)?.rules).toEqual(
      community.rules,
    );
  });
});

describe('创建社区', () => {
  it('创建后由系统生成唯一 UID，并自动成为拥有者', () => {
    const store = useForumCommunityStore.getState();
    const draft: ForumCommunityDraft = {
      name: ' 前端实验室 ',
      description: ' 专注前端工程实践 ',
      categoryId: 'tech',
      tags: [' React ', '#前端', 'react'],
    };

    const created = store.createCommunity(draft, 'creator-1');

    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(created.community).toMatchObject({
      name: '前端实验室',
      description: '专注前端工程实践',
      categoryId: 'tech',
      ownerUid: 'creator-1',
      memberCount: 1,
      memberUids: ['creator-1'],
      moderatorUids: [],
      status: 'active',
      rules: [],
    });
    expect(created.community.id).toMatch(/^c_[a-z0-9]{10}$/);
    expect(created.community.slug).toBe(created.community.id);
    expect(created.community.tags).toEqual(['React', '前端']);
    expect(useForumCommunityStore.getState().joinedIds).toContain(
      created.community.id,
    );

    const duplicate = useForumCommunityStore.getState().createCommunity(
      {
        ...draft,
        name: '另一个前端实验室',
      },
      'creator-2',
    );

    expect(duplicate.ok).toBe(true);
    if (!duplicate.ok) return;
    expect(duplicate.community.id).not.toBe(created.community.id);
    expect(
      useForumCommunityStore
        .getState()
        .communities.filter((community) => community.name === '前端实验室'),
    ).toHaveLength(1);
  });
});
