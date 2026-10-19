import type { ConnectionStatus } from '../../hooks/useConnectionStatus';
import type { Message } from '../../stores/chat';

export function resolveRunPresentation({
  connection,
  waiting,
  tools = 0,
  finalization,
}: {
  connection: ConnectionStatus;
  waiting: boolean;
  tools?: number;
  finalization?: Message['finalization_reason'];
}) {
  if (connection === 'offline')
    return {
      phase: 'offline',
      label: '网络已断开',
      detail: '等待网络恢复，执行结果尚未确认',
    };
  if (connection === 'reconnecting')
    return {
      phase: 'reconnecting',
      label: '正在恢复连接',
      detail: '同步真实执行状态',
    };
  if (waiting)
    return tools > 0
      ? { phase: 'tools', label: '工具执行中', detail: '正在处理当前任务' }
      : { phase: 'waiting', label: '执行中', detail: '等待智能体响应' };
  if (finalization === 'error')
    return {
      phase: 'error',
      label: '执行失败',
      detail: '查看消息中的错误详情',
    };
  if (finalization === 'interrupted')
    return { phase: 'interrupted', label: '已中断', detail: '当前运行已停止' };
  if (finalization === 'delivery_uncertain')
    return {
      phase: 'uncertain',
      label: '结果待确认',
      detail: '请核对消息交付状态',
    };
  if (finalization === 'completed')
    return {
      phase: 'completed',
      label: '回复已完成',
      detail: '可继续下一轮对话',
    };
  return { phase: 'ready', label: '待命', detail: '输入问题，开始下一次执行' };
}
