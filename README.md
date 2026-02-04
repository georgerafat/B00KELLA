# 📚 Bookella

منصة كتب رقمية مدعومة بالذكاء الاصطناعي: متجر كتب، قارئ رقمي، مجتمع قراءة، وسوق بائعين.

## التقنيات

- **Frontend & Backend**: Next.js 15 (App Router)
- **اللغة**: TypeScript (strict)
- **التنسيق**: TailwindCSS، Framer Motion
- **قاعدة البيانات**: Prisma + MongoDB (حالياً؛ المواصفات تستهدف PostgreSQL لاحقاً)
- **المصادقة**: NextAuth.js (Email/Password، Google OAuth)
- **المدفوعات**: Stripe (جاهز للتكامل)
- **الذكاء الاصطناعي**: OpenAI / طبقة مجردة لدعم عدة مزودين

## التشغيل السريع

### المتطلبات

- Node.js 18+
- MongoDB (محلي أو Atlas)
- npm أو yarn

### التثبيت والتشغيل

1. **استنساخ وتثبيت الاعتماديات:**
   ```bash
   git clone <repository-url>
   cd Bookella
   npm install
   ```

2. **إعداد ملف البيئة:**
   ```bash
   copy env.example .env
   ```
   ثم افتح `.env` واملأ القيم (مثل `DATABASE_URL`, `NEXTAUTH_SECRET`, إلخ).

3. **قاعدة البيانات:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run db:seed
   ```

4. **تشغيل التطبيق:**
   ```bash
   npm run dev
   ```
   افتح: [http://localhost:3000](http://localhost:3000)

## هيكل المشروع

```
Bookella/
├── app/                 # Next.js App Router
│   ├── (main)/          # الصفحات الرئيسية (كتب، سلة، بروفايل، بحث...)
│   ├── admin/           # لوحة تحكم الأدمن
│   ├── auth/            # تسجيل دخول / تسجيل مستخدم
│   └── api/             # API Routes
├── components/          # مكونات React المشتركة
├── lib/                 # مساعدات (auth, prisma, redis, ai, email...)
├── prisma/              # Schema + seed
├── scripts/             # سكربتات (مثل create-admin)
├── env.example          # قالب متغيرات البيئة (بدون أسرار)
└── PHASE_01_ENVIRONMENT_AR.md   # توثيق المرحلة ١
```

## أوامر مفيدة

| الأمر | الوصف |
|--------|--------|
| `npm run dev` | تشغيل وضع التطوير |
| `npm run build` | بناء للإنتاج |
| `npm run start` | تشغيل بعد البناء |
| `npm run prisma:studio` | واجهة قاعدة البيانات |
| `npm run db:seed` | إعادة تعبئة البيانات التجريبية |
| `npm run create-admin` | إنشاء مستخدم أدمن (يتطلب CREATE_ADMIN_EMAIL و CREATE_ADMIN_PASSWORD في .env) |

## التوثيق الإضافي

- **المرحلة ١ (البيئة)**: `PHASE_01_ENVIRONMENT_AR.md`
- **حالة التشغيل**: `RUN_STATUS_REPORT.md`
- **النشر**: `DEPLOYMENT_GUIDE.md`

## الحالة

- ✅ بيئة المشروع وتهيئة Next.js 15
- ✅ مصادقة NextAuth و RBAC
- ✅ واجهات API أساسية (كتب، طلبات، سلة، نقاط، إلخ)
- ✅ صفحات رئيسية وأدمن
- ⚠️ قاعدة البيانات حالياً MongoDB؛ التحويل لـ PostgreSQL مُخطَّط في المرحلة ٢

---

**Built with Next.js 15, TypeScript, Prisma, TailwindCSS**
