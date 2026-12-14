"use client";

import { useState, type FormEvent } from "react";
import { Check, LoaderCircle, Plus, ShieldCheck, Trash2, UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";

type UserRecord = { id: number; name: string; email: string; role: string; createdAt: string };
const roleLabels: Record<string, string> = { owner: "مالک", editor: "ویراستار محتوا", finance: "مسئول مالی", media: "مدیر رسانه", viewer: "مشاهده‌گر" };
const roleOptions = ["owner", "editor", "finance", "media", "viewer"];

export function UserManager({ initialUsers, currentUserId }: { initialUsers: UserRecord[]; currentUserId: number }) {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  async function addUser(event: FormEvent) {
    event.preventDefault(); setError(""); setSuccess(""); setBusy(true);
    try {
      const response = await fetch("/api/admin/community/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, role }) });
      const result = await response.json() as { message?: string; id?: number; fields?: Record<string, string> };
      if (!response.ok) throw new Error(result.fields ? Object.values(result.fields)[0] : result.message || "حساب ساخته نشد.");
      const list = await fetch("/api/admin/community/users", { cache: "no-store" });
      const payload = await list.json() as { items?: UserRecord[] };
      if (payload.items) setUsers(payload.items);
      setName(""); setEmail(""); setPassword(""); setRole("editor"); setSuccess("حساب مدیریتی جدید ساخته شد."); router.refresh();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ثبت حساب انجام نشد."); }
    finally { setBusy(false); }
  }

  async function changeRole(user: UserRecord, next: string) {
    if (user.id === currentUserId) return;
    const previous = user.role;
    setUsers((items) => items.map((item) => item.id === user.id ? { ...item, role: next } : item));
    setError(""); setSuccess("");
    try {
      const response = await fetch(`/api/admin/community/users/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: next }) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "تغییر نقش انجام نشد.");
      setSuccess(`سطح دسترسی ${user.name} به‌روز شد.`); router.refresh();
    } catch (updateError) {
      setUsers((items) => items.map((item) => item.id === user.id ? { ...item, role: previous } : item));
      setError(updateError instanceof Error ? updateError.message : "تغییر نقش انجام نشد.");
    }
  }

  async function removeUser(user: UserRecord) {
    if (user.id === currentUserId) { setError("حساب فعال خودتان را نمی‌توانید حذف کنید."); return; }
    if (!window.confirm(`حساب ${user.name} (${user.email}) حذف شود؟ نشست‌های فعال او نیز باطل می‌شوند.`)) return;
    setError(""); setSuccess("");
    try {
      const response = await fetch(`/api/admin/community/users/${user.id}`, { method: "DELETE" });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "حذف حساب انجام نشد.");
      setUsers((items) => items.filter((item) => item.id !== user.id)); setSuccess("حساب مدیریتی حذف شد."); router.refresh();
    } catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "حذف حساب انجام نشد."); }
  }

  return <div className="admin-user-manager">
    {error && <p className="admin-error-banner" role="alert">{error}</p>}{success && <p className="admin-success-banner" role="status"><Check size={15} />{success}</p>}
    <form className="admin-user-create-card" onSubmit={addUser}><div className="admin-editor-heading"><span className="admin-editor-icon"><UserRoundPlus size={18} /></span><div><strong>افزودن مدیر جدید</strong><small>رمز اولیه پس از ذخیره به‌شکل هش امن نگهداری می‌شود.</small></div></div><div className="admin-form-grid">
      <label className="admin-form-field"><span>نام نمایشی *</span><input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="admin-form-field"><span>ایمیل *</span><input required type="email" dir="ltr" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className="admin-form-field"><span>رمز اولیه *</span><input required type="password" dir="ltr" minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /><small>حداقل ۱۲ نویسه و شامل حرف و عدد؛ رمز را از مسیر امن به مدیر تحویل دهید.</small></label>
      <label className="admin-form-field"><span>نقش</span><select value={role} onChange={(event) => setRole(event.target.value)}>{roleOptions.map((item) => <option key={item} value={item}>{roleLabels[item]}</option>)}</select></label>
    </div><div className="admin-user-create-footer"><p><ShieldCheck size={15} />فقط مالک سامانه می‌تواند مدیران و دسترسی‌ها را تغییر دهد.</p><button className="admin-primary-button" type="submit" disabled={busy}>{busy ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />}{busy ? "در حال ایجاد…" : "ساخت حساب مدیر"}</button></div></form>
    <section className="admin-list-card"><div className="admin-list-toolbar"><div><span className="admin-list-icon"><ShieldCheck size={17} /></span><strong>حساب‌های مدیریتی</strong><small>{new Intl.NumberFormat("fa-IR").format(users.length)} حساب</small></div></div><div className="admin-record-list">{users.map((user) => <article className="admin-record admin-user-record" key={user.id}><div className="admin-record-main"><span className="admin-avatar admin-avatar-row">{user.name.slice(0, 1)}</span><div className="admin-record-copy"><h2>{user.name}{user.id === currentUserId && <small className="admin-self-tag">حساب شما</small>}</h2><p dir="ltr">{user.email}</p></div></div><div className="admin-record-actions"><label className="sr-only" htmlFor={`role-${user.id}`}>نقش {user.name}</label><select id={`role-${user.id}`} className="admin-status-select" value={user.role} disabled={user.id === currentUserId} onChange={(event) => void changeRole(user, event.target.value)}>{roleOptions.map((item) => <option key={item} value={item}>{roleLabels[item]}</option>)}</select><button type="button" className="admin-icon-button danger" disabled={user.id === currentUserId} onClick={() => void removeUser(user)} aria-label={`حذف ${user.name}`}><Trash2 size={15} /></button></div></article>)}</div></section>
  </div>;
}
