import { useLocation } from 'react-router-dom';
import { SCENE_ASSETS } from '../scene/assets';

const archives: Record<string, [string, string, string]> = {
  'agent-profiles': ['01', 'AGENT DOSSIERS', '智能体档案'],
  capabilities: ['02', 'CAPABILITY REGISTRY', '能力库'],
  memory: ['03', 'WORKSPACE MEMORY', '工作区记忆'],
  tasks: ['04', 'SCHEDULED OPERATIONS', '定时任务'],
  usage: ['05', 'USAGE OBSERVATORY', '用量分析'],
  billing: ['06', 'BILLING LEDGER', '账单'],
  monitor: ['07', 'SYSTEM TELEMETRY', '运行状态'],
  users: ['08', 'ACCESS CONTROL', '用户与访问'],
  settings: ['09', 'SYSTEM ARCHIVE', '设置'],
};

export function ArchiveMasthead() {
  const location = useLocation();
  const [number, title, label] =
    archives[location.pathname.split('/')[1]] || archives.settings;
  return (
    <div className="archive-masthead" aria-hidden="true">
      <img
        src={SCENE_ASSETS['rain-archive'].src}
        alt=""
        loading="lazy"
        decoding="async"
        fetchPriority="low"
      />
      <span className="archive-masthead-number">{number}</span>
      <div className="archive-masthead-type">
        <span>YANLING PROTOCOL</span>
        <strong>{title}</strong>
        <span>执行档案 / {label}</span>
      </div>
      <span className="archive-masthead-seal">言</span>
    </div>
  );
}
