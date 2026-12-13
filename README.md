<div dir="rtl">

# SYED ABOLFAZL — پورتفولیو، دریافت سفارش و پنل مدیریت

وب‌سایت کامل برند شخصی **SYED ABOLFAZL** (برند: **SYED** | شخص: **سید ابوالفضل**)؛ دوزبانه **فارسی / English** با پشتیبانی کامل **RTL / LTR**، حالت **تاریک / روشن**، پایگاه‌داده واقعی **SQLite**، ثبت سفارش همراه پیوست خصوصی و **کد پیگیری**، اعلان ایمیل (**Resend**) و پیامک (**Kavenegar**)، و پنل مدیریت امن برای سفارش‌ها، محتوا، رسانه‌ها و تنظیمات سایت.

[![Deploy GitHub Pages](https://github.com/Abolidev-web/PORTFOLIO/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Abolidev-web/PORTFOLIO/actions/workflows/deploy-pages.yml)
[![CI](https://github.com/Abolidev-web/PORTFOLIO/actions/workflows/ci.yml/badge.svg)](https://github.com/Abolidev-web/PORTFOLIO/actions/workflows/ci.yml)

### 🌐 نسخه آنلاین (GitHub Actions → GitHub Pages)

- **فارسی:** <https://abolidev-web.github.io/PORTFOLIO/>
- **English:** <https://abolidev-web.github.io/PORTFOLIO/en/>
- **دموی تعاملی فروشگاه Aurvana:** [فارسی](https://abolidev-web.github.io/PORTFOLIO/demo/aurvana/) · [English](https://abolidev-web.github.io/PORTFOLIO/en/demo/aurvana/)
- **وضعیت و لاگ انتشار:** [Actions → Deploy GitHub Pages](https://github.com/Abolidev-web/PORTFOLIO/actions/workflows/deploy-pages.yml)

> **تفاوت میزبانی استاتیک و سروری:** GitHub Pages فقط فایل‌های استاتیک را سرو می‌کند و ران‌تایم Node.js یا دیسک پایدار ندارد. بنابراین روی لینک Pages تمام بخش‌های نمایشی، هر دو زبان (`/` و `/en/`)، تم تاریک/روشن، نمونه‌کارها، مطالعات موردی، مقالات، جست‌وجوی سمت کاربر (`search-index.json`)، رزومه چاپی، فایل `vCard` و 404 سفارشی کار می‌کنند؛ اما **ثبت واقعی سفارش، پیگیری کد، ورود مدیر و اعلان‌ها** نیازمند اجرای سروری هستند و در نسخه Pages با پیام شفاف «نسخه نمایشی استاتیک» اعلام می‌شوند (هیچ کد پیگیری ساختگی یا فرم ورود نمایشی تولید نمی‌شود). برای آنلاین‌کردن نسخه کامل بک‌اند، ورکفلوی آماده [`deploy-vps.yml`](#استقرار-کامل-سروری-با-github-actions) در همین مخزن قرار دارد.

---

## انتشار خودکار با GitHub Actions

سه ورکفلو در `.github/workflows/` تعریف شده است:

| ورکفلو | تریگر | کار |
|---|---|---|
| `ci.yml` | Push روی `main`، Pull Request به `main`، دستی | دو جاب موازی: **Full-stack** (`typecheck` + `lint` + تست‌های Vitest + `next build` با دیتابیس موقت) و **Static Pages export** (ساخت و راستی‌آزمایی هر دو درخت FA و EN زیر `/PORTFOLIO`) |
| `deploy-pages.yml` | Push روی `main` + `workflow_dispatch` | خواندن `origin` و `base_path` از `actions/configure-pages` (سازگار با دامنه اختصاصی یا Fork)، ساخت `_site/` (فارسی) و `_site/en/` (انگلیسی) همراه `.nojekyll`، آپلود آرتیفکت و انتشار روی `github-pages`، سپس **Smoke test زنده HTTPS** روی صفحات FA/EN، مطالعه موردی، دموی Aurvana، مقاله، `search-index.json`، `vCard`، `robots.txt`، `sitemap.xml` و نشانی واقعی `og:image` |
| `deploy-vps.yml` | فقط `workflow_dispatch` (محیط `production`) | استقرار نسخه کامل Node.js روی VPS با SSH: `npm ci`، `next build`، `db:setup`، ری‌استارت PM2 و بررسی `/api/health`؛ `.env` و `data/` روی سرور دست‌نخورده باقی می‌مانند |

### ساخت محلی نسخه Pages

```bash
# پیش‌فرض: خروجی در _site/ با basePath=/PORTFOLIO و origin=http://127.0.0.1:3100
npm run build:pages

# سفارشی (مثلاً ریشه دامنه اختصاصی):
node scripts/build-pages.mjs --origin https://syedabolfazl.com --base-path "" --site-dir _site
```

- اسکریپت `scripts/build-pages.mjs` دیتابیس و آپلود موقت جداگانه در `/tmp` می‌سازد و به `data/portfolio.sqlite` یا `.env` محلی دست نمی‌زند.
- حین بیلد استاتیک، مسیرهای `src/app/api` و `src/app/admin` موقتاً در پوشه موقت پارک و در `finally` دقیقاً بازیابی می‌شوند؛ به‌جای پنل سروری، صفحه شفاف `static-pages/admin/` قرار می‌گیرد.
- اسکریپت `scripts/export-static-data.ts` خروجی جست‌وجوی دوزبانه از محتوای منتشرشده، فایل `syed-abolfazl.vcf` با BOM و رسانه‌های عمومی را به خروجی اضافه می‌کند و وجود پیشوند `basePath` روی assetها، `lang/dir` و فایل‌های ضروری را خودکار بررسی می‌کند.
- **به‌روزرسانی محتوای نسخه Pages:** چون خروجی Pages یک snapshot هنگام بیلد است، تغییر `src/lib/db/seed-data.json` (یا متن‌ها/تصاویر `public/`) و Push به `main` نسخه آنلاین را دوباره منتشر می‌کند. ویرایش‌های زنده پنل مدیریت در SQLite یک VPS مستقل از این snapshot هستند.

### استقرار کامل سروری با GitHub Actions

۱. روی VPS (Ubuntu با Node 22 و PM2) یک بار مخزن را clone کنید، `.env` production را با `NEXT_PUBLIC_SITE_URL`، `SESSION_SECRET`، `IP_HASH_SALT` و کلیدهای اعلان بسازید و `npm run db:setup` را اجرا کنید.
۲. یک کلید SSH مخصوص Deploy بسازید و کلید عمومی را به `~/.ssh/authorized_keys` کاربر سرور اضافه کنید.
۳. در **GitHub → Settings → Secrets and variables → Actions** این Secretها را ثبت کنید (هرگز در Issue، کامیت یا چت قرار ندهید):
   - `VPS_HOST`، `VPS_USER`، `VPS_SSH_KEY` (کلید خصوصی)، `VPS_APP_DIR` (مسیر clone روی سرور)
   - Variableهای اختیاری: `VPS_PORT` (پیش‌فرض `22`)، `VPS_PM2_NAME` (پیش‌فرض `syed-portfolio`)، `APP_PORT` (پیش‌فرض `3000`)
۴. از تب **Actions → Deploy Full-Stack to VPS (manual) → Run workflow** استقرار را اجرا کنید. محیط `production` می‌تواند تأیید دستی (Required reviewers) هم داشته باشد.

---

## ۱. اصول محتوایی و صداقت برند

- **فقط واقعیت‌های تأییدشده:** طراح و توسعه‌دهنده وب، **۳ سال تجربه**، **دانشجوی مهندسی کامپیوتر**، و تخصص در سایت‌های شخصی، فروشگاهی، شرکتی، خدماتی، اختصاصی، وردپرس و UI/UX.
- **هیچ نمونه‌ای واقعی جا زده نمی‌شود:** پروژه‌های مفهومی، بسته‌های قیمت اولیه، مقالات آموزشی و نظرات چیدمانی با `is_sample=1` و برچسب قابل‌مشاهده **«نمونه» / Sample** منتشر می‌شوند. امتیاز ستاره‌ای برای نظرات نمونه ثبت نمی‌شود (`rating = null`). پس از ثبت پروژه یا نظر واقعی، در پنل مدیریت گزینه «نمونه» را خاموش کنید.
- **عکس واقعی بدون تغییر چهره:** چون فایل عکس اصلی در مخزن قرار نداشت، هیچ چهره مصنوعی ساخته نشده است. تا زمان بارگذاری عکس واقعی در **`/admin/settings`**، مونوگرام برند SYED نمایش داده می‌شود؛ عکس بارگذاری‌شده بدون هیچ فیلتر یا دستکاری چهره (`object-fit: cover`) نمایش می‌یابد.
- **راه‌های تماس:** تا زمانی که ایمیل، تلفن و شبکه‌های اجتماعی را در `/admin/settings` وارد نکنید، اطلاعات تماس ساخت‌یافته نمایش داده نمی‌شود. نشانی GitHub برابر `https://github.com/Abolidev-web` پیش‌تنظیم شده و از پنل قابل تغییر است.

---

## ۲. معماری و دلیل انتخاب فناوری‌ها

| لایه | انتخاب | چرا؟ |
|---|---|---|
| فریم‌ورک | **Next.js 16.5 (App Router) + React 19 + TypeScript** | یک اپلیکیشن یکپارچه برای SSR سئوپسند، Route Handlerهای بک‌اند و پنل مدیریت روی Node.js |
| پایگاه‌داده | **SQLite + `better-sqlite3`** (WAL، Foreign Keys، `busy_timeout=5000`) | دیتابیس واقعی، تراکنشی، بدون وابستگی به سرویس جداگانه؛ مناسب VPS و دیسک پایدار |
| اعتبارسنجی | **Zod 4** در مرز API و CRUD مدیریت | یک منبع واحد برای اعتبارسنجی ورودی‌ها، خطاهای فیلدمحور `422` و جلوگیری از داده ناسالم |
| احراز هویت | **`scrypt` + JWT HS256 (`jose`) + نشست قابل‌ابطال در SQLite** | کوکی `HttpOnly` و `SameSite=Strict`؛ فقط هش `SHA-256(jti)` در DB ذخیره می‌شود تا خروج و تغییر رمز واقعاً نشست‌ها را باطل کند |
| فایل‌ها | دیسک محلی `./data/uploads` + بررسی **Magic Bytes** | تفکیک کامل پیوست‌های خصوصی سفارش (`is_public=0`) از رسانه‌های عمومی سایت (`is_public=1`) |
| اعلان‌ها | **Resend REST API** + **Kavenegar REST API** + `after()` | ثبت سفارش هرگز به سلامت سرویس ایمیل/پیامک گره نمی‌خورد؛ وضعیت هر کانال در DB ثبت می‌شود |
| فونت و آیکون | `@fontsource-variable/vazirmatn`، `@fontsource-variable/inter`، `lucide-react` + SVG برندها | فونت‌های Self-hosted بدون درخواست به CDN خارجی و بدون Layout Shift |
| تست | **Vitest** (واحد/یکپارچه DB) + راستی‌آزمایی HTTP + مرورگر Headless | پوشش امنیت، دیتابیس، اعلان‌ها، چرخه کامل سفارش، CRUD و واکنش‌گرایی |

### جریان ثبت سفارش

```text
OrderForm (multipart + honeypot + startedAt + consent)
        │  POST /api/orders
        ▼
Same-Origin check ──► Payload size ──► SQLite rate limit (5/hr/IP-hash)
        │
        ▼
Zod validation ──► Service/Package check ──► Magic-byte upload (≤ 8MB, private)
        │
        ▼
Transaction: uploads + orders + order_events ──► 201 { trackingCode: SYD-YYYY-XXXXXX }
        │                                      └── orphan upload cleanup on failure
        ▼
after(): Resend receipt + admin copy / Kavenegar SMS ──► persist email_status & sms_status
```

پیگیری عمومی در `POST /api/orders/track` **دو عاملی** است: کد پیگیری + ایمیل یا شماره تماس همان سفارش (ارقام فارسی/عربی نرمال می‌شوند). در صورت ناهمخوانی، پاسخ یکسان `404` برمی‌گردد تا وجود یا عدم‌وجود کد لو نرود. **یادداشت داخلی مدیر (`admin_notes`) و ایمیل حساب مدیر هرگز در پاسخ عمومی قرار نمی‌گیرد.**

---

## ۳. راه‌اندازی سریع

پیش‌نیاز: **Node.js ≥ 22** و npm ۱۰ یا جدیدتر.

```bash
# 1) نصب وابستگی‌ها
npm install

# 2) ساخت فایل تنظیمات محیطی
cp .env.example .env

# 3) تولید کلیدهای امن تصادفی و جایگزینی در .env
openssl rand -hex 32   # SESSION_SECRET (حداقل ۳۲ نویسه)
openssl rand -hex 32   # IP_HASH_SALT (مستقل از SESSION_SECRET)

# 4) مقداردهی مدیر اول در .env (فقط وقتی جدول admins خالی است ساخته می‌شود)
#    ADMIN_EMAIL=you@your-domain.com
#    ADMIN_PASSWORD='یک-رمز-قوی-حداقل-۱۲-نویسه-با-حرف-و-عدد'
npm run db:setup

# یا ساخت مدیر اضافه / تعاملی:
npm run admin:create -- --email you@your-domain.com --name "SYED ABOLFAZL"
# رمز از ADMIN_PASSWORD در .env یا --password خوانده می‌شود.

# 5) اجرای محیط توسعه روی 0.0.0.0:3000
npm run dev
```

### اجرای نسخه Production

```bash
npm run build
npm run start          # db:setup (idempotent) + next start -H 0.0.0.0 -p 3000
```

- سایت: `http://localhost:3000`
- پنل مدیریت: `http://localhost:3000/admin`
- بررسی سلامت: `GET /api/health`
- **ورود محلی sandbox فعلی:** ایمیل `admin@syed.local` و رمز توسعه `SyedLocal-2026-ChangeMe!` (فقط در `.env` محلی gitignore‌شده). **پیش از انتشار عمومی حتماً آن را از `/admin/settings` یا با ساخت مدیر جدید تغییر دهید.**
- کوکی نشست در `NODE_ENV=production` دارای `Secure` است؛ در مرورگر برای اجرای محلی production از `http://localhost:3000` یا `http://127.0.0.1:3000` استفاده کنید و در سرور واقعی حتماً HTTPS فعال باشد.

### دستورهای پروژه

| دستور | کار |
|---|---|
| `npm run dev` | آماده‌سازی idempotent دیتابیس + اجرای Next Dev روی `0.0.0.0` |
| `npm run build` | بیلد بهینه Turbopack + بررسی TypeScript (نسخه کامل Node.js) |
| `npm run build:pages` | ساخت خروجی استاتیک دوزبانه FA (`_site/`) و EN (`_site/en/`) برای GitHub Pages |
| `npm run start` | اجرای سرور production روی `0.0.0.0` (پورت با `-p` یا `PORT`) |
| `npm run db:setup` | اجرای `schema.sql`، Seed یک‌باره و به‌روزرسانی قیمت‌های نمونهٔ تغییرنکرده (`__seed_version=2`)، ساخت پوشه آپلود و مدیر اول در صورت خالی‌بودن `admins` |
| `npm run admin:create` | ساخت حساب مدیر جدید با `scrypt` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `eslint .` |
| `npm test` | اجرای تست‌های Vitest روی `:memory:` و پوشه‌های موقت جداگانه |
| `npm run verify` | `typecheck` + `test` + `build` |

---

## ۴. متغیرهای محیطی (`.env`)

هیچ فایل `.env` واقعی وارد Git نمی‌شود؛ نمونه کامل در `.env.example` است.

| متغیر | الزامی؟ | توضیح |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | در production بله | دامنه canonical بدون `/` انتهایی؛ مثل `https://syedabolfazl.com` — در metadata، sitemap، robots، OG و لینک پیگیری ایمیل استفاده می‌شود |
| `DATABASE_PATH` | بله (پیش‌فرض دارد) | مسیر فایل SQLite؛ پیش‌فرض `./data/portfolio.sqlite` |
| `UPLOAD_DIR` | بله (پیش‌فرض دارد) | پوشه فایل‌ها؛ پیش‌فرض `./data/uploads` (مجوز `0700`، فایل‌ها `0600`) |
| `SESSION_SECRET` | **بله (در prod ≥ ۳۲ نویسه واقعی)** | کلید امضای JWT نشست مدیر |
| `IP_HASH_SALT` | توصیه‌شده | نمک مستقل هش IP برای rate limit و ثبت سفارش |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | فقط bootstrap اول | تنها زمانی استفاده می‌شود که هیچ مدیری در جدول `admins` وجود نداشته باشد |
| `RESEND_API_KEY` + `EMAIL_FROM` | برای ایمیل واقعی | فعال‌سازی رسید دوزبانه مشتری + نسخه مدیر؛ دامنه فرستنده باید در Resend تأیید شده باشد |
| `NOTIFICATION_EMAIL` | اختیاری | گیرنده نسخه هشدار مدیر؛ اگر خالی باشد از `settings.email` (ایمیل عمومی سایت) استفاده می‌شود |
| `KAVENEGAR_API_KEY` | برای پیامک واقعی | فعال‌سازی پیامک رسید برای موبایل‌های ایران (`09…` / `+989…`) + هشدار مدیر |
| `NOTIFICATION_MOBILE` | اختیاری | شماره موبایل مدیر برای دریافت پیامک «درخواست جدید» |
| `KAVENEGAR_SENDER` | اختیاری | شماره خط ارسال‌کننده کاوه‌نگار |
| `NOTIFICATIONS_DRY_RUN` | فقط staging/test | با `true` بدون تماس شبکه‌ای وضعیت `dry_run` ثبت می‌شود (کلید سرویس همچنان باید موجود باشد) |

> بدون کلید سرویس‌ها، سفارش‌ها کاملاً واقعی در SQLite ذخیره می‌شوند و وضعیت `not_configured` شفاف به مدیر و در فرم نمایش داده می‌شود؛ هیچ پیام موفقیت ارسال ایمیل/پیامک جعلی نشان داده نمی‌شود. پس از تغییر `.env` سرور را restart کنید.

---

## ۵. نقشه صفحات و ۱۲ بخش سایت

### صفحات عمومی

| مسیر | محتوا |
|---|---|
| `/` | هر ۱۲ بخش: **۱)** معرفی حرفه‌ای Hero، **۲)** درباره و رزومه، **۳)** خدمات طراحی وب (۷ تخصص)، **۴)** نمونه‌کارهای منتخب، **۵)** مهارت‌ها و تجربه کاری، **۶)** نظرات مشتریان، **۷)** سه بسته تعرفه، **۸)** مراحل انجام پروژه، **۹)** مقالات منتخب، **۱۰)** سؤالات متداول، **۱۱)** تماس و شبکه‌های اجتماعی + vCard، **۱۲)** فرم درخواست پروژه |
| `/work` | آرشیو نمونه‌کارها با فیلتر دسته‌بندی و نشان «نمونه» |
| `/work/[slug]` | صفحه اختصاصی مطالعه موردی: چالش، راه‌حل، ویژگی‌ها، استک، یادداشت شفافیت محتوای مفهومی و CTA سفارش |
| `/demo/aurvana` | دموی مستقل از پنل سفارش با سه رنگ، گالری، نمونه صدا و خرید آزمایشی. فقط رنگ و تعداد کالاها در `sessionStorage` همان زبانه نگهداری می‌شوند. آدرس‌ها نمونه‌اند و هیچ اطلاعات شخصی یا بانکی دریافت و هیچ سفارشی ثبت نمی‌شود. |
| `/blog` | فهرست مقالات با فیلتر موضوعی |
| `/blog/[slug]` | مقاله کامل با رندر امن زیرمجموعه Markdown (بدون HTML خام) و زمان مطالعه |
| `/track` | پیگیری دوعاملی سفارش + خط زمانی رویدادهای عمومی (`noindex`) |
| `/search` | صفحه جست‌وجوی قابل‌لینک (`?q=`) |
| `/resume` | رزومه حرفه‌ای + چاپ/PDF با استایل A4 |
| `/privacy` | توضیح شفاف داده‌های فرم، پیوست‌ها، کوکی‌ها و هش IP |
| مسیر ناموجود | صفحه **404 سفارشی** با وضعیت واقعی HTTP `404`، جست‌وجو و مسیرهای بازگشت |

### قابلیت‌های سراسری رابط کاربری

- سوییچ **FA / EN**: تغییر `lang`، `dir`، فونت غالب، ترجمه رابط و محتوای دیتابیس + کوکی `syed_locale` و رفرش SSR.
- سوییچ **Dark / Light**: اسکریپت ضد فلش قبل از رنگ‌آمیزی + کوکی `syed_theme` و `localStorage`.
- **پالت جست‌وجو** با `Ctrl/⌘ + K` یا `/`، جست‌وجوی Debounce‌شده در پروژه‌ها، خدمات، مقالات و سؤالات منتشرشده.
- نوار پیشرفت اسکرول، منوی موبایل، دکمه بازگشت به بالا، Toast دسترس‌پذیر، انیمیشن‌های ظریف `IntersectionObserver` با احترام به `prefers-reduced-motion`.
- **SEO:** Metadata، Canonical، Open Graph + تصویر OG پویا (`/opengraph-image`)، Twitter Card، `robots.txt`، `sitemap.xml` پویا از محتوای منتشرشده، `manifest.webmanifest`، داده ساخت‌یافته JSON-LD (`Person`/`ProfessionalService`، `CreativeWork`/`Article`، `FAQPage`) و `noindex/nofollow` برای `/admin`.

---

## ۶. پنل مدیریت (`/admin`)

رابط کاملاً فارسی و راست‌به‌چپ با سایدبار دسکتاپ، کشوی موبایل، تم روشن/تاریک و نشانگر سفارش‌های جدید:

- **`/admin/login`**: ورود ایمیل/رمز، نمایش/پنهان‌سازی رمز، پیام راهنمای ساخت مدیر اول اگر `admins` خالی باشد.
- **`/admin` (داشبورد):** آمار سفارش‌ها، آمایش آمادگی انتشار (Resend، Kavenegar، عکس واقعی، راه تماس)، شمارش محتوا و موارد «نمونه»، آخرین درخواست‌ها، خروجی CSV و خوراک `audit_logs`.
- **`/admin/orders`:**
  - فیلتر وضعیت (`new`، `reviewing`، `quoted`، `in_progress`، `completed`، `cancelled`) و جست‌وجوی کد/نام/ایمیل/تلفن.
  - پنل جزئیات که پس از ذخیره هم باز می‌ماند؛ مشاهده بریف، **دانلود خصوصی پیوست**، لینک صفحه پیگیری عمومی و تاریخچه رویدادها.
  - ویرایش وضعیت، **یادداشت عمومی** (نمایش به مشتری) و **یادداشت داخلی** (فقط مدیر).
  - تلاش مجدد/تست اعلان‌ها (`POST .../notify`) با نمایش وضعیت واقعی هر کانال؛ تا وقتی کلیدی تنظیم نشده دکمه غیرفعال است.
  - **حذف دائمی دومرحله‌ای** سفارش به‌همراه حذف فایل پیوست خصوصی.
- **`/admin/{projects,services,packages,posts,testimonials,faqs}`:**
  - افزودن، ویرایش، انتشار/پیش‌نویس، ترتیب نمایش، پرچم «نمونه»، «محبوب»/«ویژه»، اسلاگ‌ساز، پیش‌نمایش عمومی.
  - فرم‌های دومتبه FA/EN مبتنی بر `collectionConfigs`، خطاهای فیلدمحور Zod، پیام `409` برای اسلاگ تکراری، هشدار تغییرات ذخیره‌نشده (`beforeunload` + تأیید خروج) و حذف دومرحله‌ای.
- **کتابخانه رسانه (`ImageField`):** انتخاب از ۶ کاور مفهومی، بارگذاری JPG/PNG/WebP تا ۵MB با بررسی امضای فایل، و حذف رسانه بارگذاری‌شده؛ `DELETE /api/admin/media/[id]` اگر تصویر در پروژه، مقاله یا تنظیمات استفاده شود با `409 MEDIA_IN_USE` از حذف جلوگیری می‌کند.
- **`/admin/settings`:** عکس واقعی پروفایل، هویت و سوابق واقعی، متن‌های Hero/About به دو زبان، ایمیل/تلفن/موقعیت/زمان پاسخ، شبکه‌های اجتماعی، طول عنوان و توضیحات سئو، وضعیت اتصال سرویس‌ها، و **تغییر رمز عبور** (ابطال همه نشست‌های قبلی و صدور نشست تازه).

---

## ۷. مرجع API

تمام mutationها بررسی Same-Origin (`Sec-Fetch-Site` / `Origin`) دارند. پاسخ خطا ساختار یکسان `{ ok: false, code, message, fields? }` دارد.

### عمومی و احراز هویت

| متد و مسیر | دسترسی | رفتار |
|---|---|---|
| `POST /api/orders` | عمومی + Rate limit `5/hr` | `multipart/form-data`؛ ثبت تراکنشی سفارش و پیوست ≤ ۸MB؛ Honeypot → `202`؛ موفق → `201` + `trackingCode` |
| `POST /api/orders/track` | عمومی + Rate limit `15/10min` | `{ code, contact }` → نمای خلاصه و رویدادهای عمومی یا `404` یکسان |
| `GET /api/search?q=` | عمومی | حداقل ۲ نویسه؛ تا ۱۴ نتیجه منتشرشده؛ `Cache-Control: public, max-age=30, stale-while-revalidate=60` |
| `GET /api/media/[name]` | عمومی | فقط آپلودهای `is_public=1` و غیرسفارشی؛ `public, max-age=31536000, immutable` |
| `GET /api/vcard` | عمومی | کارت مخاطب `vCard` با BOM برای یونیکد فارسی (`no-store`) |
| `GET /api/health` | عمومی | `SELECT 1` روی SQLite → `200` یا `503` (`no-store`) |
| `POST /api/auth/login` | عمومی + Rate limit IP `12/15m` و حساب+IP `5/15m` | صدور کوکی `syed_admin_session` هشت‌ساعته |
| `POST /api/auth/logout` | نشست مدیر | ابطال `jti` در DB و پاک‌سازی کوکی |
| `GET /api/auth/me` | عمومی (پروب نشست) | `{ ok: true, authenticated, admin }` |

### مدیریت (نیازمند نشست معتبر؛ `401` بدون نشست)

| متد و مسیر | کار |
|---|---|
| `GET /api/admin/orders?status=&q=` | فهرست سفارش‌ها |
| `GET /api/admin/orders/[id]` | جزئیات کامل سفارش، پیوست و رویدادها |
| `PATCH /api/admin/orders/[id]` | به‌روزرسانی `status` / `publicNote` / `adminNotes` + ثبت رویداد و audit |
| `DELETE /api/admin/orders/[id]` | حذف سفارش و فایل پیوست خصوصی |
| `GET /api/admin/orders/[id]/attachment` | دانلود امن پیوست با `Content-Disposition` امن |
| `POST /api/admin/orders/[id]/notify` | اجرای مجدد/تست اعلان ایمیل و پیامک و ثبت `notify_retry` |
| `GET /api/admin/orders-export` | CSV با BOM (تا ۵۰۰ ردیف) و خنثی‌سازی فرمول‌های `= + - @` |
| `GET /api/admin/content/[collection]` | فهرست کامل رکوردها (منتشر و پیش‌نویس) + مقادیر پیش‌فرض فرم |
| `POST /api/admin/content/[collection]` | ساخت رکورد (`201`) |
| `PATCH /api/admin/content/[collection]/[id]` | ویرایش کامل رکورد |
| `DELETE /api/admin/content/[collection]/[id]` | حذف رکورد |
| `PUT /api/admin/settings` | ذخیره کامل تنظیمات اعتبارسنجی‌شده |
| `POST /api/admin/upload` | بارگذاری `kind=media\|portrait` تا ۵MB (`201` + `upload.url`) |
| `GET /api/admin/media` | فهرست رسانه‌های عمومی |
| `DELETE /api/admin/media/[id]` | حذف رسانه غیراستفاده‌شده؛ در صورت ارجاع `409 MEDIA_IN_USE` |
| `POST /api/admin/password` | تأیید رمز فعلی + Rate limit `5/30min`، تعویض `scrypt` hash و ابطال همه نشست‌ها |

مقادیر مجاز `collection`: `projects`, `services`, `packages`, `posts`, `testimonials`, `faqs`.

---

## ۸. مدل داده و امنیت

### ۱۵ جدول SQLite (`src/lib/db/schema.sql`)

- زیرساخت: `schema_migrations`، `settings` (با `__seed_version=2`)، `audit_logs`
- امنیت: `admins`، `sessions` (ذخیره `jti_hash` و انقضا/ابطال)، `rate_limits`
- سفارش و فایل: `uploads`، `orders` (`attachment_id` با `ON DELETE SET NULL`)، `order_events`
- محتوای دوزبانه: `projects`، `services`، `packages`، `posts`، `testimonials`، `faqs`

### کنترل‌های امنیتی پیاده‌سازی‌شده

- **رمزها:** `scrypt` با نمک تصادفی و مقایسه `timingSafeEqual`.
- **نشست‌ها:** JWT کوتاه‌مدت ۸ ساعته + رکورد قابل‌ابطال در DB؛ در production نبود `SESSION_SECRET` معتبر ≥ ۳۲ نویسه خطا ایجاد می‌کند؛ تغییر رمز و Logout نشست‌های قبلی را بلافاصله بی‌اعتبار می‌کنند.
- **CSRF / Origin:** مسدودسازی `cross-site` و تطبیق `Origin` با `Host` / `X-Forwarded-Host` / `NEXT_PUBLIC_SITE_URL`؛ کوکی `SameSite=Strict`.
- **Rate limiting:** ذخیره در SQLite با کلید هش‌شده؛ پاسخ `429` دارای **`Retry-After` واقعیِ باقی‌مانده پنجره** است.
- **آپلود:** سقف حجم قبل از خواندن (`Content-Length`) و بعد از خواندن بافر، allowlist پسوند + **Magic Bytes** (PDF/ZIP/DOCX/DOC/TXT/MD/JPG/PNG/WebP برای بریف؛ JPG/PNG/WebP برای رسانه)، نام ذخیره `ord-…` / `pub-…` با UUID، جلوگیری از Path Traversal با `basename` و بررسی مسیر نهایی، و سرو نشدن پیوست سفارش از مسیر رسانه عمومی.
- **XSS و تزریق:** خروجی JSX امن React، Escape کامل HTML ایمیل، رندر Markdown بدون HTML خام، پاک‌سازی کاراکترهای کنترلی، کوئری‌های Parameterized و محافظت CSV Formula Injection.
- **هدرها:** CSP (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `connect-src 'self'`، و `upgrade-insecure-requests` در prod)، `X-Frame-Options: DENY`، `nosniff`، `Referrer-Policy`، `Permissions-Policy` و HSTS در production؛ حذف `X-Powered-By`.
- **حریم خصوصی:** فایل `.env` و `data/` در `.gitignore` هستند؛ فایل SQLite `0600` و پوشه داده `0700` می‌شود؛ IP خام در DB ذخیره نمی‌شود.

---

## ۹. آموزش مرحله‌به‌مرحله و نتیجه راستی‌آزمایی هر گام

هر مرحله پیش از ورود به مرحله بعد بررسی شد:

1. **معماری و طراحی سیستم بصری:** تعریف توکن‌های رنگی `#080B12`، `#111827`، `#176BFF`، `#42B6FF`، `#F4F7FF`، فونت‌های Vazirmatn/Inter، ساختار ۱۲ بخش، مدل محتوای «نمونه/واقعی» و معماری تک‌اپ Next.js + SQLite.
   - **نتیجه:** ۶ کاور مفهومی ۱۶:۱۰ در `public/images/projects/` تولید و تک‌تک بازبینی شد؛ وابستگی‌ها نصب و نسخه سازگار `vitest@3.2.4` پین شد.
2. **پایگاه‌داده، امنیت پایه و اعلان‌ها:** اسکیمای ۱۵ جدولی، Repositoryها، Seed یک‌باره، `scrypt`، نشست قابل‌ابطال، Rate limit، Magic-byte upload، Resend/Kavenegar و اسکریپت‌های CLI.
   - **نتیجه:** `npm run typecheck`، `npm test` و `npm run db:setup` موفق؛ فایل `data/portfolio.sqlite` و مدیر اول ساخته شد.
3. **APIهای عمومی و مدیریت:** سفارش، پیگیری دوعاملی، جست‌وجو، vCard، سلامت، رسانه عمومی، Auth و CRUD مدیریت.
   - **نتیجه:** TypeScript بدون خطا؛ در ادامه کل چرخه با آزمون HTTP واقعی هم تأیید شد.
4. **رابط عمومی دوزبانه و سئو:** تمام ۱۲ بخش، صفحات Work/Blog/Case study/Article/Track/Search/Resume/Privacy/404، Metadata/OG/JSON-LD و CSS کامل Dark/Light + RTL/LTR + چاپ A4.
   - **نتیجه:** `npm run typecheck` و `npm run lint` با **۰ خطا و ۰ هشدار**؛ اصلاح قوانین React Compiler (`set-state-in-effect` / `purity`) و جایگزینی آیکون‌های برند با SVG اختصاصی.
5. **پنل مدیریت کامل:** Login، Shell محافظت‌شده، داشبورد، صندوق سفارش‌ها + `/notify`، CRUD شش مجموعه، کتابخانه رسانه + حذف امن، تنظیمات و تعویض رمز.
   - **نتیجه:** `admin.css` کامل شد؛ تفکیک ماژول سروری `server-preferences.ts` از ثابت‌های کلاینت، رفع هشدار tracing مسیرهای runtime در Turbopack، اسکوپ درست `no-store`، `Retry-After` واقعی و ثبت `actor` رویداد بدون افشای ایمیل مدیر انجام شد؛ **`npm run build` بدون خطا و هشدار** موفق بود.
6. **تست یکپارچه HTTP و مرورگر واقعی:**
   - **تست واحد:** **۲۰/۲۰ تست در ۶ فایل** (`password`, `auth`, `database`, `security-validation`, `notifications`, `static-export`) سبز.
   - **آزمون HTTP روی بیلد production:** **۲۲ گروه بررسی** شامل هدرهای امنیتی، SEO/OG/sitemap، 404 واقعی، کش جست‌وجو و رسانه، CSRF `403`، `401`/`422`/`409`/`429`، Honeypot `202`، رد PNG جعلی، سفارش multipart واقعی، خصوصی‌بودن پیوست، پیگیری با ارقام فارسی، عدم نشت یادداشت داخلی/ایمیل مدیر، دانلود بایت‌به‌بایت پیوست، CSV BOM، انتشار/پیش‌نویس مقاله، تنظیمات، ابطال نشست در تعویض رمز، Logout و حذف سفارش — همه موفق.
   - **آزمون مرورگر Chromium:** **۱۶ گروه سناریوی واقعی** در دسکتاپ `1440×900` و موبایل `390×844` برای FA/EN × Dark/Light + پنل مدیریت دسکتاپ و موبایل — **بدون خطای Runtime/Console غیرمنتظره و بدون اسکرول افقی**.
   - **آزمون خروجی استاتیک Pages:** **۹ گروه سناریوی Chromium** روی `_site/` سرو‌شده زیر `/PORTFOLIO/`: سالم‌بودن همه تصاویر/فونت‌ها/chunkها و RSC prefetchها، ناوبری SPA، سوییچ عمیق FA ↔ EN، ماندگاری تم روشن، جست‌وجوی پالت و `/search` از `search-index.json` بدون هیچ فراخوانی `/api`، پیش‌انتخاب `?service`/`?package`/`?code`، پیام صادقانه فرم سفارش و پیگیری بدون POST یا کد ساختگی، `vCard` با BOM، `/admin/login` اطلاع‌رسانی، 404 واقعی و نسخه موبایل — همگی سبز.
   - **باگ‌های واقعی که در QA مرورگر پیدا و رفع شدند:**
     - بزرگ‌شدن `scrollWidth` به‌خاطر Honeypot در `left: -10000px` → جایگزینی با مخفی‌سازی `fixed` کلیپ‌شده در داخل ویوپورت + `overflow-x: clip` روی `html/body`.
     - ناپدیدشدن ارقام فارسی `۳` و `۰۷` در عناصر `Inter/monospace` روی سیستم‌های فاقد فونت جایگزین فارسی → افزودن `"Vazirmatn Variable"` به پشته فونت عددی و `mono`.
     - بسته‌شدن پنل جزئیات سفارش پس از ذخیره به‌دلیل قرار‌داشتن امضای `updatedAt` در `key` کامپوننت و remount هنگام `router.refresh()` → محدودکردن `key` به فیلترهای URL.
     - بومی‌سازی برچسب `Concept` به «نمونه» / Sample در کارت و صفحه پروژه.
     - هم‌ترازسازی آمادگی اعلان‌ها با منطق ارسال: کلید سرویس کانال را فعال می‌کند و `NOTIFICATION_EMAIL` / `NOTIFICATION_MOBILE` صرفاً نسخه مدیر هستند.
7. **مستندسازی و آمادگی استقرار:** این README، `.env.example` و چک‌لیست انتشار زیر.

---

## ۱۰. استقرار Production روی VPS (توصیه‌شده برای SQLite)

چون SQLite و آپلودها روی فایل‌سیستم محلی‌اند، اپلیکیشن باید روی **یک نمونه Node با دیسک پایدار** اجرا شود. روی پلتفرم‌های Serverless با فایل‌سیستم موقت، داده‌ها پایدار نمی‌مانند؛ برای آن حالت باید دیتابیس و ذخیره‌سازی ابری جایگزین شوند.

### چک‌لیست پیش از انتشار

1. دامنه نهایی را در `.env` تنظیم کنید: `NEXT_PUBLIC_SITE_URL=https://your-domain.com`.
2. `SESSION_SECRET` و `IP_HASH_SALT` مستقل و تصادفی (`openssl rand -hex 32`) بسازید.
3. مدیر توسعه پیش‌فرض را حذف/تغییر دهید و رمز قوی بگذارید:
   ```bash
   npm run admin:create -- --email you@your-domain.com --name "SYED ABOLFAZL"
   ```
4. کلیدهای Resend و Kavenegar را تنظیم و یک سفارش آزمایشی ثبت کنید؛ وضعیت کانال‌ها باید در `/admin/orders` به `sent` تغییر کند (یا در staging با `NOTIFICATIONS_DRY_RUN=true` مقدار `dry_run`).
5. در `/admin/settings` عکس واقعی، ایمیل/تلفن واقعی، شبکه‌های اجتماعی و متن‌های برند را کامل کنید و در بخش‌های محتوا موارد «نمونه» را با نمونه‌کارهای واقعی جایگزین یا از انتشار خارج کنید.
6. `npm run verify` و `npm run lint` را اجرا کنید.

### اجرا با PM2 یا systemd پشت Nginx

```bash
npm ci
npm run build
# مثال PM2:
pm2 start npm --name syed-portfolio -- run start -- -p 3000
pm2 save
```

نکات Nginx:
- HTTPS با گواهی معتبر (مثلاً Certbot/Let's Encrypt) و انتقال `80 → 443`.
- `proxy_pass http://127.0.0.1:3000;` همراه با `proxy_set_header Host $host;`، `X-Forwarded-Host $host;`، `X-Forwarded-Proto $scheme;` و `X-Forwarded-For $proxy_add_x_forwarded_for;`.
- `client_max_body_size 10m;` (سقف سفارش ۸MB + سربار multipart).
- مسیر `/data` هرگز توسط وب‌سرور به‌صورت استاتیک سرو نشود؛ رسانه عمومی فقط از `/api/media/[name]` و پیوست سفارش فقط از `/api/admin/orders/[id]/attachment` عبور می‌کند.
- کاربر سرویس فقط به پوشه پروژه و `data/` دسترسی لازم را داشته باشد.

### بکاپ امن SQLite و فایل‌ها

در حالت WAL برای بکاپ سازگار از دستور آنلاین SQLite یا `better-sqlite3` استفاده کنید، نه کپی خام فایل در میانه تراکنش:

```bash
node -e "const D=require('better-sqlite3');const db=new D(process.env.DATABASE_PATH||'./data/portfolio.sqlite');db.backup('./backups/portfolio-'+new Date().toISOString().slice(0,10)+'.sqlite').then(()=>db.close());"
tar -czf "./backups/uploads-$(date +%F).tar.gz" -C ./data uploads
chmod 600 ./backups/*
```

پوشه `backups/` را خارج از ریشه عمومی وب و ترجیحاً در فضای جداگانه/رمزنگاری‌شده نگه دارید.

---

## ۱۱. ساختار مخزن

```text
├── next.config.ts              # هدرهای امنیتی/کش، better-sqlite3 external، سقف body
├── .github/workflows/          # ci.yml، deploy-pages.yml (آنلاین Pages + smoke test زنده)، deploy-vps.yml
├── scripts/                    # load-env، init-db، create-admin، build-pages.mjs، export-static-data.ts
├── static-pages/admin/         # صفحه شفاف جایگزین /admin در خروجی استاتیک Pages
├── data/                       # Runtime (gitignored): portfolio.sqlite + uploads/
├── public/images/projects/     # ۶ کاور UI مفهومی برچسب‌خورده «نمونه»
├── tests/                      # تست‌های Vitest: password, auth, database, security-validation, notifications, static-export, aurvana
└── src/
    ├── app/
    │   ├── layout.tsx          # فونت‌ها، ضد فلش تم، AppProvider، metadata پایه
    │   ├── globals.css         # دیزاین‌سیستم عمومی، تم‌ها، RTL/LTR، واکنش‌گرا، چاپ A4
    │   ├── (site)/             # صفحات پورتفولیو + layout و error boundary
    │   ├── demo/aurvana/       # فروشگاه نمایشی با رابط و سبد مستقل
    │   ├── admin/              # /admin/login + (panel) محافظت‌شده + admin.css
    │   └── api/                # Route Handlerهای عمومی، auth و admin (Node runtime)
    ├── components/
    │   ├── providers/          # زبان، جهت، تم، Toast، جست‌وجو، reveal-on-scroll
    │   ├── layout/ ui/ cards/  # هدر، پالت جست‌وجو، فوتر، BrandMark، SampleBadge، SocialIcon، کارت‌ها
    │   ├── home/               # ۱۲ بخش صفحه اصلی + OrderForm چندبخشی با آپلود
    │   ├── work/ blog/ tracking/
    │   └── admin/              # LoginForm، AdminShell، OrdersManager، ContentManager، ImageField، SettingsManager
    └── lib/
        ├── db/                 # schema.sql، connection، seed، repositories، content-admin، types
        ├── security/           # password، auth، rate-limit، request (CSRF)، uploads
        ├── notifications/      # Resend + Kavenegar + dry-run + ثبت وضعیت
        ├── i18n/               # دیکشنری کامل FA/EN و ثابت‌های مهارت/فرآیند
        ├── admin-config.ts     # فرم‌ساز مجموعه‌های محتوایی
        ├── validation.ts       # اسکیمای Zod ورودی‌ها و CRUD
        ├── errors.ts           # AppError و نگاشت یکسان خطا + Retry-After
        ├── paths.ts / static-search.ts / client-search.ts / vcard.ts # basePath، جست‌وجوی استاتیک/زنده و vCard مشترک
        ├── preferences.ts      # ثابت‌ها/پارسر خالص کوکی (امن برای Client)
        └── server-preferences.ts # خواندن کوکی در Server Components
```

</div>
