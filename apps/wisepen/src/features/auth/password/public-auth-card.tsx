import { Card, CardContent, CardHeader, CardTitle } from '@wisepen/base-components/components/card';
import * as React from 'react';

interface PublicAuthCardProps {
  title: string;
  children: React.ReactNode;
}

export const PublicAuthCard: React.FC<PublicAuthCardProps> = ({ title, children }) => {
  const titleId = React.useId();
  return (
    <main
      lang="zh-CN"
      className="grid min-h-dvh place-items-center bg-background px-4 py-10 text-foreground"
    >
      <Card className="w-full max-w-md" aria-labelledby={titleId}>
        <CardHeader>
          <CardTitle className="text-xl">
            <h1 id={titleId}>{title}</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">{children}</CardContent>
      </Card>
    </main>
  );
};
