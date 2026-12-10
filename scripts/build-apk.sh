#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "$0")/.."
sdk=${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
manifest=${WORDHARBOR_BUILD_MANIFEST:-app/AndroidManifest.xml}
assets=${WORDHARBOR_BUILD_ASSETS:-app/assets}
reading=${WORDHARBOR_ENABLE_PRONUNCIATION:-0}
[[ "$reading" == 0 || "$reading" == 1 ]] || { echo 'WORDHARBOR_ENABLE_PRONUNCIATION 必须为 0 或 1。' >&2; exit 1; }
[[ -r "$jar" && -x "$tools/aapt2" ]] || { echo "需要 Android SDK platform 35 与 build-tools 35.0.0。" >&2; exit 1; }
key=${WORDHARBOR_KEYSTORE:-"$PWD/.local/development.keystore"}
alias=${WORDHARBOR_KEY_ALIAS:-androiddebugkey}
kspass=pass:android
keypass_args=(--key-pass pass:android)
if [[ -n "${WORDHARBOR_KEY_PASSWORD_FILE:-}" ]]; then
    [[ -n "${WORDHARBOR_KEYSTORE:-}" && -n "${WORDHARBOR_KEY_ALIAS:-}" && -r "$WORDHARBOR_KEY_PASSWORD_FILE" ]] || {
        echo '正式签名需要明确提供密钥库、别名及可读的密码文件。' >&2; exit 1;
    }
    kspass="file:$WORDHARBOR_KEY_PASSWORD_FILE"
    # apksigner reuses the PKCS12 store pass for the key when omitted.
    # Specifying the same file twice would consume two lines.
    keypass_args=()
fi
if [[ -n "${WORDHARBOR_EXPECT_SIGNER_SHA256:-}" ]]; then
    [[ "$WORDHARBOR_EXPECT_SIGNER_SHA256" =~ ^[a-f0-9]{64}$ && -n "${WORDHARBOR_KEY_PASSWORD_FILE:-}" ]] || {
        echo '正式签名必须提供 SHA-256 证书指纹和安全密码文件。' >&2; exit 1;
    }
fi
if [[ -n "${WORDHARBOR_UPGRADE_FROM:-}" ]]; then
    [[ -n "${WORDHARBOR_KEYSTORE:-}" && -r "$key" && -f "$key" ]] || {
        echo '构建覆盖升级包必须明确指定已有的签名文件；不会自动创建新签名。' >&2; exit 1;
    }
    [[ -r "$WORDHARBOR_UPGRADE_FROM" ]] || { echo '找不到上一版 APK，无法验证升级签名。' >&2; exit 1; }
    [[ -n "${WORDHARBOR_APK_PATH:-}" ]] || { echo '请为升级包明确指定新的输出路径。' >&2; exit 1; }
    if [[ "$WORDHARBOR_APK_PATH" -ef "$WORDHARBOR_UPGRADE_FROM" ]]; then
        echo '升级包不能覆盖用于校验的上一版 APK。' >&2; exit 1
    fi
fi
if [[ -n "${WORDHARBOR_KEYSTORE:-}" && ! -f "$key" ]]; then
    echo '指定的签名文件不存在；不会自动创建新签名。' >&2; exit 1
fi
rm -rf build/classes build/dex
mkdir -p build/classes build/dex out .local
if [[ ! -f "$key" ]]; then
    (umask 077; keytool -genkeypair -storetype PKCS12 -keystore "$key" -storepass android -keypass android \
      -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=WordHarbor Preview,O=Independent Development,C=CN')
fi
classpath="$jar"
runtime_jars=()
if [[ "$reading" == 1 ]]; then
    runtime=${WORDHARBOR_READING_RUNTIME:-$PWD/.local/reading-runtime}
    [[ -f "$runtime/SHA256SUMS" ]] || { echo "请先运行 bash scripts/prepare-reading-runtime.sh 获取固定的离线识别依赖。" >&2; exit 1; }
    runtime="$(realpath "$runtime")"
    (cd "$runtime" && sha256sum --quiet -c SHA256SUMS)
    cmp -s "$runtime/SHA256SUMS" scripts/reading-runtime.sha256 || { echo "离线判读依赖不匹配。" >&2; exit 1; }
    runtime_jars=("$runtime/sherpa-classes.jar" "$runtime/kotlin.jar")
    classpath="$jar:$runtime/sherpa-classes.jar:$runtime/kotlin.jar"
fi
[[ -d "$assets" ]] || { echo "找不到本地课程资源。" >&2; exit 1; }
node scripts/check-bai-release.cjs "$manifest" "$assets"
node scripts/check-pi-release.cjs "$manifest" "$assets"
node scripts/check-pian-release.cjs "$manifest" "$assets"
node scripts/check-duo-release.cjs "$manifest" "$assets"
node scripts/check-da-release.cjs "$manifest" "$assets"
node scripts/check-test65-zhan-release.cjs "$manifest" "$assets"
node scripts/check-zuo-release.cjs "$manifest" "$assets"
node scripts/check-kai-release.cjs "$manifest" "$assets"
node scripts/check-guan-release.cjs "$manifest" "$assets"
node scripts/check-ji-release.cjs "$manifest" "$assets"
node scripts/check-test70-release.cjs "$manifest" "$assets"
rm -rf build/runtime-assets
mkdir -p build/runtime-assets
cp -a "$assets"/. build/runtime-assets/
if [[ "$assets" == 'app/assets' ]]; then
    node scripts/sync-pack-baseline.cjs --check
    if [[ "$reading" == 1 ]]; then
        node scripts/sync-reading-targets.cjs --check
        cp -a "$runtime/assets"/. build/runtime-assets/
        python3 scripts/build-reading-echo.py "$assets" build/runtime-assets/reading/echo
    fi
fi
if [[ "$reading" == 0 ]]; then
    # Prevent an asset overlay from accidentally reintroducing the suspended runtime.
    rm -rf build/runtime-assets/reading
    python3 scripts/strip-microphone-manifest.py "$manifest" build/AndroidManifest.paused-reading.xml
    manifest=build/AndroidManifest.paused-reading.xml
fi
# Course data signing is separate from the Android signing certificate. A release must
# intentionally pin the chosen publisher key, rather than picking up a local test fixture.
course_key=${WORDHARBOR_COURSE_PUBLIC_DER:-}
course_pin=${WORDHARBOR_EXPECT_COURSE_PUBLISHER_SHA256:-}
if [[ -n "$course_key" || -n "$course_pin" ]]; then
    [[ -n "$course_key" && -r "$course_key" && "$course_pin" =~ ^[a-f0-9]{64}$ ]] || {
        echo '课程更新仅接受明确指定的发行公钥及 SHA-256 指纹。' >&2; exit 1;
    }
    [[ "$(wc -c < "$course_key")" -le 2048 ]] || {
        echo '课程发行公钥超出大小限制。' >&2; exit 1;
    }
    [[ "$(sha256sum -- "$course_key" | cut -d' ' -f1)" == "$course_pin" ]] || {
        echo '课程发行公钥指纹不匹配。' >&2; exit 1;
    }
    openssl rsa -pubin -inform DER -in "$course_key" -noout >/dev/null 2>&1 || {
        echo '课程发行公钥不是 RSA DER。' >&2; exit 1;
    }
    cp -- "$course_key" build/runtime-assets/course-pack-public.der
elif [[ -n "${WORDHARBOR_EXPECT_SIGNER_SHA256:-}" && -e build/runtime-assets/course-pack-public.der ]]; then
    echo '正式签名构建不能隐式携带课程公钥；请单独校验公钥指纹。' >&2; exit 1
fi
assets=build/runtime-assets
# Keep the ASR model and MP3s seekable for Android AssetFileDescriptor and model loading.
"$tools/aapt2" compile --dir app/res -o build/resources.zip
"$tools/aapt2" link -o build/base.apk --manifest "$manifest" -I "$jar" -A "$assets" -0 mp3 -0 onnx build/resources.zip
if [[ "$reading" == 1 ]]; then
    mapfile -t sources < <(find app/java -name '*.java' -print | sort)
else
    mapfile -t sources < <(find app/java app/java-paused-reading -name '*.java' \
        ! -path 'app/java/studio/wordharbor/OfflineReading.java' \
        ! -path 'app/java/studio/wordharbor/reading/*' -print | sort)
fi
if command -v javac >/dev/null; then
    javac --release 8 -classpath "$classpath" -d build/classes "${sources[@]}"
elif [[ -r "${ECJ_JAR:-.local/ecj.jar}" ]]; then
    java -jar "${ECJ_JAR:-.local/ecj.jar}" -encoding UTF-8 -source 8 -target 8 -cp "$classpath" \
        -d build/classes "${sources[@]}"
else
    echo "需要 JDK 的 javac，或设置 ECJ_JAR 指向 Eclipse Java 编译器。" >&2
    exit 1
fi
find build/classes -name '*.class' -print > build/d8-input-list
"$tools/d8" --min-api 24 --lib "$jar" --output build/dex @build/d8-input-list "${runtime_jars[@]}"
cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -0 ../unsigned.apk classes*.dex)
if [[ "$reading" == 1 && -f "$assets/reading/model.int8.onnx" ]]; then
    release_zip="$PWD/build/unsigned.apk"
    (cd "$runtime" && zip -q -0 "$release_zip" lib/{arm64-v8a,x86_64}/*.so)
fi
"$tools/zipalign" -f -P 16 4 build/unsigned.apk build/aligned.apk
apk=${WORDHARBOR_APK_PATH:-out/WordHarbor-0.44.1-preview.apk}
tmp_apk="$apk.signing-$$"
trap 'rm -f -- "$tmp_apk" "$tmp_apk.idsig"' EXIT
"$tools/apksigner" sign --ks "$key" --ks-key-alias "$alias" \
  --ks-pass "$kspass" "${keypass_args[@]}" --out "$tmp_apk" build/aligned.apk </dev/null
if [[ -n "${WORDHARBOR_EXPECT_SIGNER_SHA256:-}" ]]; then
    cert=$("$tools/apksigner" verify --print-certs "$tmp_apk" | sed -n 's/^Signer #1 certificate SHA-256 digest: //p')
    [[ "$cert" == "$WORDHARBOR_EXPECT_SIGNER_SHA256" ]] || { echo '签名证书不匹配，拒绝写入安装包。' >&2; exit 1; }
fi
mv -f -- "$tmp_apk" "$apk"
if [[ -f "$tmp_apk.idsig" ]]; then mv -f -- "$tmp_apk.idsig" "$apk.idsig"; fi
"$tools/zipalign" -c -P 16 4 "$apk"
"$tools/apksigner" verify --verbose "$apk"
if [[ -n "${WORDHARBOR_UPGRADE_FROM:-}" ]]; then
    ANDROID_SDK_ROOT="$sdk" python3 tests/verify-apk-upgrade.py "$WORDHARBOR_UPGRADE_FROM" "$apk"
fi
sha256sum "$apk"
