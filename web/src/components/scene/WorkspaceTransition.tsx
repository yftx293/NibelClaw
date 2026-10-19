import type { ReactNode } from 'react';

/** Key the decorative reveal, never remount the composer, messages or panels. */
export function WorkspaceTransition({
  workspaceId,
  children,
}: {
  workspaceId: string;
  children: ReactNode;
}) {
  return (
    <div className="workspace-transition" data-testid="workspace-transition">
      <span key={workspaceId} className="workspace-reveal" aria-hidden="true" />
      {children}
    </div>
  );
}
