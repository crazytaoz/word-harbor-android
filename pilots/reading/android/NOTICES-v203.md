# Internal 2.0.3 alternate runtime, not yet a public artifact

The exact Mandarin weights are [the maintainer’s 2025-04-01 Zipformer small CTC checkpoint](https://huggingface.co/csukuangfj/icefall-streaming-zipformer-small-ctc-zh-2025-04-01), Apache 2.0, [Sherpa's INT8 conversion](https://k2-fsa.github.io/sherpa/onnx/pretrained_models/online-ctc/zipformer-ctc-models.html#sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01). Demos are three existing synthesized adult game clips processed to 16 kHz PCM, not learner recordings.

- [Official Sherpa ONNX 2.0.3 static AAR](https://github.com/k2-fsa/sherpa-onnx/releases/tag/v2.0.3) SHA-256 `7744a3a8f08f017d59c2d8ed8d9b700345561f5abe9f4e06dc6eaef3a0b977b4`, reconciled with the official release checksum and release asset metadata. Kotlin standard lib 2.1.10 Apache 2.0. Full Apache license is packaged.
- This keeps the tested 1.13.5 candidate unchanged. v2 removed the bundled eSpeak-ng/piper-phonemize dependency in [merged upstream change #4055](https://github.com/k2-fsa/sherpa-onnx/pull/4055). The new exact arm64-v8a/x86_64 JNI is independently inspected; warning strings pointing at an external optional phonemizer are not evidence that it is embedded. The old native implementation strings and dependency are absent. This is not a general certification of all native licensing obligations.
- The binary uses statically built ONNX Runtime 1.28.2 (MIT) and imports only standard Android system libraries dynamically. The AAR does not itself include third-party notices. [Microsoft’s original 1.28.2 external-component notice](https://github.com/microsoft/onnxruntime/blob/v1.28.2/ThirdPartyNotices.txt) and [license](https://github.com/microsoft/onnxruntime/blob/v1.28.2/LICENSE) currently fail to fetch; Microsoft exact-version NuGet paths also return 404 in this environment. [Sherpa issue #4262](https://github.com/k2-fsa/sherpa-onnx/issues/4262) documents an analogous gap for a 1.28.2 static artifact and the maintainer points to the underlying licenses. Do not substitute a guessed notice from another ONNX version. Android install/permission/mic/JNI are separate release gates.

## Narrow source-build alternative (recipe, not yet run)

Start from [Sherpa v2.0.3](https://github.com/k2-fsa/sherpa-onnx/tree/v2.0.3) plus the pinned, fully inventoried upstream ONNX Runtime Android CPU static archive (or build Android static ONNX Runtime from an exact upstream source snapshot with its MIT and ThirdPartyNotices present). Supply its exact headers and static libraries to Sherpa per its Android build wrapper (`SHERPA_ONNXRUNTIME_INCLUDE_DIR` and `SHERPA_ONNXRUNTIME_LIB_DIR`). First prerequisite is an installed Android NDK; the SDK `aapt2`/ECJ used for the APK cannot compile C++. For each ABI use its NDK `android.toolchain.cmake` with `ANDROID_PLATFORM=android-24`, `ANDROID_ABI=arm64-v8a` or `x86_64`, Release, and:

```
-DBUILD_SHARED_LIBS=OFF
-DSHERPA_ONNX_ENABLE_JNI=ON
-DSHERPA_ONNX_ENABLE_C_API=OFF
-DSHERPA_ONNX_ENABLE_TTS=OFF
-DSHERPA_ONNX_ENABLE_SPEAKER_DIARIZATION=OFF
-DSHERPA_ONNX_ENABLE_WEBSOCKET=OFF
-DSHERPA_ONNX_ENABLE_PORTAUDIO=OFF
-DSHERPA_ONNX_ENABLE_BINARY=OFF
-DSHERPA_ONNX_ENABLE_PYTHON=OFF
-DSHERPA_ONNX_ENABLE_TESTS=OFF
```

Build only `sherpa-onnx-jni`; use the corresponding version’s Java/Kotlin classes, and keep the model/policy untouched. Capture exact build dependency manifests, linked artifact license/notice inventory and ELF checks, then redo audio replays and Android tests. This removes avoidable TTS/diarization surface but does not remove the obligation to include the notices of whatever remains. The currently documented block is exact primary upstream notice access and, for custom JNI, NDK/source rehydration and a fresh native validation.
