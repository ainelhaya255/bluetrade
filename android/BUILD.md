# بناء تطبيق الأندرويد (APK)

wrapper بسيط: `MainActivity` بيفتح `https://bluetrade-5tc.pages.dev/` جوه WebView، وروابط واتساب والتليفون بتفتح بره التطبيق.

- اسم التطبيق: بلو تريد BlueTrade
- الباكدج: `com.bluetrade.app`
- الإصدار: 1.0.0 (versionCode 1)
- minSdk 23 · targetSdk 34
- الأيقونة مولّدة من `public/icon-512.png` في `android/res/mipmap-*`

## المفتاح (keystore)
مفتاح التوقيع مش في المستودع ومش هيتحط فيه. محفوظ في الـvault باسم «BlueTrade APK keystore»، والنسخة المشفّرة (AES-256) على Google Drive باسم `bluetrade-keystore.jks.enc`.

- alias: `bluetrade`
- الملف: `bluetrade-release.jks`

## خطوات البناء
محتاج JDK 17 و Android SDK (build-tools 34 + platform android-34):

```bash
export JAVA_HOME=/path/to/jdk17
BT=$ANDROID_HOME/build-tools/34.0.0
AJAR=$ANDROID_HOME/platforms/android-34/android.jar
cd android

$BT/aapt2 compile --dir res -o res.zip
$BT/aapt2 link -o base.apk -I $AJAR --manifest AndroidManifest.xml -R res.zip --java gen --auto-add-overlay
mkdir -p classes dexout
javac -encoding UTF-8 -source 8 -target 8 -classpath $AJAR -d classes \
  src/com/bluetrade/app/MainActivity.java gen/com/bluetrade/app/R.java
$BT/d8 --lib $AJAR --min-api 23 --output dexout $(find classes -name '*.class')
cd dexout && zip -q ../base.apk classes.dex && cd ..
$BT/zipalign -f -p 4 base.apk aligned.apk
$BT/apksigner sign --ks bluetrade-release.jks --ks-key-alias bluetrade --out bluetrade-1.0.0.apk aligned.apk
$BT/apksigner verify bluetrade-1.0.0.apk
```

## النشر
حط `bluetrade-1.0.0.apk` في `public/app/` وارفع الموقع على Cloudflare Pages، فالصفحة بتتحمّل من `/app/` والملف من `/app/bluetrade-1.0.0.apk`.

لأي تحديث: زوّد versionCode و versionName في `AndroidManifest.xml` ووقّع بنفس الـkeystore.
