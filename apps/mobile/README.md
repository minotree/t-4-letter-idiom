# 모두의 이음 Android (E단계)

2026-12-02: 영어 Web Speech를 Cloudflare MP3 전체3,839개·공유 매핑으로 교체했다. onPause/onResume가 진행 중 음성과400ms 대기를 중단하며 자동 재개하지 않는다. 기존 APK 해시 검증/백업 후 sync·Debug 빌드·서명/메타데이터/내부 자산 검사를 통과했다. A23 실제 설치·소리·기록 보존은 미검증이다. `../../docs/english-audio.md` 참조. 아래 Web Speech 임시 구현 설명은 변경 전 이력이다.

React + Vite + Capacitor Debug 앱이다. 2026-12-03 Android 전용 AdMob·UMP를 도입했다(아래 변경 전의 광고 없음 설명과 구분). `@idioms/learning-app`의 `createLearningApp(options)` 및 CSS를 직접 사용하며 화면·학습 코드를 복제하지 않는다. Ionic UI를 사용하지 않는다. 앱 이름은 `모두의 이음`, applicationId/namespace는 `com.mnuappstudio.idiom`이다.

## 확정 버전

- Node 24.22.0, pnpm 10.34.7, React/React DOM 19.3.1, Vite 7.3.7, TypeScript 5.9.3.
- Capacitor core/android/cli 8.6.3, JDK 21(현재 21.0.11), Gradle 8.14.3, AGP 8.13.0.
- minSdk 24, compileSdk/targetSdk 36. Android Studio 자체 JBR과 Gradle JVM을 구분한다. Gradle 8.14.3에는 기존 JDK21을 사용한다.

## 로컬 빌드

2026-12-04 현재 소스 버전은 versionCode 2/versionName 1.0.1이다. Release는 코드·리소스 축소와 `proguard-android-optimize.txt`를 사용한다. Debug 빌드는 통과했으나 이 설정의 Release 재빌드·실기기 실행은 대기다. 기존 Release APK 메타데이터는 1.0/코드1이므로 새 버전으로 사용하지 않는다. Release 빌드에는 `MNU_ANDROID_KEYSTORE_PATH`, `MNU_ANDROID_KEYSTORE_PASSWORD`, `MNU_ANDROID_KEY_ALIAS`, `MNU_ANDROID_KEY_PASSWORD` 환경변수가 모두 필요하다. 축소 결과의 네이티브 브리지·광고·음성과 서명·업데이트 설치를 확인한 뒤 사용자 승인 절차에 따라 업로드한다.

프로젝트 루트에서:

```powershell
pnpm.cmd --filter @idioms/mobile typecheck
pnpm.cmd --filter @idioms/mobile build
pnpm.cmd --filter @idioms/mobile exec cap sync android
```

`apps/mobile/android`에서 기존 JAVA_HOME이 JDK21을 가리키는지 확인한 뒤:

```powershell
.\gradlew.bat --version
.\gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug
```

Debug APK: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`. 빌드와 동기화는 기기 설치가 아니다. 공개 서버 URL·개발 서버를 앱에 설정하지 않는다. `webDir: dist`는 모바일 Vite 출력과 일치한다. 네이티브 프로젝트 원본·Gradle wrapper는 관리하고 복사된 웹 자산·APK·Gradle 캐시·로컬 SDK 경로는 제외한다.

## 데이터·임시 플랫폼 구현

- `prepare-data.mjs mobile`이 웹/토스와 같은 원본을 검증해 모바일 한자915개와 음훈·고지를 생성한다. 영어3839개 및 사전 JSON은 기존 파일을 import한다. 전체 웹 자산과 지연 영어 chunk를 APK에 포함하여 최초 오프라인 학습이 가능한 자산 구조다. 실제 오프라인 실행은 기기 검증 대기다.
- 임시 WebView localStorage는 `idioms:android:*`를 사용한다. PWA의 `idioms:web:*`와 기록을 공유·자동 이전하지 않는다. Preferences·백업/복원 정책은 F단계 이후 검토한다.
- Web Speech API가 존재할 때만 영어 듣기를 사용한다. 미지원 시 기존 안내를 표시하며 네이티브 TTS는 아직 없다.
- PWA SW 생성/등록·업데이트 콜백·manifest는 모바일에서 사용하지 않는다. 개인정보처리방침 예정 경로 `/privacy/idiom/android/`는 미게시이므로 아직 링크를 활성화하지 않는다.
- 2026-12-03 AdMob8.5.1/UMP를 Android 전용으로 추가했다. 토스 SDK는 포함하지 않는다. Capacitor CLI의 `@ionic/utils-*`는 CLI 도구 의존성이며 Ionic UI 도입이 아니다.

## 검증 범위와 남은 작업

2026-11-28: 모바일 타입/Vite 빌드·Android 생성/sync·JDK21 Debug APK 빌드·aapt 패키지/SDK/한글 이름·APK 내부 자산 비교 통과. 실제 기기에 설치하지 않았다. 브라우저의 모바일 번들 검사는 Android WebView 실기기 검증을 대체하지 않는다.

뒤로가기·키보드/Safe Area·네이티브 생명주기·Preferences·TTS·외부 브라우저·정식 개인정보 링크는 후속 단계다. 2026-12-03 런처 아이콘은 원본 브랜드로 적용했다. 스플래시는 기존 Capacitor 자산을 유지한다. Release 서명·AAB·업로드·배포는 수행하지 않았다.

workspace의 TDS 2.5.1 타입 peer 보정은 React19 앱 추가 시 React18 전역 JSX 타입 충돌을 방지하기 위한 것이다. 토스 SDK/React 버전과 소스는 변경하지 않는다.

## 브랜드 런처 아이콘·단어 듣기 (2026-12-03)

영어 현재 카드의 단어 듣기는 PWA와 같은 공통 화면/훅 및 기존 MP3 어댑터를 사용한다. 단어는 1배속 아이콘 하나이며 예문 연속 재생·느리게·정지는 유지한다. 실제 Android 스피커·백그라운드 확인은 대기다.

`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-android-icons.ps1`로 저장소 루트에서 아이콘 15개를 재생성한다. PWA 생성 스크립트와 원본은 유지한다. 일반48/72/96/144/192px, Adaptive 전경108/162/216/324/432px다. 원형은 투명 모서리·흰색 원 안에 원본 전체를 배치하고 Adaptive는 전체 그림이66dp 안전 원 안에 들어가도록 투명 여백을 둔다. 기존 Adaptive XML2개와 흰색 배경을 재사용한다.

최초 작업에서는 기존 APK를 `tmp/word-audio-icons/app-debug-before.apk`에 보관했다. 후속 AdMob/12% 확대 작업의 비교 기준은 `tmp/admob-baseline/app-debug-before.apk`와 같은 폴더의 변경 전 파일이다. 빌드 후 `python -X utf8 scripts/check-android-icons.py`로 아이콘 15개 크기/알파/안전 영역·APK 픽셀 일치·확대 비율·Adaptive XML·서명/메타데이터 유지·dist 및915/3839개 ID 포함을 검사한다(Pillow와 기존 Android SDK 필요). 결과는 `tmp/word-audio-icons/apk-check.json`에 저장한다. 런처의 실제 마스크와 업데이트 후 기록 보존은 기기에서 확인한다.

## Android AdMob·아이콘 확대 후속 (2026-12-03)

UMP 초기화 후속 보정: `MainActivity`는 `AdsConfiguration`을 부모 `onCreate`보다 먼저 등록한다. 초기화 순서는 리스너→configuration→consent-info→필요한 consent-form→허용 시 sdk-initialize→ads-request다. 초기화 오류는 `[Android ads initialization]` 뒤에 JSON 문자열로 stage/message/code를 기록한다. 기존 사용자 안내와 광고 없이 학습하는 정책은 유지한다. 같은 앱 실행에서 실패 후에도 초기화 Promise를 재사용하며 자동 재시도는 하지 않는다. 재확인은 앱을 완전히 종료한 뒤 다시 실행한다. 등록 순서/실패 단계/중복 호출은 자동 검사했으며 A23 실제 UMP 업데이트·양식 결과는 새 APK에서 확인 대기다.

`@capacitor-community/admob`8.5.1을 Android에서만 사용한다. 홈·한자/영어 단어장 배너, 퀴즈 활성화 시 전면 준비 및 새 이음/재시작 확정 시 표시 시도는 토스의 실제 흐름과 맞췄다. 준비/표시 시작8초 제한·미준비/실패 시 학습 계속·중복 표시 방지·종료 후 준비를 구현했다. UMP 업데이트/필요한 양식/`canRequestAds` 확인 후 SDK를 초기화한다. 2026-12-04부터 REQUIRED인 경우 홈의 앱 정보 안 ‘광고 개인정보 설정’ 항목과 ‘개인정보 선택 변경’ 버튼으로 옵션을 다시 연다. NOT_REQUIRED/UNKNOWN에서는 항목을 표시하지 않는다. 조회 성공 시 `[Android ads consent]`에 privacyOptionsRequirementStatus/canRequestAds를 JSON으로 기록하며 기존 오류 진단은 유지한다. PWA/토스에는 이 항목을 전달하지 않는다.

운영 ID는 `android/app/src/main/res/values/admob.xml`, Debug 공식 테스트 ID는 `src/debug/res/values/admob.xml`에 분리한다. 네이티브 설정 플러그인이 APK의 debuggable 여부와 리소스를 전달하므로 Vite production 빌드가 Debug에서 운영 광고를 요청하지 않는다. 광고 SDK는 AdMob 플러그인의 전이 의존성만 사용한다. 실제 테스트 기기 해시는 Debug 로컬 배열에서만 관리하며 현재 물리 기기 등록·광고 표시 검사는 미실행이다.

아이콘은 직전 결과 대비 원본 그림을12% 확대하고 원형 배경과 Adaptive 안전 원을 유지했다. PWA·토스 아이콘은 유지한다. `docs/android-admob-review.md`에 API/SDK 버전·개인정보/Play/AdMob 운영자 확인 항목·재현 명령을 기록했다. 정책 원문과 콘솔 설정은 변경하지 않았다. Debug APK 생성·자동 검사와 실제 게재/출시 승인은 구분한다.
