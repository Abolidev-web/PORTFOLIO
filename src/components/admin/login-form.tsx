"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldAlert, Terminal } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { useApp } from "@/components/providers/app-provider";

export function LoginForm({ hasAdmin }: { hasAdmin: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { theme, toggleTheme } = useApp();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("ایمیل و رمز عبور را وارد کنید.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(
          response.status === 429
            ? "تلاش‌های ورود بیش از حد مجاز است؛ ۱۵ دقیقه بعد دوباره امتحان کنید."
            : response.status === 503
              ? "SESSION_SECRET روی سرور تنظیم نشده است."
              : data.message || "ایمیل یا رمز عبور صحیح نیست.",
        );
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="admin-login-page" dir="rtl">
      <div className="admin-login-grid" aria-hidden="true" />
      <section className="admin-login-brand">
        <Link href="/"><BrandMark /></Link>
        <div>
          <p className="admin-kicker" dir="ltr">SECURE WORKSPACE · SYED</p>
          <h1>مرکز فرمان محتوا و سفارش‌ها.</h1>
          <p>مدیریت درخواست‌های واقعی مشتری، نمونه‌کارها، خدمات، بسته‌ها، مقالات، بازخوردها، سؤالات متداول، عکس شخصی و اطلاعات تماس.</p>
        </div>
        <ul>
          <li><LockKeyhole size={17} /><span>رمز scrypt و نشست JWT قابل ابطال در دیتابیس</span></li>
          <li><ShieldAlert size={17} /><span>محدودسازی تلاش ورود، کوکی HttpOnly و بررسی Origin</span></li>
        </ul>
      </section>

      <section className="admin-login-card">
        <div className="admin-login-card-top">
          <span className="admin-login-icon"><LockKeyhole size={21} /></span>
          <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={toggleTheme}>{theme === "dark" ? "حالت روشن" : "حالت تاریک"}</button>
        </div>
        <h2>ورود مدیر</h2>
        <p>برای ادامه، حساب مدیر سایت را وارد کنید.</p>

        {!hasAdmin ? (
          <div className="admin-setup-notice">
            <Terminal size={20} />
            <div>
              <strong>هنوز حساب مدیر ساخته نشده است.</strong>
              <p>برای امنیت، ساخت مدیر اول فقط از طریق سرور انجام می‌شود:</p>
              <code dir="ltr">{"ADMIN_EMAIL=you@domain.com ADMIN_PASSWORD='StrongPass2026' npm run admin:create -- --email you@domain.com"}</code>
              <p>یا مقدارهای <b>ADMIN_EMAIL</b> و <b>ADMIN_PASSWORD</b> را در <code>.env</code> بگذارید و <code>npm run db:setup</code> را اجرا کنید.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            {error && <div className="admin-form-error" role="alert">{error}</div>}
            <div className="admin-field">
              <label htmlFor="admin-email">ایمیل مدیر</label>
              <div className="admin-input-icon">
                <Mail size={16} />
                <input id="admin-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="admin@domain.com" required />
              </div>
            </div>
            <div className="admin-field">
              <label htmlFor="admin-password">رمز عبور</label>
              <div className="admin-input-icon">
                <LockKeyhole size={16} />
                <input id="admin-password" type={showPassword ? "text" : "password"} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••••••" required />
                <button type="button" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? "پنهان کردن رمز" : "نمایش رمز"}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="admin-btn admin-btn-primary admin-btn-block admin-btn-lg" disabled={pending}>
              {pending ? <LoaderCircle size={18} className="spin" /> : null}
              {pending ? "در حال بررسی…" : "ورود به پنل مدیریت"}
              {!pending && <ArrowRight size={17} />}
            </button>
          </form>
        )}

        <Link href="/" className="admin-back-site"><ArrowRight size={15} />بازگشت به وب‌سایت</Link>
      </section>
    </main>
  );
}
