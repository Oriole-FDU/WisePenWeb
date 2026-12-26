import { Button } from '@wisepen/base-components/components/button';
import { FieldError } from '@wisepen/base-components/components/field';
import { Input } from '@wisepen/base-components/components/input';
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react';
import * as React from 'react';

import {
  type ForumCommunity,
  type ForumCommunityRule,
  useForumCommunityStore,
} from '../forum-community';
import { useForumViewerId } from '../forum-viewer';

interface ForumCommunityManageRulesProps {
  canModerate: boolean;
  community: ForumCommunity;
}

function rulesEqual(
  left: readonly ForumCommunityRule[],
  right: readonly ForumCommunityRule[],
): boolean {
  return (
    left.length === right.length &&
    left.every(
      (rule, index) => rule.id === right[index]?.id && rule.text === right[index]?.text,
    )
  );
}

export const ForumCommunityManageRules: React.FC<ForumCommunityManageRulesProps> = ({
  canModerate,
  community,
}) => {
  const viewerId = useForumViewerId();
  const updateCommunityRules = useForumCommunityStore((state) => state.updateCommunityRules);
  const [draftRules, setDraftRules] = React.useState<ForumCommunityRule[]>(() =>
    community.rules.map((rule) => ({ ...rule })),
  );
  const [saved, setSaved] = React.useState(false);

  const dirty = !rulesEqual(draftRules, community.rules);
  const hasEmptyRule = draftRules.some((rule) => !rule.text.trim());
  const canAddRule = canModerate && draftRules.length < 12;

  function mutateRules(next: ForumCommunityRule[]) {
    setDraftRules(next);
    setSaved(false);
  }

  function addRule() {
    if (!canAddRule) return;
    mutateRules([
      ...draftRules,
      {
        id: `rule-${Date.now()}-${draftRules.length + 1}`,
        text: '',
      },
    ]);
  }

  function moveRule(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draftRules.length) return;
    const next = [...draftRules];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    mutateRules(next);
  }

  function handleSave() {
    if (!canModerate || hasEmptyRule || !dirty) return;
    if (updateCommunityRules(community.id, viewerId, draftRules)) {
      setSaved(true);
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="m-0 text-base font-semibold text-foreground">社区规则</h2>
          <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">
            规则会按这里的顺序展示在社区主页，建议保持简短、具体。
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canAddRule}
          onClick={addRule}
        >
          <Plus aria-hidden="true" />
          新增规则
        </Button>
      </div>

      {!canModerate && (
        <p className="m-0 mt-4 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
          社区已归档，规则暂时只读。请在设置中恢复社区后再修改。
        </p>
      )}

      {draftRules.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed px-4 py-12 text-center">
          <h3 className="m-0 text-base font-semibold text-foreground">还没有社区规则</h3>
          <p className="m-0 mt-1 text-sm text-muted-foreground">
            添加几条清楚的规则，帮助成员理解这里适合怎样交流。
          </p>
        </div>
      ) : (
        <ol className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
          {draftRules.map((rule, index) => (
            <li
              key={rule.id}
              className="flex items-start gap-2 rounded-xl bg-card p-2 ring-1 ring-foreground/10"
            >
              <span className="mt-2 w-6 shrink-0 text-center text-xs font-medium text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <Input
                  value={rule.text}
                  maxLength={160}
                  disabled={!canModerate}
                  aria-label={`规则 ${index + 1}`}
                  placeholder="写一条清楚的社区规则"
                  aria-invalid={!rule.text.trim()}
                  onChange={(event) => {
                    const text = event.target.value;
                    mutateRules(
                      draftRules.map((item) =>
                        item.id === rule.id ? { ...item, text } : item,
                      ),
                    );
                  }}
                />
                <FieldError className="text-xs">
                  {!rule.text.trim() ? '规则内容不能为空' : undefined}
                </FieldError>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!canModerate || index === 0}
                  aria-label={`上移规则 ${index + 1}`}
                  title="上移"
                  onClick={() => moveRule(index, -1)}
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!canModerate || index === draftRules.length - 1}
                  aria-label={`下移规则 ${index + 1}`}
                  title="下移"
                  onClick={() => moveRule(index, 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!canModerate}
                  aria-label={`删除规则 ${index + 1}`}
                  title="删除"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() =>
                    mutateRules(draftRules.filter((item) => item.id !== rule.id))
                  }
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-5 flex items-center justify-end gap-3 border-t pt-4">
        {saved && (
          <span role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Check aria-hidden="true" className="size-4" />
            规则已保存
          </span>
        )}
        <Button
          type="button"
          disabled={!canModerate || !dirty || hasEmptyRule}
          onClick={handleSave}
        >
          保存规则
        </Button>
      </div>
    </div>
  );
};
