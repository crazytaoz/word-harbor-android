# Independent Android offline reading prototype

**Private QA only.** Package `studio.wordharbor.offlinereading` is different from the literacy game; no shared progress, signer, or storage. Runs without Internet permissions or an external download after installation. Declares API 24; declaration and signed package are not a substitute for native Android 10 validation. Only the pronunciation of **目、手、目光** is supported, and homophones are intentionally equivalent. It does not certify tones, articulation, children’s speech, or whether a learner recognized the character. All decisions are local.

- Parents explicitly opt in anew after launching or activity restart; microphone OS permission is separate. Without both permission and opt-in the child can still hear demos. After **native MediaPlayer onCompletion** there is an extra 550 ms quiet window and the user must tap the now-enabled mic. Manual stop, failed/demo cutoff, backgrounding or changing word invalidates the active token. No automatic mic during demo or on a previous action.
- The four-second mono PCM limit is enforced in native code; visible countdown begins only after AudioRecord is running. Signal checks guard noise and silence; a local waveform check blocks exact and attenuated known demo replays before decoding. Audio floats and PCM stay in memory and are zeroed after use; no storage/write/network/analytics permission, no app recording logs, no user transcript shown. Parallel engine is single CPU thread. Known-demo echo prevention is not voice identification and it has not yet been characterized against room acoustics or independently recorded speech.
- Decisions are exact-scope and unbiased: decode general CTC with no hotwords or target grammar, allow known homophone, tell an unambiguously other supported word apart, and retry when unknown, noisy or uncertain. No automatic pass for a missing mic.

## Build and inspect

Inside this separate worktree with Android SDK 35 + builder 35.0.0 + ECJ in `../android-sdk`, ffmpeg, Python, Java and local exact verified model:

```sh
bash pilots/reading/android/build.sh arm64-v8a
bash pilots/reading/android/build.sh x86_64
bash pilots/reading/android/native-qa/build.sh
```

APK files and independent test key go only to `.local/reading-android-output`. The test key must not be published and **never signs the main game**. The extra QA package with prerecorded adult transformed fixtures is not shipped to users. Build runs an exact static ZIP, signature, scope, model SHA and permission check. See [notice inventory](NOTICES.md) for remaining native runtime redistribution provenance.

The small local `READING_RUNTIME=2.0.3 bash pilots/reading/android/build.sh arm64-v8a` alternative (also `x86_64`) goes under `.local/reading-android-output-v203` with its own test signer and does not replace the 1.13.5 candidates. It passed the same exact Linux synthetic decisions plus ZIP/signature/pinned weights, with 54,236,160-byte ARM64 and 57,496,573-byte x86_64 artifacts. `audit-v203.sh` verifies exact AAR SHA, dynamic imports, SONAME, JNI exports and absence of observed old eSpeak implementation markers. This is a **private alternate** awaiting exact [third-party inventory](NOTICES-v203.md) and native validation, not a public fallback or evidence that any other dependency is clear.

## Hardware-neutral verified

Pure Java tests verify permission gating, explicit session state, cancellation, echo, silence, noise, verdict and scope. Existing JavaScript tests verify the same decision rule. Clipped, pitch/speed-transformed existing synthesized **adult** speech runs through the exact Java signal and echo policy plus the official model on Linux; all three limited positives work, unrelated 手 vs 目 is different, known full and attenuated/clipped demos for all three are retries, and silence/white noise never pass. These examples share the demo generator source and are not independent human utterances. No child recording is used. Linux on one thread measured ~0.79 s model initialization and ~104 MiB peak process RSS; not phone metrics.

After explicit resource coordination, use the **same active shell/network namespace as the already booted disposable x86_64 Android emulator's ADB daemon**, preserving its known working `HOME` (the daemon's ADB key). Set `ANDROID_SDK_ROOT` to the exact restored SDK. For example, from the pilot checkout inside that session:

```sh
ANDROID_SDK_ROOT="$(realpath ../android-sdk)" HOME="$HOME" \
  bash pilots/reading/android/native-qa/warm-device.sh emulator-5556
```

Use the actual emulator serial and `ADB_SERVER_PORT` if it is not 5037. The wrapper checks an existing loopback daemon socket and stops instead of opening a separate ADB server; requires a booted x86_64 QEMU; checks a disconnected guest; uses bounded install and fixture timeouts; never boots an emulator, rewrites a key, re-signs an APK, or touches the main game. `PILOT_NATIVE_NOINSTRUMENT=1` is for UI-only checks if the owner needs less guest CPU. Inspect the microphone permission, actual demo-end and record/cancel lifecycle separately. Synthetic native inference is not evidence of successful microphone capture, Android 10 or child-speech performance.
