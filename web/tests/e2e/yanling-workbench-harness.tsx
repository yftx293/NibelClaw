// Reuse the production ChatView fixture; no model or successful write is simulated.
import './mobile-chat-harness';
import { useChatStore } from '../../src/stores/chat';
import { wsManager } from '../../src/api/ws';
import { useFileStore } from '../../src/stores/files';
const jid = 'web:e2e-mobile';
const note = document.createElement('div');
note.textContent = '隔离状态示例 · 非模型输出';
note.style.cssText =
  'position:fixed;right:12px;bottom:4px;font-size:10px;color:#9ba8b1;z-index:60;pointer-events:none';
document.body.append(note);
const fixture = {
  longContent() {
    const longName = `a-${'执行档案-'.repeat(30)}.md`;
    useFileStore.setState((state) => ({
      files: {
        ...state.files,
        [jid]: [
          {
            name: longName,
            path: longName,
            type: 'file',
            size: 4096,
            modifiedAt: '2026-10-19T10:00:00Z',
            isSystem: false,
          },
          ...state.files[jid],
        ],
      },
    }));
    useChatStore.setState((state) => ({
      messages: {
        ...state.messages,
        [jid]: state.messages[jid].map((message) =>
          message.is_from_me
            ? {
                ...message,
                content: `${message.content}\n\nhttps://example.test/${'very-long-archive-path/'.repeat(40)}`,
              }
            : message,
        ),
      },
    }));
    return longName;
  },
  populate(
    finalization:
      | 'completed'
      | 'error'
      | 'interrupted'
      | 'delivery_uncertain' = 'completed',
  ) {
    useChatStore.setState({
      messages: {
        [jid]: [
          {
            id: 'fixture-question',
            chat_jid: jid,
            sender: 'user',
            sender_name: '示例用户',
            content: '梳理当前项目的执行链路，列出下一步需要核对的源码。',
            timestamp: '2026-10-19T10:00:00Z',
            is_from_me: false,
          },
          {
            id: 'fixture-answer',
            chat_jid: jid,
            sender: 'assistant',
            sender_name: '测试智能体',
            content:
              '## 执行档案\n\n这是一段隔离布局示例，用于核对长内容、代码与阅读密度。\n\n```typescript\nconst execution = await workspace.run({\n  input: question,\n  permissions: workspace.permissions,\n});\n```\n\n' +
              Array.from(
                { length: 12 },
                (_, i) =>
                  `**${i + 1}. 核对边界**：保留真实的消息、工具和权限语义。长内容应独立滚动，文件面板不得挤掉输入与停止操作。`,
              ).join('\n\n'),
            timestamp: '2026-10-19T10:01:00Z',
            is_from_me: true,
            finalization_reason: finalization,
          },
        ],
      },
      waiting: { [jid]: false },
    });
  },
  start() {
    useChatStore.getState().handleRunStarted(jid, 'fixture-run');
  },
  delta() {
    useChatStore.getState().handleStreamEvent(
      jid,
      {
        eventType: 'text_delta',
        text: '隔离事件：正在梳理执行链路。',
      } as never,
      undefined,
      'fixture-run',
    );
  },
  finish() {
    useChatStore.getState().handleRunFinished(jid, 'fixture-run');
  },
  connect() {
    wsManager.connect();
  },
  tool() {
    useChatStore.getState().handleStreamEvent(
      jid,
      {
        eventType: 'tool_use_start',
        toolName: 'Read',
        toolUseId: 'fixture-tool',
        toolInputSummary: 'src/runtime.ts',
      } as never,
      undefined,
      'fixture-run',
    );
  },
  switchWorkspace() {
    const state = useChatStore.getState();
    const other = 'web:e2e-other';
    useChatStore.setState({
      groups: {
        ...state.groups,
        [other]: {
          ...state.groups[jid],
          name: '第二个隔离工作区',
          folder: 'e2e-other',
        },
      },
      currentGroup: other,
      messages: { ...state.messages, [other]: [] },
    });
  },
  returnWorkspace() {
    useChatStore.setState({ currentGroup: jid });
  },
  addConversations() {
    useChatStore.setState({
      agents: {
        [jid]: ['A', 'B'].map((id) => ({
          id: `fixture-${id}`,
          name: `隔离子会话 ${id}`,
          prompt: '',
          kind: 'conversation',
          status: 'idle',
          created_at: '2026-10-19T10:00:00Z',
        })),
      },
      agentMessages: { 'fixture-A': [], 'fixture-B': [] },
      hydrateAgentMessages: async () => undefined,
      loadAgentMessages: async () => undefined,
      refreshAgentMessages: async () => undefined,
    });
  },
};
(window as unknown as { __yanlingFixture: typeof fixture }).__yanlingFixture =
  fixture;
if (new URLSearchParams(location.search).has('conversation'))
  fixture.populate();
