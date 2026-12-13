/*
  Liên kết và đăng nhập bằng Google / Facebook (OAuth 2.0, luồng authorization code).
  Nút chỉ hiện khi đã đặt đủ ID và secret của bên đó trong .env.
  Tài khoản được nhận diện bằng mã người dùng của bên đó (cột googleId / facebookId),
  không dựa vào email, nên không xin quyền đọc email.
*/

const PROVIDERS = {
  google: {
    label: "Google",
    env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    scope: "openid profile",
    column: "googleId",
  },
  facebook: {
    label: "Facebook",
    env: ["FACEBOOK_APP_ID", "FACEBOOK_APP_SECRET"],
    authUrl: "https://www.facebook.com/dialog/oauth",
    scope: "public_profile",
    column: "facebookId",
  },
} as const;

export type Provider = keyof typeof PROVIDERS;

export const isProvider = (v: string): v is Provider => Object.hasOwn(PROVIDERS, v);
export const providerLabel = (p: Provider) => PROVIDERS[p].label;
export const providerColumn = (p: Provider) => PROVIDERS[p].column;

/** Điều kiện / dữ liệu Prisma cho cột mã của một bên. */
export const byProvider = (p: Provider, id: string) => (p === "google" ? { googleId: id } : { facebookId: id });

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
  if (p === "google") q.set("prompt", "select_account"); // cho chọn đúng tài khoản khi máy đăng nhập nhiều Google
  return `${PROVIDERS[p].authUrl}?${q}`;
}

async function getJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`OAuth ${new URL(url).host}: HTTP ${res.status}`);
  return res.json();
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Đổi `code` lấy mã người dùng ở Google / Facebook. */
export async function fetchOAuthId(p: Provider, code: string, redirectUri: string) {
  const c = credentials(p);
  if (!c) throw new Error(`Chưa cấu hình đăng nhập ${PROVIDERS[p].label}.`);
  const params = new URLSearchParams({ client_id: c.id, client_secret: c.secret, redirect_uri: redirectUri, code });

  let id: string;
  if (p === "google") {
    params.set("grant_type", "authorization_code");
    const token = await getJson("https://oauth2.googleapis.com/token", { method: "POST", body: params });
    const me = await getJson("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${str(token.access_token)}` } });
    id = str(me.sub);
  } else {
    const token = await getJson(`https://graph.facebook.com/oauth/access_token?${params}`);
    const me = await getJson("https://graph.facebook.com/me?fields=id", { headers: { Authorization: `Bearer ${str(token.access_token)}` } });
    id = str(me.id);
  }
  if (!id) throw new Error(`${PROVIDERS[p].label} không trả về mã người dùng.`);
  return id;
}
