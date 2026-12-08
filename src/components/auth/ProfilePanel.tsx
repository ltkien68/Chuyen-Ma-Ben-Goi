"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import CoverCropper from "@/components/admin/CoverCropper";
import { btnGhost, btnPrimary, field, hint, label } from "@/components/admin/ui";
import { changePassword, getProfile, removeAvatar, updateName, uploadAvatar, type Profile, type ProfileState } from "@/lib/auth/profile";
import Avatar from "./Avatar";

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

function PasswordForm() {
  const [state, action, pending] = useActionState<ProfileState, FormData>(changePassword, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className={`${card} space-y-4`}>
      <h2 className="font-semibold">Đổi mật khẩu</h2>
      <div>
        <label htmlFor="current" className={label}>Mật khẩu hiện tại</label>
        <input id="current" name="current" type="password" required maxLength={128} autoComplete="current-password" className={field} />
      </div>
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
          <p className="truncate font-semibold">{profile.name}</p>
          <p className="truncate text-sm text-fog">{profile.email}</p>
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

/** Trang quản lý tài khoản. Lấy dữ liệu ở trình duyệt vì server action làm mới được token khi hết hạn. */
export default function ProfilePanel() {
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
      <NameForm name={profile.name} onSaved={saved} />
      <PasswordForm />
    </div>
  );
}
