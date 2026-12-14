"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import CoverCropper from "@/components/admin/CoverCropper";
import { btnGhost, btnPrimary, field, hint, label } from "@/components/admin/ui";
import { changePassword, getProfile, removeAvatar, setTag, unlinkAccount, updateName, uploadAvatar, type Profile, type ProfileState } from "@/lib/auth/profile";
import { badgeOf, shownLevel, TIERS } from "@/lib/tags";
import Avatar from "./Avatar";
import GoogleWord from "./GoogleWord";
import StreakCalendar from "./StreakCalendar";
import TagBadge from "./TagBadge";

// Báo cho header (AccountMenu) lấy lại tên và ảnh mới.
const notifyHeader = () => window.dispatchEvent(new Event("tai-khoan"));

const card = "rounded-xl border border-tide bg-abyss p-6";

function Message({ state }: { state: ProfileState }) {
  if (state.error) return <p role="alert" className="text-sm text-ember">{state.error}</p>;
  if (state.ok) return <p role="status" className="text-sm text-wisp">{state.ok}</p>;
  return null;
}

function NameForm({ name, onSaved }: { name: string; onSaved: () => void }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateName, {});
  useEffect(() => {
    if (state.ok) onSaved();
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps -- chỉ chạy khi có kết quả lưu mới
  return (
    <form action={action} className={`${card} space-y-4`}>
      <h2 className="font-semibold">Tên hiển thị</h2>
      <div>
        <label htmlFor="name" className={label}>Tên</label>
        <input id="name" name="name" required minLength={2} maxLength={40} defaultValue={name} autoComplete="nickname" className={field} />
      </div>
      <Message state={state} />
      <button disabled={pending} className={btnPrimary}>{pending ? "Đang lưu…" : "Lưu tên"}</button>
    </form>
  );
}

function PasswordForm({ needsCurrent, onSaved }: { needsCurrent: boolean; onSaved: () => void }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(changePassword, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) {
      form.current?.reset();
      onSaved();
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps -- chỉ chạy khi có kết quả lưu mới
  return (
    <form ref={form} action={action} className={`${card} space-y-4`}>
      <h2 className="font-semibold">Đổi mật khẩu</h2>
      {needsCurrent ? (
        <div>
          <label htmlFor="current" className={label}>Mật khẩu hiện tại</label>
          <input id="current" name="current" type="password" required maxLength={128} autoComplete="current-password" className={field} />
        </div>
      ) : (
        <p className={hint}>Bạn vừa đăng nhập bằng Google nên đặt mật khẩu mới được ngay, không cần mật khẩu cũ.</p>
      )}
      <div>
        <label htmlFor="password" className={label}>Mật khẩu mới</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={field} />
        <p className={hint}>Ít nhất 8 ký tự. Đổi xong, các thiết bị khác sẽ phải đăng nhập lại.</p>
      </div>
      <div>
        <label htmlFor="confirm" className={label}>Nhập lại mật khẩu mới</label>
        <input id="confirm" name="confirm" type="password" required maxLength={128} autoComplete="new-password" className={field} />
      </div>
      <Message state={state} />
      <button disabled={pending} className={btnPrimary}>{pending ? "Đang đổi…" : "Đổi mật khẩu"}</button>
    </form>
  );
}

function AvatarCard({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [cropping, setCropping] = useState<File | null>(null);
  const [state, setState] = useState<ProfileState>({});
  const [pending, start] = useTransition();

  function upload(blob: Blob) {
    setCropping(null);
    start(async () => {
      const fd = new FormData();
      fd.append("file", blob, "avatar.webp");
      const r = await uploadAvatar(fd);
      setState(r.error ? { error: r.error } : { ok: "Đã đổi ảnh đại diện." });
      if (r.url) onSaved();
    });
  }

  return (
    <div className={`${card} flex flex-wrap items-center gap-5`}>
      <Avatar name={profile.name} url={profile.avatar} className="size-20 text-3xl" />
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            <span className="truncate">{profile.name}</span>
            {shownBadge(profile) && <TagBadge badge={shownBadge(profile)!} />}
          </p>
          <p className="truncate text-sm text-fog">{profile.login || "Đăng nhập bằng Google"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = ""; // chọn lại cùng file vẫn mở khung cắt
              if (f) setCropping(f);
            }}
          />
          <button type="button" disabled={pending} onClick={() => input.current?.click()} className={btnGhost}>
            {pending ? "Đang tải lên…" : profile.avatar ? "Đổi ảnh" : "Chọn ảnh"}
          </button>
          {profile.avatar && (
            <button
              type="button"
              disabled={pending}
              onClick={() => start(async () => { await removeAvatar(); setState({ ok: "Đã xóa ảnh đại diện." }); onSaved(); })}
              className={btnGhost}
            >
              Xóa ảnh
            </button>
          )}
        </div>
        <Message state={state} />
      </div>
      {cropping && (
        <CoverCropper file={cropping} out={[400, 400]} round title="Cắt ảnh đại diện" onCancel={() => setCropping(null)} onDone={upload} />
      )}
    </div>
  );
}

// Lỗi do /api/oauth/.../callback gửi về qua ?loi= khi liên kết không được.
const LINK_ERRORS: Record<string, string> = {
  huy: "Bạn đã hủy liên kết.",
  "het-han": "Yêu cầu liên kết đã hết hạn. Hãy bấm lại.",
  "da-dung": "Tài khoản đó đã liên kết với một người dùng khác.",
  "that-bai": "Không liên kết được. Hãy thử lại sau.",
};

function LinksCard({ profile, error, onSaved }: { profile: Profile; error?: string; onSaved: () => void }) {
  const [state, setState] = useState<ProfileState>(error && Object.hasOwn(LINK_ERRORS, error) ? { error: LINK_ERRORS[error] } : {});
  const [pending, start] = useTransition();
  return (
    <div className={`${card} space-y-4`}>
      <div>
        <h2 className="font-semibold">Liên kết tài khoản</h2>
        <p className={hint}>Liên kết rồi thì lần sau đăng nhập bằng một nút bấm, và đặt lại được mật khẩu nếu quên.</p>
      </div>
      {profile.links.map((l) => (
        <div key={l.provider} className="flex items-center justify-between gap-3 rounded-lg border border-tide px-3 py-2 text-sm">
          <span>
            <span className="font-medium">{l.provider === "google" ? <GoogleWord /> : l.label}</span>
            <span className="block text-xs text-fog">{l.linked ? "Đã liên kết" : "Chưa liên kết"}</span>
          </span>
          {l.linked ? (
            // Đăng ký bằng Google (không có tên đăng nhập) thì không cho hủy: sẽ mất đường vào.
            profile.login && <button
              type="button"
              disabled={pending}
              onClick={() => start(async () => { setState(await unlinkAccount(l.provider)); onSaved(); })}
              className={btnGhost}
            >
              Hủy liên kết
            </button>
          ) : (
            // Thẻ <a> thường: route chuyển hướng, không được tải trước.
            <a href={`/api/oauth/${l.provider}?lien-ket=1`} className={btnGhost}>Liên kết</a>
          )}
        </div>
      ))}
      <Message state={state} />
    </div>
  );
}

const shownBadge = (p: Profile) => {
  const t = p.tags.find((t) => t.genreId === p.tagGenreId);
  return t ? badgeOf(t.names, shownLevel(t.level, p.tagTier)) : null;
};

function TagsCard({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [state, setState] = useState<ProfileState>({});
  const [pending, start] = useTransition();
  const pick = (id: number | null, tier: number | null = null) =>
    start(async () => {
      const r = await setTag(id, tier);
      setState(r);
      if (r.ok) onSaved();
    });
  const option = "flex items-center gap-3 px-3 py-2 text-sm";

  return (
    <fieldset className={`${card} space-y-4`} disabled={pending} aria-labelledby="danh-hieu">
      <h2 id="danh-hieu" className="font-semibold">Danh hiệu</h2>
      <div className="space-y-2">
        <label className={`${option} cursor-pointer rounded-lg border border-tide`}>
          <input type="radio" name="tag" checked={profile.tagGenreId === null} onChange={() => pick(null)} className="accent-wisp" />
          Không hiện danh hiệu
        </label>
        {profile.tags.map((t) => (
          <div key={t.genreId} className="rounded-lg border border-tide">
            <label className={`${option} ${t.level ? "cursor-pointer" : ""}`}>
              <input
                type="radio"
                name="tag"
                disabled={!t.level}
                checked={profile.tagGenreId === t.genreId}
                onChange={() => pick(t.genreId)}
                className="accent-wisp"
              />
              <span className="min-w-0 flex-1 font-medium">{t.genre}</span>
              <span className="shrink-0 text-xs tabular-nums text-fog">
                {t.level < TIERS.length ? `${t.read}/${TIERS[t.level]} chương` : `${t.read} chương · cao nhất`}
              </span>
            </label>
            {/* Cả năm mốc: đã đạt thì bấm để chọn hiện bậc đó, chưa đạt thì mờ kèm số chương cần đọc */}
            <ul className="flex flex-wrap items-center gap-x-2 gap-y-2.5 px-3 pb-3">
              {t.names.map((name, i) => (
                <li key={name}>
                  {i < t.level ? (
                    // Bấm bậc cao nhất thì lưu null, để lên bậc mới là tự đổi theo.
                    <button
                      type="button"
                      aria-pressed={profile.tagGenreId === t.genreId && shownLevel(t.level, profile.tagTier) === i + 1}
                      onClick={() => pick(t.genreId, i + 1 === t.level ? null : i + 1)}
                      className="press flex cursor-pointer rounded-full p-0.5 ring-wisp ring-offset-2 ring-offset-abyss aria-pressed:ring-2"
                    >
                      <TagBadge badge={badgeOf(t.names, i + 1)!} />
                    </button>
                  ) : (
                    <span className="inline-block whitespace-nowrap rounded-full border border-dashed border-tide px-2 py-0.5 text-[11px] leading-tight text-fog">
                      {name} · {TIERS[i]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Message state={state} />
    </fieldset>
  );
}

/** Trang quản lý tài khoản. Lấy dữ liệu ở trình duyệt vì server action làm mới được token khi hết hạn. */
export default function ProfilePanel({ error }: { error?: string }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>();

  const load = () =>
    getProfile().then((p) => {
      if (!p) return router.replace("/dang-nhap");
      setProfile(p);
    });

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saved = () => load().then(notifyHeader);

  if (!profile) return <p className="py-16 text-center text-sm text-fog">Đang tải…</p>;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <AvatarCard profile={profile} onSaved={saved} />
      <StreakCalendar days={profile.days} className={card} />
      <TagsCard profile={profile} onSaved={() => load()} />
      <NameForm name={profile.name} onSaved={saved} />
      {profile.links.length > 0 && <LinksCard profile={profile} error={error} onSaved={() => load()} />}
      {/* Không có tên đăng nhập thì mật khẩu không dùng để đăng nhập được */}
      {profile.login && <PasswordForm needsCurrent={profile.needsCurrent} onSaved={() => load()} />}
    </div>
  );
}
