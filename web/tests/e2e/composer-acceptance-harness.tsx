// Only a deferred component callback. No HTTP write or model output is mocked.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MessageInput } from '../../src/components/chat/MessageInput';
import { useChatStore } from '../../src/stores/chat';
import '../../src/styles/globals.css';

let complete: (success: boolean) => void;
if (new URLSearchParams(location.search).has('saved'))
  useChatStore
    .getState()
    .saveDraft('web:composer-acceptance#agent:A', '缓存中的旧草稿');
function Harness() {
  const [conversation, setConversation] = useState('A');
  const [calls, setCalls] = useState(0);
  return (
    <main>
      <p>隔离组件 Promise 回调验收，无 HTTP 写请求</p>
      <button onClick={() => setConversation('A')}>会话 A</button>
      <button onClick={() => setConversation('B')}>会话 B</button>
      <button onClick={() => complete(true)}>完成回调</button>
      <button onClick={() => complete(false)}>失败回调</button>
      <output aria-label="回调次数">{calls}</output>
      <MessageInput
        groupJid="web:composer-acceptance"
        conversationId={conversation}
        onSend={() => {
          setCalls((n) => n + 1);
          return new Promise<boolean>((resolve) => (complete = resolve));
        }}
      />
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Harness />);
