import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '../stores/auth';
import { LogoLoading } from '../components/common/LogoLoading';
import { api } from '../api/client';
import { extractErrorMessage } from '../utils/error';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AuthShell } from '../components/auth/AuthShell';
import { PRODUCT_BRAND } from '../config/brand';

interface RegisterStatus {
  allowRegistration: boolean;
  requireInviteCode: boolean;
}

type Tab = 'login' | 'register';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>(
    searchParams.get('tab') === 'register' ? 'register' : 'login',
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const initialized = useAuthStore((state) => state.initialized);
  const checkStatus = useAuthStore((state) => state.checkStatus);
  const appName =
    useAuthStore((state) => state.appearance?.appName) || PRODUCT_BRAND.name;

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regInviteCode, setRegInviteCode] = useState('');

  useEffect(() => {
    if (initialized === null) {
      checkStatus();
    } else if (initialized === false) {
      navigate('/setup', { replace: true });
    }
  }, [initialized, checkStatus, navigate]);

  const [regStatus, setRegStatus] = useState<RegisterStatus>({
    allowRegistration: true,
    requireInviteCode: true,
  });
  const [registrationLoaded, setRegistrationLoaded] = useState(false);

  useEffect(() => {
    api
      .get<RegisterStatus>('/api/auth/register/status')
      .then((data) => setRegStatus(data))
      .catch(() => {
        setRegStatus({ allowRegistration: true, requireInviteCode: true });
      })
      .finally(() => setRegistrationLoaded(true));
  }, []);

  const switchTab = (t: Tab) => {
    setTab(t);
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(loginUsername, loginPassword);
      const state = useAuthStore.getState();
      if (state.user?.role === 'admin' && state.setupStatus?.needsSetup) {
        navigate('/setup/providers');
        return;
      }
      const mustChange = useAuthStore.getState().user?.must_change_password;
      navigate(mustChange ? '/settings' : '/chat');
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(
        message === 'Unauthorized' ? '用户名或密码错误' : message || '登录失败',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^[a-zA-Z0-9_]{3,32}$/.test(regUsername)) {
      setError('用户名须为 3-32 位字母、数字或下划线');
      return;
    }
    if (regPassword.length < 8) {
      setError('密码长度不能少于 8 位');
      return;
    }
    if (regPassword.length > 128) {
      setError('密码长度不能超过 128 位');
      return;
    }

    if (!registrationLoaded || !regStatus.allowRegistration || loading) return;
    setLoading(true);
    try {
      const payload: {
        username: string;
        password: string;
        display_name?: string;
        invite_code?: string;
      } = {
        username: regUsername,
        password: regPassword,
        display_name: regDisplayName || undefined,
      };
      if (regStatus.requireInviteCode || regInviteCode.trim()) {
        payload.invite_code = regInviteCode;
      }
      await register(payload);
      const state = useAuthStore.getState();
      if (state.user?.role === 'admin' && state.setupStatus?.needsSetup) {
        navigate('/setup/providers');
        return;
      }
      const mustChange = useAuthStore.getState().user?.must_change_password;
      navigate(mustChange ? '/settings' : '/setup/channels');
    } catch (err) {
      setError(extractErrorMessage(err) || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  if (initialized !== true) {
    return <LogoLoading full />;
  }

  return (
    <AuthShell step={tab === 'login' ? 'ACCESS / 01' : 'ENROLLMENT / 02'}>
      <div className="auth-title-block">
        <span className="archive-eyebrow">
          {tab === 'login' ? 'RETURN TO THE ARCHIVE' : 'A NEW SEQUENCE'}
        </span>
        <h1>{tab === 'login' ? '欢迎回来' : '注册新账户'}</h1>
        <p>
          {tab === 'login'
            ? `登录以继续使用 ${appName}`
            : regStatus.requireInviteCode
              ? '需要邀请码才能注册'
              : '创建你的账户'}
        </p>
      </div>
      {error && (
        <div
          role="alert"
          className="mb-4 p-3 bg-error-bg border border-error/30 rounded-lg text-left"
        >
          <p className="text-sm text-error">{error}</p>
        </div>
      )}

      {/* ── Login form ── */}
      {tab === 'login' && (
        <>
          <form
            onSubmit={handleLogin}
            aria-busy={loading}
            className="text-left"
          >
            <div className="mb-3 lg:mb-4">
              <Label htmlFor="login-username" className="mb-1.5 text-sm">
                用户名
              </Label>
              <Input
                id="login-username"
                autoComplete="username"
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="请输入用户名"
                required
                autoFocus
                className="h-9 bg-background/50"
              />
            </div>

            <div className="mb-5 lg:mb-6">
              <Label htmlFor="login-password" className="mb-1.5 text-sm">
                密码
              </Label>
              <Input
                id="login-password"
                autoComplete="current-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="请输入密码"
                required
                className="h-9 bg-background/50"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full h-9">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? '登录中...' : '登录'}
            </Button>
          </form>

          {regStatus.allowRegistration && (
            <p className="text-center text-sm text-muted-foreground mt-4">
              {regStatus.requireInviteCode ? '有邀请码？' : '还没有账户？'}
              <button
                type="button"
                disabled={loading}
                onClick={() => switchTab('register')}
                className="text-primary hover:text-primary/80 ml-1 font-medium"
              >
                去注册
              </button>
            </p>
          )}
        </>
      )}

      {/* ── Register form ── */}
      {tab === 'register' &&
        registrationLoaded &&
        regStatus.allowRegistration && (
          <>
            <form
              onSubmit={handleRegister}
              aria-busy={loading}
              className="text-left"
            >
              {regStatus.requireInviteCode && (
                <div className="mb-3">
                  <Label htmlFor="reg-invite" className="mb-1.5 text-sm">
                    邀请码
                  </Label>
                  <Input
                    id="reg-invite"
                    type="text"
                    value={regInviteCode}
                    onChange={(e) => setRegInviteCode(e.target.value)}
                    placeholder="请输入邀请码"
                    required
                    autoFocus
                    className="h-9 bg-background/50 font-mono"
                  />
                </div>
              )}

              <div className="mb-3">
                <Label htmlFor="reg-username" className="mb-1.5 text-sm">
                  用户名
                </Label>
                <Input
                  id="reg-username"
                  autoComplete="username"
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="3-32 位字母、数字或下划线"
                  required
                  autoFocus={!regStatus.requireInviteCode}
                  className="h-9 bg-background/50"
                />
              </div>

              <div className="mb-3">
                <Label htmlFor="reg-display" className="mb-1.5 text-sm">
                  显示名称{' '}
                  <span className="text-muted-foreground font-normal">
                    (可选)
                  </span>
                </Label>
                <Input
                  id="reg-display"
                  type="text"
                  value={regDisplayName}
                  onChange={(e) => setRegDisplayName(e.target.value)}
                  placeholder="留空则使用用户名"
                  className="h-9 bg-background/50"
                />
              </div>

              <div className="mb-5 lg:mb-6">
                <Label htmlFor="reg-password" className="mb-1.5 text-sm">
                  密码
                </Label>
                <Input
                  id="reg-password"
                  autoComplete="new-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="至少 8 位"
                  required
                  className="h-9 bg-background/50"
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-9">
                {loading && <Loader2 className="size-4 animate-spin" />}
                {loading ? '注册中...' : '注册'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-4">
              已有账户？
              <button
                type="button"
                disabled={loading}
                onClick={() => switchTab('login')}
                className="text-primary hover:text-primary/80 ml-1 font-medium"
              >
                去登录
              </button>
            </p>
          </>
        )}

      {tab === 'register' && !registrationLoaded && (
        <p role="status">正在读取注册策略…</p>
      )}
      {tab === 'register' &&
        registrationLoaded &&
        !regStatus.allowRegistration && (
          <div className="auth-closed" role="status">
            <h2>当前暂未开放注册</h2>
            <p>请联系管理员获取访问方式，或使用已有账户登录。</p>
            <Button variant="outline" onClick={() => switchTab('login')}>
              返回登录
            </Button>
          </div>
        )}
    </AuthShell>
  );
}
