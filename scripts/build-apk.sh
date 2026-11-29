#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "$0")/.."
sdk=${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
manifest=${WORDHARBOR_BUILD_MANIFEST:-app/AndroidManifest.xml}
assets=${WORDHARBOR_BUILD_ASSETS:-app/assets}
[[ -r "$jar" && -x "$tools/aapt2" ]] || { echo "需要 Android SDK platform 35 与 build-tools 35.0.0。" >&2; exit 1; }
rm -rf build/classes build/dex
mkdir -p build/classes build/dex out .local
key=${WORDHARBOR_KEYSTORE:-"$PWD/.local/development.keystore"}
if [[ ! -f "$key" ]]; then
    (umask 077; keytool -genkeypair -storetype PKCS12 -keystore "$key" -storepass android -keypass android \
      -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=WordHarbor Preview,O=Independent Development,C=CN')
fi
"$tools/aapt2" compile --dir app/res -o build/resources.zip
"$tools/aapt2" link -o build/base.apk --manifest "$manifest" -I "$jar" -A "$assets" build/resources.zip
mapfile -t sources < <(find app/java -name '*.java' -print | sort)
if command -v javac >/dev/null; then
    javac --release 8 -classpath "$jar" -d build/classes "${sources[@]}"
elif [[ -r "${ECJ_JAR:-.local/ecj.jar}" ]]; then
    java -jar "${ECJ_JAR:-.local/ecj.jar}" -source 8 -target 8 -bootclasspath "$jar" \
        -d build/classes "${sources[@]}"
else
    echo "需要 JDK 的 javac，或设置 ECJ_JAR 指向 Eclipse Java 编译器。" >&2
    exit 1
fi
find build/classes -name '*.class' -print > build/d8-input-list
"$tools/d8" --min-api 24 --lib "$jar" --output build/dex @build/d8-input-list
cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -0 ../unsigned.apk classes.dex)
"$tools/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
apk=${WORDHARBOR_APK_PATH:-out/WordHarbor-0.6.0-preview.apk}
"$tools/apksigner" sign --ks "$key" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android --out "$apk" build/aligned.apk
"$tools/zipalign" -c -p 4 "$apk"
"$tools/apksigner" verify --verbose "$apk"
sha256sum "$apk"
