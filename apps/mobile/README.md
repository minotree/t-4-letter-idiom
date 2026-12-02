# 모두의 이음 Android (E단계)

2026-12-02: 영어 Web Speech를 Cloudflare MP3 전체3,839개·공유 매핑으로 교체했다. onPause/onResume가 진행 중 음성과400ms 대기를 중단하며 자동 재개하지 않는다. 기존 APK 해시 검증/백업 후 sync·Debug 빌드·서명/메타데이터/내부 자산 검사를 통과했다. A23 실제 설치·소리·기록 보존은 미검증이다. `../../docs/english-audio.md` 참조. 아래 Web Speech 임시 구현 설명은 변경 전 이력이다.

광고 없는 React + Vite + Capacitor Debug 앱이다. `@idioms/learning-app`의 `createLearningApp(options)` 및 CSS를 직접 사용하며 화면·학습 코드를 복제하지 않는다. Ionic UI를 사용하지 않는다. 앱 이름은 `모두의 이음`, applicationId/namespace는 `com.mnuappstudio.idiom`이다.

## 확정 버전

- Node 24.22.0, pnpm 10.34.7, React/React DOM 19.3.1, Vite 7.3.7, TypeScript 5.9.3.
- Capacitor core/android/cli 8.6.3, JDK 21(현재 21.0.11), Gradle 8.14.3, AGP 8.13.0.
- minSdk 24, compileSdk/targetSdk 36. Android Studio 자체 JBR과 Gradle JVM을 구분한다. Gradle 8.14.3에는 기존 JDK21을 사용한다.

## 로컬 빌드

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
- AdMob/UMP/토스 SDK·광고 ID·광고 영역은 없다. Capacitor CLI의 `@ionic/utils-*`는 CLI 도구 의존성이며 Ionic UI 도입이 아니다.

## 검증 범위와 남은 작업

2026-11-28: 모바일 타입/Vite 빌드·Android 생성/sync·JDK21 Debug APK 빌드·aapt 패키지/SDK/한글 이름·APK 내부 자산 비교 통과. 실제 기기에 설치하지 않았다. 브라우저의 모바일 번들 검사는 Android WebView 실기기 검증을 대체하지 않는다.

뒤로가기·키보드/Safe Area·네이티브 생명주기·Preferences·TTS·외부 브라우저·정식 개인정보 링크는 후속 단계다. 런처 아이콘/스플래시는 Capacitor 기본 생성 자산이며 출시용 브랜드 적용은 남아 있다. Release 서명·AAB·업로드·배포는 수행하지 않았다.

workspace의 TDS 2.5.1 타입 peer 보정은 React19 앱 추가 시 React18 전역 JSX 타입 충돌을 방지하기 위한 것이다. 토스 SDK/React 버전과 소스는 변경하지 않는다.
