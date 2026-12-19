# بلو تريد BlueTrade — متجر مواد البناء

متجر ويب (وينفع يبقى تطبيق Android) لبيع منتجات ماباي والشركات اللي هتتضاف بعدين:

- **العميل** يختار الشركة ثم المنتج، يحسب الكمية بالمساحة (التقريب دايمًا لأعلى)، ويطلب على واتساب. **من غير أي تسجيل دخول.**
- **الأدمن** يدخل على `#/admin`: يضيف ويعدّل المنتجات والأسعار والصور ومعدل الفرد، يستورد من Excel/CSV، يفعّل الشركات، ويتابع الطلبات.

React + TypeScript + Vite، وقاعدة البيانات والصور والدخول على Supabase.

---

## التشغيل خطوة بخطوة

### 1) جهّز Supabase
1. اعمل مشروع جديد على [supabase.com](https://supabase.com). الأقرب لمصر منطقة Frankfurt (eu-central-1).
2. افتح **SQL Editor ← New query**، والصق محتوى `supabase/01_schema.sql` ودوس **Run**.
3. اعمل query جديدة بمحتوى `supabase/02_seed_products.sql` ودوس **Run**. كده الـ33 منتج اتضافوا، وتشغيله تاني مش بيكرر حاجة.
4. اعمل حساب الأدمن:
   - من **Authentication ← Users ← Add user ← Create new user** اكتب إيميلك وكلمة سر، وعلّم على **Auto Confirm User**.
   - انسخ الـ **User UID** وشغّل في SQL Editor:
     ```sql
     insert into public.admins (user_id) values ('حط-الـUID-هنا');
     ```
5. (مستحسن) من **Authentication ← Sign In / Providers** اقفل **Allow new users to sign up**، عشان محدش يعمل حسابات.

### 2) شغّل المشروع
محتاج [Node.js](https://nodejs.org) نسخة 22 أو أحدث.

```powershell
npm install
```

انسخ `.env.example` باسم `.env`، وحط فيه الـ **Project URL** والـ **Publishable key** من **Project Settings ← API**:

```powershell
Copy-Item .env.example .env
```

```powershell
npm run dev
```

- المتجر: http://localhost:5173
- الداشبورد: http://localhost:5173/#/admin

> من غير `.env` المتجر بيشتغل بملف المنتجات المدمج (`src/data/products-seed.json`) للتجربة، والداشبورد بيعرض خطوات الإعداد. العميل عمره ما بيشوف رسالة تقنية.

### 3) الاختبارات والبناء
```powershell
npm test
```
```powershell
npm run build
```
`npm test` بيشغّل 19 اختبار: الحاسبة (34 شيكارة لـ 100 متر Adesilex P9، و2 Keracolor، و4 Kerapoxy، و10 Mapelastic Smart، و3 بالظبط لـ 9 متر)، ورسالة واتساب، والاستيراد (الملف مرتين = 33 منتج من غير تكرار).
ملف النشر بيطلع في `dist/`، وينفع يترفع على أي استضافة ملفات ثابتة (Vercel أو Netlify أو استضافة الموقع الحالي).

---

## الداشبورد

| الصفحة | بتعمل إيه |
|---|---|
| المنتجات | بحث، إضافة، تعديل (سعر، معدل فرد، وصف، فيديو، داتا شيت، حتى 6 صور)، إخفاء أو حذف |
| استيراد منتجات | رفع CSV مع معاينة (جديد، هيتحدّث، أخطاء برقم الصف) وبعدين تأكيد. تنزيل المنتجات الحالية أو قالب فاضي |
| الشركات | تفعيل (الشركة غير المفعّلة تظهر «قريبًا»)، لوجو، ترتيب، إضافة شركة |
| الطلبات | كل طلب اتبعت على واتساب، مع تغيير الحالة (جديد، مؤكد، اتسلّم، ملغي) |
| الإعدادات | رقم واتساب الطلبات، رقم الدعم، اسم المتجر |

### قواعد الاستيراد
- الأعمدة: `code, brand, category, name, weight_text, stock, price_egp, coverage_m2_per_unit, notes, video_url, datasheet_url, is_active`. نفس أعمدة `data/products-import.csv`.
- من Excel: **ملف ← حفظ باسم ← CSV UTF-8**.
- المنتج بيتعرف بالـ **code**: الكود الموجود بيتحدّث، والجديد بيتضاف.
- **الشركة لازم تكون موجودة** وإلا الصف يظهر كخطأ. **القسم الجديد بيتعمل تلقائي.**
- الاستيراد **مش بيمسح الصور**.

### قواعد ثابتة في الكود وقاعدة البيانات
- الكمية = `ceil(المساحة ÷ معدل فرد الوحدة)`، والتكلفة = الكمية × السعر الحالي من قاعدة البيانات.
- المنتج اللي مالوش معدل فرد **مالوش حاسبة**.
- المنتج اللي مالوش سعر أو مخفي أو شركته مش مفعّلة **مش بيظهر للعميل**. القاعدة دي متطبقة في قاعدة البيانات نفسها (RLS).
- مفيش شحن ثابت. بيظهر «تكلفة النقل تُؤكد على واتساب».
- الطلب بيتحفظ في قاعدة البيانات الأول، وبعدين واتساب بيفتح. لو الحفظ فشل، واتساب بيفتح برضه.

---

## النشر على Cloudflare Pages (يدوي)

النشر مش مربوط بـGitHub — كل نشرة بتتعمل بإيد:

```powershell
npm run build
```
بعد كده ارفع محتويات `dist/` (مش المجلد نفسه) على Cloudflare Pages: **Workers & Pages ← المشروع ← Create deployment ← ارفع zip للمجلد `dist` ← Save and deploy**.

- النسخة الحالية: https://bluetrade-5tc.pages.dev
- الموقع ملفات ثابتة بس (مفيش سيرفر)، فمحتاج في `index.html` إعادة توجيه كل المسارات لـ`index.html` — Cloudflare Pages بيعملها تلقائيًا.

### المتغيرات
- `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` بس. الـanon key عام ومصمم يبقى في المتصفح؛ الحماية الحقيقية في RLS جوه قاعدة البيانات.
- **ممنوع** تحط `service_role` أو أي مفتاح سرّي في المشروع أو في ملفات الواجهة.

---

## الملفات المهمة

```
src/lib/calculator.ts     الحاسبة
src/lib/whatsapp-order.ts فورم الطلب ورسالة واتساب
src/lib/csv-import.ts     قراءة CSV والتحقق منه
src/lib/catalog.ts        تحميل الشركات والمنتجات والإعدادات
src/pages/                صفحات العميل
src/admin/                الداشبورد
supabase/01_schema.sql    الجداول والصلاحيات وتخزين الصور
supabase/02_seed_products.sql  الـ33 منتج
data/products-import.csv  نفس المنتجات بصيغة الاستيراد
tests/                    الاختبارات
```

---

## نشر Google Play (بعد ما المتجر يشتغل)

نفس الكود بيتحول لتطبيق Android بـ [Capacitor](https://capacitorjs.com). محتاج Android Studio على الجهاز:

```powershell
npm install @capacitor/core @capacitor/cli @capacitor/android
```
```powershell
npx cap init "بلو تريد" com.bluetrade.app --web-dir dist
```
```powershell
npx cap add android
```
```powershell
npm run build; npx cap sync android; npx cap open android
```

من Android Studio: **Build ← Generate Signed App Bundle** (احتفظ بالـ keystore وكلمة السر في مكان آمن، ومن غيرهم مش هتقدر تحدّث التطبيق). بعدها ارفع ملف `.aab` على Google Play Console، في Internal testing الأول.

Google Play محتاج **سياسة خصوصية** برابط عام: التطبيق بيجمع الاسم والموبايل والعنوان عشان الطلب عبر واتساب بس.

---

## قبل النشر — لازم صاحب المشروع يراجع
1. **Ultraplan ECO و Ultraplan Contract** من غير سعر، فمخفيين لحد ما يتحط لهم سعر.
2. منتجات سعرها في الملف **«للكيلو» أو «للجالون» أو «غير شامل الضريبة»** (Primer SN، Primer G، Mapefloor I 300، Ultraplan MAXI، mapecryl ECO، Ultrabond ECO 375، Mapefloor FC 200): ظاهرة دلوقتي بالسعر زي ما هو.
3. **معدل فرد Mapelastic Easy** لسه مش متحدد، فمالوش حاسبة.
4. أسماء بعض المنتجات مكتوبة زي ملف الأسعار (Adsliex، Kerpond، maplestic). البحث بيلاقيها بالاسم الرسمي، والتصحيح بيتعمل من الداشبورد.
5. ملاحظتين اتصلحوا في بيانات البداية: كيرابوكسي «معدل الفرد 30» بدل 40، وكيرا كلور الرمادي «لون رمادي» بدل «ابيض».

---

## حالة البناء (19/12/2026)

- الكود كامل: المتجر + الداشبورد (منتجات، استيراد، شركات، طلبات، إعدادات) على React + TypeScript + Vite.
- `npm test` بيعدّي 19 اختبار، و`npm run build` بيطلع `dist/`.
- المنتجات الـ33 الحقيقية جوه `src/data/products-seed.json`، ونفسها في `data/products-import.csv` وفي `supabase/02_seed_products.sql`.
- نسخة تجريبية منشورة: https://bluetrade-5tc.pages.dev — من غير `.env`، فالداشبورد فيها شغال بوضع تجربة محلي (البيانات في متصفح الجهاز) ولينك الطلب بيروح على رقم واتساب الإعدادات.
- لسه محتاج: مشروع Supabase يتعمل ويشغّل الـSQL، وحساب أدمن، و`.env` — بعد كده الطلبات والصور والدخول بيشتغلوا حقيقي.
