# MADAREC | المدار للاستشارات الهندسية

موقع مؤسسي ثنائي اللغة (العربية RTL كافتراضي + الإنجليزية LTR) لمكتب **MADAREC | المدار للاستشارات الهندسية** مبني باستخدام Next.js App Router، TypeScript، Tailwind CSS v4، وFirebase.

## إعداد المشروع

1. انسخ ملف البيئة:
   ```bash
   cp .env.example .env.local
   ```
2. أضف مفاتيح Firebase العامة (`NEXT_PUBLIC_FIREBASE_*`) ومعرفات التتبع الاختيارية (`NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_TIKTOK_PIXEL_ID`, `NEXT_PUBLIC_SNAPCHAT_PIXEL_ID`).
3. انشر قواعد الأمان في Firebase:
   - `firestore.rules`
   - `storage.rules`
4. أنشئ حساب مشرف في **Firebase Authentication**، ثم أضف وثيقة بالـ `UID` الخاص بالمشرف داخل مجموعة `admins` في Firestore (أو عيّن custom claim `admin: true`).
5. افتح `/admin` (أو النطاق الفرعي `admin.madarec.com`) وسجّل الدخول، ثم اضغط **مزامنة / تهيئة البيانات في Firestore** لرفع المحتوى القابل للتعديل وبدء التخصيص.

## الأوامر الأساسية

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm run start
```

# Madar
