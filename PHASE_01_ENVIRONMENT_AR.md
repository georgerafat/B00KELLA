# المرحلة ١: البيئة وتهيئة المشروع — Bookella

## الهدف من المرحلة

تهيئة بيئة التطوير والتشغيل من الصفر بحيث:
- أي مطور يستطيع استنساخ المشروع وتشغيله محلياً دون افتراضات.
- لا توجد أسرار مكتوبة داخل الكود.
- البنية جاهزة لاحقاً لـ Docker و Vercel.

---

## ما الذي تُبنيه هذه المرحلة؟

| العنصر | الوصف |
|--------|--------|
| **Node.js** | إصدار 18+ (معرّف في `package.json` → `engines`) |
| **إدارة الحزم** | npm (أو yarn/pnpm حسب اختيار الفريق) |
| **الإطار** | Next.js 15 مع App Router |
| **اللغة** | TypeScript مع **strict mode** |
| **التنسيق** | TailwindCSS + PostCSS |
| **ملف البيئة** | `env.example` يوضح كل المتغيرات المطلوبة **بدون قيم حقيقية** |
| **هيكل المجلدات** | هيكل موحّد لـ app, api, lib, components, prisma |

---

## لماذا هذا الترتيب؟

- **البيئة أولاً** حتى يعمل `npm install` و `prisma generate` و `next dev` دون أخطاء.
- **عدم افتراض أي كود سابق** يعني أننا نعتمد على `.env.example` فقط لمعرفة ما المطلوب من المطور.
- **عدم تخزين أسرار** يمنع تسريب مفاتيح قاعدة البيانات و OAuth و Stripe وغيرها.

---

## حالة المشروع الحالية (بعد المرحلة ١)

### ✅ ما هو مُنفَّذ بالفعل

- **Next.js 15** مع App Router في الجذر (`app/`, `app/api/`).
- **TypeScript** مع `strict: true` في `tsconfig.json`.
- **TailwindCSS** و PostCSS مُعدّان (`tailwind.config.ts`, `postcss.config.js`).
- **Prisma** موجود مع `prisma/schema.prisma` و سكربتات `prisma:generate`, `prisma:migrate`, `prisma:seed`.
- **هيكل مجلدات**: `app/`, `app/(main)/`, `app/admin/`, `app/auth/`, `app/api/`, `lib/`, `components/`, `prisma/`, `scripts/`.
- **`.gitignore`** يستبعد `.env` و `.env*.local` (لا تُرفع أسرار البيئة).

### ⚠️ ملاحظات مهمة (ستُعالج في مراحل لاحقة)

- **قاعدة البيانات**: الـ schema الحالي يستخدم **MongoDB**. المواصفات تطلب **PostgreSQL**. التحويل والتصميم الكامل للـ schema سيكون في **المرحلة ٢: Database & Prisma schema**.
- **مجلدات `frontend/` و `backend/`**: توجد تطبيقات منفصلة (React CRA و Express). المنتج المستهدف هو تطبيق Next.js الموحّد في الجذر؛ يمكن اعتبارها legacy حتى يتم توحيد الوظائف أو إزالتها لاحقاً.

### ✅ ما تمت إضافته في هذه المرحلة

- **`env.example`**: قالب متغيرات البيئة (بدون أسرار). انسخه إلى `.env` ثم املأ القيم: `copy env.example .env`

---

## الملفات ذات الصلة

| الملف | الغرض |
|-------|--------|
| `package.json` | الاعتماديات، سكربتات التشغيل، `engines.node` |
| `tsconfig.json` | TypeScript strict + مسارات `@/*` |
| `next.config.js` | إعدادات Next (صور، serverActions، webpack) |
| `tailwind.config.ts` | إعدادات Tailwind |
| `postcss.config.js` | PostCSS للـ Tailwind |
| `env.example` | **جديد** — قالب متغيرات البيئة (بدون أسرار). انسخ إلى `.env` |
| `.gitignore` | استبعاد `node_modules`, `.env`, `.next`, إلخ |

---

## ما المطلوب منك كمطوّر (خطوات التشغيل)

1. **استنساخ المشروع** (إن لم يكن موجوداً):
   ```bash
   git clone <repo-url>
   cd Bookella
   ```
2. **تثبيت الاعتماديات**:
   ```bash
   npm install
   ```
3. **إنشاء ملف البيئة من القالب**:
   ```bash
   copy env.example .env
   ```
   (على Linux/Mac: `cp env.example .env`)
4. **فتح `.env` وملء القيم الحقيقية**:
   - `DATABASE_URL`: رابط اتصال قاعدة البيانات (حالياً MongoDB؛ لاحقاً PostgreSQL).
   - `NEXTAUTH_URL`, `NEXTAUTH_SECRET`: لتسجيل الدخول.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: إن أردت تسجيل الدخول بـ Google.
   - باقي المتغيرات حسب الحاجة (Stripe, SMTP, Redis/Upstash, OpenAI).
5. **توليد Prisma Client وتشغيل التطبيق**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   npm run dev
   ```
6. **فتح المتصفح**: `http://localhost:3000`

---

## المخاطر والتخفيف

| المخاطر | التخفيف |
|---------|----------|
| رفع ملف `.env` بالخطأ | `.env` و `.env*.local` مُدرجة في `.gitignore`. عدم وضع أسرار في `Bookella.env` أو أي ملف يُرفع. |
| اختلاف إصدار Node | تحديد `engines.node` في `package.json` واستخدام nvm أو volta محلياً. |
| نسيان متغير بيئة جديد | أي متغير جديد يُستخدم في الكود يجب إضافته إلى `env.example` مع تعليق توضيحي. |

---

## التصنيف النهائي للمرحلة ١

- **✅ مُنفَّذ**: بيئة المشروع، Next.js 15، TypeScript strict، Tailwind، هيكل المجلدات، `.env.example`، استبعاد الأسرار.
- **⚠️ مُخطَّط لاحقاً**: توحيد قاعدة البيانات مع PostgreSQL والـ schema الكامل في المرحلة ٢؛ توحيد/إزالة `frontend/` و `backend/` لاحقاً.
- **🚫 خارج النطاق**: إعداد خوادم إنتاج فعلية، CI/CD، إعداد Docker (يمكن إضافته لاحقاً في مرحلة النشر).

---

## الخطوة التالية

بعد التأكيد أن المرحلة ١ مناسبة لك (وأنك قمت بنسخ `.env.example` إلى `.env` وملء القيم)، ننتقل إلى:

**المرحلة ٢: Database & Prisma schema**  
(تصميم الـ schema لـ PostgreSQL، نماذج Users, Roles, Books, Authors, Categories, Vendors, Orders, إلخ، مع العلاقات والفهارس واستراتيجية التوسع.)

---

*آخر تحديث: المرحلة ١ — البيئة وتهيئة المشروع.*
