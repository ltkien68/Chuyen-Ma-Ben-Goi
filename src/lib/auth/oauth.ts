/*
  Liên kết và đăng nhập bằng Google (OAuth 2.0, luồng authorization code).
  Nút chỉ hiện khi đã đặt đủ ID và secret trong .env.
  Tài khoản được nhận diện bằng mã người dùng của Google (cột googleId),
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
} as const;

export type Provider = keyof typeof PROVIDERS;
export type OAuthProfile = { id: string; name: string; picture: string };

export const isProvider = (v: string): v is Provider => Object.hasOwn(PROVIDERS, v);
export const providerLabel = (p: Provider) => PROVIDERS[p].label;
export const providerColumn = (p: Provider) => PROVIDERS[p].column;

/** Điều kiện / dữ liệu Prisma cho cột mã của một bên. */
export const byProvider = (p: Provider, id: string) => ({ [providerColumn(p)]: id }) as { googleId: string };

function credentials(p: Provider) {
  const [id, secret] = PROVIDERS[p].env.map((k) => process.env[k]);
  return id && secret ? { id, secret } : null;
}

export const enabledProviders = () => (Object.keys(PROVIDERS) as Provider[]).filter((p) => credentials(p));

/** Địa chỉ trang đồng ý của Google, hoặc null nếu chưa cấu hình. */
export function authorizeUrl(p: Provider, redirectUri: string, state: string) {
  const c = credentials(p);
  if (!c) return null;
  const q = new URLSearchParams({ client_id: c.id, redirect_uri: redirectUri, response_type: "code", scope: PROVIDERS[p].scope, state });
  q.set("prompt", "select_account"); // cho chọn đúng tài khoản khi máy đăng nhập nhiều Google
  return `${PROVIDERS[p].authUrl}?${q}`;
}

async function getJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`OAuth ${new URL(url).host}: HTTP ${res.status}`);
  return res.json();
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Đổi `code` lấy mã người dùng, tên và ảnh ở Google. */
export async function fetchOAuthProfile(p: Provider, code: string, redirectUri: string): Promise<OAuthProfile> {
  const c = credentials(p);
  if (!c) throw new Error(`Chưa cấu hình đăng nhập ${PROVIDERS[p].label}.`);
  const body = new URLSearchParams({ client_id: c.id, client_secret: c.secret, redirect_uri: redirectUri, code, grant_type: "authorization_code" });
  const token = await getJson("https://oauth2.googleapis.com/token", { method: "POST", body });
  const me = await getJson("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${str(token.access_token)}` } });
  const id = str(me.sub);
  if (!id) throw new Error(`${PROVIDERS[p].label} không trả về mã người dùng.`);
  // Google mặc định trả ảnh 96px (đuôi =s96-c), xin bản 400px cho bằng ảnh đại diện tự tải lên.
  return { id, name: str(me.name), picture: str(me.picture).replace(/=s96-c$/, "=s400-c") };
}
