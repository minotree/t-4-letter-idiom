# Android AdMob 구현·공개 전 확인 (2026-12-03)

이 문서는 구현 결과와 운영자 확인 항목이다. 기존 개인정보처리방침 원문·공개 문구·AdMob/Play 콘솔 설정을 수정하거나 공개하지 않았다.

## 구현과 광고 정책

- Android만 `@capacitor-community/admob`8.5.1(MIT)을 설치했다. 패키지의 실제 선언/Android 코드를 확인했으며 Capacitor 의존성은^8.0.0, Node>=22다. 현재 Capacitor8.6.3/Node24에 맞는다. 지정 패키지의 필수 전이 의존성인 native UI engine1.2.0 등이 추가됐다. Ionic UI·다른 광고 플러그인은 추가하지 않았다.
- 플러그인이 GMA25.4.+와 UMP4.0.0을 선언한다. 이번 Gradle 해석 결과는 Google Mobile Ads25.4.0/UMP4.0.0/native UI engine1.2.0이다. 앱에 GMA/UMP를 다시 직접 선언하지 않았고 앱 build.gradle·variables.gradle·서명 설정은 유지했다. Capacitor 생성 Gradle 파일에 플러그인 프로젝트 연결만 추가됐다.
- 토스 `App.tsx`, `BottomBanner.tsx`, `interstitial.ts`, `useInterstitial.ts`를 읽기 전용으로 대조했다. 홈·한자 단어장·영어 단어장에만 배너를 표시하고 퀴즈에서는 제거한다. 네이티브 Adaptive 배너는 하단 메뉴 높이를 margin으로 사용하여 메뉴 위에 배치하며 실제 높이만 콘텐츠 여백에 반영한다. 실패 시 배너를 제거하고 높이를0으로 접는다. 회전/resize 때 위치를 다시 계산한다. 실제 Android Safe Area·키보드·가로 회전 검사는 남아 있다.
- 한자/영어 퀴즈 활성화 때 전면 광고를 준비한다. 완료/후보 소진 뒤 새 이음 시작과 진행 중 재시작 확정에서만 표시를 시도한다. 확인창 열기·취소·홈 학습 진입·단어장 이동은 전면 광고를 표시하지 않는다. 카운터나 빈도 제한을 추가하지 않았다.
- 준비8초를 초과한 응답은 폐기한다. 아직 끝나지 않은 네이티브 준비를 중복 요청하지 않는다. 미준비/오류는 즉시 학습으로 진행한다. 표시 시작8초 제한 후에도 학습을 계속한다. 실제 표시/노출 이벤트가 오면 시간 제한을 해제하고 종료/실패 이벤트까지 기다린다. 표시 중 중복 클릭을 막고 종료 뒤 다음 광고를 준비한다. 광고 표시 직전에 기존 음성을 중단한다.
- 공통 학습 패키지에는 선택적 `LearningAds` 계약만 연결했다. Android composition root만 어댑터를 주입한다. PWA·토스 앱 파일은 이번 작업 시작 해시와 비교하여 보존한다. 한자915/영어3839개와 저장 namespace·학습 기록·즐겨찾기·음성 엔진을 변경하지 않았다.

## UMP와 테스트/운영 분리

- 앱 프로세스의 웹 화면 시작 시 동의 정보 업데이트를 한 번 요청한다(StrictMode 중복 시작도 같은 Promise). 필요한 동의 양식이 끝나고 응답의 `canRequestAds === true`일 때만 SDK를 초기화하고 광고를 요청한다. 이전 상태가 유효하면 불필요한 양식을 열지 않는다. 양식/정보 업데이트 실패·미완료·허용 불가는 광고 없이 학습을 계속한다. 실패 시 이전 허용 상태를 임의 추정하지 않는다.
- 2026-12-04 후속 UI: UMP가 개인정보 옵션 진입을 요구하면 홈의 앱 정보 내부에 `광고 개인정보 설정`과 `개인정보 선택 변경` 버튼을 표시한다. NOT_REQUIRED/UNKNOWN이면 항목 전체를 숨긴다. 양식 동안 광고·음성을 중단하고 선택 후 동의 정보를 재확인하는 기존 처리는 유지한다. 다시 허용되지 않으면 배너·전면 요청을 중단한다. 조회 성공 시 privacyOptionsRequirementStatus/canRequestAds를 JSON으로 기록한다. 공통 화면의 선택적 앱 정보 콘텐츠에 Android만 UI를 전달하며 PWA/토스에는 표시하지 않는다. 동의 초기화/reset을 출시 UI에 넣지 않았다. Google의 [UMP 가이드](https://developers.google.com/admob/android/privacy) 및 설치 플러그인의 `AdConsentExecutor.java`를 기준으로 했다.
- `android/app/src/main/res/values/admob.xml`은 Release 운영값, `src/debug/res/values/admob.xml`은 Google 공식 테스트값이다. Manifest는 `@string/admob_app_id`를 참조하고 초기 측정 지연 옵션을 지정한다. 네이티브 `AdsConfiguration`이 실제 APK의 debuggable 플래그와 병합 리소스를 전달한다. Vite의 production 모드 여부로 Debug/Release를 판단하지 않는다. 운영 ID는 PWA·토스·공통 설정/JS에 들어가지 않는다.

| 구분 | Debug | Release |
| --- | --- | --- |
| 앱 | ca-app-pub-3940256099942544~3347511713 | ca-app-pub-8070497340255865~8760873879 |
| 배너 | ca-app-pub-3940256099942544/6300978111 | ca-app-pub-8070497340255865/5787438209 |
| 전면 | ca-app-pub-3940256099942544/1033173712 | ca-app-pub-8070497340255865/6908948189 |

- Debug APK 리소스·Manifest 연결·테스트 요청 옵션과 Release 병합 리소스·Manifest를 검사했다. Release APK/AAB 생성·서명·실제 게재 검사는 하지 않았다. 테스트 광고는 [Google 공식 테스트 안내](https://developers.google.com/admob/android/test-ads)에 따른다.
- 에뮬레이터는 SDK의 자동 테스트 기기 처리를 사용한다. 실제 기기 해시를 임의 생성하거나 등록 완료로 표시하지 않았다. 물리 기기 동의 QA 시 SDK/UMP logcat의 테스트 기기 해시를 로컬 Debug `admob_test_devices` 배열에 넣고 다시 빌드한다(사용자 기기 식별자는 커밋하지 않음). Debug의 `initializeForTesting` 및 UMP `testDeviceIdentifiers`에 같은 배열을 전달한다. Release에서는 테스트 옵션과 목록을 사용하지 않는다.
- Debug는 Google 샘플 앱 ID를 사용하므로 실제 앱의 AdMob 메시지 설정 검증과 구분한다. 실제 테스트 광고의 Test Ad 표시·UMP 양식/지역별 옵션·철회 후 상태는 미검증이다. 연결된 ADB 기기가 있음을 확인했지만 이번 승인 범위는 APK 생성까지이므로 설치/광고 클릭을 하지 않았다.

## 개인정보처리방침·스토어 검토 결과

- Android 정책 URL `https://mnuappstudio.com/privacy/idiom/android/`의 본문 접근에 실패했다. 기존 앱은 미게시 정책 링크를 노출하지 않는다. 현행 원문과 AdMob 설명의 일치·한국어 고지·연락처/보유기간 등은 확인하지 못했으며 원문을 수정하지 않았다.
- GMA 도입으로 광고 식별자·IP 기반 정보·광고 상호작용·진단/기기 식별정보의 수집·공유·목적·Google 처리 및 맞춤형/비맞춤형 광고·선택권을 실제 SDK/설정에 맞춰 검토해야 한다. 최신 [Google Play 데이터 공개 안내](https://developers.google.com/admob/android/privacy/play-data-disclosure)는25.5.0 기준인 반면 이번 APK는25.4.0이므로 그대로 신고 완료로 간주하지 않는다.
- APK 병합 Manifest에는 SDK의 `com.google.android.gms.permission.AD_ID` 및 AdServices 관련 권한이 추가된다. Play의 광고 포함 여부·광고 ID 사용 목적·데이터 보안 수집/공유 항목·전송 중 보호·삭제/선택권 답변을 실제 동작 및 정책 원문과 맞춰 운영자가 검토해야 한다. 현재 학습 기록/정답/즐겨찾기를 광고 SDK에 별도로 전달하는 코드는 없다.
- 한국 대상이라는 이유로 지역별 메시지 필요 여부를 앱에서 임의 면제하지 않는다. UMP 결과를 따르되, UMP만으로 한국 법령상 모든 고지/동의 의무가 충족된다고 판단하지 않는다. 실제 AdMob 개인정보 보호 및 메시지 설정·한국어 문구/지역·맞춤형 광고 선택권·국외 처리 관련 안내·정책 링크는 콘솔 접근이 없어 미확인이다.
- 서비스의 실제 타깃 연령·Play 가족 정책 대상 여부를 확인하고, 필요한 경우 TFCD/TFUA·광고 콘텐츠 등급을 별도 결정해야 한다. 현재 임의로 성인 전용이나 아동 대상 값을 고정하지 않았다.
- [앱 준비 상태 검토](https://support.google.com/admob/answer/10564477?hl=en)와 [app-ads.txt 확인](https://support.google.com/admob/answer/14538460?hl=ko)은 실제 운영자 콘솔에서 확인해야 한다. ID 발급·코드 연결·테스트 광고 성공과 운영 광고 게재 승인은 다르다. 이번 작업에서 콘솔 상태를 확인하거나 변경하지 않았다.

## 검사 명령과 남은 기기 검사

```powershell
pnpm.cmd --filter @idioms/mobile typecheck
pnpm.cmd --filter @idioms/learning-app typecheck
pnpm.cmd --filter @idioms/web typecheck
pnpm.cmd test
node --test packages/learning-app/test/*.test.mjs apps/mobile/test/*.test.mjs
pnpm.cmd --filter @idioms/mobile build
node scripts/check-android-ads-browser.mjs
pnpm.cmd --filter @idioms/mobile exec cap sync android
# apps/mobile/android, JDK21
.\gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug :app:processReleaseMainManifest :app:mergeReleaseResources :app:dependencies --configuration debugRuntimeClasspath
# root; preserve previous APK/icons under tmp/admob-baseline before generating/building
python -X utf8 scripts/check-android-icons.py
python -X utf8 scripts/check-android-admob.py
git diff --check
```

브라우저 검사는 mobile production preview4180와 CDP9223에서 네이티브 브리지/음성을 모사한다. 실제 광고 네트워크·스피커·Android WebView 검증이 아니다. `check-android-admob.py`는 이번 Gradle 로그 `tmp/admob-build.log`와 병합 Release 리소스를 사용한다. 최종 APK 크기·해시·실제 실행 결과는 progress.md를 따른다.

- [ ] 기존 앱 위에 같은 서명으로 Debug 업데이트 후 학습 기록/즐겨찾기 보존
- [ ] 실제 기기 테스트 해시 등록·Test Ad 배너/전면 표시 확인(운영 광고 클릭 금지)
- [ ] 홈/양쪽 단어장·퀴즈 광고 위치, 회전·키보드·하단 메뉴/Safe Area·실패 시 영역 접힘
- [ ] 완료/재시작 확정만 전면 표시, 미준비/네트워크 실패·8초 초과·연속 클릭·광고 종료 후 다음 학습
- [ ] UMP 필요/불필요/거부·오프라인·재실행·옵션 양식·철회·개인정보 링크
- [ ] 기존 단어/예문 음성·느리게/정지·광고/백그라운드 전환 후 자동 재개 없음
- [ ] 실제 런처 원형/Adaptive 마스킹·12% 확대 확인
