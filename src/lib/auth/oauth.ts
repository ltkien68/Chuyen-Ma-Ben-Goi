/*
  Đăng nhập bằng Google / Facebook (OAuth 2.0, luồng authorization code).
  Nút chỉ hiện khi đã đặt đủ ID và secret của bên đó trong .env.
  Tài khoản tạo theo cách này không có mật khẩu: cột passwordHash ghi "oauth:<bên>",
  verifyPassword luôn từ chối chuỗi đó.
*/

const PROVIDERS = {
  google: {
    label: "Google",
    env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    scope: "openid email profile",
  },
  facebook: {
    label: "Facebook",
    env: ["FACEBOOK_APP_ID", "FACEBOOK_APP_SECRET"],
    authUrl: "https://www.facebook.com/dialog/oauth",
    scope: "email,public_profile",
  },
} as const;

export type Provider = keyof typeof PROVIDERS;

export const isProvider = (v: string): v is Provider => Object.hasOwn(PROVIDERS, v);
export const providerLabel = (p: Provider) => PROVIDERS[p].label;
export const oauthMarker = (p: Provider) => `oauth:${p}`;

function credentials(p: Provider) {
  const [id, secret] = PROVIDERS[p].env.map((k) => process.env[k]);
  return id && secret ? { id, secret } : null;
}

export const enabledProviders = () => (Object.keys(PROVIDERS) as Provider[]).filter((p) => credentials(p));

/** Địa chỉ trang đồng ý của Google / Facebook, hoặc null nếu chưa cấu hình. */
export function authorizeUrl(p: Provider, redirectUri: string, state: string) {
  const c = credentials(p);
  if (!c) return null;
  const q = new URLSearchParams({ client_id: c.id, redirect_uri: redirectUri, response_type: "code", scope: PROVIDERS[p].scope, state });
  return `${PROVIDERS[p].authUrl}?${q}`;
}

async function getJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`OAuth ${new URL(url).host}: HTTP ${res.status}`);
  return res.json();
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Đổi `code` lấy email và tên. email rỗng nghĩa là không có email đã xác minh. */
export async function fetchOAuthProfile(p: Provider, code: string, redirectUri: string) {
  const c = credentials(p);
  if (!c) throw new Error(`Chưa cấu hình đăng nhập ${PROVIDERS[p].label}.`);
  const params = new URLSearchParams({ client_id: c.id, client_secret: c.secret, redirect_uri: redirectUri, code });

  if (p === "google") {
    params.set("grant_type", "authorization_code");
    const token = await getJson("https://oauth2.googleapis.com/token", { method: "POST", body: params });
    const me = await getJson("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${str(token.access_token)}` } });
    return { email: me.email_verified === true ? str(me.email).toLowerCase() : "", name: str(me.name) };
  }

  const token = await getJson(`https://graph.facebook.com/oauth/access_token?${params}`);
  const me = await getJson("https://graph.facebook.com/me?fields=name,email", { headers: { Authorization: `Bearer ${str(token.access_token)}` } });
  // Facebook chỉ trả email khi tài khoản có email hợp lệ (đăng ký bằng số điện thoại thì không có).
  return { email: str(me.email).toLowerCase(), name: str(me.name) };
}
