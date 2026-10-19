import { useChatStore } from '../../stores/chat';
import { useConnectionStatus } from '../../hooks/useConnectionStatus';
import { resolveRunPresentation } from '../../features/workbench/run-presentation';

export function RunStatus({
  groupJid,
  agentId,
  waiting,
}: {
  groupJid: string;
  agentId?: string | null;
  waiting: boolean;
}) {
  const connection = useConnectionStatus();
  const tools = useChatStore(
    (s) =>
      (agentId ? s.agentStreaming[agentId] : s.streaming[groupJid])?.activeTools
        .length ?? 0,
  );
  const finalization = useChatStore((s) => {
    const messages = agentId ? s.agentMessages[agentId] : s.messages[groupJid];
    // Stored `is_from_me` is the bot's outgoing direction, not the human's.
    return messages?.at(-1)?.is_from_me
      ? messages.at(-1)?.finalization_reason
      : null;
  });
  const state = resolveRunPresentation({
    connection,
    waiting,
    tools,
    finalization,
  });
  return (
    <div
      className="run-status"
      data-testid="run-status"
      data-phase={state.phase}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="run-status-signal" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{state.label}</span>
      <span className="run-status-detail">{state.detail}</span>
    </div>
  );
}
