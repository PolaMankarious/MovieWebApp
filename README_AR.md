# مساهمة الشخص الأول — Authentication & Storage

## الملفات
- `js/storage.js`: طبقة Storage موحدة: getAll / getById / insert / update / remove / find، مع IDs رقمية متسلسلة وجداول users وmovies وreviews.
- `js/auth.js`: التسجيل، التحقق من Username وEmail دون حساسية لحالة الأحرف، مطابقة كلمة المرور، تسجيل الدخول بالـ Username، الجلسة، وتحديد صلاحيات User/Admin.
- `js/navbar.js`: شريط تنقل موحد وحماية الصفحات حسب الدور.
- `js/auth-pages.js`: ربط نماذج التسجيل والدخول.
- `js/home.js`: عرض بيانات الأفلام المحفوظة.
- صفحات `login.html` و`signup.html` و`index.html` بعد الربط.

## الدمج داخل المشروع
انسخ مجلد `js` إلى جذر المستودع، واستبدل صفحات `Pages/login.html` و`Pages/signup.html` و`Pages/index.html` بالنسخ الموجودة هنا، وادمج قواعد `css/style.css` مع ملف المشروع الحالي بدل استبداله بالكامل إذا كانت هناك تعديلات تصميم أخرى.

أضف إلى وسم `<body>` في الصفحات المحمية:
- صفحات الإدارة: `data-page="اسم-الصفحة" data-role="admin"`
- صفحات المستخدم: `data-page="اسم-الصفحة" data-role="user"`
- الصفحات المتاحة لأي حساب مسجل: `data-role="authenticated"`

وأضف قبل `</body>` في كل صفحة تستخدم تسجيل الدخول أو الحماية، مع تعديل ملفات الصفحة الخاصة بها حسب الحاجة:
```html
<script src="../js/storage.js" defer></script>
<script src="../js/auth.js" defer></script>
<script src="../js/navbar.js" defer></script>
```
صفحتا الدخول والتسجيل تحتاجان أيضًا:
```html
<script src="../js/auth-pages.js" defer></script>
```
والصفحة الرئيسية تحتاج `home.js`.

## ملاحظة أمنية
هذا تطبيق Front-end تعليمي يعتمد على `localStorage` و`sessionStorage`؛ لا يُعد نظام مصادقة آمنًا للإنتاج، لأن بيانات الاعتماد يمكن الوصول إليها من المتصفح. يلزم Backend وتخزين كلمات مرور مجزأة عند النشر الحقيقي.
