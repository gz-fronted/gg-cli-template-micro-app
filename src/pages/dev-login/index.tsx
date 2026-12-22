import { BankOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { useRequest } from '@gz-fronted/gz-pc/hooks';
import zhCN from 'antd/locale/zh_CN';
import {
  Button,
  Card,
  ConfigProvider,
  Form,
  getDesignTokenCssVariables,
  Input,
  message,
} from 'gz-ui-web';
import { useRef, type CSSProperties, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { devLogin } from '@/api/dev-auth';
import { isDevLoginPathname, persistStoredToken } from '@/config/dev-login';
import { useGlobalStore } from '@/store/useGlobalStore';
import loginBackground from './assets/background.png';
import logoLeftWhiteIcon from './assets/icon-logo-white.svg';
import logoRightWhiteText from './assets/white-text.svg';
import styles from './index.module.less';
import { encodePassword } from './password';

const TEMPLATE_SCOPE = '{{ projectName }}';
const MICRO_APP_SCOPE = TEMPLATE_SCOPE.startsWith('{{') ? 'micro-app' : TEMPLATE_SCOPE;
const DEFAULT_ORG_NAME = '国泰海通证券';
const USERNAME_PATTERN = /^[A-Za-z0-9_-]{1,20}$/;

const resolveDevAssetUrl = (assetUrl: string): string => {
  if (
    typeof window === 'undefined' ||
    assetUrl.startsWith('data:') ||
    assetUrl.startsWith('blob:')
  ) {
    return assetUrl;
  }

  try {
    const parsed = new URL(assetUrl, window.location.origin);
    if (parsed.origin !== window.location.origin) {
      return `${window.location.origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    return assetUrl;
  } catch {
    return assetUrl;
  }
};

const DEV_LOGIN_DARK_TOKEN_VARIABLES = getDesignTokenCssVariables({
  includeComponents: false,
  includeCustom: true,
  themeMode: 'gold-dark',
});

interface DevLoginFormValues {
  orgName: string;
  username: string;
  password: string;
}

interface DevLoginLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

const resolveRedirectTarget = (state: unknown): string => {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return '/';
  }

  const from = (state as DevLoginLocationState).from;
  const pathname = from?.pathname;

  if (typeof pathname !== 'string' || !pathname || isDevLoginPathname(pathname)) {
    return '/';
  }

  return `${pathname}${from?.search ?? ''}${from?.hash ?? ''}`;
};

const DevLoginContent: React.FC = () => {
  const submittingRef = useRef(false);
  const [messageApi, messageContextHolder] = message.useMessage();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = resolveRedirectTarget(location.state);
  const { loading, runAsync: submitDevLogin } = useRequest(devLogin, {
    manual: true,
  });

  const handleFinish = async (values: DevLoginFormValues): Promise<void> => {
    if (submittingRef.current || loading) {
      return;
    }

    submittingRef.current = true;

    try {
      const result = await submitDevLogin({
        orgName: values.orgName,
        username: values.username,
        password: encodePassword(values.password),
      });

      if (!result?.access_token) {
        throw new Error('登录响应缺少 access_token');
      }

      persistStoredToken(result.access_token);
      useGlobalStore.getState().setGlobalState({
        token: result.access_token,
        user: {
          name: values.username,
          dept: values.orgName,
          role: '',
        },
      });
      messageApi.success('登录成功');
      navigate(redirectTarget, { replace: true });
    } catch {
      // Keycloak 登录失败时后端可能直接响应 400 且无统一 msg，这里统一给出明确提示。
      messageApi.error('登录失败，请稍后重试');
    } finally {
      submittingRef.current = false;
    }
  };

  const handlePreventDuplicateSubmit = (event: MouseEvent<HTMLElement>): void => {
    if (!submittingRef.current && !loading) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  };

  const resolvedBackgroundUrl = resolveDevAssetUrl(loginBackground);
  const resolvedBrandLogoUrl = resolveDevAssetUrl(logoLeftWhiteIcon);
  const resolvedBrandTextUrl = resolveDevAssetUrl(logoRightWhiteText);
  const loginPageStyle = {
    ...DEV_LOGIN_DARK_TOKEN_VARIABLES,
    '--dev-login-bg-image': `url("${resolvedBackgroundUrl}")`,
  } as CSSProperties;

  return (
    <div className={styles.loginPage} style={loginPageStyle}>
      {messageContextHolder}
      <div className={styles.pageBrand}>
        <img className={styles.pageBrandLogo} src={resolvedBrandLogoUrl} alt="智道资产管理系统" />
        <img className={styles.pageBrandText} src={resolvedBrandTextUrl} alt="智道资产管理系统" />
      </div>

      <div className={styles.loginShell}>
        <Card
          variant="borderless"
          className={`${styles.loginCard} ${styles.gradientBorderRounded}`}
        >
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>欢迎登录智道</h2>
            <p className={styles.cardSubtitle}>Welcome to login</p>
          </div>

          <Form
            name="dev-login"
            initialValues={{ orgName: DEFAULT_ORG_NAME }}
            onFinish={handleFinish}
            layout="vertical"
            autoComplete="off"
            disabled={loading}
          >
            <Form.Item
              name="orgName"
              rules={[{ required: true, message: '请输入机构全称' }]}
              className={styles.formItem}
            >
              <Input
                disabled
                prefix={<BankOutlined />}
                placeholder="请输入机构全称"
                autoComplete="off"
                className={styles.inputField}
              />
            </Form.Item>

            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户账号' },
                {
                  pattern: USERNAME_PATTERN,
                  message: '请输入1-20位，可输入字母、数字、下划线及中划线',
                },
              ]}
              className={styles.formItem}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="用户账号"
                autoComplete="new-password"
                className={styles.inputField}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入登录密码' }]}
              className={styles.passwordItem}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="登录密码"
                autoComplete="new-password"
                className={styles.inputField}
              />
            </Form.Item>

            <Form.Item className={styles.submitItem}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                disabled={loading}
                onClick={handlePreventDuplicateSubmit}
                className={styles.submitButton}
              >
                登录
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
};

const DevLogin: React.FC = () => (
  <ConfigProvider
    button={{ autoInsertSpace: false }}
    cssVarScope={`${MICRO_APP_SCOPE}-dev-login`}
    locale={zhCN}
    prefixCls={MICRO_APP_SCOPE}
    theme={{ hashed: false }}
    themeMode="gold-dark"
  >
    <DevLoginContent />
  </ConfigProvider>
);

export default DevLogin;
