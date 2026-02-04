# دليل النشر — Bookella

المشروع تطبيق Next.js واحد (App Router). يُنشر كتطبيق full-stack على منصة واحدة.

## النشر على Vercel (موصى به)

1. **ربط المستودع:**
   - ادخل إلى [vercel.com](https://vercel.com) وربط حساب GitHub.
   - استورد مشروع Bookella (الجذر هو جذر المستودع، وليس `frontend` أو `backend`).

2. **إعداد البناء:**
   - Build Command: `npm run build`
   - Output Directory: `.next` (الافتراضي لـ Next.js)
   - Install Command: `npm install`

3. **متغيرات البيئة:**
   أضف في Vercel → Project → Settings → Environment Variables كل المتغيرات المطلوبة (انظر `env.example`):
   - `DATABASE_URL` (MongoDB Atlas أو PostgreSQL لاحقاً)
   - `NEXTAUTH_URL` (رابط الموقع بعد النشر، مثلاً `https://bookella.vercel.app`)
   - `NEXTAUTH_SECRET`
   - `JWT_SECRET` (إن وُجد استخدام)
   - باقي المتغيرات حسب الحاجة: Stripe، SMTP، Redis/Upstash، OpenAI

4. **بعد النشر:**
   - تشغيل migrations و seed من جهازك محلياً مع `DATABASE_URL` للإنتاج، أو عبر سكربت/CI:
     ```bash
     npx prisma generate
     npx prisma migrate deploy
     npm run db:seed
     ```

## قاعدة البيانات (MongoDB Atlas)

1. أنشئ Cluster في [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. احصل على connection string وضعه في `DATABASE_URL`.
3. تأكد أن عنوان IP لـ Vercel مسموح (أو 0.0.0.0/0 للتجربة فقط).

## قائمة متغيرات البيئة للإنتاج

- [ ] `DATABASE_URL`
- [ ] `NEXTAUTH_URL` (رابط الموقع الفعلي)
- [ ] `NEXTAUTH_SECRET`
- [ ] `JWT_SECRET` (إن استُخدم)
- [ ] `APP_URL`
- [ ] Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- [ ] SMTP (إن استُخدم البريد)
- [ ] Redis/Upstash (للـ cache و rate limit)
- [ ] `OPENAI_API_KEY` (للـ AI)

## استكشاف الأخطاء

- **البناء يفشل:** تأكد من `npm run build` يعمل محلياً، وأن كل الاعتماديات في `package.json`.
- **أخطاء قاعدة البيانات:** تحقق من `DATABASE_URL` وأن Prisma schema يطابق قاعدة البيانات.
- **NextAuth لا يعمل:** تحقق من `NEXTAUTH_URL` و `NEXTAUTH_SECRET` في بيئة الإنتاج.
