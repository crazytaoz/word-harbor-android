#!/usr/bin/env bash
# Build the current v2 Android app for local testing, never for distribution.
set -euo pipefail
cd "$(dirname -- "$0")/.."
export ANDROID_SDK_ROOT=${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}
unset WORDHARBOR_KEYSTORE WORDHARBOR_KEY_ALIAS WORDHARBOR_KEY_PASSWORD_FILE
unset WORDHARBOR_EXPECT_SIGNER_SHA256 WORDHARBOR_UPGRADE_FROM WORDHARBOR_BUILD_ASSETS
export WORDHARBOR_BUILD_MANIFEST=app/AndroidManifest.major-v2.xml
export WORDHARBOR_ENABLE_PRONUNCIATION=0
export WORDHARBOR_COURSE_PUBLIC_DER="$PWD/docs/release/course-publisher-public.der"
read -r WORDHARBOR_EXPECT_COURSE_PUBLISHER_SHA256 _ < docs/release/course-publisher.sha256
export WORDHARBOR_EXPECT_COURSE_PUBLISHER_SHA256
export WORDHARBOR_APK_PATH=out/WordHarbor-v2-local-test.apk
bash scripts/build-apk.sh
python3 tests/check-paused-reading-apk.py "$WORDHARBOR_APK_PATH"
"$ANDROID_SDK_ROOT/build-tools/35.0.0/aapt" dump badging "$WORDHARBOR_APK_PATH" > build/v2-local-badging.txt
grep -F "package: name='studio.wordharbor.v2'" build/v2-local-badging.txt
printf '测试包签名不能覆盖正式版。请用空白模拟器或没有正式版的测试设备：%s\n' "$WORDHARBOR_APK_PATH"
