import { useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  ListTodo,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTheme, type FontStyle, type Theme } from '../../hooks/useTheme';
import {
  isRouteRestoreEnabled,
  setRouteRestoreEnabled,
} from '../../utils/routeRestore';
import {
  getDefaultFollowUpMode,
  setDefaultFollowUpMode,
  type FollowUpPreference,
} from '../../lib/follow-up-preferences';
import { SettingsCard as Section } from './SettingsCard';
import { BrandMark } from '../brand/BrandMark';
import { PRODUCT_BRAND } from '../../config/brand';
import {
  useMotionPreference,
  type MotionLevel,
} from '../../hooks/useMotionPreference';

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'system', label: '跟随系统', icon: Monitor },
];

const MOTION_OPTIONS: { value: MotionLevel; label: string }[] = [
  { value: 'full', label: '完整动效' },
  { value: 'reduced', label: '减少动态' },
  { value: 'off', label: '关闭动效' },
];

const FONT_OPTIONS: {
  value: FontStyle;
  label: string;
  sample: string;
  fontFamily: string;
}[] = [
  {
    value: 'default',
    label: PRODUCT_BRAND.name,
    sample: 'Hello 你好',
    fontFamily: "'DM Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  {
    value: 'anthropic',
    label: 'Anthropic',
    sample: 'Hello 你好',
    fontFamily: "Georgia, 'Noto Serif SC', serif",
  },
];

function OptionButton({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        active
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-muted-foreground/40'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function DesktopNotificationSection() {
  const supported = typeof Notification !== 'undefined';
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : 'denied',
  );

  const handleRequest = async () => {
    if (!supported) return;
    setPermission(await Notification.requestPermission());
  };

  return (
    <Section
      icon={Bell}
      title="桌面通知"
      desc="当前设备：对话任务完成时通过浏览器通知提醒你"
    >
      {!supported ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BellOff className="size-4 shrink-0" />
          当前浏览器不支持桌面通知
        </div>
      ) : permission === 'granted' ? (
        <div className="flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          当前设备已允许桌面通知
        </div>
      ) : permission === 'denied' ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-warning">
            <BellOff className="size-4 shrink-0" />
            当前浏览器已拒绝通知权限
          </div>
          <p className="text-xs text-muted-foreground">
            请在浏览器的网站权限中允许通知，然后刷新页面。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            页面位于后台或你切换到其他会话时，任务完成会发送系统通知。
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleRequest}
          >
            <Bell className="size-3.5" />
            允许当前设备通知
          </Button>
        </div>
      )}
    </Section>
  );
}

function RouteRestoreSection() {
  const [enabled, setEnabled] = useState(() => isRouteRestoreEnabled());

  const handleChange = (next: boolean) => {
    setEnabled(next);
    setRouteRestoreEnabled(next);
  };

  return (
    <Section
      icon={RotateCcw}
      title="恢复上次页面"
      desc="当前设备：再次打开 PWA 时回到上次访问的页面"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="route-restore" className="text-sm text-foreground">
            记住当前设备的最后访问位置
          </Label>
          <p className="mt-1 text-xs text-muted-foreground">
            关闭后，每次重新打开都进入默认主页。
          </p>
        </div>
        <Switch
          id="route-restore"
          checked={enabled}
          onCheckedChange={handleChange}
        />
      </div>
    </Section>
  );
}

function FollowUpBehaviorSection() {
  const [mode, setMode] = useState<FollowUpPreference>(() =>
    getDefaultFollowUpMode(),
  );
  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/.test(navigator.userAgent);
  const alternateShortcut = isMac ? '⌘⇧Enter' : 'Ctrl+Shift+Enter';

  const handleChange = (next: FollowUpPreference) => {
    setMode(next);
    setDefaultFollowUpMode(next);
  };

  return (
    <Section
      icon={ListTodo}
      title="运行中的后续消息"
      desc="当前设备：选择智能体正在运行时发送新消息的默认行为"
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <OptionButton
          active={mode === 'queue'}
          onClick={() => handleChange('queue')}
          className="p-3 text-left"
        >
          <span className="block text-sm font-medium text-foreground">
            排队
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">
            等待当前回复完成，再作为下一轮消息发送。
          </span>
        </OptionButton>
        <OptionButton
          active={mode === 'steer'}
          onClick={() => handleChange('steer')}
          className="p-3 text-left"
        >
          <span className="block text-sm font-medium text-foreground">
            引导
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">
            中断当前回复，把新消息作为下一轮优先执行。
          </span>
        </OptionButton>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        发送时按{' '}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
          {alternateShortcut}
        </kbd>{' '}
        可临时使用另一种行为，不会修改默认设置。
      </p>
    </Section>
  );
}

export function PreferencesSection() {
  const { theme, setTheme, fontStyle, setFontStyle } = useTheme();
  const motion = useMotionPreference();

  return (
    <div className="space-y-4">
      <FollowUpBehaviorSection />

      <Section
        icon={Palette}
        title="界面外观"
        desc="当前设备：明暗、字体和动效偏好不会同步到其他浏览器"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
            <BrandMark />
            <span
              className="flex gap-1.5"
              aria-label="黑曜石、铁灰、旧金、暗红配色"
            >
              {['#101418', '#1B232A', '#C4A46A', '#943F45'].map((color) => (
                <span
                  key={color}
                  aria-hidden="true"
                  className="size-5 rounded-sm border border-control-border"
                  style={{ background: color }}
                />
              ))}
            </span>
          </div>
        </div>

        <div>
          <Label className="mb-2 text-xs text-muted-foreground">明暗模式</Label>
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <OptionButton
                  key={option.value}
                  active={theme === option.value}
                  onClick={() => setTheme(option.value)}
                  className="flex flex-col items-center gap-1 px-2 py-2.5"
                >
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">
                    {option.label}
                  </span>
                </OptionButton>
              );
            })}
          </div>
        </div>

        <div>
          <Label className="mb-2 text-xs text-muted-foreground">字体风格</Label>
          <div className="grid grid-cols-2 gap-2">
            {FONT_OPTIONS.map((option) => (
              <OptionButton
                key={option.value}
                active={fontStyle === option.value}
                onClick={() => setFontStyle(option.value)}
                className="flex flex-col gap-1.5 p-2.5"
              >
                <span
                  className="truncate text-sm leading-snug text-foreground"
                  style={{ fontFamily: option.fontFamily }}
                >
                  {option.sample}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {option.label}
                </span>
              </OptionButton>
            ))}
          </div>
        </div>
        <div>
          <Label className="mb-2 text-xs text-muted-foreground">交互动效</Label>
          <div className="grid grid-cols-3 gap-2">
            {MOTION_OPTIONS.map((option) => (
              <OptionButton
                key={option.value}
                active={motion.level === option.value}
                onClick={() => motion.setLevel(option.value)}
                className="px-2 py-3 text-xs"
              >
                {option.label}
              </OptionButton>
            ))}
          </div>
          <p
            role="status"
            className="mt-2 text-xs leading-5 text-muted-foreground"
          >
            {motion.systemReducedMotion && motion.level === 'full'
              ? '系统已启用减少动态，当前按减少动态呈现。'
              : motion.level === 'full'
                ? '保留短暂的状态过渡与加载提示。'
                : motion.level === 'reduced'
                  ? '保留必要状态，减少位移和持续动画。'
                  : '立即呈现状态变化，停止装饰动画。'}
          </p>
        </div>
      </Section>

      <DesktopNotificationSection />
      <RouteRestoreSection />
    </div>
  );
}
