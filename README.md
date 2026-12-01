# English Zone · Interactive Learning Universe

موقع تعليمي ثابت (Static) بلا أي خادم أو تكلفة، يعمل على **GitHub Pages**.

## البنية

```
site/
  index.html            صفحة البداية: 9 صفوف
  grade/
    grade1.html … grade6.html   صفحات الصفوف (We Can 1-3 · Top Goal 1-3)
    sec1.html … sec3.html       الثانوي (Mega Goal 1-3)
    <slug>-s1.html              الفصل الدراسي الأول لكل صف
  w/
    g5-u1.html          نموذج أولي: ورقة عمل تفاعلية (الخامس · الوحدة 1)
  assets/               style.css · app.js · الشعارات
```

- كل ورقة عمل تفاعلية = صفحة HTML مستقلة تحتوي نفس أسئلة الورقة المطبوعة.
- المحرّك `assets/app.js` يدعم: اختيار متعدد، مطابقة، إكمال فراغ، بناء جملة، تهجئة،
  تصحيح فوري، درجات وشريط تقدّم، احتفال بصري، وإعادة.
- يعمل على الجوال واللوحي والكمبيوتر (CSS Grid + media queries).
- بعد أول تحميل يعمل بلا إنترنت (ملفات ثابتة صغيرة).

## الأنواع المدعومة في المحرّك

| type | مثال الاستخدام |
|---|---|
| `mcq` | `data-ok="1"` على الخيار الصحيح |
| `gap` | `data-answer="visited"` (بدائل بـ `|`) |
| `match` | أزواج `data-side="a|b"` و`data-k` مشترك |
| `order` | `data-answer="I went to the youth center yesterday"` |
| `spell` | `data-answer="enormous"` |

## النشر على GitHub Pages

1. مستودع جديد: `EnglishZone-Universe`.
2. نسخ محتويات `site/` إلى جذر المستودع.
3. `git push` إلى الفرع `main`.
4. Settings → Pages → Source: Deploy from branch → `main` / root.
5. الرابط: `https://<user>.github.io/EnglishZone-Universe/`

## صفحة الإدارة (PDF)

تُولَّد بعد النشر لأنها تحتوي QR للرابط الحقيقي:
`python admin_page.py <URL>` → `admin-one-page.pdf` (A4، شعار إنجليش زون، QR، تسعة صفوف × فصلين بروابط قابلة للضغط).
