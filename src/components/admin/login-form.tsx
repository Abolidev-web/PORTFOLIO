"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck, Terminal } from "lucide-react";

export function LoginForm({ hasAdmin }: { hasAdmin: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) { setError("ایمیل و رمز عبور را وارد کنید."); return; }
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), password }) });
      const data = await response.json() as { message?: string };
      if (!response.ok) {
        setError(response.status === 429 ? "تلاش‌های ورود بیش از حد مجاز است؛ بعداً دوباره امتحان کنید." : response.status === 503 ? "کلید امن نشست روی سرور تنظیم نشده است." : data.message || "ایمیل یا رمز عبور صحیح نیست.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch { setError("ارتباط با سرور برقرار نشد."); }
    finally { setPending(false); }
  }

  return <main className="admin-login-page" dir="rtl">
    <section className="admin-login-story">
      <Link href="/" className="admin-login-brand"><Image src="/images/hosseiniyeh-seal.jpg" alt="نشان حسینیه حضرت موسی بن جعفر (ع)" width={74} height={74} /><span><strong>حسینیه حضرت موسی بن جعفر (ع)</strong><small>روستای سیوجان · پنل مدیریت</small></span></Link>
      <div className="admin-login-story-copy"><span className="admin-kicker">فضای مدیریت امن</span><h1>سامان‌دهی پایگاه، با امانت‌داری.</h1><p>مدیریت خبرها، مراسم، آرشیو، پیام‌ها و گزارش نذورات با سطح دسترسی مشخص و ثبت رویدادهای مدیریتی.</p></div>
      <div className="admin-login-security"><div><ShieldCheck size={18} /><span><strong>نشست امن و قابل ابطال</strong><small>کوکی HttpOnly و اعتبارسنجی سمت سرور</small></span></div><div><LockKeyhole size={18} /><span><strong>دسترسی بر اساس نقش</strong><small>مالک، ویراستار، مالی، رسانه و مشاهده‌گر</small></span></div></div>
      <span className="admin-login-ornament" aria-hidden="true">۞</span>
    </section>
    <section className="admin-login-panel">
      <span className="login-panel-icon"><LockKeyhole size={21} /></span><span className="admin-kicker">ورود مدیران</span><h2>خوش آمدید</h2><p className="login-panel-lead">برای ادامه، اطلاعات حساب مدیریتی خود را وارد کنید.</p>
      {!hasAdmin ? <div className="admin-setup-notice"><Terminal size={20} /><div><strong>حساب مدیریتی هنوز ساخته نشده است.</strong><p>روی سرور، ابتدا <code>.env</code> را با رمز یکتای قوی و کلیدهای امن تنظیم کنید؛ سپس مدیر اول را بسازید:</p><code className="setup-command" dir="ltr">ADMIN_EMAIL=you@domain.com ADMIN_PASSWORD=&apos;یک-رمز-قوی&apos; npm run db:setup</code><p>یا پس از راه‌اندازی دیتابیس، دستور <code>npm run admin:create -- --email … --name …</code> را اجرا کنید و رمز را از متغیر محیطی بخوانید.</p></div></div> : <form className="admin-login-form" onSubmit={submit} noValidate>
        {error && <div className="admin-login-error" role="alert">{error}</div>}
        <label className="admin-login-field"><span>ایمیل مدیر</span><div><Mail size={16} /><input type="email" dir="ltr" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" required /></div></label>
        <label className="admin-login-field"><span>رمز عبور</span><div><LockKeyhole size={16} /><input type={showPassword ? "text" : "password"} dir="ltr" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••••••" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "پنهان کردن رمز" : "نمایش رمز"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
        <button className="admin-login-submit" type="submit" disabled={pending}>{pending ? <LoaderCircle size={18} className="spin" /> : null}{pending ? "در حال بررسی…" : "ورود به پنل"}<ArrowLeft size={16} /></button>
      </form>}
      <Link href="/" className="admin-login-back"><ArrowLeft size={15} />بازگشت به پایگاه عمومی</Link>
    </section>
  </main>;
}
