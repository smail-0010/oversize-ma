# OVERSIZE.MA — متجر الجاكيت الشتوي

صفحة هبوط عربية (RTL) لمتجر جاكيتات شتوية بقصة Oversize، مبنية بـ HTML وCSS وJavaScript فقط، ومناسبة للنشر على GitHub Pages.

## 1. الملفات

```
site/
├── index.html          صفحة المتجر
├── thanks.html         صفحة تأكيد الطلب
├── styles.css          التنسيقات
├── app.js              منطق المتجر (الألوان، المقاسات، الطلب، البيكسل)
├── thanks.js           أحداث صفحة الشكر
├── apps-script.gs      كود Google Apps Script لحفظ الطلبات
├── images/             صور المنتج (WebP)
├── assets/             الشعار والأيقونات
├── .nojekyll           مطلوب لـ GitHub Pages
├── .gitignore
└── README.md
```

## 2. المعاينة المحلية

من داخل مجلد `site`:

```bash
python -m http.server 8777
```

ثم افتح: `http://localhost:8777/`

لاختبار النموذج دون فتح واتساب: `http://localhost:8777/?test=1`

## 3. الصور (مهم)

الصور الحالية في `images/` **مؤقتة** وتحمل عبارة `PHOTO COMING SOON`، لأن الصور الأصلية لم تُضف بعد.

عند إضافة الصور الأصلية، يجب أن تكون بهذه الأسماء:

| الملف الأصلي | اللون | الملف النهائي |
|---|---|---|
| `1001715915.jpg` | أسود | `images/black.webp` |
| `1001715916.jpg` | أخضر | `images/green.webp` |
| `1001715914.jpg` | أزرق فاتح | `images/light-blue.webp` |
| `1001715917.jpg` | بيج | `images/beige.webp` |

الخطوات:

1. ضع الصور الأصلية في `images/` (وجودها هناك مؤقتاً لا يضر، وهي مستثناة من Git).
2. تحقق بصرياً من أن كل صورة تطابق اللون المذكور.
3. حوّلها إلى WebP بعرض أقصى 1200 بكسل وجودة 80 تقريباً.
4. استبدل الملفات المؤقتة بالأسماء النهائية أعلاه.
5. استخدم صورة البيج في الهيرو وعرض القطعتين.

مثال باستخدام Python وPillow:

```bash
python -c "from PIL import Image; im=Image.open('images/1001715915.jpg').convert('RGB'); im.thumbnail((1200,1600)); im.save('images/black.webp','WEBP',quality=80,method=6)"
```

كرر الأمر مع بقية الصور والأسماء المناسبة.

> لا تُضف الصور الأصلية (JPG) إلى Git؛ ملف `.gitignore` يستثنيها. الملفات النهائية WebP هي التي تُنشر.

## 4. ربط الطلبات بـ Google Sheets

النموذج يعمل حالياً عبر **واتساب** تلقائياً لأن `ORDER_ENDPOINT` ما زال placeholder. لتسجيل الطلبات في Google Sheets:

1. أنشئ جدول Google Sheets جديداً.
2. من القائمة: **Extensions → Apps Script**.
3. الصق محتوى `apps-script.gs` في `Code.gs`.
4. اضغط **Deploy → New deployment**.
5. اختر النوع **Web app**.
6. اضبط:
   - **Execute as:** Me
   - **Who has access:** Anyone
7. اضغط **Deploy** ووافق على الأذونات.
8. انسخ رابط الـ Web app.
9. افتح `app.js` وضع الرابط في:

```js
ORDER_ENDPOINT: "https://script.google.com/macros/s/XXXX/exec",
```

10. افتح `thanks.js` وضع نفس معرفات البيكسل إن استخدمتها.

بعد أي تعديل على `apps-script.gs`، أنشئ نسخة نشر جديدة من **Manage deployments**.

## 5. النشر على GitHub Pages

من داخل مجلد `site`:

```bash
git init
git add .
git commit -m "OVERSIZE.MA landing page: 4 colors, WhatsApp orders, GitHub Pages ready"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

ثم من صفحة المستودع:

1. **Settings → Pages**.
2. **Build and deployment → Source:** Deploy from a branch.
3. **Branch:** `main` — **Folder:** `/ (root)`.
4. اضغط **Save** وانتظر دقيقة.
5. سيكون الرابط: `https://<USERNAME>.github.io/<REPO>/`.

> ملف `.nojekyll` موجود مسبقاً، لذا لن يتجاهل GitHub Pages أي ملفات تبدأ بشرطة سفلية.

## 6. ربط النطاق oversize.ma

1. أضف ملفاً باسم `CNAME` في جذر المشروع، يحتوي سطراً واحداً:

```
oversize.ma
```

2. في لوحة DNS الخاصة بالنطاق، أضف سجلات A التالية:

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

3. أضف سجل CNAME للـ `www`:

```
www → <USERNAME>.github.io
```

4. في **Settings → Pages → Custom domain** اكتب `oversize.ma` واضغط **Save**.
5. بعد التحقق من DNS، فعّل **Enforce HTTPS**.

> لا تضف ملف `CNAME` قبل تجهيز سجلات DNS، وإلا سيتحول رابط `github.io` إلى النطاق غير الجاهز.

## 7. البيكسل (اختياري)

في أعلى `app.js` و`thanks.js`:

```js
META_PIXEL_ID: "",
TIKTOK_PIXEL_ID: "",
```

- إذا تُركت فارغة، لا تُحمّل أي سكريبتات تتبع.
- الأحداث المهيأة: `PageView`, `ViewContent`, `InitiateCheckout` (عند أول تفاعل مع النموذج)، و`Lead` (في صفحة الشكر).
- لأن الدفع عند الاستلام، استُخدم `Lead` بدلاً من `Purchase`.

## 8. ملاحظات

- الأسعار: 279 درهماً للجاكيت الواحد، و499 درهماً للجاكيتين (بدلاً من 558)، والتوصيل مجاني.
- لا توجد تقييمات أو نجوم أو أعداد مخزون وهمية.
- لا يوجد جدول قياسات؛ يُؤكد المقاس هاتفياً.
- الألوان: أسود، أخضر، أزرق فاتح، بيج.
- رقم واتساب: `212614595012`.
- الروابط النسبية جاهزة لـ GitHub Pages، ولا توجد أي إعدادات خاصة بـ Netlify.
