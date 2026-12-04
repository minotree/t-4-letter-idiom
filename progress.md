# 사자성어 학습 구현 진행표

## Android 버전·Release 최적화 설정 마무리 (2026-12-04)

- 요청/범위: `마무리하자` 승인으로 남은 `apps/mobile/android/app/build.gradle` 변경과 관련 문서를 정리하고 커밋·일반 푸시한다. 앞선 UI·광고 작업은 이미 fd2ce12에 포함되어 있다. 미추적 controller 백업 파일은 보존하고 커밋에서 제외한다.
- 변경: versionCode 2/versionName 1.0.1, Release minifyEnabled·shrinkResources 활성화 및 proguard-android-optimize.txt 사용. 앱 ID·서명 구성·학습 코드는 유지. 작업 규칙 변경이 없어 AGENTS.md는 수정하지 않음.
- 검증: Android 폴더에서 `.\gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug` 최초 sandbox Gradle 캐시 잠금 경로 권한 오류(1), 권한 확장 후 통과(0), BUILD SUCCESSFUL/95 tasks. 기존 flatDir·SDK XML·Gradle deprecation 경고 유지. `git diff --check` 통과(0, LF/CRLF 안내).
- 미검증: 현재 세션에 Release 서명 환경변수 4개가 없어 Release APK/AAB 빌드·축소 결과·서명은 재검증하지 않음. 기존 Release APK output-metadata.json은 1.0/코드1로 이번 버전 산출물이 아님. 웹 소스 변경이 없어 타입/웹 빌드/브라우저 검사는 반복하지 않음. 이번 Debug 빌드는 기존 동기화 자산 사용이며 새 Capacitor sync는 하지 않음.
- 남은 작업: 서명 환경을 준비한 사용자 환경에서 1.0.1 Release APK/AAB 재생성·서명/네이티브 브리지·광고·음성·업데이트 설치 검증. 축소 빌드의 실제 실행은 별도 확인 필요. 업로드·배포·검토 요청·출시는 실행하지 않음. 커밋·푸시 결과는 Git 이력 및 최종 보고에 기록한다.

## PWA·Android 영어 철자 가로 스크롤 적용 (2026-12-04)

- 요청/변경: 직전 확인 결과에 따라 PWA·Android 영어 철자 영역을 토스처럼 좌우 스크롤하도록 변경. `packages/learning-app/src/styles.css`에 `.english-learning .characters` 전용 grid/열 최소52px/overflow-x:auto 규칙1개 추가. 기존 한자 영역·토스·버튼 이벤트·학습 규칙은 수정하지 않음. 기존 미커밋 변경 보존.
- 검증: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/mobile build` 각각0(TypeScript 포함, 기존500KB 청크 경고 유지). 전용 CDP9223·Vite 개발 서버에서 `node tmp/spelling-check/check.mjs`0: PWA/Android 웹/토스 ×320/390/493px ×12/20개 버튼18조합. 결과 JSON을 Node assert로 확인하여 전부 overflow-x:auto·버튼52px 이상·한 줄 유지·scrollLeft 증가·마지막 버튼 도달·페이지 가로 넘침 없음 통과. `git diff --check`0(기존 LF/CRLF 안내).
- 적용/남은 작업: 로컬 소스·웹 빌드까지 반영. Capacitor sync·APK 재생성·설치·실기기 터치·설치 PWA·토스 앱 검증은 미실행. Android 설치본에 반영하려면 후속 sync/APK 빌드·업데이트 필요. 배포·업로드·커밋/푸시 없음. 아래 직전 확인 기록의 스크롤 미지원 결과는 이번 수정 전 상태임.

## 영어 철자 선택 영역의 플랫폼별 스크롤 확인 (2026-12-04)

- 요청: 긴 영어 단어의 철자 선택 영역이 PWA·토스·Android에서 스크롤되는지 확인. 기존 미커밋 변경을 보존하고 제품 코드는 수정하지 않음.
- 코드: 토스 `apps/toss/src/styles.css:37`은 grid 최소 열 너비52px/overflow-x:auto. PWA·Android는 각 main.tsx에서 공통 learning-app 스타일을 사용하며 `.characters`는 flex, 버튼 flex:1/min-width:0으로 너비가 줄어드는 구조이고 가로 스크롤 설정 없음.
- 검사: 전용 headless Chrome CDP9223 및 현재 소스 Vite 개발 서버4173/4174/5175에서 `node tmp/spelling-check/check.mjs` 최종 종료0. 실제 영어 화면의 버튼을 복제한 12개/20개 배치 fixture ×320/390/493px ×3플랫폼18조합 측정. 결과 `tmp/spelling-check/results.json`. 토스는 버튼52px 유지·scrollLeft 증가·마지막 버튼 도달·페이지 가로 넘침 없음. PWA/Android 웹 화면은 scrollLeft0, 390px/12개에서 버튼 약20.25px로 축소. 20개 스트레스 조건에서는320/390px에서 마지막 버튼이 영역 밖으로 나감(현재 데이터의 최장 표기는12자이며20개는 스트레스 조건). 초기 검사에서 숨겨진 한자 영역이 선택되어0px로 측정된 결과는 폐기하고 영어 영역 선택자로 수정 후 재검사함.
- 범위/미검증: 현재 로컬 소스의 브라우저 렌더링 확인이며 설치 PWA·토스 앱·Android WebView의 터치/스크롤바 표시 검증 아님. `adb devices` 권한 확장 후 정상 실행했으나 연결 기기 없음. 최초 sandbox ADB는 홈 디렉터리 권한 오류. 빌드·APK/.ait 생성·설치·업로드·배포·커밋/푸시 미실행. 기존 사용자 변경은 유지. 가로 스크롤을 세 플랫폼에 맞추는 수정은 이번 확인 요청에 포함하지 않음.

## Android 개인정보 보호 옵션을 앱 정보 내부로 이동 (2026-12-04)

- 요청/시작: 기존 UMP 처리를 유지하면서 영어 낱말 앱의 설정 진입 방식처럼 앱 정보 안에 개인정보 선택 변경 UI를 연결하도록 승인받음. 사용자 실기기 보고: Galaxy A23에서 직전 등록 순서 수정 뒤 테스트 배너 정상 표시·광고 요청 정상 작동, 앱 정보에는 옵션 버튼이 없었음. 이는 이전 APK의 사용자 확인이며 이번 UI/실제 옵션 양식 확인과 구분한다. 작업 전 `git status --short`로 기존 미커밋 변경/스테이징 없음 확인,987개 파일 시작 해시·상태와 기존 APK를 tmp/privacy-options-ui에 보관.
- 변경: 공통 learning-app content/App에 선택적 appInfoContent 슬롯 추가. mobile main만 AndroidPrivacyOptions를 전달. AdsControls에서 옵션 UI를 분리하여 홈의 앱 정보 안에 ‘광고 개인정보 설정’/‘개인정보 선택 변경’/‘광고 개인정보 보호 선택을 확인하거나 변경할 수 있습니다.’를 REQUIRED일 때만 표시. NOT_REQUIRED/UNKNOWN은 항목 전체 숨김. ads.css에 해당 항목 스타일만 추가하며 기존 배너 여백·위치는 유지. 초기화/화면 밖 오류 안내는 기존 AdsControls에서 계속 담당한다.
- UMP: controller의 기존 동의 조회를 작은 readConsentInfo 함수로 감싸 성공 시 `[Android ads consent]` JSON에 privacyOptionsRequirementStatus/canRequestAds만 기록. 초기 조회와 개인정보 양식 종료 후 재조회 모두 적용. 기존 stage/message/code 오류 로그·광고 허용 판정·양식 호출/음성 중단·재조회·중복 방지·광고 실패 시 학습 계속·배너/전면 조건·초기화 순서 변경 없음. AdMob8.5.1/Capacitor8.6.3 유지, 낱말 앱7.2.0 코드 복사·새 패키지 설치 없음.
- 타입/회귀: `pnpm.cmd typecheck`0. `node --test apps/mobile/test/*.test.mjs packages/learning-app/test/*.test.mjs`21개0(광고15/공통6, 조회 성공 로그·양식 뒤 상태 갱신 추가). `pnpm.cmd test`26개0(기존 MP3/학습/콘텐츠 포함). 총47개 통과, 오류 모사의 경고는 예상 결과다.
- 플랫폼 빌드: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build`, `pnpm.cmd --filter @idioms/mobile build` 각0(TypeScript 포함·기존500KB 청크 경고 유지). Toss는 일반 웹 빌드만 수행하고 .ait는 생성하지 않음. PWA/Toss 앱 소스·데이터는 작업 시작 해시와 동일.
- UI 검사: `node scripts/check-android-ads-browser.mjs` 최종0. production4180/CDP9223에서 네이티브 브리지·음성 모사: 앱 정보 내부 단일 버튼·문구·44px 터치 영역, REQUIRED 표시 및 NOT_REQUIRED/UNKNOWN 숨김, 양식→재조회→항목 숨김, mobile-web/PWA4173/Toss5175 비노출, 기존 배너/전면/음성 회귀 확인. 스크린샷 tmp/privacy-options-ui/required.png 시각 확인. 실제 기기 스피커·양식 결과 검증은 아님. 초기 다른 플랫폼 전환 검사에서 캐시/SW 영향으로 app-info 대기 실패, 전용 검사에 SW 우회/캐시 비활성화를 추가한 뒤 통과. 실제 PWA 캐시 정책은 변경하지 않음.
- Android: `pnpm.cmd --filter @idioms/mobile exec cap sync android`는 sandbox uv_os_get_passwd ENOMEM으로 최초 실패, 권한 확장 동일 명령0. JDK21 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug`0/BUILD SUCCESSFUL in10s. 로그 tmp/privacy-options-ui/build.log. 기존 flatDir 등 경고 유지.
- 최종 APK: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, **17,332,695 bytes**, SHA256 `9d6f22df9f38cc3390e88437755e6a08b9f3a0b94d8ea85299b598c96e28d808`. 기존 APK와 aapt package/name/version/min/target 및 apksigner 서명 동일: com.mnuappstudio.idiom/모두의 이음/versionCode1/versionName1.0/min24/target36. APK dist 바이트 일치·개인정보 UI/양식 호출/성공·오류 진단 코드 포함 확인. 결과 tmp/privacy-options-ui/apk-check.json.
- 보존/문서: 이번 변경은 지정6개 소스·관련 회귀2개·mobile README/광고 구현 검토/progress3개뿐. 이전 미커밋 변경과 학습/음성/저장/아이콘/네이티브 등록·광고ID·package/lockfile·그 외 시작 파일 해시 동일. 기존 공개 개인정보처리방침·콘솔 설정은 변경하지 않음. `git diff --check`0(LF/CRLF 안내), 스테이징 없음. Git Add/Commit/Push·배포·업로드·기기 설치 미실행.
- 남은 확인: 새 APK에서 A23 홈→앱 정보의 표시 위치, 실제 UMP REQUIRED 조건·옵션 양식 종료 후 상태 변경/광고 재개·음성 자동 재개 없음 확인. NOT_REQUIRED라면 항목이 숨는 것이 의도이며 성공 로그의 실제 값을 함께 확인한다. 이전 배너 성공을 신규 개인정보 양식 검증 완료로 확대하지 않음. 아래 APK는 이번 UI 이동 전 산출물이다.

## Android UMP 초기화 등록 순서·오류 진단 최소 보정 (2026-12-03)

- 요청/시작: Galaxy A23에서 AdMob 리스너6개 등록 뒤 UMP 호출 로그 없이 동의 확인 실패 안내가 표시된 사용자 보고. 이전 읽기 전용 조사에서 찾은 AdsConfiguration 지연 등록을 수정하도록 승인받음. 작업 전 `git status --short`로 기존 음성/AdMob/아이콘/문서의 미커밋 변경과 스테이징 없음 확인. 기존987개 파일 해시·상태 및 수정 대상 원본·기존 APK를 `tmp/ump-init-fix/`에 보관. 앞 작업의 변경을 복원/덮어쓰기하지 않음.
- 최소 수정: `MainActivity.java`에서 registerPlugin을 super.onCreate 이전으로 이동. `ads/index.ts`의 설정 조회를 선택적 configure 단계로 분리하고 `ads/controller.ts`에서 listeners→configuration→consent-info→필요한 consent-form→허용 시 sdk-initialize/ads-request를 구분. 실패 시 원시 stage/message/code만 JSON 문자열로 경고에 기록하여 Error의 비열거 message도 보존하고 객체 전체 출력은 피함. 기존 안내·동의 전 요청 차단·실패 시 학습 계속·배너 위치·전면 조건/8초 제한 유지.
- 재시도 검토: 새 자동 재시도/버튼/재시도 루프는 추가하지 않음. 같은 앱 실행의 initialize는 성공/실패 모두 기존 단일 Promise를 재사용하여 StrictMode나 반복 호출에서 리스너/설정/UMP/광고 요청을 중복하지 않음. 앱 완전 종료·재실행으로 새 초기화를 수행. 기존 개인정보 옵션 경로는 유지. 기존 학습/음성/저장/아이콘 및 PWA/Toss 파일 변경 없음.
- 검사: `pnpm.cmd --filter @idioms/mobile typecheck`0. `node --test apps/mobile/test/*.test.mjs packages/learning-app/test/*.test.mjs`20개0(광고14개+공통6개): 등록 순서, 설정→UMP→양식→SDK 순서,5단계 실패별 message/code, 실패 후 반복 호출 시 중복 네이티브 요청 없음 포함. `pnpm.cmd test`26개0(영어MP3/데이터/학습 규칙 회귀). 총46개. 오류 모사에서 출력된 consent-info/offline·consent-form/form 경고는 예상 결과이며 검사 실패 아님.
- 빌드: `pnpm.cmd --filter @idioms/mobile build`0(TypeScript 포함·기존500KB 청크 경고). `pnpm.cmd --filter @idioms/mobile exec cap sync android`는 sandbox uv_os_get_passwd ENOMEM으로 최초 실패, 도구 권한 확장 동일 명령0. JDK21 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug`0/BUILD SUCCESSFUL in11s. 로그 tmp/ump-init-fix/build.log. 기존 flatDir 등 빌드 경고 유지, Gradle·버전·서명 설정 변경 없음.
- 산출물: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, **17,332,385 bytes**, SHA256 `4e960c7425b7717ed6910c3f07522b70dc60c87236c408afac1cf7a761c1fc50`. 기존 APK 대비 apksigner 서명·aapt package/name/version/min/target 동일: com.mnuappstudio.idiom/모두의 이음/versionCode1/versionName1.0/min24/target36. APK의 dist 바이트 일치와 단계별 오류 진단 코드 포함 확인. javap 컴파일 바이트코드에서 registerPlugin이 BridgeActivity.onCreate보다 앞섬을 확인. 결과 tmp/ump-init-fix/apk-check.json 및 MainActivity-bytecode.txt.
- diff/문서: 시작 스냅샷 대비 이번 수정은 MainActivity·ads/controller·ads/index·광고 회귀 테스트4개와 mobile README/progress2개뿐. PWA/Toss·공통 학습/음성·저장·데이터·아이콘·패키지/lockfile·그 외 이전 변경 해시 동일. 최종 `git diff --check`0(LF/CRLF 안내), 스테이징 없음. 새 의존성/광고 정책/배포 변경 없음.
- 남은 확인: 새 APK에서 A23 실제 Configuration.getConfig→AdMob.requestConsentInfo 및 UMP 결과·필요한 양식/선택권 확인. 실패 시 새 JSON 경고의 stage/message/code로 단계 구분. 이번에는 기기 설치·실제 UMP 요청·광고/스피커 기기 검증을 실행하지 않았으므로 실기기 해결 완료로 보고하지 않음. Git Add/Commit/Push·배포·토스 빌드/업로드 미실행. 아래 AdMob 최초 도입 산출물은 이번 보정 전 APK다.

## Android AdMob·UMP 도입·아이콘12% 확대 (2026-12-03)

- 요청/시작: Android에 토스 실제 광고 정책을 대응하고 직전 브랜드 아이콘의 내부 그림 확대. HEAD `394b70bd73d14af38dd071a62a1ed569c23c4be6`, 시작 시 앞 작업 미커밋26개(아이콘15개·음성/검사/문서 포함), 스테이징 없음. `tmp/word-audio-icons/before-admob.patch`에 설치 전 tracked diff, `tmp/admob-baseline/files/`에 기존 파일, hashes.json에 PWA·토스39개 파일 및 기존 변경 해시를 보관. 기존 APK5,436,776 bytes/SHA256 `32ab0075634dd0797acd93ba600522e34d972df246817218197a9b28b77d6bb5`를 `tmp/admob-baseline/app-debug-before.apk`에 보관. 해시 스냅샷 시점에는 설치로 mobile package/lock2개가 추가되어 총28개였음을 구분한다. 대량 자료 조사 없이 결정적 코드/자산 검사를 수행했고 외부 LLM 분담 없음.
- 조사/의존성: 토스 App/BottomBanner/interstitial/useInterstitial 실제 조건을 읽기 전용 대조. 지정 `@capacitor-community/admob`8.5.1(MIT, Capacitor^8.0.0, Node>=22) 설치. lock77행 추가만 있으며 mobile importer와 신규 전이 의존성만 변경. 앱별 React/다른 importer 유지. 실제 설치 선언·Android 소스 및 Google 공식 UMP/테스트/데이터 공개 안내 확인. Gradle에서 GMA25.4.0/UMP4.0.0/native UI engine1.2.0으로 해석. SDK 직접 중복 선언 없음.
- 구현 파일: `apps/mobile/src/ads/{controller.ts,index.ts,AdsControls.tsx,ads.css}`에 동의/단일 초기화·화면별 배너·전면 상태 전이·개인정보 선택 버튼. mobile content/main에서만 주입. 공통 learning-app의 `useLearningAds.ts`/content/index 및 App/EnglishLearning에 선택적 계약·화면 알림·확정된 재시작 연결 추가. 어댑터 없는 PWA는 기존 동작 유지. 토스/PWA 앱 파일 변경 없음.
- 광고: 배너는 홈·한자/영어 단어장만, 네이티브 하단 메뉴 위 margin·실제 배너 높이 여백, 실패/퀴즈에서는 제거/0높이. 퀴즈 활성화 때 전면 준비, 완료/후보 소진 뒤 새 이음 또는 진행 중 재시작 확정만 표시 시도. 미준비/로드 실패는 학습 계속, 준비/표시 시작8초 제한, 표시/노출 후에는 종료/오류만 학습 재개, 중복 표시 방지, 종료 후 다음 준비. 임의 카운터/빈도 제한 없음. 광고 앞 음성 중단.
- UMP: 앱 시작 동의 업데이트/필요한 양식 뒤 canRequestAds가 true일 때만 SDK 초기화·요청. StrictMode 재진입도 단일 Promise/리스너·초기화. 유효 상태에 양식 중복 표시 없음, 동의 불가/실패면 광고 없이 학습. 옵션 필요 시 앱 하단 버튼, 선택 동안 중단하고 정보 재확인 후 재허용 여부 결정. 동의 정보 확인 중 옵션 양식 중복 실행 방지.
- 네이티브 설정: `AdsConfiguration.java`/MainActivity 등록, Android main/debug `values/admob.xml`에 운영/Google 공식 테스트3종 ID 분리. 앱 Manifest는 리소스 참조와 DELAY_APP_MEASUREMENT_INIT 사용. 실제 APK debuggable 플래그로 테스트 여부를 전달하며 Vite production 여부에 의존하지 않음. 기존 app/build.gradle·variables.gradle·서명 설정은 변경하지 않음. Capacitor 생성 Gradle2개는 플러그인 프로젝트 연결만 갱신. Debug에는 운영 광고 ID 없음, Release 병합 리소스·Manifest는 발급된3종 ID 확인. Release APK/AAB는 생성하지 않음.
- 아이콘: 기존 `scripts/prepare-android-icons.ps1`을12% 확대·원형/Adaptive clipping으로 확장. mipmap5밀도×일반/원형/전경15개 재생성. 기존 원본·흰 배경·Adaptive XML2개 유지. `scripts/check-android-icons.py`에서66dp 안전 원·알파·실제 그림 확대 비율·APK RGBA 픽셀 일치 및915/3839개 ID·dist 일치 확인. xxxhdpi 원형 시각 확인. 실제 런처 마스킹은 미검증.
- 타입/회귀: `pnpm.cmd --filter @idioms/mobile typecheck`, `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --filter @idioms/web typecheck` 각0. 최종 mobile build의 TypeScript도0. `pnpm.cmd test`26개0(기존 MP3 매핑/분리/취소 포함), `node --test packages/learning-app/test/*.test.mjs apps/mobile/test/*.test.mjs` 초기15개0 후 광고2개 추가로 `node --test apps/mobile/test/ads.test.mjs` 최종11개0. 공통6개+광고11개+공유26개 총43개 범위 통과.
- UI/광고 회귀: `node scripts/check-android-ads-browser.mjs`0. production mobile4180/CDP9223에서 네이티브 브리지/음성 모사: UMP1회→init1회, 홈/양쪽 단어장 배너·퀴즈 준비만, 재시작 확인/취소/확정/종료, 실패 영역 접힘, 단어1배/기존 느리게, 개인정보 옵션, 테스트 요청 ID,390px 검사. 실제 네트워크 광고·스피커·기기 WebView 검증 아님. 전면8초/중복/오류/거부는 제어기 fake timer 회귀로 확인.
- 빌드: `pnpm.cmd --filter @idioms/mobile build`0(기존500KB 청크 경고), `pnpm.cmd --filter @idioms/mobile exec cap sync android` 최종0(AdMob8.5.1 1개 플러그인), JDK21 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug :app:processReleaseMainManifest :app:mergeReleaseResources :app:dependencies --configuration debugRuntimeClasspath` 최종0/BUILD SUCCESSFUL in10s. 로그 `tmp/admob-build.log`. 기존 flatDir/SDK XML 및 플러그인 deprecated API·libnative_ui_png.so strip 불가 경고를 확인(최종 incremental 로그에는 일부 경고 재출력 없음).
- 최종 APK: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, **17,332,208 bytes**, SHA256 `ce2f5135c6b366e1b9765c7f1904aefc9c1aa7410ea0c1e4fb29801d7ae636ee`. `python -X utf8 scripts/check-android-icons.py`, `python -X utf8 scripts/check-android-admob.py` 각0. 앱 이름 모두의 이음/package com.mnuappstudio.idiom/versionCode1/versionName1.0/min24/target36 및 기존 서명 유지. Debug APK 테스트3종 ID·Manifest 참조·플러그인 포함·운영 ID 미포함, Release 병합 운영3종 ID 검사. 결과 tmp/word-audio-icons/apk-check.json 및 tmp/admob-baseline/admob-check.json.
- 보존/문서: 기존 미커밋 음성 구현·데이터·저장 형식·광고와 무관한 문서 변경 유지. 이전 영어 화면에는 승인된 광고 연결만 더했고 아이콘/생성/검사기는 이번 확대 요청대로 확장. PWA/Toss39개 시작 해시 동일, data/shared diff 없음, 기존 app Gradle/서명 설정 동일. Android README·별도 `docs/android-admob-review.md`에 결과·운영자 확인을 기록. 정책 원문/기존 공개 문서는 임의 수정하지 않음. 최종 `git diff --check`0(LF/CRLF 안내), 스테이징 없음.
- 초기 실패/복구: sandbox npm 조회 지연→권한 확장 조회/설치0, sync uv_os_get_passwd→같은 승인 명령0. 이벤트 overload 타입→설치 선언의 배너/전면 이벤트별 연결 후0. 초기 회귀가 불필요한 remove 호출 발견→배너가 있을 때만 제거하도록 수정 후0. Java BuildConfig 미생성→기존 Gradle을 건드리지 않고 ApplicationInfo.FLAG_DEBUGGABLE 사용, 최종0. 빌드 로그 상대 경로 오류로 명령 미실행→workspace tmp 경로 수정 후0. 브리지 모사 검사 선택자의 :first-child 오류→실제 첫 버튼 선택자로 수정 후0. 실패는 통과로 계산하지 않음.
- 개인정보/남은 작업: 정책 URL 본문 접근 실패·AdMob/Play 콘솔 접근 없음. 광고 식별자/공유 정보/맞춤형 광고·UMP 선택권·한국어 고지·연령/가족 정책·데이터 보안/광고 포함 신고·app-ads.txt/앱 검토/게재 상태를 운영자가 확인해야 함. 현재 GMA25.4.0과 최신 공개 안내25.5.0 차이도 명시. 정책 원문 수정·콘솔 변경 없음. ADB 기기1대 연결 확인(기기 ID는 문서에 기록하지 않음), 이번 범위는 APK 생성까지이므로 설치·테스트 기기 해시 등록·실제 Test Ad/UMP 양식/철회·스피커·런처·기록 보존 미검증. 에뮬레이터 자동 테스트/로컬 Debug 해시 배열 경로만 준비. 기존 토스 음성 기기 게이트도 유지.
- 금지 작업: Git Add/Commit/Push·Cloudflare 배포·토스 빌드/수정/업로드/검토·Play 제출·운영 광고 클릭 모두 미실행. 아래 앞 작업의 APK 해시는 이번 AdMob 도입 전 산출물이며 현재 APK는 위 값을 따른다.

## PWA·Android 단어 듣기·Android 브랜드 아이콘 (2026-12-03)

- 요청/시작: PWA·Android 퀴즈 제목 옆 단어 듣기 추가 및 Android 아이콘 통일. HEAD `394b70bd73d14af38dd071a62a1ed569c23c4be6`, 시작 `git status --short` 빈 결과·스테이징 없음. 기존 APK5,436,776 bytes/SHA256 `e5d50a7acda7cedd7146f8325c08d6acce1c7ef8ba5b76e31dd8fbeab60734c9`를 `tmp/word-audio-icons/app-debug-before.apk`에 보관. 단순 구현·결정적 자산 검사 범위로 외부 LLM 분담 없음.
- 구현: `packages/learning-app/src/EnglishLearning.tsx` 제목 옆1배속 단어 아이콘, active 변경 시 중단. `useExampleSpeech.ts`의 구간 접미사를 토스와 같은 실제 ID/part로 변환. `styles.css` 제목 배치·44px 버튼. 기존 예문 단어→400ms→예문/느리게/정지는 유지. 토스 독립 화면·훅·어댑터는 변경하지 않음.
- 아이콘: `scripts/prepare-android-icons.ps1` 추가, `assets/app-icon.PNG`를 사용해 mipmap-mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi의 일반·원형·Adaptive 전경15개 교체. 기존 Adaptive XML2개와 흰 배경 재사용. 원형 투명 모서리·Adaptive66dp 안전 원 확보. 원본/PWA 생성 스크립트·PWA 아이콘은 유지. 일반/원형 시각 확인 및 픽셀·알파 검사. 스플래시는 기존 자산 유지.
- 검사: `pnpm.cmd typecheck`0, `pnpm.cmd test`26개0, `node --test packages/learning-app/test/*.test.mjs`6개0. 훅 보완 후 learning-app 타입/6개 회귀 및 web/mobile 빌드의 TypeScript 재확인0. `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/mobile build`, `pnpm.cmd --filter @idioms/toss build` 각0(기존500KB 청크 경고). .ait 생성은 요청 범위에 없는 일반 토스 빌드와 구분하여 미실행.
- 브라우저: `node scripts/check-quiz-word-audio.mjs` 세 플랫폼0(모의 MP3, 정상 속도·재클릭 교체·단일 버튼·접근성 이름·기존 느리게/정지·interrupt/메뉴 중단·320px). `node scripts/check-browser.mjs`35항목0, `node scripts/check-toss-browser.mjs`0. 전용 CDP9223/production preview4173·4174·5175 사용. 실제 스피커 출력 검사가 아님. `scripts/check-browser.mjs`의 뜻 보기 선택자를 aria-controls로 구체화.
- Android: `pnpm.cmd --filter @idioms/mobile exec cap sync android` 최종0. JDK21에서 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug` 최종0, BUILD SUCCESSFUL in9s. 기존 flatDir/SDK XML 경고 유지. `python -X utf8 scripts/check-android-icons.py`0:15개 자산 크기/투명도/안전 영역·APK 픽셀 일치·Adaptive2개·dist 바이트 일치·915/3839개 ID·서명 및 메타데이터 동일. 결과 `tmp/word-audio-icons/apk-check.json`.
- 최종 APK: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, **5,436,776 bytes**, SHA256 `32ab0075634dd0797acd93ba600522e34d972df246817218197a9b28b77d6bb5`. `com.mnuappstudio.idiom`/모두의 이음/versionCode1/versionName1.0/min24/target36 및 기존 서명 유지. Gradle·Manifest·앱 버전·서명 설정 변경 없음.
- 초기 실패/복구: 공통 훅의 :word ID 미처리로 새 버튼 모의 재생 실패→토스와 동일한 구간 처리 후 통과. CDP의 DOM 반환 직렬화/호출 수 검사 경합→원시 불리언·클릭 전 기준값으로 수정. 기존 PWA 검사의 첫 meaning-toggle이 새 음성 버튼을 선택→뜻 버튼을 명시한 뒤35항목 통과. PowerShell 파이프의 신규 한글 인코딩 손상→UTF-8 patch/접근성 이름 검사 후 최종 빌드에 반영. sync 사용자 프로필/Gradle 캐시 샌드박스 실패→도구 권한 승인으로 같은 명령 통과. 실패를 완료로 간주하지 않음.
- 문서/보존: 요구사항·영어 음성 계약·모바일 README 갱신. 최종 `git diff --check`0(LF/CRLF 안내). 토스·data·shared·assets·PWA 아이콘·PWA 생성 스크립트에 Git diff 없음, 저장 키/광고/학습 데이터 변경 없음. 기존 미커밋 변경은 없었고 이번 파일만 작업 트리에 남음. Git Add/Commit/Push·배포·토스 업로드/검토·기기 설치 미실행.
- 남은 확인: 설치 PWA/Android 실제 단어·예문 스피커 출력, 재클릭/단어 변경/메뉴/백그라운드 중단, 느리게·정지, 실패 후 재시도, Android 업데이트 후 기록·즐겨찾기 보존 및 런처 원형/사각/Adaptive 마스크 확인. 기존 토스 Android/iOS 실음성 게이트도 대기이며 전체 음성 완료로 판정하지 않음.

## 영어 MP3 통합 작업 문서·Git 마무리 (2026-12-02)

- 승인: 사용자의 `마무리하자` 명령으로 이번 작업 문서 정리·명시적 파일 스테이징·커밋·origin/main 일반 푸시를 승인받음. 시작 HEAD `ad0617c`, main과 로컬 origin/main 차이0/0. 기존 영어 음성 변경만 존재하며 스테이징 없음.
- 검토: 이번 코드·전체 매핑·검사 도구·docs/english-audio.md·요구사항·플랫폼 README·AGENTS와 단계표를 대조. 루트 README/AGENTS의 오래된 모바일 준비 폴더·Git 저장소 없음 문구를 실제 구현 상태로 정리함. 제품 소스는 이번 마무리에서 추가 수정하지 않음.
- 검사: 직전 동일 코드에서 통과한 전수3,839개/타입/단위/브라우저/빌드/서명 검사를 재실행하지 않음. 이번 문서·경로·검사 기록·diff 검토 및 `git diff --check`, `git diff --cached --check` 각0. 이번 작업27개 파일만 스테이징하며 MP3/APK/.ait/임시 백업·비밀 설정은 제외. 실제 커밋·푸시 결과는 마무리 보고에 기록한다.
- 남은 작업: 토스 Android 우선 실기기·스피커 검증 후 iOS/설치 PWA/A23 독립 앱 확인, 음질·정책 정합성 검토. 전체 음성 작업 완료 판정은 보류한다. 이번 Git 마무리는 업로드·배포·설치 승인을 포함하지 않는다.
- 아래 통합 기록의 ‘Git 미실행’은 마무리 승인 전 상태이며, 이번 커밋·푸시 결과는 최종 마무리 보고를 따른다.

## 세 플랫폼 영어 MP3 전체 통합·실기기 확인 대기 (2026-12-02)

- 요청/판정: 토스 Android 우선, iOS→PWA→독립 Android에 기존 Cloudflare MP3 전체3,839개 공동 사용. **구현·자동 검사만 완료, 토스 Android 해결/전체 완료 아님.** 사용자는 현재 토스 기기 검증 불가라고 답함. ADB는 처음 A23 unauthorized, 후속 기기 없음. 실제 토스/iOS·설치 PWA·A23 앱 설치/청취 미실행.
- 시작: 주 저장소 작업 트리 깨끗함. 참고 영어 낱말은 기존 AGENTS.md/progress.md 변경과 artifacts/android-apk-backups/만 존재하며 종료 시 동일. 참고 프로젝트·서버·기존 데이터/저장 키·학습 규칙·화면/문구·광고·별/폭죽·SW 정책 소스는 변경하지 않음. 새 의존성/설치/lockfile 변경 없음.
- 구현: shared의 audio.ts(계약/매핑/무음 분리/메모리 WAV), audio-player.ts(검증·단일 HTMLAudio·캐시/취소), english-audio.json(전체 매핑). 공개 subpath exports 사용. 세 앱 platform/speech.ts 연결, Toss/공통 useExampleSpeech의 ID·구간 문맥과 native interrupt 연결. MainActivity onPause/onResume 보완. 훅/UI/400ms/1/.75 유지. 영구 음성 생성·복사·내장 없이 요청 파일만 fetch, MIME/길이/SHA-256 확인, 디코딩 무음 기준 분리, 임시 Blob 재생. PCM 캐시 최대4개/8MiB(현재 디코딩/Blob 임시 메모리 별도), HTTP 기본 캐시, credentials omit/no-referrer.
- 전수: `python scripts/prepare-english-audio.py --source D:/DEV/t-crossword-app --check --decode` 0. ID·단어·예문·파일·해시3,839개 모두 일치,163,234,176 bytes, 로컬 전체 디코딩·분리 무음/비무음 통과, 중복 표제어0/같은 예문8그룹. sourceId/해시/샘플 위치/24kHz를 보존. 메타데이터 약1.18MB, 별도gzip348,644 bytes. 원격 전체 음성 다운로드 안 함.
- 타입/단위: `pnpm.cmd typecheck` 0(영향 세 앱·공통); `pnpm.cmd test` 26개0; `node --test packages/learning-app/test/*.test.mjs scripts/check-toss-interstitial.mjs` 11개0; `node --test scripts/check-service-worker.mjs` 10개0. 이전 중복 실행형 테스트는 호스트 초기화/객체 미생성 검사로 정리함.
- 빌드: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/mobile build`, `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 각0. 기존500KB 청크 경고 유지. 최종 .ait deploymentId `01a236a5-220b-78bc-be35-93439d36361e`,1,284,852 bytes,SHA256 `a9f911cea301805c43d9b9a37545ef72dfca06473e04dabdf8c6327b3bd00d96`. 앞서 생성한 `01a2369f-d4c0-7970-858b-14685434fa60`는 최종 캐시/생명주기 보완 전 중간 산출물이다. 업로드 안 함.
- 브라우저: 전용 CDP9223/분리 프로필·preview4173/5175/4174. `node scripts/check-browser.mjs` 35항목0(학습/오프라인/업데이트 기록 보존, MP3 전송/미디어는 테스트 대역); `check-toss-browser.mjs` 0; `check-toss-banner.mjs` 0(모의SDK), `check-toss-celebration.mjs` 0; `check-learning-celebration.mjs` 0(PWA/모바일 완주·별·폭죽 및 소진 fixture); `check-sw-redirect-browser.mjs` 0(실제302/승인 갱신/오프라인/기록).
- 실MP3 브라우저: `node scripts/check-mp3-browser.mjs` 0. 원격6개 표본을 이용해8개 구간 재생·반복/재시작·1/.75·같은 예문 양쪽 ID·한 오디오 객체·같은 파일 두 구간 재사용·중단/숨김·오프라인 실패 검사. 연결 예약409.8ms. YOU 추정 기본주파수1배216.2Hz/HTMLAudio .75배214.3Hz/Web Audio .75배160Hz로 HTMLAudio pitch 보존 선택을 확인. **스피커 출력/사람의 음질·발음 평가는 미검증.** tmp/audio-checks/browser-real-mp3.json.
- Android: 이전 APK5,046,628 bytes/SHA256 `2b3086319ee287def215e800f2d0809ade652f03ad9f655c7e6b2bbb5424c4d2`를 tmp/apk-backups/2026-12-02-english-mp3/app-debug-before-mp3.apk에 신규 백업·해시 일치. `pnpm.cmd --filter @idioms/mobile exec cap sync android` 및 JDK21 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug` 최종0. flatDir/SDK XML 경고 유지. APK5,436,776 bytes/SHA256 `e5d50a7acda7cedd7146f8325c08d6acce1c7ef8ba5b76e31dd8fbeab60734c9`.
- 산출물: `python -X utf8 scripts/check-audio-artifacts.py` 0. AIT4파일/APK6파일이 각 dist와 바이트 동일, 각각3,839개 ID 포함, MP3/WAV·speechSynthesis 없음. 기존/신규 apksigner 검증·서명 동일, 패키지 com.mnuappstudio.idiom/versionCode1/versionName1.0/min24/target36/이름 동일. tmp/audio-checks/artifacts.json. 실제 설치 아님.
- 초기 실패/복구: 소수점 단위 테스트 기대값→정수 샘플값 수정 후0; Toss 검사5174→실제preview5175 후0; 모바일4174 미기동→기동 후 회귀0. cap sync의 uv_os_get_passwd 및 Gradle 캐시 접근 샌드박스 실패→도구 권한 승인 후 동일 명령0. 문서 patch의 문맥/중복 경로 오류는 재적용, 실패 patch는 반영되지 않음. 실패를 통과로 보고하지 않음.
- 문서/정책: AGENTS·요구사항·세 앱 README·docs/english-audio.md 갱신. 기존 정책 수정/공개 안 함. web/android 정책 URL은 웹 도구 접근 실패로 현행 고지 일치 미확인, 토스 콘솔 정책/Cloudflare 로그 보유도 미확인. 기존 ‘기기 음성’ UI 문구는 보존 요청에 따라 유지되어 실제 MP3 방식과 정합성 검토가 공개 전 남음. `git diff --check` 0(기존LF/CRLF 안내).
- 남은 작업: 사용자가 최종 .ait로 토스 Android 실스피커/단어·예문/400ms/.75/취소/백그라운드/망 전환 확인 후 iOS 확인. 이후 설치 PWA·A23 APK 업데이트/기록/네이티브 생명주기 확인. 전체 음성 전문 청취 및 정책 정합성 검토. **Git Add/Commit/Push·서버 변경·Cloudflare 배포·.ait 업로드·앱 설치 모두 미실행.**

## 공통 폭죽·줄바꿈 반영 Android Debug APK 재빌드 (2026-11-29)

- 요청/시작: HEAD f6e6d8d015e6a8f8ca986604efabd50419590deb, main Ahead2/Behind0. 기존 E단계·폭죽·줄바꿈 미커밋 변경 모두 보존. 제품 소스/설정 수정 없이 현재 작업 트리로 재빌드, 이번 추적 파일 변경은 본 결과 기록뿐.
- 사전 검증: 기존 APK 4,794,559 bytes, SHA256 `085044f8e380a7b33546f0a0d9b278b1ea0d3103d71bb141b46755a59fa046ed`. build-tools36.0.0 `apksigner.bat verify --print-certs` 및 `aapt.exe dump badging` 각0. package com.mnuappstudio.idiom, versionCode1/versionName1.0, min24/target36/compile36, 한글 이름 모두의 이음. 기존 Debug 인증서 SHA256 `00c32e610f95f9c598db1ec644753ac749fadaeec417889d73a5aa4186e2e139`.
- 백업: tmp/apk-backups/2026-11-29-pre-celebration-wrap/app-debug-e-original.apk에 덮어쓰기 없이 복사. 원본·백업 SHA256 일치 및 git check-ignore로 제외 확인(각0). 백업·검사 스크립트·rebuild-result.json은 같은 Git 제외 디렉터리에 보관. A/B/C 기준선 불변.
- 실행: `pnpm.cmd --dir apps/mobile typecheck` 0, `pnpm.cmd --dir apps/mobile build` 0(기존500KB 청크 경고). `pnpm.cmd --filter @idioms/mobile exec cap sync android` 최초 샌드박스 uv_os_get_passwd 오류1, 권한 확장 동일 명령 재실행0. 버전/의존성/설정 변경 없음.
- Android 빌드: apps/mobile/android에서 `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain -I <workspace>/tmp/baseline-e/verify-env.gradle :app:assembleDebug` 종료0, BUILD SUCCESSFUL in9s, 72작업 중21실행/51최신. 실제 Gradle8.14.3/JVM21.0.11/AGP8.13.0/compile36/min24/target36/applicationId·namespace com.mnuappstudio.idiom 확인. Capacitor8.6.3 유지. 기존 flatDir 및 SDK XML 처리 경고 유지.
- 신규 APK: apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk, 5,046,628 bytes(약4.81MiB), SHA256 `2b3086319ee287def215e800f2d0809ade652f03ad9f655c7e6b2bbb5424c4d2`. 신규 apksigner/aapt 각0, 기존과 인증서·패키지명·앱 이름·versionCode1/versionName1.0·SDK 정보 동일. 서명키 교체/재생성 없음.
- 산출물 검사: `python -X utf8 tmp/apk-backups/2026-11-29-pre-celebration-wrap/verify-rebuild.py` 0. 모든 mobile/dist 파일이 APK에 바이트 동일 포함, 72개/4500ms 폭죽 및 애니메이션·동작 줄이기, `.learning-shell .guide p` keep-all/anywhere CSS 확인. 한자915/영어3839 ID 모두 번들 포함·기준선 ID순서 및 데이터10개 SHA256 유지. 기존 저장 키8개와 Android namespace 유지, 저장 형식/로직 소스 불변. SW 파일/등록·광고SDK 표식 없음, 외부 Capacitor plugins[] 유지. 기존·신규 네이티브 DEX/Manifest/리소스 바이트 동일(시스템바·키보드·Safe Area·아이콘·스플래시 관련 네이티브 변경 없음). 추가 public 파일은 Capacitor 생성 cordova.js/cordova_plugins.js뿐.
- 최종/한계: `git diff --check` 0. 기존 Git 변경 목록과 스테이징 없음 유지, HEAD/브랜치 불변. 스마트폰 설치/삭제/기록 초기화·Git Add/Commit/Push·배포·F단계 미실행. 패키지명·서명이 동일한 업데이트 APK를 준비했으며 실제 업데이트 후 완주1회/학습 기록 보존 및 폭죽·줄바꿈 실기기 확인은 사용자 검사 대기. 현재 재빌드가 이전 'APK 미반영' 기록의 후속 결과이며, 실제 설치 완료를 뜻하지 않음.

## 학습 안내 한글 단어 줄바꿈 개선 (2026-11-29)

- 변경: packages/learning-app/src/styles.css에 `.learning-shell .guide p { word-break: keep-all; overflow-wrap: anywhere; }`만 추가. 한자·영어 학습 안내 문단의 실제 선택자 구조 확인. 기존 문구·명시적 br·입력창 placeholder·폭죽 및 E단계 변경 보존. 시스템 바/Android 설정/Safe Area/키보드/학습/저장/토스/의존성 변경 없음.
- 타입·빌드(각 종료0): `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd --dir apps/mobile typecheck`, `pnpm.cmd --dir apps/mobile build`. 기존 500KB 청크 경고 유지.
- 화면 검사: `node tmp/wrapping-check/check.mjs` 종료0. 전용 CDP9223 테스트 프로필에서 PWA4173/모바일4174 × 한자/영어 × 320/390/768/1280/1920px × 안내 글꼴100/150/200%의 60개 조합 확인. 고르고 3글자의 Range 좌표가 같은 줄, keep-all/anywhere 계산값, br1개 및 placeholder 유지, 일반/긴 영문·한글 무공백 문자열 가로 넘침 없음. 결과 tmp/wrapping-check/results.json. 글꼴 확대는 안내 문단 CSS 배율 모사이며 Android 시스템 글꼴 설정 실기기 검증은 아님. 임시 검사 파일 준비 명령은 PowerShell 인용 문제로 최초2회 종료1; 파일 편집 도구로 준비 후 실제 검사0.
- 회귀: `node scripts/check-browser.mjs` 기존35항목 종료0, `node scripts/check-learning-celebration.mjs` PWA/모바일 완주·별/기록·폭죽 및 조기 종료 fixture 모두 종료0. `git diff --check` 종료0. 기존 CSS 원문과 E APK SHA256 동일 보존 확인(비교 명령0), 이번 CSS 추가 외 제품 변경 없음. 기존 기준선 자료 유지.
- 적용/한계: 이번 추적 파일 변경은 styles.css 및 본 기록. 임시 검사는 tmp/wrapping-check/에만 추가. 기존 E단계·폭죽 미커밋 변경 유지, main Ahead2/Behind0·스테이징 없음. APK 재빌드/sync/설치·Git Add/Commit/Push·배포 없음. Android 실제 WebView 및 시스템 글꼴 설정 확인은 후속 APK에서 수행 필요. 한글 줄바꿈 개선·로컬 검증에서 중단.

## 공통 UI 한자·영어 완주 색종이 폭죽 (2026-11-29)

- 요청/범위: 기존 토스 완주 효과를 PWA·Android 공통 UI에 구현. 미커밋 E단계 변경과 A/B/C 기준선 보존. 사용자 보고: 갤럭시 A23 Android14에서 E APK 설치·한자 7문제 완주·별 적립·새 이음 정상, PWA 별 표시 영역 확인. 이번 작업의 실기기 시각 검증과는 구분.
- 구현: packages/learning-app/src/CompletionCelebration.tsx 신규, App.tsx·EnglishLearning.tsx에서 7번째 정답 적립 처리와 연결. 공통 hook으로 4500ms 종료·타이머 정리·화면 이탈 초기화, 새 이음 초기화. 영어 화면에는 active 여부만 전달. 기존 별 계산·저장 키/JSON·학습 규칙 불변.
- 시각 효과: 토스 colors/pieces 선언과 정확히 동일한 72개·색상·모양·크기·지연·2400~2960ms 애니메이션. styles.css 기존 내용 유지 후 33줄만 추가(토스 CSS와 동일, 하단 제외 변수만 변경). 실제 bottom-nav 높이 및 기존 safe-area padding을 측정해 제외, viewport 크기 복원 시 재측정. z-index9·pointer-events none·동작 줄이기 숨김. 기존 메뉴·키보드 처리 자체 변경 없음.
- 신규 검사: scripts/check-learning-celebration.mjs. 독립 celebration-chrome-profile/CDP9223 및 로컬 preview4173/4174, 소량 데이터 Vite fixture4176 사용. 실제 데이터 한자/영어 7정답·1~6/오답 미실행·중복 제출 적립1회·72개·상승/낙하/소멸·4.5초 제거·화면/단어장 이탈·재진입 미재생·완주/중도 재시작·동작 줄이기·390px의 430/844px 높이 메뉴 제외/넘침 없음·재접속 기록 보존 검사. fixture는 원본 파일을 변경하지 않고 두 항목을 주입해 1정답 후보 소진 시 별/폭죽 없음 확인.
- 검사 결과(최종 각각 종료0): `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd --dir apps/mobile typecheck`, `pnpm.cmd --dir apps/mobile build`, `pnpm.cmd test` 21개, `node --test packages/learning-app/test/*.test.mjs` 6개, `node --check apps/web/dist/sw.js`, `node --test scripts/check-service-worker.mjs` 10개, `node scripts/check-browser.mjs` 35항목, `node scripts/check-learning-celebration.mjs`, `node scripts/check-sw-redirect-browser.mjs`, `pnpm.cmd --filter @idioms/toss typecheck`, `pnpm.cmd --filter @idioms/toss build`, `git diff --check`. 기존 500KB 청크 경고 유지. 신규 검사 최초 실행은 Windows ESM 절대경로 import 오류(1); pathToFileURL 적용 후 전체 재실행0. 이후 중복 제출·중도 재시작·정확한 종료시간 검사 보강 후 전체 재실행0.
- 보존 검사(종료0): A단계 데이터10개 SHA256 및 한자915/영어3839 ID순서 동일. 기존 CSS 전체를 prefix로 보존하고 추가 CSS는 토스 폭죽 블록과 동일함을 확인. 조각 선언도 토스와 문자열 비교 일치. 웹·토스·shared·data 소스 diff 없음. E APK SHA256 `085044f8e380a7b33546f0a0d9b278b1ea0d3103d71bb141b46755a59fa046ed` 동일. 새 의존성/버전 변경 없음. SW 소스/정책 불변, 자산 변경으로 캐시는 `idioms-web-v2-6c47f7b5cd16fa46`로 자동 갱신.
- 적용/미검증: 로컬 UI·Vite 산출물만 변경. APK 재빌드·Capacitor sync·기기 설치·Git Add/Commit/Push·배포 없음. 기존 E APK에는 이번 폭죽이 아직 포함되지 않음. Android WebView 실기기 애니메이션·키보드 종료 중 시각 변화·시스템 내비게이션 간격은 후속 APK에서 확인 필요. 토스 소스 미수정, 운영 PWA/토스 미배포. E단계 Android/설정/lockfile 변경과 기존 진행 기록 유지. HEAD f6e6d8d, main Ahead2/Behind0, 스테이징 없음. 폭죽 구현 및 로컬 검증에서 중단.

## 공통화 E단계 광고 없는 Android Debug APK (2026-11-28)

- 시작: main·HEAD `f6e6d8d015e6a8f8ca986604efabd50419590deb`, Ahead2/Behind0, 예상한 D단계 progress.md 8줄 변경만 존재. A/B/C 기준선 보존. E단계만 수행, 실제 기기 설치·F단계·Release/AAB·콘솔/배포·Git Add/Commit/Push 없음.
- 구성: apps/mobile에 package.json·tsconfig·Vite·index.html·Capacitor 설정·src/main/content/english-content·임시 storage/speech 어댑터 추가. @idioms/learning-app의 factory와 CSS를 직접 사용하고 화면/학습 로직 복제 없음. 저장은 idioms:android:* WebView localStorage, 음성은 지원되는 브라우저 엔진만 사용. 미지원 안내 확인. 공통 options의 privacyPolicyUrl/applyUpdate만 optional로 최소 변경하고 미주입 시 링크/업데이트 숨김. PWA 값/동작·CSS 유지. prepare-data.mjs에 mobile 대상만 추가, 생성 데이터/복사 자산은 Git 제외.
- 설치: Node24.22.0·pnpm10.34.7·React19.3.1·Vite7.3.7·TS5.9.3 유지. `pnpm.cmd install --ignore-scripts --store-dir D:\.pnpm-store` 통과(0), Capacitor core/android/cli 정확히8.6.3 설치. Ionic UI/Preferences/TTS/AdMob/UMP/토스 SDK를 모바일에 도입하지 않음. CLI의 @ionic/utils-*는 도구 전이 의존성. 기존 웹/토스/shared/UI 의존성 specifier·버전 불변 검사 통과.
- 네이티브: `pnpm.cmd --filter @idioms/mobile exec cap add android` 최초 샌드박스 사용자 조회 uv_os_get_passwd 오류(1), 도구 승인 후 동일 명령 통과(0). `cap sync android` 통과(0). 생성 템플릿의 SDK/Gradle/AGP를 임의 변경하지 않음. MainActivity·manifest·Gradle wrapper·기본 아이콘/스플래시 관리, instrumentation 예제의 대상 package assertion만 실제앱으로 교정(기기 검사 미실행). `webDir: dist`, 외부 server URL 없음.
- 빌드: 모바일 `typecheck`, `build` 각0. Android 폴더의 `gradlew.bat --version` 0: Gradle8.14.3·Launcher/Daemon JVM21.0.11 확인(Studio 내장JBR25와 구분). `gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain -I <workspace>/tmp/baseline-e/verify-env.gradle :app:assembleDebug` 0, BUILD SUCCESSFUL·72작업 실행. 실제 Gradle8.14.3/JVM21.0.11/AGP8.13.0/compile36/min24/target36/applicationId·namespace com.mnuappstudio.idiom 출력 확인. JDK/SDK·환경변수 전역 변경 없음. flatDir·SDK XML v4/v3 처리·Capacitor unchecked Java 경고가 있으나 빌드 통과.
- APK: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, 4,794,559 bytes(4.57MiB), SHA256 `085044f8e380a7b33546f0a0d9b278b1ea0d3103d71bb141b46755a59fa046ed`. aapt dump badging 0: 이름 모두의 이음(한글 정상), package com.mnuappstudio.idiom, versionCode1/versionName1.0, min24/target36/compile36, debuggable 확인. APK zip 검사0: 모바일 dist 모든 파일 바이트 동일 포함·영어 lazy chunk 포함·한자915/영어3839 ID순서·원본10파일/CSS 해시 유지·plugins[]·SW등록/광고/토스SDK 표식 없음. 첫 오프라인 실행에 필요한 자산은 내부 포함되지만 실기기 첫 오프라인 실행은 미검증.
- 기존 서비스 보호: 공통UI/PWA 타입·PWA build·pnpm test21개·어댑터6개·기존 브라우저35항목 모두0. 토스 타입/빌드는 설치 후 TDS ButtonProps children 타입 오류로 실패(1), frozen/offline 연결 복원0 후에도 타입실패1. 원인은 TDS2.5.1의 React18 전역JSX 타입이 공용호이스트 React19 타입으로 해석된 것. pnpm-workspace.yaml의 해당 TDS에만 @types/react ^18.3.0 peer 메타데이터 추가, offline install0(다운로드0), 토스 타입/일반 웹 build 재실행 각각0·기존 번들 해시 동일. 토스 소스/SDK/React 버전 변경0, 기존 패키지 중 TDS 타입 메타데이터 외 변경0·기존 버전 제거/업그레이드0 확인. 웹·모바일·공통 React/JSX runtime 모두 같은19.3.1 인스턴스 확인. 기존 청크 크기 경고 유지.
- 추가 검사: python tmp/baseline-e/inspect-apk.py, inspect-deps.py 및 node tmp/baseline-e/mobile-browser.mjs 각0. 독립 baseline-e-chrome-profile에서 홈/한자/영어 공통 UI·모바일키 저장·미게시 방침 링크 없음·SW등록0·영어 데이터 lazy·음성미지원 무예외·390px 넘침 없음 확인. 자료는 tmp/baseline-e/에 저장. 브라우저 검사는 Android 실기기 검증과 구분.
- 수정 범위/남은 일: mobile 앱/Android 원본·README, 공통 App/options의 선택기능 경계, 데이터 스크립트 whitelist, .gitignore, pnpm workspace/lockfile, 이 기록. 웹·토스·shared·학습 원본·CSS·배포 설정 소스 변경 없음. 런처/스플래시 기본 템플릿, 네이티브 저장·TTS·뒤로가기·키보드/SafeArea·외부 브라우저·정식 Android 방침/백업정책은 후속 작업. 기기 설치·Release 서명·AAB·운영자 콘솔 작업 없음. Debug APK 결과 보고 후 E단계에서 중단.

## 공통화 D단계 커밋 소스 최종 회귀 검증 (2026-11-28)

- 시작: main·HEAD `f6e6d8d015e6a8f8ca986604efabd50419590deb`, 로컬 origin/main 대비 Ahead2/Behind0, 작업 트리·스테이징 Clean. A/B/C 기준선 존재 확인. 제품 수정·새 검사 체계·15개 PNG 재생성 없이 기존 명령과 자료로 최종 검증.
- 실행 결과(각 종료0): `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd test` 21개, `node --test packages/learning-app/test/*.test.mjs` 6개, `node --check apps/web/dist/sw.js`, `node --test scripts/check-service-worker.mjs` 10개, `node scripts/check-browser.mjs` 기존35항목, `node scripts/check-sw-redirect-browser.mjs`, `pnpm.cmd --filter @idioms/toss typecheck`, `pnpm.cmd --filter @idioms/toss build`, `git diff --check`. 독립 tmp/baseline-d-chrome-profile 사용, 기존 브라우저 검사 자체의 tmp/browser-checks 산출물만 갱신. 양 앱의 기존500KB 청크 경고 유지, 실패 없음. .ait 생성 안 함.
- 운영 기준 bd3fcb9 대조: 읽기 전용 비교(종료0)로 A단계 데이터10개 SHA256·한자915/영어3839 ID순서 동일, 이동한 CSS 내용 동일 및 작업파일 SHA256 `5cecc8bbd8b02cd9efd84900a73b5df83795d5152fb8beba5cc3e635d469f8a9` 확인. localStorage 키·JSON 형식/기록은 소스와 기존 회귀 검사로 유지 확인. C단계 lazy·15화면·PNG 비교 자료 재사용, 이번 빌드도 영어 화면/데이터 별도 lazy chunk 유지. pwa.ts/register-pwa.ts·Cloudflare 관련 Vite/workspace/Vercel 설정 불변, 개인정보처리방침 URL 유지. 토스/shared/mobile/data 트리 diff0, lockfile 외부 packages/snapshots 구간 동일. PWA 번들에 Capacitor·AdMob 네이티브 SDK 표식 없음. SW 캐시 `idioms-web-v2-b1024176c7c5c930`, 오프라인·복구·설치 실패 기존 캐시 보존·승인 업데이트 후 양 학습 기록 보존 통과.
- Android 준비: createLearningApp(options)·타입/CSS exports, 앱별 데이터/영어loader·storage·speech·privacyPolicyUrl·applyUpdate 주입 확인. mobile에서 공개 exports를 직접 소비할 수 있으며 웹 소스를 역import할 필요 없음. E단계에 앱 entry·모든 options·안드로이드 빌드 설정을 제공해야 하고, 네이티브 실행 검증은 아직 아님. 구조상 E단계 착수 차단 문제 없음, 이번에는 미착수.
- 한계/종료: 실제 설치 PWA·공식 Cloudflare 배포본·토스/Android 실기기·실제 음성·네이티브 저장/광고 미검증. C단계의 읽기 실패 키 저장 차단은 의도한 데이터 보호 차이로 유지. 결과 기록 progress.md만 수정, 기존 기록과 A/B/C 자료 보존. 설치/업그레이드·Android 생성·AdMob·Git Add/Commit/Push·배포 없음.

## 공통화 C단계 최소 플랫폼 경계 분리 (2026-11-28)

- 시작: main·HEAD `1003c07c65c8947e6910d2b68f7e747fa304f96d`, origin/main 대비 Ahead1·작업/스테이징 Clean 확인. A/B 기록·tmp/baseline-a,b 원본 보존, C 자료는 tmp/baseline-c/에 분리.
- 변경: packages/learning-app/src/platform.ts에 RecordStorage(prepare/read/write), SpeechEngine(supported/create·start/stop·이벤트) 및 읽기 실패 키 보호·비동기 쓰기 순서 제어 추가. App·EnglishLearning·LearningMilestones의 직접 localStorage 호출 제거, 기존 키8개·JSON·ID/과거 오답 codec 유지. 읽기/JSON 검증 실패 키는 해당 인스턴스에서 저장 차단(재접속 후 재시도), 기존 정상 기록 덮어쓰기 방지. 쓰기 실패는 기존 안내에 연결. PWA 어댑터는 getItem/setItem 동기 호출 그대로.
- 음성/링크: 브라우저 음성 API는 apps/web/src/platform/speech.ts로 이동. 공통 Hook의 단어/예문 순서·400ms·10초 준비 타이머·현재 요청 식별·중단/오류 상태 유지. 로컬 영어 음성 우선·언어/속도 그대로. apps/web/src/platform/storage.ts·content.ts에서 어댑터 주입. 방침 URL은 privacyPolicyUrl로 주입하되 현재 PWA URL·anchor 속성/스타일/기본 동작 유지. index.tsx에서 optional prepare Promise 완료 전 화면 마운트 차단·실패 안내 연결(PWA는 prepare 없어 즉시 렌더). 준비 실패는 읽기/쓰기 없이 종료, rejection은 즉시 관찰. 기존 applyUpdate 콜백과 웹 pwa.ts/register-pwa.ts 유지.
- 최종 검사(모두 종료0): `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd test` 21개, `node --check apps/web/dist/sw.js`, `node --test scripts/check-service-worker.mjs` 10개, `node scripts/check-browser.mjs` 기존35항목, `node scripts/check-sw-redirect-browser.mjs`, `pnpm.cmd --filter @idioms/toss typecheck`, `pnpm.cmd --filter @idioms/toss build`. index의 초기화 오류 관찰 보완 후 웹 타입/빌드·SW·브라우저·업데이트 재검사 통과. 양 앱 기존500KB 청크 경고 유지. 기존 검사 항목 변경 없음.
- 추가 검사(종료0): `node --test packages/learning-app/test/*.test.mjs` 6개(동기 저장·읽기 실패 보호·잘못된 JSON 보호·쓰기 실패·비동기 순서/오류·음성 선택/이벤트/취소), `node tmp/baseline-c/storage-browser.mjs`(실제 UI에서 읽기/파싱/쓰기 실패 후 원본 보존), `node tmp/baseline-c/init-browser.mjs`(실제 React prepare 대기 중 읽기/쓰기0·성공 후 마운트·실패 후 읽기/쓰기0), `node tmp/baseline-c/check.mjs`, `node tmp/baseline-c/compare.mjs`. 초기화 테스트의 최초2회 실행은 임시 HTTP 서버 charset 누락으로 한글 정규식 해석 실패(각1), 테스트 서버 UTF-8 명시 후 통과. 제품 소스 한글 손상 없음.
- 기준선: 데이터10파일 SHA256·915/3839개 ID/순서·localStorage 키·JSON 구조·15화면 좌표·음훈 팝업·영어 lazy 유지. CSS SHA256 `5cecc8bbd8b02cd9efd84900a73b5df83795d5152fb8beba5cc3e635d469f8a9` 그대로. 최초 추가 캡처를 기존 브라우저 검사와 동시 실행해 영어 기록 fixture 간섭이 있었으므로 기존35항목 완료 후 직렬 재캡처, 최종 PNG15개 모두 A와 바이트 동일/B와14개 동일. B의1920홈186픽셀 차이는 C에서 A와 동일하여 재현 안 됨(이전 원인은 확정하지 않음). 비교/좌표/PNG/저장 실패 자료는 tmp/baseline-c/ 참조.
- 영향/한계: 정상 PWA UI·저장/음성·오프라인/승인 업데이트 유지, 읽기 실패 시 저장 차단만 의도적 보호 차이. SW 소스/정책 불변, 새 번들 캐시 `idioms-web-v2-b1024176c7c5c930`. shared·토스·mobile·데이터·CSS·배포 설정·외부 버전 변경0. 독립 baseline-c-chrome-profile만 사용. Preferences/TTS/AdMob 설치·Android 구현·실기기·실제 음성/공식 배포 검증 없음. D단계 진행 가능, 이번에는 미착수. Git Add/Commit/Push·배포 없음.

## 공통화 B단계 공통 React UI 패키지 이동 (2026-11-28)

- 작업 전: HEAD `bd3fcb9f23b10ab5850b796b6b3343f5905b03b8`, 예상한 A단계 progress.md 변경만 존재. 기존 A 기록과 tmp/baseline-a/ 18개 자료 보존. B 결과는 tmp/baseline-b/에 별도 저장.
- 이동: apps/web/src의 App.tsx·EnglishLearning.tsx·IdiomBook.tsx·HanjaCardHeading.tsx·ContentSource.tsx·DictionaryDetails.tsx·DictionaryLicense.tsx·LearningMilestones.tsx·useExampleSpeech.ts·styles.css를 packages/learning-app/src로 실제 이동(기존 경로 삭제, 복제 없음). 화면 문구·학습/저장 규칙·CSS 유지.
- 신규/연결: @idioms/learning-app의 package.json·tsconfig.json·README.md·src/index.tsx·src/content.tsx, 웹 src/content.ts·english-content.ts 추가. 공개 API createLearningApp(options), LearningAppOptions·EnglishData 타입, CSS export. 앱 시작 시 한 번 factory로 생성하고 데이터/사전 Context 및 영어 지연 loader·음훈 URL·applyUpdate 콜백만 주입. 웹 main.tsx에서 공통 앱과 CSS 한 번 import. 기존 localStorage·Web Speech·해시/PWA 알림 처리는 그대로이며 본격 어댑터 분리는 C단계에 남김. pwa.ts·register-pwa.ts·생성 스크립트·데이터 출력 경로·Cloudflare 명령/출력 변경 없음.
- 의존성: 웹 workspace 의존성 1개와 새 importer만 lockfile에 추가. React peer ^19.2.0, 기존 @types/react·TypeScript 개발 도구 재사용, 외부 packages/snapshots 구간은 HEAD와 정확히 동일. 새 외부 패키지/버전/업그레이드 없음. 실제 웹·공통 패키지 react 및 jsx-runtime 모두 같은 19.3.1 경로, 토스는 기존 18.3.1 경로 확인. 별도 공통 번들 빌드 없음.
- 설치 경과: 첫 pnpm 필터 연결은 store 경로 차이로 재생성 확인을 요구하며 실패(1), 강제 purge 안 함. lockfile-only offline 실행 통과(0). 기존 D:\.pnpm-store를 명시한 샌드박스 연결은 진행 정체로 취소(1), 도구 승인 후 동일 offline/ignore-scripts 연결 통과(0, 다운로드0·기존72개 재사용). 연결 완료 전 새 패키지 타입 검사는 tsc 미연결로 실패(1), 완료 후 통과. 필터 설치 후 토스 Button 타입 오류로 타입/빌드 실패(각1), 제품 수정 없이 전체 workspace frozen-lockfile/offline/ignore-scripts 연결로 복원(0, 다운로드0·기존152개 재사용), 양 검사 재실행 통과. 외부 의존성 버전 변경 없이 모듈 연결만 복원.
- 최종 검사: `pnpm.cmd --filter @idioms/learning-app typecheck`, `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd test`(21개), `node --check apps/web/dist/sw.js`, `node --test scripts/check-service-worker.mjs`(10개), `node scripts/check-browser.mjs`(35항목), `node scripts/check-sw-redirect-browser.mjs`, `pnpm.cmd --filter @idioms/toss typecheck`, `pnpm.cmd --filter @idioms/toss build` 모두 종료0. 양 앱 기존 청크 경고 유지. 기존 검사 스크립트 수정/항목 제거/완화 없음. 독립 baseline-b-chrome-profile 사용, 사용자 데이터 접근 없음.
- 기준선 비교: `node tmp/baseline-b/check.mjs`, `node tmp/baseline-b/compare.mjs` 최종 통과(각0). 10개 데이터 SHA256·915/3839개 전체 ID/순서·5폭×3화면 좌표·한글 문구·저장 키 동일. 320/390/768/1280/1920px 본문/footer/메뉴·링크44px·속성·음훈 팝업·영어 지연 로딩 유지. CSS 이동 전후 작업 파일 SHA256 `5cecc8bbd8b02cd9efd84900a73b5df83795d5152fb8beba5cc3e635d469f8a9` 동일(스타일 수정0). 최초 비교는 Git LF와 작업 CRLF 바이트 혼동으로 실패(1); 원본 작업파일 SHA 및 Git 줄바꿈 정규화 내용 비교로 구분해 재검증 통과. 15 PNG 중14 바이트 동일, 1920px 홈은 하단 메뉴 일부186픽셀 차이(bbox827,1032~971,1088)이며 두 원본 시각 비교·전체 좌표 일치 확인. 해당 픽셀 차이의 원인은 확정하지 않음.
- 빌드 차이: 영어 화면과 주입 데이터가 각각 lazy chunk로 나뉨(최적화 작업 안 함), 홈 진입시 영어 화면 chunk0·영어 진입후1 유지. SW 코드/정책 변경 없이 번들 해시로 새 캐시 `idioms-web-v2-7717dc9466f1de13`. 승인 업데이트·오프라인·한자/영어 기록 보존 검사 통과. tmp/baseline-b/comparison.json 참조.
- 범위/남은 일: 토스·mobile·shared·영어 프로젝트 소스 및 기존 API 변경 없음. Android/SDK/광고 구현 없음. C단계 진행 가능하나 이번에는 미착수. 실제 기기·설치 PWA·공식 배포본·실제 TTS는 미검증. Git 스테이징·커밋·푸시·배포 없음. A 기록 보존. diff 검토 후 미추적 공통 패키지는 향후 명시적 스테이징 때 이동으로 인식될 수 있으며 현재 git diff --stat에는 기존 경로 삭제와 신규 미추적 파일이 별도로 보임.

## 공통화 A단계 PWA 검증 기준선 확보 (2026-11-28)

- 범위: A단계만 수행. 기준 HEAD `bd3fcb9f23b10ab5850b796b6b3343f5905b03b8`, main과 로컬 origin/main 차이 0/0(fetch 미실행), 시작 시 추적/미추적/스테이징 변경 없음. 제품 코드·토스·shared·영어 프로젝트 변경, learning-app 생성, 패키지 설치, Capacitor/AdMob 작업 없음.
- 실행/결과: `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build`, `pnpm.cmd test`(21개), `node --check apps/web/dist/sw.js`, `node --test scripts/check-service-worker.mjs`(10개), `node scripts/check-browser.mjs`(35항목), `node scripts/check-sw-redirect-browser.mjs`, `pnpm.cmd --filter @idioms/toss typecheck`, `pnpm.cmd --filter @idioms/toss build`, `git diff --check` 모두 종료 0. 양 앱 빌드에 기존 500KB 청크 경고. .ait·배포 미실행. 브라우저는 별도 tmp/baseline-a-chrome-profile의 전용 CDP 사용, 운영 사용자 데이터 접근 없음.
- 기능: 홈·한자/영어 퀴즈/단어장·검색·즐겨찾기·완료·오답·학습 이력·7문제·별/완주·과거 ID/손상 저장소·오프라인/온라인 복구·승인 업데이트 및 기록 보존 검사 통과. 음성은 테스트 대역의 언어/속도/중단/오류 처리 검사이며 실제 기기 발음은 미검증. 로컬 302 서버 검사에서 설치 실패 시 기존 캐시 보존·승인 후 한자/영어 저장값 유지 확인. SW 캐시 `idioms-web-v2-de6beb4434f592b7`.
- 추가 기준선: Git 제외 `tmp/baseline-a/check.mjs` 실행 종료 0. `baseline.json`에 주요 10파일 SHA256·개수·ID순서 해시·화면 좌표, `id-order.json`에 전체 915/3839 ID 순서, 15개 PNG 저장. 한자/영어 ID 중복 없음. 영어 window resource 항목은 첫 홈에서 0, 영어 진입 후 1로 지연 로딩 확인(SW의 precache와 구분). 家 음훈 팝업 `훈: 집 / 음: 가`·Escape 닫기 확인. 기존 브라우저 검사 상세는 `tmp/browser-checks/results.json`.
- 화면: 320/390/768/1280/1920px × 홈/한자/영어 15조합에서 본문=footer 좌우·최대760px·가로 넘침 없음·링크44px/속성/안내 아래 배치/메뉴 비겹침 통과. 각 폭 본문/ footer 좌우: 16~304, 16~374, 32~721, 252.5~1012.5, 572.5~1332.5. 메뉴 좌우: 0~320, 0~390, 0~753, 252.5~1012.5, 572.5~1332.5. 데스크톱 모사 세로 스크롤바 15px 반영, 모바일 메뉴와 본문 여백 차이는 기존 기준선. 390px 홈 PNG 표본 시각 확인.
- 데이터: 통합915개 SHA256 `750b07e087418acf0900b19b2a69bf9b7f2b2c0081d68ec7e446f9a5969780cc`, 영어3839개 `9616cf6460ff615969ca3e83d04afbb55e4229b09880bd22633d6ebb281d8b7e`. ID 배열 JSON 해시 한자 `97e033ed87dbf78de2185d5fb362c667c1e74f7d40fbf3880d6c2a34cdee0cc6`, 영어 `9c8366e078fb78f18bc1ba2154a42e6d45297aecf5cad3b3d73b5cb483073911`. 기타 원본/음훈/사전 해시는 baseline.json 참조. tmp는 로컬 비교 산출물이며 Git에 포함하지 않음.
- 저장 계약: `idioms:web:history:v1`, `favorites:v1`, `completed:v1`, `mistakes:v2`는 한자 ID 배열, `mistakes:v1`은 이전 형식 읽기 전용 호환. `idioms:web:hanja:completed-sessions:v1`·`idioms:web:english:completed-sessions:v1`은 JSON 숫자. `idioms:web:english:v1`은 history/favorites/completed/mistakes ID 배열 객체. 진행 중 이음은 메모리, 자동 만료/서버 동기화 없음.
- 완료/한계: 로컬 기준 B단계 진행 가능, 이번에는 착수하지 않음. 실제 설치 PWA·Android·토스 실기기·실제 TTS·공식 Cloudflare 배포본은 미검증. 검사 후 제품 소스 diff 없음, 기록을 위한 progress.md만 수정. 생성 빌드/테스트 산출물은 Git 제외. 커밋·푸시·배포 없음.

## PWA footer 폭을 본문에 정렬 (2026-11-28)

- 요청/원인: PC footer가 본문보다 넓음. 본문 `.home-screen`·`.learning-shell`의 `max-width: 760px`, 하단 `.bottom-nav`의 `width: min(100%, 760px)`와 달리 footer는 최대 폭 없는 블록이었음.
- 변경: `apps/web/src/styles.css` footer에 `max-width: 760px`, 좌우 `margin: auto`, `min-width: 0`만 추가. 기존 flex 줄바꿈·상단 구분선·색상·글자·개인정보 링크 및 44px 터치 영역 유지. 본문/메뉴 크기·App.tsx·SW·저장 방식·토스/Android/공통 패키지 변경 없음.
- 검증: `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build` 통과(각 종료 0, 기존 청크 크기 경고). 파일 생성 없는 전용 Chromium CDP 검사 통과(0): 320/390/768/1280/1920px × 홈/한자/영어 15조합, 본문과 footer 실제 좌우 경계 일치·가로 넘침/안내와 링크 겹침 없음·하단 메뉴 비겹침·링크 주소/속성/밑줄/44px/Tab 포커스 유지. HEAD CSS와 수정 CSS를 같은 페이지에서 번갈아 적용해 본문·메뉴 좌표와 크기 불변 확인. 최초 비교 검사는 스타일시트 재활성화 대기 누락으로 실패(1), 대기를 추가한 검사로 전 조합 재검증 통과.
- 좌표: 세 화면 공통 본문=footer 좌우는 320px에서 16~304, 390px에서 16~374, 768px에서 32~721, 1280px에서 252.5~1012.5, 1920px에서 572.5~1332.5. PC 최대 폭 760px에서 메뉴 경계도 일치. 세로 스크롤바가 있는 데스크톱 모사 환경은 표시 너비보다 레이아웃 viewport가 15px 작음. 좁은 화면의 고정 메뉴는 기존처럼 viewport 폭을 사용하고 footer는 본문 여백을 유지.
- 적용: `git diff --check` 통과(0, progress.md 줄바꿈 변환 예고만 있음), `git diff --stat`·`git status --short` 확인(0): styles.css·progress.md 2개, 9줄 추가·1줄 삭제, 스테이징 없음. 로컬만 변경, 실제 설치 기기/운영 배포 미검증. 커밋·푸시·배포 없음.

## PWA 공통 footer 개인정보처리방침 링크 (2026-11-28)

- 요청/변경: `apps/web/src/App.tsx`의 공통 footer 안내 다음 독립된 줄에 `개인정보처리방침` 링크 추가. 주소 `https://mnuappstudio.com/privacy/idiom/web/`, `target="_blank"`, `rel="noopener noreferrer"`, `className="privacy-policy-link"`. `styles.css`에 줄바꿈·44px 터치 영역·밑줄·키보드 포커스 스타일만 추가. 홈/학습·고정 메뉴·저장 방식 유지.
- 검증: `pnpm.cmd --dir apps/web typecheck` 통과(종료 0), `pnpm.cmd --dir apps/web build` 통과(0, 기존 500KB 청크 경고). `node --test scripts/check-service-worker.mjs` 10개 통과(0), `node --check apps/web/dist/sw.js` 통과(0). `node scripts/check-browser.mjs` 35항목 통과(0): 한자/영어 학습·즐겨찾기/오답/이력/완주·오프라인/복구·승인 업데이트·localStorage 유지. `node scripts/check-sw-redirect-browser.mjs` 통과(0): 실제 로컬 302·설치 실패 보존·승인 업데이트 후 한자/영어 기록 유지.
- 화면/인코딩: 파일 생성 없이 실행한 전용 CDP 검사 통과(0). Chromium 320/390/1280px × 홈/한자/영어 9조합에서 링크 표시·정확한 주소/속성·안내 아래 배치·44px 높이·가로 넘침 없음·하단 메뉴 비겹침·Tab/Shift+Tab 포커스와 2px 외곽선 확인. UTF-8 소스와 실제 빌드 JS에 한글 원문 및 코드 포인트 `AC1C C778 C815 BCF4 CC98 B9AC BC29 CE68` 확인, 기존 App.tsx 한글 문자 배열이 HEAD와 동일함을 비교. 한글 코드는 파일 편집 도구로 수정했으며 PowerShell 파이프로 전달하지 않음.
- 캐시: 기존 `idioms-web-v2-b7a50dae376cdd0c` → 새 빌드 `idioms-web-v2-4b46125266e9320f`. 번들 변경에 따른 기존 자동 버전 생성이며 SW/업데이트 소스는 수정하지 않음. 학습 localStorage 키·형식 변경 없음.
- 범위/적용: 허용한 App.tsx·styles.css·progress.md 3개만 수정. `git diff --check` 통과(0, progress.md 줄바꿈 변환 예고만 있음), `git diff --stat`·`git status --short` 확인(각 0): 3파일 16줄 추가·1줄 삭제, 스테이징 없음. 토스·모바일/Android·공통 패키지·의존성·학습 원본 변경 없음. 빌드 prebuild는 기존 절차대로 Git 제외 웹 데이터 생성물만 재생성. 스테이징·커밋·푸시·운영 배포 미실행. 실제 기기 설치 PWA의 외부 페이지 열림·공식 사이트 배포 확인은 대기이며 로컬 검사는 외부 방침 페이지 가용성을 검증하지 않음.

## Cloudflare Pages PWA 앱 셸·캐시 안정성 개선 (2026-11-28)

- 요청: `/index.html` 리디렉션 응답의 탐색 재사용 오류 위험 제거, 기존 오프라인·승인 업데이트·학습 기록 유지. 배포 환경은 사용자 제공 Cloudflare Pages·공식 주소 `https://idiom.mnuappstudio.com/`이며 이번 작업에서 실제 배포하지 않음.
- 변경: `apps/web/pwa.ts`의 precache·앱 셸 요청/키를 루트로 통일. HTTP 200·HTML MIME·동일 origin/루트 최종 URL 검증, 캐시 응답 재검증·Response 재구성, 루트 기준 복구·캐시 쓰기 실패 격리·오프라인 503 안내. v2 캐시 이름과 구현 파일 해시 포함, 설치 실패 시 신규 캐시만 정리. `register-pwa.ts`는 설치 실패 상태를 기존 안내에 연결. `App.tsx`·저장 키/형식·공통 패키지·학습 원본·토스/모바일·Vercel 설정은 변경하지 않음.
- 검사 파일: `scripts/check-service-worker.mjs`(생성 SW VM 회귀), `scripts/check-sw-redirect-browser.mjs`(실제 Chromium·로컬 302 서버), `scripts/check-browser.mjs`(업데이트 후 기록/루트 키 확인 추가). 운영 절차는 `apps/web/README.md`에 반영.
- 검증: `pnpm.cmd --dir apps/web typecheck`, `pnpm.cmd --dir apps/web build` 통과(종료 0, 기존 500KB 청크 크기 경고). `node --check apps/web/dist/sw.js` 통과(0). `node --test scripts/check-service-worker.mjs` 10개 통과(0): 리디렉션 응답 재구성·잘못된 HTML 차단·루트 복구·쓰기 실패·설치 실패 기존 캐시 보존·오프라인 503. `node scripts/check-browser.mjs` 통과(0): 한자/영어·오프라인·복구·승인 업데이트·기록 보존·설치 적합성 등 35항목. `node scripts/check-sw-redirect-browser.mjs` 최종 통과(0): 실제 302 응답 캐시에서 탐색/오프라인·실패 안내·기존 버전 유지·승인 후 한자/영어 즐겨찾기/오답/학습/완주 기록 보존. 최초 추가 검사에서 CDP 최상위 await 문법 오류로 실패(1), async 래퍼로 검사 코드 수정 후 재검증 통과.
- 최종 검토: `git diff --check` 통과(종료 0, LF→CRLF 변환 예고만 있음). 작업 트리 수정 5개·신규 검사 파일 2개, 스테이징 없음.
- 적용/남은 작업: 로컬만 변경. 실제 Cloudflare 응답 헤더·CDN 규칙·기존 설치 버전에서 공식 도메인 업데이트·실제 기기 설치 검증 대기. 기존 Vercel origin 기록 자동 이전은 이번 범위 밖. 커밋·푸시·업로드·배포 없음. 빌드 시 기존 prebuild가 Git 제외 웹 데이터 생성물을 재생성했으며 원본 데이터는 변경하지 않음.

## 앱 정보를 홈 화면에만 표시 (2026-10-31)

- 요청/변경: PWA·토스 `App.tsx`의 앱 정보 영역을 홈 화면에서만 렌더링하도록 변경. 학습·단어장에서는 제외. `docs/requirements.md`에 표시 범위 반영. 출처·고지 내용은 유지.
- 검증: 양 앱 `page === 'home'` 조건 확인. `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 청크 크기 경고). `git diff --check` 통과(기존 줄바꿈 경고). 이번 변경의 브라우저·실제 기기 검사는 미실행.
- 적용: 로컬 변경·웹 빌드만 수행. .ait·업로드·배포·커밋·푸시 미실행. 아래 모든 화면 앱 정보 기록은 변경 전 상태.

## 토스 데이터 고지 단락 간격 조정 (2026-10-31)

- 요청: 표준국어대사전 고지 마지막 줄과 한자 음훈 데이터 제목이 붙어 보임.
- 변경: `apps/toss/src/styles.css`에서 사전 고지 다음 한자 음훈 제목 위에 28px 여백 추가.
- 검증: 고지 DOM·CSS 선택자 확인, `git diff --check` 통과. 단순 여백 변경으로 빌드·브라우저 검사 재실행하지 않음. 실제 토스 기기 확인 대기.
- 적용: 로컬 변경, 번들·업로드·배포 미실행.

## 사전 출처·이용조건을 앱 정보로 분리 (2026-10-31)

- 요청: 사전 상세마다 반복되는 출처·내려받기 날짜·항목 번호·라이선스·가공 안내·이용조건 영역 분리.
- 변경: 양 앱 `DictionaryDetails.tsx`에서 해당 영역 제거, 플랫폼별 `DictionaryLicense.tsx`와 `App.tsx`의 `앱 정보 → 데이터 출처·라이선스`로 공통 고지 이동. PWA에 앱 정보 영역 추가, 토스는 기존 영역 확장. 사전명은 펼치기 제목에 유지하고 항목 식별자는 데이터에 보존. 관련 스타일·요구사항·데이터 README 갱신.
- 검증: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 청크 경고). `node tmp/check-stdict-browser.mjs` 통과: 양 앱 320/390/844px 카드 고지 제거·앱 정보 고지 펼치기·넘침·음훈 유지, PWA 오프라인 고지 데이터 유지. `git diff --check` 통과(기존 줄바꿈 경고).
- 적용/미검증: 로컬 변경. 실제 토스 기기·설치 PWA 갱신은 대기. .ait·업로드·배포·커밋·푸시 미실행. 아래 카드 내 고지 기록은 분리 전 상태.

## 표준국어대사전 보완 정보 연결 (2026-10-31)

- 요청/결정: 사용자 제공 2026-10-12 표준국어대사전 XML로 성어 뜻 보완·품사·관련어·출처 선택 보기. 개별 한자 음훈은 현재 자료 유지.
- 데이터: `scripts/inspect-stdict.py`로 XML 88개·436,587항목 읽기 전용 처리. 독음(표제어 구분 기호 제거)·한자 정확 일치 488개 연결, 427개 미연결. `scripts/prepare-stdict.mjs`, `data/stdict/`에 필드 선별·입력 해시·식별자·미연결 목록·CC BY-SA 2.0 KR 기록. 예문·음성·이미지 제외. 기존 뜻·ID·독음·음훈·정답 규칙 유지. 원본 전체 XML은 저장소에 복사하지 않음.
- UI/문서: PWA·토스 각각 `DictionaryDetails.tsx`·스타일과 한자 현재 카드·단어장 연결. 사전 뜻풀이·품사·발음 텍스트·관련어·출처 펼치기. 후보 목록과 영어 제외. AGENTS·요구사항·데이터 README·앱 README 갱신.
- 검증: `python scripts/inspect-stdict.py '<사용자 XML 디렉터리>'`, `node scripts/prepare-stdict.mjs` 통과. `node scripts/check-stdict.mjs` 통과(해시·정확 연결·필드·용례 제외). `pnpm.cmd typecheck`, `pnpm.cmd test` 21개, `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과. 기존 청크 크기 경고. `git diff --check` 통과(기존 줄바꿈 경고).
- 브라우저: 전용 headless Chrome·프로덕션 preview의 `node tmp/check-stdict-browser.mjs` 통과. 양 앱 320/390/844px 접힘/펼침·뜻풀이·출처·가로 넘침·음훈 유지 확인, PWA 캐시 후 오프라인 새로고침·사전 표시 확인. 런타임 예외 없음. 실제 토스 기기 검증과 구분.
- 검사 보완: 최초 데이터 검사에서 도서명 꺾쇠를 HTML로 오인해 실패, React 텍스트 표시 기준으로 검사 수정 후 통과. 최초 CDP 연결 거절 후 도구 승인으로 전용 Chrome 실행. 브라우저 캐시 경로 기대값 `/` 오류를 실제 `/index.html`로 수정 후 전체 재검사 통과.
- 한계/적용: 대량 처리는 결정적 스크립트 수행, Qwen·Antigravity 미사용. 의미별 전수 전문가 검수·기존 뜻 교정은 수행하지 않고 원문 보완 정보만 연결. 실제 토스·설치 PWA 업데이트·기기 확인 대기. 로컬 코드·웹 빌드만 변경, .ait·업로드·배포·커밋·푸시 없음.

## 음훈 출처 이용조건 우선 확인 (2026-10-31)

- 요청: 글자 표본보다 광고 앱의 이용조건부터 확인하여 진행.
- 결과: `docs/hanja-public-sources.md` 절차 순서를 수정하고 공식 정책 비교·단국대 문의안(미발송) 추가. 국립국어원 두 사전은 CC BY-SA 2.0 KR 적용 자료의 상업적 복제·가공·배포 조건 확인. 한국고전번역원은 수익 목적 사전 협의 필요, 단국대 재배포 허락은 미확인으로 보류.
- 후속: 조건 확인 후 국립국어원 사전 표본 검색을 시도했으나 개별 검색 화면 접근 실패·검색 결과 부족으로 항목 원문 미확보. API는 키 필요하며 인증 호출·계정 등록 미실행. 글자 일치·미수록 판정은 하지 않음. 정식 데이터 파일 또는 API 이용 환경 확보 필요.
- 검증/적용: 공식 정책·라이선스·API 안내 확인, `git diff --check` 통과(기존 줄바꿈 경고). 문서만 변경하여 코드 검사 미실행. 기존 데이터·고지 유지, 기관 문의·커밋·푸시·번들·배포 없음.

## 한자 음훈 공공·전문기관 출처 조사 (2026-10-31)

- 요청: 현재 GitHub 기반 음훈 대신 공신력 있는 기관 자료 후보 조사.
- 결과: `docs/hanja-public-sources.md`에 국립국어원·교육과정 자료·한국고전번역원·대법원·단국대 전문 사전의 제공 범위와 공식 링크·이용조건·미확인 사항 정리. 1,566자 전체 음훈과 앱 재배포 조건을 충족하는 단일 출처는 미확정.
- 검증: 공식 기관 페이지·API 문서·정책 웹 조사. 단국대 검색시스템 직접 열기는 400 오류로 개별 항목 미확인. 문서 내용·경로 확인 및 `git diff --check` 통과(기존 줄바꿈 경고). 코드 검사는 문서만 변경하여 미실행.
- 범위/남은 작업: 기관 후보 조사이며 전수 데이터 비교는 미실행. 실제 수록률·대표 음훈 표본·데이터 재배포 허락 추가 확인 필요. 대량 대조 단계는 결정적 검사와 로컬 도구 분담 후 Codex 집중 검토 예정. 앱 데이터·출처 표기 변경, 기관 문의 발송, 번들·배포·커밋·푸시 없음.

## 사용자 마무리 명령 규칙 추가 (2026-10-31)

- 요청/변경: `AGENTS.md` 9절에 사용자 제공 `마무리하자` 규칙 추가. 문서 정리·관련 검사·명시적 파일 스테이징·커밋·일반 푸시와 실패 보고 절차 및 승인 제외 범위를 명시.
- 검증: 추가 내용·기존 규칙과의 관계 확인, `git diff --check` 통과(기존 줄바꿈 경고). 문서만 변경하여 코드 검사는 재실행하지 않음.
- 적용: 규칙 추가 요청이며 마무리 명령 실행이 아니므로 커밋·푸시 미실행. 기존 작업 트리 변경 보존.

## 토스 음훈 고지를 앱 정보로 이동 (2026-10-31)

- 요청: 한자 팝업의 출처 버튼 대신 앱 정보에서 데이터 출처·라이선스 제공.
- 변경: `apps/toss/src/HanjaCardHeading.tsx`의 출처 펼치기 제거. `App.tsx` 화면 하단에 `앱 정보 → 데이터 출처·라이선스` 추가. 음훈 고지 전문은 원본 raw import로 번들에 유지. `styles.css`의 고지 스타일을 앱 정보용으로 교체하고 `apps/toss/README.md` 갱신. PWA·영어 학습 기능 변경 없음. 아래 팝업 내 고지 기록은 이동 전 상태.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 청크 크기 경고). `git diff --check` 통과(기존 줄바꿈 경고).
- 적용/남은 작업: 로컬 변경·웹 빌드만 수행. 브라우저 자동 검사·실제 토스 기기 확인 미실행. .ait 생성·업로드·배포 미실행.

## 토스 음훈 출처·이용조건 앱 내 표시 (2026-10-31)

- 요청/문제: 샌드박스에서는 보이지만 배포된 토스 앱에서는 음훈 출처 링크가 빈 화면으로 열린다는 사용자 보고.
- 변경: apps/toss/src/HanjaCardHeading.tsx의 새 창 TXT 링크를 앱 내 펼치기/접기로 교체. data/hanja-readings/source-notice.txt 전문을 raw import로 JS에 포함. styles.css에 긴 URL 줄바꿈·포커스 스타일 추가. 글자 전환 시 접기 초기화. PWA·영어 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함), 기존 청크 크기 경고 유지. `git diff --check` 통과(기존 파일 줄바꿈 경고). 브라우저 자동 검사·실제 토스 기기 확인 미실행.
- 적용/남은 작업: 실제 WebView의 새 창 표시 실패 원인은 미확정. 로컬 코드·웹 빌드만 변경. .ait 생성·업로드·배포 미실행. 별도 요청으로 새 번들 생성 후 사용자 업로드·배포 및 기기 재확인 필요.

## 토스 단어 TTS 정지 버튼 제거 (2026-10-30)

- 요청: 단어 재생 시 정지 버튼이 생기면서 단어가 왼쪽으로 이동하는 현상 수정. 짧은 단어에는 정지 버튼 불필요.
- 변경: `apps/toss/src/App.tsx`에서 단어 제목 옆 TTS 정지 버튼의 조건부 렌더링 제거. 헤드폰으로 단어 재생은 유지하며 예문 듣기·느리게·정지는 기존대로 제공.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(타입 검사 포함, 기존 대용량 청크 경고). `git diff --check` 통과. 단어 재생에 따른 제목 행 자식 추가가 없어짐을 코드 확인.
- 적용/미검증: 로컬 변경. 실제 토스 기기 표시·음성 확인 대기. 토스 번들·업로드·배포 미실행.

## 한자 음훈 미확인 44자 보완 (2026-10-30)

- 요청: 남은 44자도 근거를 확인해 완성.
- 변경: `data/hanja-readings/supplements.json`에 호환 한자 38개·명시 이체자 為/黙 2개·주해천자문 확인 昃/虢/輶/颻 4개를 기록. `scripts/prepare-hanja-readings.py`가 해시·44개 명시 목록을 검증해 출력하며 원문·ID·독음은 그대로 유지. 현재 1,566/1,566자, 누락 0. `source-notice.txt`, 각 앱 출처 문구·준비 스크립트·검사·문서 갱신. 출처·원본 관계·확인 범위는 `data/hanja-readings/supplement-review.md`.
- 분담/검토: 38개 대응은 스크립트와 테스트로 코드포인트별 검사. Qwen2.5 Coder 14B에는 6개 제공 근거 문자열만 비교시킴. ID·형식·입력 해시는 맞지만 네 훈음의 unsupported 판정은 번역/관계 혼동으로 미채택. Codex가 6개 전부 실제 원본·사전 표와 대조하고 38개 대응을 검토. Qwen이 웹 조사나 전체 파일 검증을 수행했다고 보고하지 않음.
- 검증: `python scripts/prepare-hanja-readings.py` 통과(available 1566, pending 없음), `pnpm.cmd test` 21개 통과. `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(타입 검사 포함, 기존 대용량 청크 경고). `$env:CDP_PORT='9236'; node scripts/check-hanja-readings.mjs` 통과(PWA·토스의 보완 6자 및 車 실제 표시·320/390/844px·닫기/글자 전환/포커스/고지). `git diff --check` 통과.
- 적용/미검증: 로컬만 변경. 토스 번들·업로드·배포 미실행. 실제 기기 검증 및 전체 의미/문맥별 훈음 정제는 별도. 아래 44자 확인 중 기록은 보완 전 상태다.

## 개별 한자 음·훈 팝업 구현 (2026-10-30)

- 요청: 기존 조사 자료를 재사용해 현재 카드의 한자를 누르면 `훈: 대나무　음: 죽` 형식으로 표시. 부수·획수·획순은 제외.
- 변경: `scripts/prepare-hanja-readings.py`가 해시 검증한 libhangul 원본에서 1,566자 중 1,522자 음훈을 별도 생성. 44자·미파싱 설명은 검토 기록에 남기고 자동 치환하지 않음. 竹 표현만 사용자 승인대로 확장. `data/hanja-readings/`에 원본 조건·결과·검토 한계 기록. `scripts/prepare-data.mjs`가 각 앱의 음훈 JSON/고지 생성. `packages/shared/src/hanja.ts`는 순수 조회, 각 앱 `HanjaCardHeading.tsx`/스타일은 플랫폼별 소유. 닫기·Escape·바깥 클릭·글자 전환·화면 이동 지원.
- 분담/검토: Ollama 0.40.13 / qwen2.5-coder:14b로 원본 내 구조 검토 실행. 결과에 원본과 다른 문자·범위 과장이 있어 수정 제안 미채택. Codex가 해시·형태·누락·중복 검사 및 竹杖芒鞋·義羲暉朗曜樂와 음 생략형 6자의 변환 구조를 표본 확인. 전체 사전 의미 감수 완료로 표시하지 않음. 세부 근거는 `data/hanja-readings/codex-review.md`.
- 검증: `python scripts/prepare-hanja-readings.py` 통과(첫 실행의 콘솔 cp949 출력 오류를 ASCII JSON 출력으로 수정 후 통과). `pnpm.cmd typecheck` 통과. `pnpm.cmd test` 21개 통과. `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(기존 대용량 청크 경고). `$env:CDP_PORT='9236'; node scripts/check-hanja-readings.mjs` 통과(PWA·토스 320/390/844px·대나무/죽 표시·글자 전환·닫기·포커스 복귀·미확인 글자·메뉴 전환·고지 파일). `node tmp/check-seven-browser.mjs` PWA 전체 회귀 통과(전용 CDP 9236). `git diff --check` 통과.
- 적용/미검증: 로컬만 변경. 토스 번들 생성·업로드·배포 미실행. 실제 설치·토스 기기 검증 대기. 미확인 44자 보완·전체 훈음의 문맥별 정제는 후속 작업. 아래 개별 한자 기능 전체 보류 기록은 이번 음훈 재개 전 상태.

## 영어도 한 이음 7문제 적용 (2026-10-30)

- 요청: 영어 학습도 한 이음을 7문제로 변경.
- 변경: `packages/shared/src/index.ts` 영어 한도 7, PWA 영어 완주 문구·진행·별 적립·7번째 금색 카드와 공통 완주 표시 수정. 토스는 기존 모드별 한도를 통해 영어도 7문제 종료·별 적립·축하 효과 적용. 홈 안내·회귀 검사·README·요구사항·AGENTS 갱신. 기존 완주 횟수·별·학습 이력 보존.
- 검증: `pnpm.cmd typecheck` 통과, `pnpm.cmd test` 20개 통과. `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(기존 대용량 청크 경고). `node tmp/check-seven-celebration.mjs` 통과(전용 CDP 9236, 한자·영어 7문제 축하 효과·조기/오답 미재생·재시작·화면 전환). `git diff --check` 통과.
- 적용/미검증: 로컬 변경, 토스 번들·업로드·배포 미실행. 실제 PWA 설치·토스 기기 확인 대기. 아래 영어 10문제 유지 기록은 이번 변경 전 상태.
- 후속 검증: `node tmp/check-seven-browser.mjs` 전체 통과(전용 CDP 9236). 영어 7문제 완주·사슬·별 적립·기존 완주 기록 승급, 한자 7문제 회귀·오프라인·캐시 복구·갱신 검사 통과.

## 한자 한 이음 7문제 적용 (2026-10-30)

- 요청: 한자 학습의 한 이음을 10문제에서 7문제로 변경하고 변경 대상 안내.
- 변경: `packages/shared/src/index.ts`에 한자 전용 한도 7 추가. `apps/web/src/App.tsx`, `LearningMilestones.tsx`, `apps/toss/src/App.tsx`의 종료·진행·안내·완주 표시·별 적립·토스 축하 효과를 한자 7/영어 10으로 분리. 7번째 한자 카드에 금색 완성 강조. 시작 성어 제외·기존 완주 횟수와 별 보존. 관련 테스트·브라우저 검사·README·요구사항·AGENTS 갱신.
- 검증: `pnpm.cmd typecheck` 통과, `pnpm.cmd test` 20개 통과, `pnpm.cmd --filter @idioms/web build`와 `pnpm.cmd --filter @idioms/toss build` 통과(기존 대용량 청크 경고). `node tmp/check-seven-celebration.mjs` 통과: 기존 축하 검사에서 전용 CDP 포트만 9236으로 변경, 한자 7/영어 10 완주·조기/오답 미재생·화면 전환·재시작 확인. `git diff --check` 통과.
- 적용/미검증: 로컬 변경. 토스 번들 생성·업로드·배포 미실행. 실제 PWA 설치·토스 기기 확인 대기. 아래 이전 10문제 관련 기록은 이번 변경 전 상태.
- 후속 검증: `node tmp/check-seven-browser.mjs` 통과(기존 PWA 브라우저 검사에서 전용 CDP 포트만 9236 사용). 한자 7문제 종료·추가 제출 차단·7단계 사슬·별 적립, 영어 10문제 유지·별 승급·오프라인·갱신·캐시 복구 등 전체 검사 통과.

## 토스 영어 카드 단어·예문 읽기 분리 (2026-10-30)

- 요청: 단어 옆 헤드폰은 단어만, 해석 보기 옆 헤드폰은 예문만 재생. 별도 요청 없이 토스 번들 생성 금지.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에 단어 전용 헤드폰과 정지를 추가하고 예문 듣기·느리게의 입력을 예문으로 분리. `AGENTS.md`, `docs/requirements.md`에 번들 생성 기준과 동작 기록. PWA·단어장 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(타입 검사 포함), 기존 대용량 청크 경고. `git diff --check` 통과.
- 적용/미검증: 로컬 변경. 토스 번들·업로드·배포 미실행. 실제 기기 음성·화면 확인 대기.

## 토스 영어 단계 번호·안내 색상과 간격 통일 (2026-10-30)

- 요청/승인: 앞서 한자에 맞춘 03 번호·문구 색상과 숫자 뒤 간격을 영어 학습에도 적용.
- 변경: `apps/toss/src/App.tsx`, `styles.css`의 03 안내 구조와 색상·간격을 한자와 영어에 동일 적용. 후보 미선택 때만 표시하는 기존 동작 유지. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과. `node tmp/check-toss-step-spacing.mjs english` 및 `node tmp/check-toss-step-color.mjs english` 통과(전용 Chromium, 320/390/844px 간격과 색상 확인). 같은 두 명령에서 `english` 없이 한자 회귀 검사도 통과. `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 통과, deploymentId `01a18aec-3c86-79ce-927d-75923152747d`. `git diff --check` 통과. 기존 대용량 청크 경고 유지.
- 적용/미검증: 로컬 변경 및 번들 생성, 실제 토스 기기 확인 대기. 업로드·배포 미실행. 이전 번들 식별자는 이번 생성 전 상태.

## 토스 한자 단계 번호·안내 간격 통일 (2026-10-30)

- 요청: 01·02·03 숫자와 한글 안내 사이 간격 차이 수정.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 한자 후보 미선택 03 문구에 01·02와 동일한 6px 추가 여백 적용. 영어·PWA는 변경하지 않음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과. 전용 Chromium에서 `node tmp/check-toss-step-spacing.mjs` 통과(320·390·844px에서 세 간격 모두 약 10.2px). `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 통과, deploymentId `01a18aeb-8e85-7415-a839-c0b398ebbedf`. `git diff --check` 통과. 기존 대용량 청크 경고 유지.
- 적용/미검증: 로컬 변경 및 번들 생성만 수행. 실제 토스 기기 확인 대기, 업로드·배포 미실행. 아래 이전 번들 식별자는 이번 생성 전 상태.

## 토스 한자 02·03 안내 색상 통일 (2026-10-30)

- 요청: 한자 학습 화면의 02와 03 안내 색상이 달라 일치시키기.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 한자 후보 미선택 03 번호는 02 번호와 같은 `#568667`, 안내 문구는 02 문구와 같은 `#243a36` 적용. 영어·PWA는 변경하지 않음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과, `node tmp/check-toss-step-color.mjs` 통과(전용 Chromium 390px, 02/03 번호·문구 각각 계산된 색상 일치). 최초 검사에서 03 문구가 다른 색을 상속하는 것을 확인해 수정 후 통과. `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 통과, deploymentId `01a18aea-3f86-7117-b09d-becc552d8108`. `git diff --check` 통과. 기존 대용량 청크 경고 유지.
- 적용/미검증: 로컬 변경과 번들 생성만 수행. 실제 토스 기기 확인 대기, 업로드·배포 미실행. 앞선 번들 식별자는 이번 생성 전 상태.

## 한자별 정보 보류 및 TTS 유지 (2026-10-30)

- 사용자 요청: 영어 TTS는 적용하고 개별 한자 정보·획순 기능은 보류하여 PWA·토스 배포본에서 제외.
- 변경: 양 앱 한자 카드의 팝업 연결·스타일·정적 자산·서비스워커 관련 설정 제거. `data/hanja-research/deferred-app/`에 기존 컴포넌트·스타일·SVG·고지·시험 실행 도구를 이동해 보존. 기존 조사 자료와 독립 시제품 보존. 퀴즈 현재 카드·단어장의 영어 TTS 및 단어 뒤 0.4초 쉼 유지. 앱 README·요구사항에 현재 상태 반영.
- 검증: `pnpm.cmd typecheck` 통과, `pnpm.cmd test` 20개 통과, `pnpm.cmd --filter @idioms/web build` 통과, `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 통과(최종 deploymentId `01a18ae7-ca58-7455-b6d2-1662393bf6b7`, `apps/toss/modu-ieum.ait` 833,907바이트). 양쪽 `dist`의 한자 팝업·획순 자산 및 `.ait` 내 `hanja-pilot` 부재 검사 통과. 전용 Chromium 프로덕션 preview에서 `node tmp/check-release-tts.mjs` 통과: 양 앱 한자 팝업 부재, 영어 카드/단어장 TTS 모의 재생의 단어→예문 순서·400ms 이상 간격·느리게 0.75배 확인. `git diff --check` 통과. 기존 대용량 청크 경고 유지, lint 명령 없음.
- 적용/미검증: 로컬 빌드와 번들만 생성, 업로드·배포 미실행. 실제 음성 청취·토스 WebView·설치 PWA의 업데이트/기기 검증 대기. 아래 한자 팝업 연결·테스트 기록은 이번 보류 전 상태.

## 羲暉朗曜 카드 즉시 확인용 로컬 주소 (2026-10-30)

- 요청/문제: 네 글자가 포함된 성어가 무작위로 나와 사용자가 실제 앱에서 테스트하기 어려움.
- 변경: `scripts/preview-hanja-pilot.mjs`로 기존 Web·토스 프로덕션 빌드를 각각 별도 로컬 주소 4195/4196에 제공하고, 해당 테스트 주소에서만 한자 학습 이력 읽기를 조정해 羲暉朗曜가 처음 등장하도록 설정. 실제 앱 소스·일반 주소의 저장 기록은 변경하지 않음. Web README에 실행 방법 추가. 테스트 주소는 오프라인 검증용이 아닌 일회용 독립 환경.
- 검증: `node scripts/preview-hanja-pilot.mjs` 실행, 전용 Chromium에서 `node tmp/check-hanja-preview-entry.mjs` 통과(PWA·토스 화면 각각 첫 카드 羲暉朗曜, 羲 팝업 열기, 새로고침 후 재등장). `git diff --check` 통과. 앱 코드 수정이 없어 빌드 재실행하지 않음.
- 미검증/적용: 로컬 테스트 주소만 제공. 토스 화면은 일반 브라우저 미리보기이며 실제 토스 앱이 아님. 사용자 화면 확인·실기기·업로드·배포 대기.
- 후속 사용자 확인: 사용자가 제공한 로컬 미리보기 화면이 잘 보인다고 보고. 어느 플랫폼 화면을 확인했는지와 개별 기능·실제 기기는 특정하지 않았으므로 그 범위는 확인 대기로 유지.

## 한자 카드 4자 정보 팝업 연결 (2026-10-30)

- 요청: 사용자가 확인한 羲暉朗曜 네 글자의 시제품을 PWA·토스 실제 한자 퀴즈 현재 카드에 연결. 다른 글자는 준비 중 안내.
- 변경: 각 앱 전용 `HanjaCardHeading.tsx`·스타일·로컬 SVG 및 출처/라이선스 고지 추가. 각 한자 클릭, 훈음·부수 훈음·총획·참고 획순, 재생·일시정지·다시 보기, 닫기·Escape·화면 전환 정리 지원. 羲 중국·暉 일본·朗/曜 한국 후보이며 한국 학습 기준 독립 대조 미완료 표시. `apps/web/pwa.ts`에 SVG/고지 및 `index.html` 캐시·파일 목록 해시 반영, 캐시 자산 처리 우선. README·요구사항 갱신.
- 검증: `pnpm.cmd typecheck` 통과, `pnpm.cmd test` 20개 통과, `pnpm.cmd --filter @idioms/web build` 통과, `$env:TOSS_APP_NAME='modu-ieum'; pnpm.cmd --filter @idioms/toss bundle` 통과(최종 deploymentId `01a18ada-27e4-78f9-8c71-9bd5dd15e7c9`, `apps/toss/modu-ieum.ait` 864,016바이트). 로컬 전용 Chromium 프로덕션 preview에서 `node tmp/check-hanja-apps.mjs` 최종 통과: 양 앱 320/390/844px, 4자 정보·재생 제어, 미지원 글자, PWA 화면 이동·캐시 설치 후 오프라인 새로고침 및 팝업. 토스 `.ait` 내부 획순·고지 파일 확인. `git diff --check` 통과. 기존 대용량 청크 경고 유지, lint 명령 없음.
- 후속 수정: 초기 브라우저 검사에서 SVG object 오프라인 로딩 실패 확인. 신뢰 가능한 로컬 원본 SVG를 앱 JS에 포함하도록 변경하고 PWA index.html 캐시를 추가한 뒤 최종 검사 통과. 최초 테스트의 팝업 close 이벤트 대기 부족을 보완했고, 이후 오프라인 로딩 실패를 수정해 재검사했다. 서비스 worker 버전 교체·과거 설치 PWA 업데이트 절차는 이번에 별도 실기기 검증하지 않음.
- 적용/남은 작업: 로컬 코드·번들만 생성, 업로드·배포 미실행. 실제 토스 WebView의 dialog·SVG 재생·상단바/뒤로가기, 설치된 iPhone PWA·기기별 화면·오프라인 확인 대기. 朗 10/11획 기준 차이와 지역별 획순 독립 검수, 제3자 데이터의 실제 배포 조건 최종 확인 필요. 지원은 네 글자에 한정.

## 朗 획순 사용자 비교 확인 (2026-10-30)

- 사용자 확인: 사용자가 朗의 시제품 획순이 참고 화면과 같다고 보고. 앞서 11획 확인도 별도로 보고했다. 참고 페이지와 시제품은 AnimCJK 계열이므로 독립 출처나 한국 공인 기준 검증으로 확대하지 않음.
- 시제품 네 글자 확인 현황: 羲는 사용자가 획순이 맞아 보인다고 보고, 暉는 사용자가 제공한 1~13 시작 번호와 시제품 시작 순서를 Codex가 육안 대조(전체 방향은 미확인), 朗·曜는 사용자가 참고 화면과 시제품 순서가 일치한다고 보고. 각 확인 범위를 구분하고 전체 한자로 확대하지 않음.
- 검증/미완료: `git diff --check` 통과. 앱·데이터·시제품 변경 없음. 朗 Unicode 10획과 사전 11획 차이의 원인, 暉 전체 방향, 획순 독립 기준·실제 플랫폼 검증 대기.

## 曜 획순 사용자 비교 확인 (2026-10-30)

- 사용자 확인: 사용자가 한국어 학습 참고 페이지의 曜 획순과 시제품 획순이 일치한다고 보고. 참고 페이지와 시제품은 AnimCJK 계열이므로 독립 출처나 한국 공인 기준의 검증으로 확대하지 않음.
- 변경/검증: 이번 사용자 보고를 진행 기록에 추가. `git diff --check` 통과. 앱·데이터·시제품 변경 없음.
- 남은 작업: 사용자 기기·브라우저 종류는 미확인. 朗은 사용자가 11획을 확인했으나 획순 전체 일치 여부는 명시적으로 보고하지 않음. 한국 학습 자료와 획순 독립 대조·실제 플랫폼 검증 대기.

## 朗 11획 사용자 확인 및 시제품 반영 (2026-10-30)

- 사용자 확인/요청: 사용자가 朗의 11획이 맞다고 보고. 획수 확인으로 기록하며 획순 전체 확인으로 확대 해석하지 않음.
- 변경: `data/hanja-research/pilot/svg-local/card-pilot.html`에 `11획 (한국어기초사전 기준)` 표시. 사전 원문 `https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=41252`의 11획 및 시제품 11경로와 부합. 기존 Unicode 10획과의 차이 원인은 미해결로 유지.
- 검증: `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px, 朗 총획 표기·재생 제어 포함), `git diff --check` 통과.
- 적용/미검증: 독립 시제품만 변경. 실제 PWA·토스 앱·기기·오프라인·배포 미실행. 아래 기존 朗 총획 준비 중 기록은 이 변경 전 상태.

## 사용자 획순 확인 자료 준비 (2026-10-30)

- 요청: 확인할 자료를 하나씩 제공하면 사용자가 획순을 확인하며 진행.
- 준비: 朗 참고 자료 `https://hanja.wordrow.kr/한자/朗/`와 기존 `svg-local/card-pilot.html` 선정. 참고 페이지는 총획 11과 한국어용 AnimCJK 영상 출처를 명시하므로 시제품과 원천이 겹칠 수 있어 독립적 근거로 간주하지 않는다.
- 검증/미완료: 참고 페이지 원문 직접 열람. 사용자 朗 획순 확인 대기, 10/11획 차이의 기준·원인 미해결. 앱 코드·데이터 변경, 기기 검사·배포 미실행. `git diff --check` 통과.

## 暉 획순 사용자 참고 화면 대조 (2026-10-30)

- 요청: 사용자가 暉의 1~13획 시작점이 표시된 화면을 제공해 시제품과 비교.
- 확인: 시제품 일본 SVG `26249-ja.svg`의 각 `clip-path` 중심선 시작 좌표와 사용자 화면을 육안 대조. 왼쪽 日 1~4, 오른쪽 상단 5~7·중앙 8~11·하단 가로 12·마지막 세로 13의 시작 위치와 순서가 부합. 각 획 전체 방향 및 한국 공인 기준 일치는 정지 화면만으로 확정하지 않음.
- 검증: SVG 13개 경로·지연 순서 확인 및 화면 대조, `git diff --check` 통과. 참고 MP4 다운로드·프레임 추출은 시작했으나 사용자 입력으로 이전 작업이 중단되어 영상 획별 방향 전체 비교 미완료. 임시 영상은 `tmp/`에만 보관.
- 미검증/적용: 출처 계보가 겹칠 가능성으로 독립 검증 아님. 한국 기준 대조·실기기·앱 연결·배포 미실행, 시제품 동작 변경 없음.

## 暉 획순 근거와 朗 획수 추가 확인 (2026-10-30)

- 요청/사용자 확인: 사용자가 暉 시제품이 잘 보인다고 보고했으나 획순 정확성은 모른다고 명시. 다음 단계 근거 확인.
- 변경: `data/hanja-research/pilot/hanja-verification-next.md`에 참고 자료·기원·확인 범위·남은 검수 기록. 시제품·앱 데이터·검수 판정 변경 없음.
- 확인: WORDROW 暉 학습 페이지는 참고용 13획 영상과 Make Me a Hanzi 출처를 표시하나 각 획 직접 대조 미실행, AnimCJK도 해당 원천 계보를 명시해 독립 검증으로 취급하지 않음. 한국민족문화대백과사전은 朗 총획 11로 표시, 한국어기초사전 11·Unicode 10과의 기준 차이는 미해결. 사이트 간 데이터 독립성 미확인.
- 검증: 관련 웹 원문·로컬 AnimCJK 출처 고지 확인, `git diff --check` 통과. 글자별 획 대조·앱 빌드·실기기·배포 미실행. 朗 총획 및 暉 한국 기준 획순은 계속 미확정.

## 暉 획순 참고 후보 시제품 연결 (2026-10-30)

- 사용자 확인/요청: 羲 시제품 획순이 맞는 것 같다는 사용자 보고 후 다음 단계 진행. 사용자의 羲 확인과 暉의 미확인 상태를 구분한다.
- 변경: `data/hanja-research/pilot/svg-local/card-pilot.html`에 일본 폴더 暉 SVG를 참고 후보로 연결. `26249-ja.svg` 원본 그대로 복사해 해시 확인, 일본 자료·한국 학습 기준 대조 대기 표시. 재생·일시정지·다시 보기와 기존 APL 고지 적용.
- 검증: `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px, 暉 SVG 13경로·출처 표시·재생 제어 및 네 글자 팝업). 원본·복사본 SHA-256 일치, `git diff --check` 통과.
- 미검증/적용: 暉 획순의 사용자 확인 및 한국 학습 자료와 획별 대조 대기. 羲는 사용자 의견일 뿐 공식 검증 아님. 로컬 시제품만 변경, 실제 앱 연결·앱 빌드·실기기·업로드·배포 미실행.

## 羲 획순 후보 시제품 연결 (2026-10-30)

- 사용자 확인/요청: 사용자가 지역별 비교에서 羲의 중국 자료 획순이 맞아 보인다고 보고하고 다음 단계 진행 요청. 공식 한국 기준 검증이 아닌 사용자 의견으로 기록.
- 변경: `data/hanja-research/pilot/svg-local/card-pilot.html`에 사용자가 선택한 중국 폴더 羲 SVG를 시제품 우선 후보로 연결. 원본 그대로 `32690-zhhans.svg` 복사·해시 확인, 중국 출처·한국 기준 대조 대기 표시. 기존 APL 고지·재생/일시정지/다시 보기 유지. 暉 획순은 준비 중 유지.
- 검증: `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px, 羲 16획 SVG 로드·지역 표시·재생 제어 포함). SHA-256 원본과 일치, `git diff --check` 통과.
- 미검증/적용: 독립 시제품만 변경. 한국 학습 자료와 획별 공식 대조·사용자 재확인·오프라인 설치·실제 토스 WebView·앱 번들 조건 미검증. 앱 빌드·업로드·배포 미실행.

## 羲·暉 지역별 획순 후보 비교 (2026-10-30)

- 요청: 다음 단계로 검토가 필요한 자료 분류 및 羲·暉 획순 후보 확인.
- 변경: `data/hanja-research/pilot/svg-regional-comparison/`에 고정 버전 AnimCJK 일본 暉·羲, 중국 간체 羲의 원본 SVG 3개·해시·구조 결과·독립 비교 화면 추가. 한국식이라고 표시하거나 앱에 연결하지 않음.
- 검증: 원본 다운로드는 샌드박스 실패 후 네트워크 승인으로 성공. Python XML·해시·획 경로 수·지연 순서 확인: 暉 일본 13, 羲 일본 16, 羲 중국 16. 羲 두 지역의 경로 문자열은 달라 추가 대조 필요. `node scripts/check-hanja-regional-preview.mjs` 통과(3개 로딩·첫 획 진행, 전체 재생·기기는 미검사). `git diff --check` 통과.
- 미해결: 한국 교육용 획별 방향·순서 대조, 두 지역 차이의 원인, 朗 10/11획, 훈음 누락·앱 배포 이용 조건. 실제 PWA·토스 앱 연결·빌드·배포 미실행.

## 한자 훈음·부수·획수 후보 비교와 시제품 보완 (2026-10-30)

- 요청: 훈음 미발견 44자 비교, 부수 번호 문자·훈음 후보 매핑, 확인된 총획 충돌 추출, 羲暉朗曜 시제품 보완.
- 변경: Unicode 17 `CJKRadicals-17.0.0.txt` 원본 및 `scripts/compare-hanja-candidates.py`, 후보 비교 JSON 3종 생성. 원문 코드포인트를 보존하고 NFKC값은 별도 비교 단서로만 기록. `card-pilot.html`에 羲·暉의 훈음·부수·총획과 원문 링크 추가, 미확인 획순 및 朗 총획은 준비 중 유지.
- 결과: 훈음 미발견 44자 중 38자는 단서 글자의 libhangul 설명 후보가 있음, 6자는 단서 없음. 1,566자 Unicode 부수 분류 전부 문자 후보와 연결, 1,562자에 부수 글자의 설명 후보 존재(모두 미검수). 기존 10자 사전 보고와 Unicode 비교는 9개 수치 일치·朗 1개 차이이며 전수 검증 아님. 羲/暉 부수·획수는 한국민족문화대백과사전 항목 대조, 훈음은 libhangul 원본 사용.
- 검증: `python scripts/compare-hanja-candidates.py` 통과(학습 데이터·Unicode·libhangul 해시 확인). `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px 및 4자 표기·팝업·재생 제어). `git diff --check` 통과. Unicode 데이터 네트워크는 샌드박스 실패 후 권한 승인 다운로드.
- 미검증/적용: 후보 전체의 한국식 훈음·부수·획수는 미검수, 朗 획수 차이·羲/暉 획순·앱 데이터 라이선스 확인 대기. 기존 10자 GPT 사전값 중 다수는 이번에 독립 재열람하지 않음. 로컬 시제품만 변경, PWA·토스 앱 빌드·실기기·배포 미실행.

## GPT 일괄 한자 출처 조사 인수와 사전 다운로드 확인 (2026-10-30)

- 요청: GPT 웹 일괄 대조 출처 조사 결과 인수·검토.
- 변경: `data/hanja-research/pilot/gpt-bulk-sources-review.md`에 제출 결과와 기존 로컬 검증 대조, 공식 사전 전체 다운로드 추가 확인 기록. `scripts/inspect-krdict-dump.py` 및 필드명 검사 결과 JSON 추가. 앱·학습 데이터·GPT 제출 원본 수정 없음.
- 결과: 한국어 한자별 훈음·부수·총획을 일괄 확정할 새 자료는 미확보. GPT가 미확인한 국립국어원 공식 전체 JSON 다운로드 화면을 찾고 2026-10-19 ZIP 84,498,237바이트를 `tmp/krdict-full-json-202610.zip`에 확보, SHA-256 `c8f9ffbf7e9be1f1ec86fa29e4160a75eee8044fc081c27788dadf3ceb66d34e`. 11개 JSON의 att 이름 스캔에서 origin 등 확인, 부수·총획 관련 명시적 필드명은 미발견(전체 내용/스키마 부재 확정 아님). 첫 JSON만 별도 파싱. Unicode 17 공식 확정 규격 확인.
- 검증: `python scripts/inspect-krdict-dump.py` 통과, 파일 해시·11개 압축 내부 순차 읽기 및 출력 기록. 공식 API 문서·다운로드 페이지·Unicode 자료 직접 확인. 네트워크 샌드박스 실패 후 승인해 페이지 확인·공개 파일 다운로드. `git diff --check` 통과.
- 미검증/남은 작업: 사전 전체의 모든 JSON 구조·한자별 매칭·API 실제 호출·한국식 부수명·총획·朗 획수 충돌 미해결. API 키 발급 여부는 아직 결정하지 않음. 앱 빌드·실기기·배포 미실행.

## 한자 시제품 부수 훈음 표시 (2026-10-30)

- 요청/사용자 확인: 사용자가 朗·曜 시제품 재생 동작 확인을 보고하고 부수에도 훈음 표시 요청. 실제 토스·PWA 기기 검증과 구분.
- 변경: `data/hanja-research/pilot/svg-local/card-pilot.html`에 朗의 `月 (달 월)`, 曜의 `日 (날 일)` 표시 및 부수 훈음 출처 추가. `scripts/check-hanja-card-pilot.mjs`에 두 표시 검증 추가. 다른 미확인 글자와 朗 획수는 준비 중 유지.
- 검증: 국립국어원 한국어기초사전 일월·요일 원어 月·日 훈음 직접 확인. 로컬 전용 Chromium과 서버에서 `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px, 부수 표기 포함). `git diff --check` 통과.
- 적용/미검증: 독립 시제품에만 반영. PWA·토스 앱 연결·실제 기기·획순 기준 대조·배포 미실행.

## 한자 카드 팝업 시제품 (2026-10-30)

- 요청: `羲暉朗曜` 네 글자 팝업 시제품과 일괄 대조 출처 조사를 준비.
- 변경: `data/hanja-research/pilot/svg-local/card-pilot.html`에 카드별 글자 클릭·대화상자·정보 준비 중·획순 참고 애니메이션·재생/일시정지/다시 보기·출처 및 라이선스 고지 구현. 사전에서 확인된 曜·朗 훈음과 부수 및 曜 총획만 사용, 朗 총획은 준비 중. 획순 한국 기준 대조 전임을 표시. `source-analysis/gpt-bulk-source-prompt.md`에 GPT 웹용 일괄 자료 조사 지시 작성.
- 검증: 로컬 서버·전용 Chromium에서 `node scripts/check-hanja-card-pilot.mjs` 통과(320·390·844px, 4자 팝업, 미확인 표시, 획순 제어, 닫기·Escape·포커스 복귀). 첫 두 테스트는 비동기 close/포커스 대기 누락으로 실패, 테스트 수정 후 통과. `git diff --check` 통과. 앱 빌드는 실행하지 않음(별도 시제품만 변경).
- 미검증/적용: 로컬 조사 폴더에만 시제품 구현. 학습 앱·PWA·토스에 연결하지 않았으며 실제 기기·오프라인 설치·한국 획순 표준·앱용 라이선스 적용 범위 확인 대기. GPT 웹 조사는 지시 준비만 수행, 결과 대기. 업로드·배포 미실행.

## GPT 48자 우선 검수 결과 인수 (2026-10-30)

- 요청: 사용자가 `data/hanja-research/pilot/gpt-priority/`에 제공한 검수 결과 확인.
- 변경: `data/hanja-research/pilot/gpt-priority-review.md`에 검증 범위·제안값·한계·다음 작업 기록. 원본 조사 결과·앱·학습 데이터 수정 없음.
- 검증: 로컬 Python JSON 파싱, 입력과 결과 48자·중복·코드포인트·기존 후보/문맥 일치, sourceIds 존재, 결과의 학습 JSON SHA-256 실제 파일 대조 통과. 결과가 입력의 occurrences·animcjkFolders를 보존하지 않는 점 확인. 국립국어원 朗·曜의 한자 원문 및 한국어기초사전 저작권 정책 직접 열람, 제안값과 일치 확인. `git diff --check` 통과.
- 결과/미검증: 개별 원문 근거가 있는 제안은 朗·曜 2자뿐. 나머지 46자 훈음·부수·총획 미확인, 朗 총획 10/11 차이의 원인 미해결, 부수명 48자 미확인. 별도 획순 검증·앱 번들 조건·기기 검사는 미실행. 앱 빌드·배포 미실행.

## 한자 부수·획수 후보와 우선 검수 분류 (2026-10-30)

- 요청: 미확인 한자 분류와 부수·획수 후보 확보 진행.
- 변경: `scripts/analyze-hanja-unihan.py`, `source-analysis/unihan-candidates.json`·`priority-review.json`·`gpt-review-prompt.md` 생성. Unicode Unihan 17.0.0 원본 해시·활성 자료 해시 확인 후 1,566자 원문·문맥·후보 저장. GPT 웹용 48자 검수 지시 준비.
- 결과: Unicode 부수 분류와 총획 후보 각 1,566자. libhangul 훈음 미발견 44자 중 38자는 NFKC 변화가 있어 참고 단서만 남김, 자동 치환 없음. 복수 독음 후보 129자. 羲暉朗曜와 미발견 44자 총 48자 우선 검수. 朗 Unicode 10획과 SVG 11경로는 충돌로 유지.
- 검증: 원본 다운로드 샌드박스 실패 후 네트워크 승인으로 성공, SHA-256 확인. `python scripts/analyze-hanja-unihan.py` 통과, 공식 Unicode 속성·라이선스 원문 확인. `git diff --check` 통과.
- 미검증/남은 작업: 한국 학습 기준·실제 훈음·부수명·획수·이체자·파일별 획순 대조는 미완료. 후보를 앱에 반영하지 않음. 앱 빌드·기기 검사·배포 미실행. GPT 웹 검수는 지시 준비만 했으며 실행되지 않음.

## 한자 정보 출처·획순 적용 범위 조사 (2026-10-30)

- 요청: 획순의 한국어 학습 자료 대조와 훈음·부수·총획 자료 확보 진행.
- 변경: `scripts/inventory-hanja-pilot.py`와 `data/hanja-research/pilot/source-analysis/` 조사 자료·원본·커밋·해시·미검수 목록 생성. 활성 915항목에서 정규화 없이 1,566자 추출. 최초 파일럿의 義는 사용자 이미지 실제 천자문 `羲暉朗曜`의 羲와 다른 글자였음을 발견해 기록(사용자 데이터 수정 없음).
- 결과: libhangul 단일 한자 설명 후보 1,522자·미발견 44자. AnimCJK 동일 코드포인트 파일 존재: 한국 411자·일본 1,501자·중국 번체 864자·간체 1,276자(지역 간 중복, 검수 완료가 아닌 파일명 대조). 天은 새김의 자체 작성 학습용 네 획 설명과 AnimCJK 경로 순서·방향 대조상 일치, 공인 기준 판정은 아님. 나머지 4자는 독립 획별 대조 미완료.
- 검증: `python scripts/inventory-hanja-pilot.py` 통과; 원본 해시·완전한 Git 트리·커밋 확인. `git diff --check` 통과. 파일 헤더 이용 조건 직접 확인. 외부 웹에서 새김 출처·자체 작성 天 자료와 Unicode 원문 확인. 최초 샌드박스 네트워크 실패 후 권한 승인으로 원본 확보.
- 미검증/다음: 후보 전체 정확성·대표 훈음·부수·총획 원본·朗 획수 충돌·앱 배포 조건·잔여 획순 대조 미완료. 한국용 파일은 411자이므로 전체 지원으로 표시할 수 없음. 앱 팝업 연결·앱 빌드·배포는 미실행.

## 한자 획순 SVG 5자 로컬 검증 (2026-10-30)

- 요청: 한국용 획순 후보 5자의 원본 확보·구조 검사·미리보기와 한국 학습용 대조 준비.
- 변경: `data/hanja-research/pilot/svg-local/`에 AnimCJK 커밋 `36d0007b05a22377392738f0fa2d0a067d03d788` 원본 SVG 5개·라이선스·해시·결과·미리보기·검사 문서 보관. `scripts/check-hanja-svg.py`, `scripts/check-hanja-svg-browser.mjs` 추가. 앱에는 미연결.
- 검증: 다운로드 최초 샌드박스 연결 실패, 네트워크 승인 후 성공. `python scripts/check-hanja-svg.py` XML·해시·경로 구조 등 5개 통과. 전용 로컬 서버/Chromium에서 `node scripts/check-hanja-svg-browser.mjs` 로딩·순차 진행·일시정지·재개 후 전체 획 완료 통과, 완료 화면 육안 확인. 초기 테스트는 프레임 대기 누락과 시간 제한 때문에 각 1회 실패 후 스크립트 수정해 통과. `git diff --check` 통과.
- 미검증/남은 작업: 한국 학습 기준과 개별 획순 대조·앱 번들 라이선스 조건·朗 획수 충돌·暉/朗 텍스트 재사용 권리·오프라인 재진입·기기 확인 미완료. 구조의 朗 11획은 한국 기준 확정 근거가 아님. 앱 빌드·배포 미실행.

## GPT 한자 조사 보완본 인수 검토 (2026-10-30)

- 요청: `data/hanja-research/pilot/gpt-followup/` 보완본 확인.
- 변경: `pilot/review.md` 상단에 보완본 결과·잔여 항목·다음 단계 기록. 제출 원본과 앱 데이터는 수정하지 않음.
- 검증: 로컬 Python JSON 파싱·같은 10자 포함·중복 없음·코드포인트 일치·sourceIds 문서 내 존재 통과. 최초본과 변경 필드 비교 및 문서 대조 수행. `git diff --check` 통과.
- 결과/미검증: 획순 검증 단계 분리 개선 확인. 朗 획수와 暉·朗 재사용 조건 미해결, SVG 첨부 없음·실제 재생 검증 0자. 외부 원문·라이선스 독립 확인 및 앱 빌드 미실행(앱 변경 없음). 반복 웹 조사 대신 로컬 SVG 소량 검증 권장. 다운로드·구현·배포 미실행.

## 영어 TTS 쉼 0.4초로 조정 (2026-10-30)

- 요청/변경: PWA·토스 `useExampleSpeech.ts`의 단어 종료 후 예문 대기를 600ms에서 400ms로 변경. 일반·느리게 듣기 모두 적용.
- 검증: `pnpm.cmd typecheck`, `git diff --check` 통과. 타이머 상수만 변경하여 빌드는 재실행하지 않음.
- 적용/미검증: 로컬 변경, 실제 기기 청취 확인 대기. 업로드·배포 미실행. 아래 0.6초 기록은 변경 전 상태.

## 영어 단어·예문 TTS 사이 쉼 추가 (2026-10-30)

- 요청: 단어와 예문 사이에 약간의 간격 추가.
- 변경: PWA·토스 `useExampleSpeech.ts`에서 단어와 예문을 별도 발화로 읽고, 단어 재생 종료 후 600ms 대기한 뒤 예문 재생. 일반·느리게 듣기 모두 적용. 정지·화면 전환 시 대기 타이머도 취소.
- 검증: `pnpm.cmd typecheck`, `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build`, `git diff --check` 통과. 기존 대용량 청크 경고 유지.
- 미검증/적용: 실제 기기 음성·쉼 체감 및 토스 WebView 재생 확인 대기. 로컬 변경만 수행, 업로드·배포 미실행. 이전 단일 발화 기록은 이 변경 전 상태.

## 영어 TTS 단어 먼저 읽기 (2026-10-30)

- 요청: 단어장·퀴즈의 듣기가 영어 단어를 먼저 읽고 예문을 이어 읽도록 변경.
- 변경: PWA `EnglishLearning.tsx`, 토스 `App.tsx`의 일반·느리게 듣기 모두 단어와 예문을 마침표로 구분한 한 발화로 전달. 앱별 `useExampleSpeech.ts` 오류 안내 및 버튼 접근성 이름을 단어·예문 읽기로 갱신. 기존 정지·화면/카드 변경 시 중단 유지.
- 검증: `pnpm.cmd typecheck`, `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과. 기존 대용량 청크 경고 유지. `git diff --check` 통과.
- 적용/미검증: 로컬 변경. 실제 기기 음성 청취·문장 사이 쉼 길이·토스 WebView 재생 확인 대기. 업로드·배포 미실행.

## 한자 정보 파일럿 조사 결과 비교 (2026-10-30)

- 요청: 사용자가 저장한 GPT·Gemini 동일 10자 조사 결과 인수·비교.
- 변경: `data/hanja-research/pilot/review.md`에 비교 결과·한계·GPT 웹 후속 지시 기록. 제출 원본·앱·학습 데이터 수정 없음.
- 검증: 로컬 Python으로 양쪽 JSON 파싱, 10자 포함·중복·코드포인트·출처 ID 존재 검사. Gemini의 黃 코드포인트 불일치 1건 발견(U+9EC4 → 실제 U+9EC3). GPT 10자 코드포인트 일치. 문서 대조로 Gemini 원문 미열람, GPT 획순 verified 5건이 파일 존재에 한정됨을 확인.
- 판단/남은 작업: GPT 제출본을 후속 조사 기반으로 추천, 앱 적용은 보류. 외부 원문·라이선스 독립 확인·SVG 실제 파싱/재생 미실행. 전체 재조사를 피하도록 미해결 항목 중심 후속 지시 준비. 앱 코드 변경이 없어 타입·빌드·기기 검사는 미실행.

## 영어 현재 카드 예문 듣기 추가 (2026-10-30)

- 요청: 현재 영어 카드의 해석 보기 옆에 헤드셋 아이콘과 단어장과 같은 듣기 기능 추가.
- 변경: PWA `EnglishLearning.tsx`와 토스 `App.tsx`, 각 앱 `styles.css`에 헤드셋 SVG·듣기·느리게(0.75배)·재생 중 정지/상태 표시 추가. 기존 앱별 TTS 훅 재사용, 현재 카드 변경 시 재생 중단, PWA 학습 화면에도 실패 안내 표시. 한자 화면 변경 없음.
- 검증: `pnpm.cmd typecheck`, `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build`, `git diff --check` 통과. 기존 대용량 청크 경고 유지.
- 적용/미검증: 로컬 변경. 실제 브라우저 시각 검사·음성 청취·iPhone PWA/토스 WebView 검증 대기. 기기 영어 음성에 따라 네트워크가 필요할 수 있음. 업로드·배포 미실행.

## Vercel PWA 변경 시에만 빌드하는 조건 추가 (2026-10-29)

- 요청: 토스 전용 수정 push에서 PWA 불필요 배포 방지.
- 변경: `vercel.json`에 `ignoreCommand` 연결, `scripts/ignore-vercel-build.mjs`에서 마지막 성공 배포와 현재 커밋의 파일 차이 검사. PWA·공유 패키지·데이터·빌드 설정은 빌드, 토스 전용·문서만 변경하면 건너뛰기. 첫 배포/비교 불가/Git 오류는 빌드 진행. 비교 시 rename 탐지를 꺼 삭제 전 경로도 확인. `docs/deploy-vercel.md`에 범위·환경변수·예외·수동 재배포 절차 기록. 앱 소스 변경 없음.
- 검증: `node --test scripts/ignore-vercel-build.test.mjs` 5개 최종 통과(분류·삭제/이동·오류·실제 Git/CLI 종료 코드). 첫 CLI 검사에서 테스트의 Windows 파일 URL 전달 오류 발견, 파일 경로 변환 후 통과. `git diff --check` 통과. 앱 빌드는 실행하지 않음(앱 코드 변경 없음). Vercel 공식 ignoreCommand/시스템 환경변수 문서 확인.
- 적용/남은 작업: 로컬 설정 완료. 도입 커밋 자체는 Vercel 설정 변경으로 빌드 대상이며 이후 토스/문서 전용 push는 비교 가능 시 건너뛰기. 사용자 커밋·push 후 Vercel 로그 및 시스템 환경변수 자동 노출 설정 확인 필요. 커밋·push·Vercel 운영 설정 변경·배포는 미실행.

## 토스 modu-ieum 업로드용 번들 생성 (2026-10-29)

- 요청/승인: 사용자가 기존 실행 명령의 `TOSS_APP_NAME=modu-ieum`을 제공해 최신 변경을 포함한 업로드용 파일 생성.
- 실행: PowerShell에서 `$env:TOSS_APP_NAME = 'modu-ieum'` 설정 후 `pnpm.cmd --filter @idioms/toss bundle` 통과(TypeScript·웹 빌드·ait build, 기존 대형 청크 경고). `apps/toss/modu-ieum.ait` 생성 확인, 833,523바이트. 패키지 버전 0.0.0, deploymentId `01a18738-b67c-7070-89f7-e3927bc93864`.
- 문서: 토스 README에 확정 appName·실제 번들 결과·파일 경로·테스트/공개 Origin 기록. 이전 appName 미확정·번들 미실행 기록은 이번 생성 전 상태. `git diff --check` 통과.
- 적용/남은 작업: 로컬 산출물만 생성. deploymentId는 로컬 빌드 식별자이며 업로드·배포 성공을 의미하지 않음. 사용자 콘솔 업로드→토스 기기에서 전면 광고/단어장 배너·키보드/레이아웃 확인→검토 요청·공개 출시 필요. 업로드·검토·출시 미실행.

## 토스 02 단계 안내를 후보 박스 위로 이동 (2026-10-29)

- 요청: 02 안내가 후보 박스 바깥 위에 표시되어야 함.
- 변경: `apps/toss/src/App.tsx`에서 한자·영어의 02 제목과 후보 수를 `.hints` 밖 위로 이동. 박스와 제목을 `aria-labelledby`로 연결하고 `styles.css`에서 제목 아래 여백 12px 적용. 글자 크기·후보 선택 동작 유지, PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·실기기 시각 검사는 미실행.
- 적용/남은 작업: 로컬 반영. 사용자 화면 확인 대기. 업로드·배포 미실행.

## 토스 후보 미선택 안내 복구 (2026-10-29)

- 요청: ‘03 후보를 먼저 선택해 주세요’는 한자·영어 모두 유지.
- 변경: `apps/toss/src/App.tsx`에서 후보 미선택 시에만 안내 표시, `styles.css`에서 15px·굵게 복구. 후보 선택 후 중복 제목 숨김·한자 26px·문제/입력 간격 유지. PWA 변경 없음. 앞선 중복 안내 제거 기록의 미선택 안내까지 제거한 상태를 수정함.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·실기기 확인 미실행.
- 적용/남은 작업: 로컬 반영. 사용자 화면 확인 대기. 업로드·배포 미실행.

## 토스 입력창 문제·답안 간격 확대 (2026-10-29)

- 요청: 선택 후보 문제 상자와 정답 입력란이 너무 가까운 문제 개선.
- 변경: `apps/toss/src/styles.css`에서 떠 있는 입력창의 `.input-row` 위쪽 여백을 10px에서 24px로 확대. 토스 한자·영어에 적용, PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·실제 토스 키보드 시각 확인은 미실행.
- 적용/남은 작업: 로컬 반영. 사용자 화면 확인 대기. 업로드·배포 미실행.

## 토스 정답 입력창 중복 안내 제거·한자 확대 (2026-10-29)

- 요청: 입력창의 ‘03 선택한 후보…’ 줄 제거, 선택 후보 상자의 한자 확대.
- 변경: `apps/toss/src/App.tsx`에서 한자·영어 입력창의 중복 제목 제거, 입력에 직접 접근성 이름 제공. 닫기 버튼은 상자 오른쪽 위로 이동하고 겹침 방지 여백 확보. `styles.css`에서 선택 후보 한자를 모든 화면 너비에서 26px로 확대(기존 16~20px). 영어 후보 글자 크기·PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node tmp/check-toss-answer-layout.mjs` 최종 통과(프로덕션 preview·전용 Chromium: 320/390/844px, 중복 안내 없음·한자 26px·입력 접근성 이름·닫기 버튼 비중첩/동작). 최초 작은 화면 검사에서 기존 미디어 규칙 우선 적용 확인, 선택자 보완 후 재검사 통과. `git diff --check` 통과.
- 적용/남은 작업: 로컬 반영. 실제 토스 키보드·긴 한자 표기 확인 대기. 업로드·배포 미실행. 이전 단계 안내 03의 15px 기록은 이번 제거 전 상태.

## 토스 후보 목록 순번 숨김 (2026-10-29)

- 요청: 첨부 후보 항목 앞의 ‘01’ 같은 사용자에게 불필요한 순번 제거.
- 변경: `apps/toss/src/App.tsx`에서 한자·영어 후보의 순번 요소 제거. 선택 버튼·한자/영어 글자 수·동의어·뜻은 유지. 단계 안내 01/02/03과 PWA는 변경하지 않음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·토스 기기 시각 검사는 미실행.
- 적용/남은 작업: 로컬 반영. 사용자 화면 확인 대기. 업로드·배포 미실행.

## 토스 영어 현재 단어 한 줄 자동 축소 (2026-10-29)

- 요청: 영어 현재 카드의 긴 단어가 줄바꿈되지 않도록 크기 축소(사용자 안내 최대 12글자).
- 변경: `apps/toss/src/EnglishWordHeading.tsx`에서 실제 텍스트/카드 너비를 측정해 넘칠 때만 글자 축소. 글자 변경·화면 너비 변경·폰트 준비·숨김 화면 복귀 시 재계산하고 구독 정리. 폰트 반올림에 대비해 축소 후 재측정. `App.tsx`의 영어 현재 단어에 연결하고 `styles.css`에서 한 줄·자간 0 설정. 글자 수 제한/데이터 제외 없음. 한자·PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node tmp/check-toss-word-heading.mjs` 최종 통과(전용 Chromium·프로덕션 preview: 320/360/390/540/844/1280px, CATTLE·12글자 CONVERSATION·폭이 넓은 W 12개, 넘침/줄바꿈 없음·한자 크기 유지). 최초 검사에서 W 12개 축소 후 넘침 발견, 반복 재측정 보완 후 통과. 검사 문자열은 테스트 탭 DOM에만 주입. `git diff --check` 통과.
- 적용/남은 작업: 로컬 반영. 토스 기기 폰트·화면 회전 확인 대기. 업로드·배포 미실행.

## 토스 학습 단계 안내 글자 크기 통일 (2026-10-29)

- 요청: 한자 03 안내를 15px로 변경하고 영어 학습의 단계 안내 크기도 확인.
- 변경/확인: `apps/toss/src/styles.css`의 `.answer-heading label`을 13px에서 15px로 변경. `App.tsx`에서 한자·영어 모두 동일한 01/02/03 클래스와 CSS를 사용하며 별도 크기 재정의가 없는 것을 확인해 양쪽 모두 15px로 통일. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·실기기 시각 검사는 미실행.
- 적용/남은 작업: 로컬 반영. 작은 화면·후보 선택 후 긴 안내의 줄바꿈은 사용자 기기 확인 대기. 업로드·배포 미실행.

## 토스 한자·영어 단어장 배너 유지 (2026-10-29)

- 요청: 한자·영어 학습의 단어장에는 하단 배너 유지. 바로 아래 전면 광고 작업의 ‘단어장 포함 배너 제거’는 이번 수정 전 상태다.
- 변경: `apps/toss/src/App.tsx`에서 학습별 퀴즈/단어장 탭 상태를 부모가 관리해 홈·활성 단어장에만 배너 표시. 두 학습 간 이동 시 탭 유지, 퀴즈 배너 제외·새 이음 전면 광고 흐름 유지. 토스 README·요구사항·배너 회귀 검사 갱신. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-banner.mjs` 통과(프로덕션 preview·모의 SDK: 홈/한자/영어 단어장 배너·퀴즈 제외·탭 유지·검색 포커스 숨김·배치/실패 처리). `git diff --check` 통과.
- 적용/남은 작업: 로컬 반영. 실제 광고 송출·키보드·토스 기기 확인 대기. 업로드·배포 미실행.

## 토스 새 이음 전면 광고·학습 배너 제거 (2026-10-29)

- 요청/승인: 한자·영어 ‘새 이음 시작하기’에 사용자 제공 전면형 그룹 `ait.v2.live.d71009b2ef5a4d21` 연결, 두 학습 화면 배너 제거·홈 배너 유지.
- 변경: `apps/toss/src/interstitial.ts`·`useInterstitial.ts`에서 SDK 3.9.0 사전 로드/표시/해제, 미지원·미준비·광고 없음·실패 시 학습 계속, 8초 로드/표시 시작 응답 제한, 표시 후 닫기 대기·중복 클릭·늦은 콜백 차단. `App.tsx`에서 완주/후보 소진 재시작과 진행 중 재시작 확정에 연결. 진행 중 취소와 홈 학습 진입에는 광고 없음. 단어장 포함 한자·영어 배너 제거·홈 복귀 시 재부착. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node --test scripts/check-toss-interstitial.mjs` 5개 통과(닫기 후 1회 시작·중복 클릭·미지원/미준비/광고 없음/표시 실패·동기 콜백·화면 이동/늦은 콜백·무응답 제한). `node scripts/check-toss-banner.mjs` 통과(프로덕션 preview·모의 SDK, 홈 배너와 한자/영어 제거·배치·실패 처리). 브라우저 최초 실행은 CDP 9223 미기동으로 실패, 전용 헤드리스 Chrome 권한 승인 후 재실행 통과. `git diff --check` 통과.
- 근거/범위: 설치 SDK 타입·브리지 구현 확인. 공식 전면형 API 문서 URL은 웹 도구 접근 실패로 직접 대조하지 못함. 모의 단위/브라우저 검사는 실제 광고 송출 검증과 구분. 요구사항·토스 README 및 광고 검사 스크립트 갱신. 이전 2026-10-28 배너 기록의 전체 화면 적용은 이번 변경 전 상태.
- 적용/남은 작업: 로컬 구현·자동 검사 완료. 콘솔 전면형 그룹 유형 일치·실제 광고 송출/닫기·실패/취소·앱 복귀·반복 재시작·홈 배너 전환은 사용자 토스 기기 확인 대기. .ait 생성·업로드·배포·검토 요청·출시 미실행.


## 영어 후보 동의어 한 줄 가로 스크롤 (2026-10-28)

- 요청: 긴 영어 후보 텍스트를 줄바꿈 대신 가로 스크롤로 표시.
- 변경: PWA·토스의 `src/styles.css`에서 후보 동의어 영역에 한 줄 표시·가로 스크롤·축소 가능한 너비 적용. 선택 버튼·후보 번호·글자 수는 유지하고 동의어 영역만 좌우 스크롤. 뜻 본문은 기존 줄바꿈 유지.
- 검증: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·실기기 터치 스크롤 확인은 미실행.
- 적용/남은 작업: 로컬 반영. 실제 기기의 긴 동의어 좌우 스크롤 확인 대기. 업로드·배포 미실행.

## 후보·입력 글자 확대를 영어·PWA에 적용 (2026-10-28)

- 요청: 앞선 토스 한자 크기 변경을 영어와 PWA에도 적용 승인.
- 변경: 토스 영어 후보의 글자 수·동의어, 입력창 후보 요약·영어 입력을 이음 기록과 같은 기본20px·540px 이하18px·360px 이하16px로 확대. PWA는 한자 후보·입력창 제목의 한자와 영어 후보 글자 수·동의어·영어 입력을 해당 이음 기록 기준20px로 확대. 영어 정답은 기존처럼 후보 목록에 노출하지 않음. `apps/toss/src/styles.css`, `apps/web/src/styles.css`, `apps/web/src/App.tsx` 수정.
- 검증: `pnpm.cmd --filter @idioms/web build`, `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 브라우저·PWA 설치/갱신·실제 토스 기기 검사는 미실행.
- 적용/남은 작업: 로컬 반영. 작은 화면·키보드 열린 화면의 줄바꿈과 크기 확인 대기. 업로드·배포 미실행. 앞선 기록의 영어·PWA 제외는 이번 적용 전 상태.

## 토스 후보 목록·입력창 한자 크기 확대 (2026-10-28)

- 요청: 첨부 첫 화면의 이음 기록 한자 크기에 후보 목록과 선택 후보 입력창의 한자를 맞춤.
- 변경: `apps/toss/src/styles.css`의 한자 후보 제목·입력창 후보 요약을 이음 기록과 같은 기본20px·540px 이하18px·360px 이하16px로 설정. 입력창 후보 요약도 Batang/serif 서체 적용. 영어·PWA 변경 없음. 기존 사용자 변경 보존.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. CSS 반응형 규칙 대조 완료, 이번 브라우저·실기기 검사는 미실행.
- 적용/남은 작업: 로컬 반영. 실제 토스 기기에서 후보 목록·키보드 입력창의 크기와 줄바꿈 확인 대기. 업로드·배포 미실행.

## 십자낱말 프로젝트의 완주 색종이 효과 이식 (2026-10-28)

- 요청: `t-crossword-app`에 적용된 효과를 가져와 사용.
- 확인/변경: 원본 `apps/toss/src/components/CompletionConfetti.tsx`와 `styles.css`의72개 조각·세 발사 지점·색·크기·회전·상승/낙하 CSS를 현재 앱의 `CompletionCelebration.tsx`·`styles.css`에 독립 복사. 원본은 읽기만 수행, 타 프로젝트 source import·추가 의존성 없음. 타이머는 기존 부모가 소유하며4.5초로 일치. 기존 빛줄기 효과를 교체하고 하단 광고/메뉴 제외·클릭 통과·동작 줄이기·화면 이동/재시작 중단 유지. PWA 변경 없음, 요구사항·README 갱신.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(한자/영어 완주·72개·15/50/85% 발사·상승/낙하/소멸·완주 횟수·오답/중간 미발생·클릭 통과·하단 제외·동작 줄이기·자동 종료·재방문/재시작). 미리보기 프레임 직접 확인, `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-crossword-confetti.gif`, 실제 브라우저 애니메이션45회·100ms 간격 촬영. GIF만 반복. 이전 불꽃놀이 GIF는 교체 전 산출물.
- 적용/남은 작업: 로컬 반영. 실제 토스 기기 확인·.ait 생성·업로드 대기.

## 완주 효과를 사진 참고 빛줄기 불꽃놀이로 교체 (2026-10-28)

- 요청: 첨부 사진처럼 올라가 공중에서 여러 색으로 터지는 불꽃놀이로 변경.
- 변경: `CompletionCelebration.tsx`·`styles.css`의 이모지를 SVG 기반 일곱 발·252개 곡선 잔광으로 교체. 하단 중앙 상승 궤적·여러 위치에서 방사형 확산·아래로 휘는 긴 잔광·빛 번짐·서서히 소멸을 구현. 학습 화면은 약한 반투명 배경 아래 유지,9초 재생·하단 광고/메뉴 제외·동작 줄이기·클릭 통과·화면 이동 시 정리 유지. 사진 자체를 앱 자산으로 사용하지 않고 코드로 구현, 추가 의존성/API 없음. 요구사항·토스 README 갱신. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 최종 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 최종 통과(한자/영어 완주·7개 발사체/252개 잔광·상승 경로/잔광 소멸 및 기존 중간/오답 미발생·완주 횟수·클릭 통과·하단 제외·동작 줄이기·자동 종료·재방문/재시작). 최종 프레임 직접 확인, `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-fireworks.gif`, 실제 브라우저 SVG/CSS 애니메이션75회 촬영·390×844px·9000ms 확인. GIF만 반복. 앞선 이모지 GIF는 이전 산출물.
- 적용/남은 작업: 로컬 수정·미리보기 완료. 실제 토스 기기에서 잔광 성능 확인·.ait 생성·업로드 대기.

## 완주 이모지 최고점 이후 수직 낙하 (2026-10-28)

- 요청: 최고점에서 사라지지 않고 해당 가로 좌표를 유지하며 아래로 떨어진 뒤 사라지기.
- 변경: `styles.css`에서 애니메이션45%에 최고점 도달 후100%까지 동일 x좌표로 가속 낙하. 정점 이후 투명도1·크기/회전 유지, 효과 영역 하단 밖으로 내려가며 자연스럽게 사라짐. `CompletionCelebration.tsx` 개별 비행4~4.6초, `App.tsx` 전체9초 후 정리. 48개·중앙 발사·연한 색감·하단 광고/메뉴 제외 유지. 요구사항·토스 README 갱신.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(최고점/낙하 두 시점 x좌표 일치·y증가·투명도1·하단 이탈 검사 추가, 기존 한자/영어 완주 회귀 포함). 낙하 프레임 직접 확인. `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-hearts-fountain-fall.gif`, 실제 브라우저 애니메이션75회 촬영·390×844px·9000ms 검증. 반복은 GIF에만 적용, 이전 GIF는 수정 전 산출물.
- 적용/남은 작업: 로컬 수정·미리보기 완료. 실제 토스 기기 확인·.ait 생성·업로드 대기. PWA 변경 없음.

## 완주 이모지를 하단 중앙 분수 형태로 변경 (2026-10-28)

- 요청: 분수처럼 하단 중앙 한 곳에서 상단 여러 방향으로 뿌려지고 터지는 느낌.
- 변경: `CompletionCelebration.tsx`의 모든 출발점을 중앙50%로 통일, 높이를62~86vh로 조정. `styles.css`에서 초반은 중앙에 모여 상승하고 이후 부채꼴로 퍼지도록 중간 궤적 추가. 정점에서1.18배로 커졌다 작아지며 소멸. 48개·18~28px·연한 색감·7.2초 유지. 요구사항·토스 README 갱신. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(중앙 출발 검사 추가, 기존 한자/영어 완주·개수·크기·상승 방향·동작 줄이기·정리/재방문 회귀 포함). 촬영 중간 프레임 직접 확인, `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-hearts-fountain.gif`, 실제 브라우저 애니메이션60프레임 촬영·390×844px·7200ms 확인. GIF만 반복하며 이전 미리보기는 변경 전 산출물.
- 적용: 로컬 수정. .ait 생성·업로드·실제 토스 기기 확인 대기.

## 완주 축하 효과를 작은 이모지 상승 폭죽으로 조정 (2026-10-28)

- 요청: 이모지 축소·아래에서 위로 발사·연한 하트 눈·간격을 벌린 비행 느낌, 필요하면 5초 초과 허용.
- 변경: `CompletionCelebration.tsx`에서 48개를18~28px로 축소하고 12개씩 네 차례로 발사. 출발 위치/시점·목표 방향·높이·회전 분산. `styles.css` 상승→정점→약한 하강/소멸 궤적으로 변경하고 채도0.72·밝기1.12·약한 그림자로 부드러운 색감 적용(이모지 전체 색감에도 영향). `App.tsx` 정리 시점7.2초. 요구사항·토스 README 갱신. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(한자/영어 완주·48개·18~28px 크기·실제 transform의 위쪽 이동·기존 오답/완주 횟수/하단 제외/동작 줄이기/자동 종료/재방문/재시작 검사). 두 시점 프레임 직접 확인, `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-hearts-fireworks.gif`. 실제 브라우저 애니메이션60회 촬영·120ms 간격, 390×844px·총7200ms 확인(동일 프레임 병합). GIF만 반복, 앱은 완주 순간 한 번 재생. 앞선 낙하 GIF는 변경 전 산출물.
- 적용/남은 작업: 로컬 수정·미리보기 완료. 실제 토스 기기 성능/OS별 이모지 외형·.ait 생성·업로드 대기.

## 완주 축하 이모지 48개·5초 및 화사한 표현 (2026-10-28)

- 요청: 낙하 이모지를 48개로 늘려 5초간 재생하고 화사하게 조정한 뒤 미리보기 제공.
- 변경: `CompletionCelebration.tsx` 48개·낙하 지연/속도 조정(마지막 효과 4.9초 이내 종료), `App.tsx` 5초 후 정리. `styles.css` 밝기 1.12·채도 1.25·금빛 그림자 적용. 기기 기본 이모지를 CSS로 꾸미며 새 이미지/API 사용 없음. 요구사항·토스 README·회귀 검사 개수 갱신. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(한자/영어 10문제 완주·48개·중간/오답 미발생·완주 횟수·하단 제외·동작 줄이기·자동 종료·화면 이동/재시작). 중간 프레임 직접 확인. `git diff --check` 통과.
- 미리보기: `artifacts/toss-preview/completion-hearts-48.gif`. 실제 브라우저 CSS 애니메이션을 100ms 간격으로 50회 촬영 후 GIF 인코딩, 390×844px·총 5000ms 검증(동일 프레임은 인코더가 병합). 반복은 GIF 미리보기에만 적용. 이전 24개 미리보기는 변경 전 산출물.
- 적용/남은 작업: 로컬 반영. 실제 토스 기기 이모지 외형·성능 확인 및 .ait 생성/업로드 대기.

## 완주 축하 효과 움직이는 미리보기 (2026-10-28)

- 요청: 완주 축하 효과 미리보기.
- 산출물: `artifacts/toss-preview/completion-hearts.gif`. 로컬 프로덕션 preview에서 영어 10문제를 실제 입력해 완주한 후 브라우저의 실제 CSS 애니메이션을 120ms 간격으로 진행시켜 46프레임 촬영·GIF 인코딩. 반복 재생은 미리보기 파일에만 적용하며 앱은 완주 순간 한 번 재생을 유지.
- 검증: 촬영 스크립트 정상 종료, 390×844px 46프레임 확인. 앱 코드 변경 없음. 업로드·배포 미실행.

## 토스 10문제 완주 하트 눈 이모지 축하 효과 (2026-10-28)

- 요청: 한 이음 완성 시 첨부 화면처럼 웃는 하트 이모지가 하늘에서 떨어지는 효과.
- 변경: `apps/toss/src/CompletionCelebration.tsx`·`styles.css`에 😍 24개 낙하 효과 추가. `App.tsx`의 10번째 정답 순간에만 약 5초간 재생하고 화면/탭 이동·새 이음 시 제거. 완주 화면 재방문 시 재생하지 않으며 후보 소진·오답에는 표시하지 않음. 동작 줄이기 설정에서는 숨김. 클릭 통과·광고/하단 메뉴 영역 제외. 외부 이미지·API·의존성 추가 없음, PWA 변경 없음. 요구사항·토스 README 갱신.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-celebration.mjs` 통과(한자/영어 실제 10문제 입력·오답/중간 미발생·완주 횟수·24개 표시·클릭 통과·하단 영역 제외·동작 줄이기·자동 종료·화면 이동 중단/재방문 미재생·새 이음 초기화). 완주 화면 스크린샷 직접 확인, `git diff --check` 통과.
- 적용/남은 작업: 로컬 구현·브라우저 검사 완료. 이모지 외형은 OS 폰트에 따라 달라지며 실제 토스 기기의 성능/표시 확인 대기. .ait 생성·업로드·출시 미실행.

## 토스 콘솔 등록용 스크린샷 3장 제작 (2026-10-28)

- 요청: 콘솔 미리보기 및 스크린샷용 세로형 636×1048px 이미지 3장.
- 산출물: `artifacts/toss-screenshots/01-home.png`, `02-hanja-quiz.png`, `03-english-wordbook.png`. 최신 로컬 프로덕션 빌드 preview의 실제 홈·한자 퀴즈(뜻 펼침/글자 선택)·영어 단어장 화면을 전용 Chromium CDP로 촬영. 토스 자체 상단바는 없는 로컬 웹 화면이며 개발 도구·모의 광고를 넣지 않음. 촬영 탭의 시작 선택은 재현용으로 고정하고 사용자 기록은 변경하지 않음.
- 검증: PNG 헤더를 Node로 읽어 3장 모두 636×1048px 확인, 이미지 3장 직접 열어 표시 확인. `git diff --check` 통과. 앱 코드 변경이 없어 빌드·회귀 검사 재실행 안 함.
- 실행 참고: preview 신규 실행은 기존 5175 포트 사용 중으로 실패해 기존 preview를 이용. 초기 촬영의 스크롤 좌표를 보정한 뒤 최종 이미지를 재촬영·확인.
- 적용/남은 작업: 로컬 파일 생성 완료. 콘솔 업로드·앱 정보 검토 요청은 사용자가 수행하며 이번 작업에서 실행하지 않음.

## 토스 화면 안내 문구 점검 (2026-10-28)

- 요청: 다른 화면의 안내 문구에 오타가 있는지 확인.
- 점검: `apps/toss/src/App.tsx`의 홈·한자/영어 퀴즈·단어장·완료/재시작·저장 오류·접근성 안내와 `useExampleSpeech.ts`, `main.tsx`의 음성/화면 오류 문구를 소스 기준으로 확인. 소규모 UI 문구 점검으로 직접 검토했으며 학습 데이터 뜻·예문 전수 검수는 포함하지 않음.
- 변경: `App.tsx`의 ‘한글 독음를’→‘한글 독음을’, ‘알파벳를’→‘알파벳을’, ‘영어 단어을’→‘영어 단어를’ 수정. 사슬 접근성 문구는 글자에 따라 ‘녹로’처럼 읽히는 문제를 피하도록 ‘연결 글자: …’로 변경. 그 외 점검한 안내에서 추가로 명확한 오타를 발견하지 못함. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 문구만 수정해 브라우저 검사 미실행.
- 적용/남은 작업: 로컬 수정. .ait 생성·업로드 미실행, 실기기 문구 확인 대기.

## 토스 영어 소개 제목 조사 수정 (2026-10-28)

- 요청/문제: 사용자 첨부 토스 영어 화면의 ‘아는 단어이 이어지면’ 조사 오류.
- 변경: `apps/toss/src/App.tsx`에서 한자 ‘말이’·영어 ‘단어가’를 각각 지정해 영어 제목을 ‘아는 단어가 이어지면’으로 수정.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과. 문구만 수정해 브라우저 회귀 검사 미실행.
- 사용자 확인: 첨부 토스 영어 화면에서 실제 하단 배너 표시 확인. 클릭 후 복귀·다른 화면·키보드 동작은 이 이미지로 확인하지 못함.
- 적용: 로컬 수정. .ait 생성·업로드 미실행, 수정 문구의 실기기 확인 대기.

## 토스 하단 배너 광고 연동 (2026-10-28)

- 요청: 사용자 제공 운영 그룹 `ait.v2.live.e2aee41b54214449`로 하단 배너 적용. 아래 ID 기록 당시의 미연동 상태를 이번 작업으로 갱신.
- 변경: `apps/toss/src/BottomBanner.tsx`에서 SDK 3.9.0 지원 확인·초기화·배너 부착·해제 및 광고 없음/실패 처리. `App.tsx`, `styles.css`에 하단 메뉴 위 광고 영역과 실제 높이 기반 본문 여백 추가. 홈·한자·영어에 적용, 답안/검색 포커스 중 하단 영역 숨김. PWA 변경 없음.
- 근거/문서: 공식 TossAds API와 설치 SDK 타입·구현 확인. `apps/toss/README.md`에 배치·제약·검사 절차 기록.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-banner.mjs` 통과(프로덕션 preview+모의 SDK, 운영 ID·320/390/844px 배치·입력 숨김·광고 없음·렌더링/초기화 실패·미지원). `node scripts/check-toss-browser.mjs` 최종 통과(기존 학습·단어장·영어 완주·런타임 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 검사 중 조치: 초기 브라우저 검사는 CDP 미실행으로 실패해 전용 헤드리스 Edge 준비 후 재검사. 중간 병행 실행에서 CDP 평가 시간 초과, 개발 Devtools가 모의 SDK를 교체하는 문제와 검사 스크립트 문제를 해결하고 검사를 순차 실행. 배너 검사는 Devtools 없는 프로덕션 preview에서 수행.
- 적용/남은 작업: 로컬 구현·자동 검사 완료. 운영 그룹의 콘솔 광고 유형 일치·실제 광고 송출/클릭 후 복귀·토스 키보드/Safe Area 실기기 검증 대기. .ait 생성·업로드·검토 요청·출시 미실행.

## 토스 광고 그룹 ID 기록 (2026-10-28)

- 요청: 사용자 제공 광고 그룹 ID `ait.v2.live.e2aee41b54214449` 기록.
- 변경: `apps/toss/README.md`에 ID와 미연동 상태 기록. 광고 유형·표시 위치·노출 시점은 미정.
- 검증: ID 원문 일치 확인, `git diff --check` 통과. 실행 코드 변경이 없어 타입·빌드·브라우저 검사 미실행.
- 적용/남은 작업: 로컬 문서만 변경. 광고 연동·실기기 검증·업로드·출시는 미실행.

## 토스 콘솔 노출 정보 준비 (2026-10-28)

- 요청 해석: 첨부 콘솔 노출 정보 화면의600×600 앱 로고·검색 키워드·주요 기능 준비.
- 변경: `scripts/prepare-toss-logo.ps1`로 사용자 원본을 보존하며 비율 유지/흰 배경의 `assets/toss-app-logo-600.png` 생성. PWA 아이콘 변경 없음. 키워드/기능 문구는 대화에서 제안.
- 검증: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-toss-logo.ps1` 통과. Node assert로 PNG600×600 확인. `git diff --check` 통과(LF/CRLF 안내). 앱 코드 변경 없어 타입/빌드 미실행.
- 적용: 로컬 파일 준비만 완료, 콘솔 입력·업로드·검토 요청 미실행. 다크모드 전용 로고는 생성하지 않음.

## 입력 패널 안내 크기 원복·닫힘 조건 설명 (2026-10-28)

- 요청/정정: 직전 첨부는 크기 확대 요청이 아니라 스크롤 닫힘 안내의 의미를 묻는 것이었음. 직전13→14px 변경을 원복.
- 변경: `apps/toss/src/styles.css`의 하단 상태 문구14px override 제거, 기존13px 복원. 상단 후보 한자16px 유지. 안내 문구는 유지.
- 확인: 후보 목록의 scroll/wheel/touchmove가 입력창 닫기와 blur를 실행함. 키보드의 visualViewport scroll은 위치 보정이며 닫힘 조건이 아님. 일반 페이지 전체 스크롤과 구분.
- 검증: `git diff --check` 통과(LF/CRLF 안내). 직전 빌드 통과 상태의 단일 CSS 크기로 되돌리는 변경으로 타입/빌드/브라우저 재실행 안 함. 로컬만 변경, .ait/업로드 미실행.

## 토스 입력 패널 하단 안내 확대 (2026-10-28)

- 요청: 첨부한 ‘후보 목록을 스크롤하면 입력창이 닫혀요’ 문구를 이전 폰트 확대 요청에 이어 한 단계 확대하는 것으로 해석.
- 변경: `apps/toss/src/styles.css`에서 입력 패널 하단 상태 문구13→14px 확대. 같은 위치의 오답 힌트에도 적용. 선택 후보 뜻 크기와 PWA는 유지.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과(LF/CRLF 안내). 글자 크기만 변경해 단위·브라우저 검사 재실행 안 함.
- 적용: 로컬 수정, .ait 재번들·업로드·실제 기기 확인 대기.

## 토스 입력 패널 후보 한자 확대 (2026-10-28)

- 요청: 첨부 입력 패널 상단의 한자 폰트 한 단계 확대.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에 한자 미리보기 전용 클래스를 추가해 선택 후보 한자14→16px 확대. 뜻13px·영어 미리보기14px 및 기존 글꼴 유지.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과(LF/CRLF 안내). 글자 크기만 변경해 단위·브라우저 검사 재실행 안 함.
- 적용: 로컬 수정, .ait 재번들·업로드·실제 기기 확인 대기. PWA 변경 없음.

## 토스 키보드 위 입력 패널로 배치 정리 (2026-10-28)

- 사용자 보고: 이전 흔들림 완화 후에도 실제 토스의 키보드·선택 후보·입력 모달 위치가 깔끔하지 않음.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 후보 위치 추적/목록·페이지 자동 정렬을 제거. 가시 영역 하단에 입력 패널을 배치하고 선택한 후보·뜻을 패널 안에서 함께 확인하도록 구성. 영어는 글자 수·동의어·뜻만 표시해 정답 철자/예문 숨김 유지. 가시 영역 변화는16ms로 묶어 위치 보정, 긴 후보 미리보기/작은 화면은 패널 내부 스크롤. 닫기·재선택·사용자 목록 스크롤 동작 유지. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(한자·영어 가시 영역 축소/복구 시 패널 하단 위치·후보 미리보기·반복 이벤트 안정성과 기존 학습 회귀). 불필요해진 참조 정리 후 `pnpm.cmd --filter @idioms/toss typecheck` 통과. `git diff --check` 통과(LF/CRLF 안내). 실제 토스 OS 키보드 검증은 아님.
- 적용/후속: 토스 README 최신 배치로 갱신. 로컬 수정만 완료, .ait 재번들·사용자 업로드·실기기 재확인 대기. 이전 후보 위 배치/180ms 보정 기록은 이번 변경 전 상태.

## 토스 한자 글꼴 PWA 맞춤 (2026-10-28)

- 요청: PWA와 차이가 있는 토스 한자 글꼴을 PWA 방식으로 변경.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에 한자 전용 글자 버튼/후보 목록 클래스를 부여. 독음 글자 버튼은 `Batang, serif`25px, 후보 한자는 `Batang, serif`16px·자간2px로 PWA와 동일하게 지정. 영어 및 이전 한 줄/가로 스크롤 규칙 유지. 웹폰트/의존성 추가 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(기존 학습·입력창·화면 폭 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용/한계: 로컬 수정, .ait 재번들·업로드·실제 기기 확인 대기. 폰트 지정은 같아도 기기 설치 글꼴에 따른 serif fallback의 실제 형태는 다를 수 있음. PWA 변경 없음.

## 토스 입력창 키보드 전환 흔들림 완화 (2026-10-28)

- 사용자 보고: 실제 토스 한자·영어 후보 선택 시 입력창이 올라오면서 위아래로 흔들림.
- 확인/변경: `apps/toss/src/App.tsx`의 가시 영역 resize 즉시 위치 보정과180ms 후 페이지 재정렬이 WebView 자동 포커스 스크롤과 충돌할 수 있는 구조 확인. resize/scroll 연속 이벤트가 멈춘 뒤180ms에 한 번 보정하도록 통합하고, 후보와 입력창을 표시할 공간이 이미 있으면 페이지 스크롤하지 않도록 변경. 후보 위 배치·사용자 목록 스크롤 닫기 유지. 실기기 이벤트 로그로 원인을 확정한 것은 아님.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과: 한자·영어 화면 축소/복구, resize+scroll8회 연속 발생 후 추가 scrollBy0회·입력창 top5회 표본 변화1px 미만 확인 및 기존 학습 회귀. 실제 iOS 키보드 애니메이션을 재현한 검사는 아님. `git diff --check` 통과(LF/CRLF 안내).
- 적용/후속: 로컬 수정만 완료. 새 .ait 생성·사용자 업로드 후 실제 토스에서 후보 선택/키보드 열기/후보 재선택 시 흔들림 재확인 필요. PWA 변경 없음, 도메인 변경 없어 단위 테스트 재실행 안 함.

## 토스 듣기 버튼 크기 후속 수정 (2026-10-28)

- 요청: 이전 단어장 조정 후에도 듣기·느리게가 배지보다 큰 화면 보고.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 예문 음성 보조 버튼을 기본 HTML button으로 구현해 TDS 기본 크기 영향을 제거하고 최소 너비/테두리 해제. 기존 작은 버튼 스타일·12px 글자·음성/접근성 이름·정지 동작 유지. 다른 TDS 버튼 유지.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(음성 버튼 실제 높이28px 이하/너비65px 이하 검사 및 기존 음성 요청/정지/학습 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬 수정만 완료. .ait 재번들·업로드·실제 토스 확인 대기. 이전 기록의 버튼 축소는 이번 수정 전 상태.

## 토스 영어 단어장 PWA 간격·버튼 맞춤 (2026-10-28)

- 요청: 첨부한 PWA/토스 영어 단어장 비교 화면 기준 표시 조정.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 영어 단어장 전용 클래스 추가. 분류 버튼 최소44px/작은 여백·연한 배경, 품사15px 별도 행(PWA에 없는 난이도 문자열 표시 제외, 데이터 보존), 동의어 위 추가 margin 제거·예문 위 구분선/내부 여백 제거. 듣기·느리게·정지를 PWA처럼 작은 인라인 버튼으로 배지 옆에 배치하고 이전 확대 승인된12px 글자 유지. 한자 단어장/PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(품사 표시 선택자 갱신, 기존 검색·음성 요청/정지·학습 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬 수정, .ait 재번들·업로드·실제 토스 기기 확인 대기.

## 토스 영어 현재 카드 PWA 구성 맞춤 (2026-10-28)

- 요청: 첨부 PWA/토스 영어 카드 비교 화면에 따라 표시 통일.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 영어 카드도 짙은 초록 그라데이션·금색 단어 적용. 동의어를 별도 구분선/제목/왼쪽 정렬 본문으로 분리. 예문·동의어 본문을 PWA의 연한 글자색·보통 굵기·line-height1.3으로 조정. 이전 승인된 보조 글자12px는 유지. 한자/PWA 코드 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(기존 학습·후보 위 입력창/가시 영역 축소·화면 폭 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬 수정만 완료. .ait 재번들·업로드 미실행, 실제 토스 기기 표시 확인 대기.

## 토스 하단 학습 안내 여백 축소 (2026-10-28)

- 요청: 입력 안내와 ‘이렇게 이어가요’ 사이 여백 과다.
- 변경: `apps/toss/src/styles.css`에서 피드백 상하 padding16→10px, 안내 위 margin24→10px, 구분선 아래 padding24→12px, 안내 문단 상하 margin10→6px 조정. 한자·영어 공통 적용, 글자 크기 유지.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과(LF/CRLF 안내). 여백만 변경해 단위·브라우저 검사 재실행 안 함.
- 적용: 로컬 수정만 완료, .ait 재번들·업로드·실제 토스 기기 표시 확인 대기. PWA 변경 없음.

## 토스 현재 카드 높이·줄 간격 조정 (2026-10-28)

- 요청: 비교 화면의 토스 카드 높이와 내부 줄 간격을 PWA에 맞춤.
- 변경: `apps/toss/src/styles.css`에서 현재 카드 제목 위아래 여백10→2px, 제목 line-height1.15, 독음/뜻 보기 행 line-height1.3, 카드 모서리13px로 PWA에 맞춤. 한자·영어 공통 적용. 글자 크기 및 이전 확대 보조 글자는 유지, 고정 높이 없이 뜻·예문·출처 내용에 따라 확장.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(기존 화면 폭·후보 위 입력창/가시 영역 축소·학습 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬 수정, .ait 재번들·업로드 미실행. 실제 토스 기기 카드 높이 확인 대기. PWA 코드 변경 없음.

## 토스 제목·완주 횟수 텍스트 색상 맞춤 (2026-10-28)

- 요청: 첨부 비교 화면의 토스 텍스트 색상 조정.
- 변경: `apps/toss/src/styles.css`에서 한자/영어 학습·단어장·소개/홈 제목에 PWA 기본 글자색 `#243a36` 명시. 완주 횟수는 보조 글자색 `#465e50` 적용. 첫 별 안내·별 색은 유지, 현재 카드 한자 금색 유지. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과(LF/CRLF 안내). 색상만 변경해 단위·브라우저 검사 재실행 안 함.
- 적용: 로컬 수정, .ait 재번들·업로드·실기기 확인 대기.

## 토스 페이지 배경 PWA 맞춤 (2026-10-28)

- 요청: 비교 화면의 토스 흰 페이지 배경을 PWA처럼 변경.
- 변경: `apps/toss/src/styles.css`에서 body와 root에 PWA와 같은 `#f5f7f2` 배경 및 최소100dvh 높이 지정. 기존 :root 배경만 지정한 상태에서 body의 별도 배경이 가리는 경우에도 적용. 한자·영어·홈 공통, 흰색 학습 패널 유지.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(body/root 계산된 배경색 일치 및 기존 학습·입력창·화면 폭 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬 수정만 완료, .ait 재번들·업로드 미실행. 토스 앱 자체 상단바는 변경하지 않음. 실제 기기 배경 확인 대기.

## 토스 한자 카드 색상 PWA 맞춤 (2026-10-28)

- 요청: 비교 화면 기준 토스 한자 색을 PWA에 맞춤.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에 한자 현재 카드 전용 클래스를 추가해 한자 표기는 PWA 금색 `#e6c880`, 배경은 `#173e35`와 초록 방사형 그라데이션으로 맞춤. 영어 카드·독음 색·PWA 코드 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `git diff --check` 통과(LF/CRLF 안내). 색상만 변경해 단위·브라우저 검사 재실행 안 함.
- 적용: 로컬 수정만 완료, .ait 재번들·업로드·실제 토스 화면 확인 대기.

## 토스 후보 위 입력창·키보드 재배치 수정 (2026-10-28)

- 요청/사용자 확인: 실제 토스 미니앱 한자·영어에서 후보 선택 후 하단 인라인 입력으로 돌아가는 화면 보고. PWA처럼 선택 후보 위에 입력창을 유지하도록 수정.
- 원인 범위: 토스 코드는 공간 부족/화면 이탈/캡처 단계 스크롤 시 플로팅을 해제했음. 키보드 자동 스크롤이 트리거였는지는 실기기 로그 없이 확정하지 않음.
- 변경: `apps/toss/src/App.tsx`에 PWA의 후보 위 배치 계산을 토스 소유 코드로 적용. 후보 목록/페이지 정렬, 가시 영역과 iOS 도구막대56px 여백, 키보드 높이 변경180ms 후 재정렬, 목록 너비에 맞춘 입력창 폭 보정. 자동 정렬 중 스크롤 무시, 후보 목록의 사용자 스크롤/휠/터치 이동 시 닫기 및 blur, 닫기/Escape/메뉴 이동 시 예약 처리 정리. 선택 후보 입력 안내 갱신. PWA 소스 import 및 PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과: 기존 학습/완주/검색/음성 모사/화면 폭/12글자 배치와 한자·영어 선택 후390×460 가시 영역 축소에서 입력창 유지·후보 위 배치·하단56px 여백 및844px 복구 확인. 자동 정렬2프레임 보호 도입으로 기존 즉시 스크롤 닫기 검사가 실패하여 자동 정렬 종료 후 사용자 스크롤을 발생시키도록 수정 후 통과. 실제 OS 키보드가 아닌 Chromium 화면 크기 모사 검사임.
- 문서/적용: 토스 README 갱신. `git diff --check` 통과(LF/CRLF 안내). 로컬 웹 빌드만 완료, .ait 재번들·업로드·배포 미실행. 사용자가 새 번들로 실제 토스 iOS 키보드/입력 도구막대/후보 재선택·닫기를 재확인해야 함. 도메인 변경 없어 단위 테스트 재실행 안 함.

## 토스 작은 글자 1px 확대 (2026-10-28)

- 요청: 가장 작은 글자가 읽기 어려워 한 단계씩 확대하고 다른 문장 크기와의 충돌 안내.
- 변경: `apps/toss/src/styles.css`의9/10/11/12px 선언을 각각10/11/12/13px로1px 확대(한자·영어 공통). 후보 번호·후보 수·카드 보조 제목·뜻 보기·출처·안내·배지·하단 메뉴·작은 화면의 축소 규칙 포함.13px 이상 본문·제목·입력은 유지. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(작은 화면/가로 화면 페이지 넘침·12버튼 한 줄/스크롤·플로팅 입력·기존 학습 회귀). `git diff --check` 통과(LF/CRLF 안내). 글자 크기 변경으로 단위 테스트 재실행 안 함.
- 크기 관계: 기존12px 보조 글자는13px 본문과 같아짐. 단계 제목15px 이상과는 구분 유지. 전체 문구의 개별 잘림/줄바꿈과 실제 토스 기기 확대 표시는 별도 확인 대기.
- 적용: 로컬만 변경, 커밋·업로드·배포 미실행.

## 토스 영어 후보 카드 PWA 표시 맞춤 (2026-10-28)

- 요청: 첨부한 첫 번째 PWA 후보 카드처럼 두 번째 토스 영어 후보 카드를 표시.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 글자 수와 동의어를 분리해 `4글자 동의어: …`로 표시. 글자 수12px·동의어13px/굵기500·뜻14px/색상·카드 여백/테두리/모서리·목록360px/얇은 스크롤바를 PWA에 맞춤. 번호는 기존 접근성 대비 색을 유지하고9px로 조정. 선택된 후보의 초록 테두리/배경은 PWA와 동일하게 유지. 한자 후보/PWA 코드 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과(학습/플로팅/완주/검색/음성 모사/12글자 배치 회귀). `git diff --check` 통과(LF/CRLF 안내).
- 적용: 로컬만 수정. 업로드·배포 미실행, 실제 토스 기기 표시 확인 대기. 표시 변경으로 단위 테스트 재실행 안 함.

## 토스 영어 글자 버튼 한 줄 표시 (2026-10-28)

- 요청: 영어 글자 선택 버튼을 최대 12개까지 줄바꿈 없이 표시.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에서 기존 한자 한 줄 배치를 영어에도 적용. 버튼 최소 너비52px·높이54px를 유지하고 공간이 부족하면 글자 줄 안에서 가로 스크롤. PWA 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(타입 포함, 기존 대형 청크 경고). `node scripts/check-toss-browser.mjs` 통과: 기존 회귀 검사 및 320/390/493px에서 DOM에 12개 버튼을 구성해 같은 줄·최소 너비·마지막 버튼까지 스크롤 가능·페이지 가로 넘침 없음 확인 후 원래 DOM 복원. `git diff --check` 통과(LF/CRLF 안내).
- 적용/미검증: 로컬 변경만 완료, 업로드·배포 미실행. 실제 토스 기기의 가로 스와이프 확인 대기. 도메인 변경 없어 단위 테스트 재실행 안 함.

## 사용자 제공 앱 아이콘 교체 (2026-10-28)

- 요청: 사용자 제공 `assets/app-icon.PNG`로 아이콘 변경. 원본을 직접 확인하고 보존했으며 AI 생성/수정 API는 사용하지 않음.
- 변경: `scripts/prepare-app-icons.ps1`로 비율을 보존한 favicon32·Apple180·PWA192/512·maskable512 PNG 생성. `apps/web/index.html`, manifest, `pwa.ts`에 연결하고 오프라인 캐시/버전 해시에 포함. 양쪽 README에 원본·생성 명령·토스 콘솔 등록 안내 기록. 기존 SVG는 참조 해제하고 보존.
- 검증: 아이콘 생성 명령 통과. `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 대형 청크 경고 유지). Node assert로 루트 `dist`의 manifest PNG 치수·HTML 링크·service worker 캐시 포함 검사 통과. 192px PNG 직접 시각 확인. `git diff --check` 통과(LF/CRLF 안내).
- 적용/후속: 배포용 결과는 루트 `dist`에 생성됨(이전 대화의 build:vercel 출력 apps/web/dist 안내를 정정). 토스 콘솔 등록에는 원본 또는 생성512 PNG를 준비했으며 실제 규격 확인·등록은 사용자 진행. 업로드·배포·커밋 미실행. 브라우저/설치된 기기 아이콘 갱신과 OS maskable 표시 확인 대기. 앱 업무 규칙·화면 변경 없어 단위/전체 브라우저 검사 미실행.

## PWA 기준 토스 보조 기능 보완 (2026-10-28)

- 문서 검사: `git diff --check` 통과(LF/CRLF 안내). 요구사항에 토스 TTS·품사 검색·후보 더 보기 최신 상태 기록.

- 요청: PWA 화면 기능 중 토스에 적용 가능한 기능 반영. 이전 비교에서 확인한 영어 예문 TTS·품사 검색·후보 더 보기를 구현. 기존 한자 한 줄 배치 변경은 보존.
- 변경: `apps/toss/src/App.tsx`, `styles.css`, 토스 소유 `useExampleSpeech.ts`에 단어장 듣기·0.75배 느리게·정지·재생 상태·미지원/실패/10초 시작 지연 안내 추가. 메뉴/분류/검색/백그라운드 전환 시 정지. 영어 단어·뜻·품사 검색 및 영어 후보 40개씩 추가/문제 변경 시 초기화. PWA UI import·공유 React 패키지·SDK/의존성 추가 없음. 토스 README·브라우저 검사 갱신.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대형 청크 경고 2686.22KB/gzip807.04KB). `node scripts/check-toss-browser.mjs` 통과: 기존 학습/완주/저장/화면 폭 검사와 후보 40→80개·특급 후보 추가 탐색·품사 검색·음성 요청 속도/정지/홈 이동 정지 확인. 음성은 모사 API로 검사했으며 실제 소리 재생 검증 아님. 첫 실행은 CDP 연결 거부로 실패해 전용 headless Chrome을 권한 승인 후 실행. 신규 홈 이동 검사는 버튼 텍스트 선택자가 아이콘을 포함하지 않아 실패하여 하단 메뉴 선택자로 수정 후 통과.
- 적용/미검증: 로컬 수정·빌드만 완료. 토스 개발 서버5174 유지. 실제 토스 WebView TTS 지원·음성/네트워크·키보드·저장 유지·상단바/뒤로가기 및 .ait/업로드/출시는 대기. PWA 전용 설치·캐시·업데이트 UI는 이식하지 않음. 도메인 변경이 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.

## 토스 한자 글자 선택 한 줄 배치 (2026-10-27)

- 요청: 첨부 토스 화면에서 천·지·현·황 선택 버튼이 두 줄로 나뉘는 문제 수정.
- 변경: `apps/toss/src/App.tsx`, `styles.css`에 한자 전용 클래스를 추가하고 한 줄 균등 너비로 배치. 긴 한자어는 버튼 최소 너비를 유지하며 해당 줄을 가로 스크롤한다. 영어 및 PWA는 변경하지 않음.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(TypeScript 포함, 기존 대용량 청크 경고 유지). `git diff --check` 통과(LF/CRLF 안내). 업무 규칙 변경이 없어 단위 테스트 재실행 안 함.
- 미검증: 전용 CDP 9223·토스 개발 서버 5174가 실행 중이지 않아 브라우저 검사는 미실행. 작은 화면의 실제 배치·가로 스크롤·토스 실기기 확인 대기.
- 적용: 로컬 수정만 완료. 커밋·업로드·배포 미실행.

## 영어 특급500개 통합·검증 완료 (2026-10-26)

- 요청/승인: 특급 추가 가능 여부 확인 후 사용자 ‘진행해’로 실제 추가 승인. 원본 프로젝트는 읽기 전용으로 유지.
- 변경: `scripts/import-english.mjs`에 특급→special 매핑과 알 수 없는 난이도 거절 추가. `node scripts/import-english.mjs D:\DEV\t-crossword-app`로 CSV/JSON3839개 전체 학습 필드 대조 후 `data/english/words.json` 및 `source.json` 갱신. 이전3339개 객체·순서·ID가 정확히 동일하고 신규500개만 special로 추가됐음을 반영 전 스냅샷과 deepEqual로 확인. 동의어 빈187개 유지. 현재 PWA/토스 영어 총3839개, 저장 키·후보 규칙 유지. 원본 해시·이전 이관 해시는 `docs/english-special-import-check.md`에 보존.
- 주요 파일: 영어 데이터/출처, importer, `packages/shared/test/english.test.mjs`, 양쪽 브라우저 검사, README·플랫폼 README·요구사항·AGENTS 현황·진행 기록. 앱 UI·의존성은 이번 작업에서 변경하지 않음.
- 자동 검사: `pnpm.cmd typecheck` 통과(양 앱), `pnpm.cmd test` 20개 통과, `pnpm.cmd --filter @idioms/web build` 및 `pnpm.cmd --filter @idioms/toss build` 통과. PWA 영어 청크1274.27KB(gzip353.89KB), 토스 청크2683.59KB(gzip806.17KB)로 기존 대형 청크 경고 유지. `git diff --check` 통과(LF/CRLF 안내).
- 브라우저: `node scripts/check-browser.mjs`34개 통과(기존33개+특급500개/3839표시/기존ID기록/특급ABSTRACTION 시작→ACCRUE 정답/오프라인 특급검색/완주기록 유지). 신규 검사 첫 실행은 같은 클래스의 숨겨진 한자 개수를 읽어 실패하여 영어 영역으로 선택자를 제한한 후 통과. `node scripts/check-toss-browser.mjs` 통과(기존 학습/UI 검사+동일 특급 시작/후보/정답/검색 및 기존 즐겨찾기·완료·오답·완주 기록 보존). 전용 브라우저 저장소만 사용.
- 적용/미검증: 로컬 데이터·빌드만 갱신, 커밋·푸시·배포·업로드 미실행. 검사에 임시 실행한 PWA preview4173은 종료, 기존 토스 dev5174는 유지. 실제 설치된 PWA 새 데이터 업데이트·기기 저장·토스 실기기 검증 대기. 특급 뜻/예문 외부 근거 검수는 이번 범위 아님. Android/iOS 하이브리드 미구현 유지. 이전 사전 확인의 ‘데이터 미변경’ 기록은 이번 반영 전 상태다.

## 영어 특급500개 추가 가능 여부 확인 (2026-10-26)

- 요청: 외부 프로젝트 words_completed.csv의 특급을 현재 영어 형식에 맞춰 추가할 수 있는지 사전 확인. 실제 추가는 수행하지 않음.
- 검사: `node tmp/audit-expert-english.mjs` 통과. CSV3839행 중 특급500개. 특급 내부/기존3339개/슬래시 철자별 중복0, 필수 단어·뜻·품사 누락0, 예문·번역 누락0, 동의어 빈187개는 기존 계약상 허용. 원본의 기존3339개 학습 필드는 현재 데이터와 모두 일치. 원본 vocab.json 특급500개의 모든 학습 필드가 special 매핑 시 일치. 모든 특급에 연결 후보 존재. 결정적 코드 비교 작업으로 외부 LLM 분담·의미 전수 재검수는 수행하지 않음.
- 산출물: `docs/english-special-import-check.md`에 입력 해시·필드 대응·검사 범위·실제 추가 시 필요한 작업 기록. 임시 상세 결과는 tmp/english-expert-audit.json.
- 결론:500개 추가 가능, 합계3839개. 기존 importer는 특급 매핑이 없어 그대로는 실패하므로 특급→special 매핑·개수 테스트·출처 해시 갱신이 필요. 원본 및 현재 words.json/source.json·앱 코드는 변경하지 않음. 타입/빌드/브라우저 검사는 데이터 미변경으로 이번에 미실행. 뜻·예문·번역 사실 검수는 별도 범위.

## 토스 UI를 PWA 구성에 맞춤 (2026-10-26)

- 요청: 토스 미니앱 UI 구성을 PWA에 맞춤. 한자·영어 모두 적용하는 요청으로 해석하여 두 학습에 반영. 데이터 조사 작업이 아니므로 외부 LLM 분담 없이 직접 구현.
- 변경: `apps/toss/src/App.tsx`·`styles.css`에서 PWA와 같은 홈 소개/학습 카드, 고정 하단 홈·한자·영어 메뉴, 학습 패널/탭, 초록 문제 카드/뜻 접기, 번호 있는 후보, 단어장 분류·검색·별표·완료/오답 배지 구현. 2열 지그재그 사슬·연결 글자/화살표·단계별 색·완성 강조·완주 크기별 별, 후보 옆 플로팅 입력(가시영역 보정/공간 부족 시 인라인/재선택/스크롤·Escape·메뉴 닫기), 정답 후 현재 카드 이동. 영어 동의어/예문/해석 접기·단어장 예문 표시. PWA 소스 import 없이 토스 소유 코드로 구현, TDS 버튼 유지. `main.tsx`·`apps-in-toss.config.ts`의 브랜드 초록색 통일. README·요구사항·브라우저 검사 갱신.
- 검증: `pnpm.cmd --filter @idioms/toss build` 통과(타입 포함, 기존 대형 청크 경고 2.45MB/gzip739KB). `node scripts/check-toss-browser.mjs` 통과: 홈·한자 선택/오답/정답·플로팅 위치/후보와 겹침 없음/재선택/스크롤 닫기·입력 포커스 시 하단 메뉴 숨김·메뉴 상태 유지·사슬/화살표·단어장/즐겨찾기·영어10문제 완주/11개 사슬/완성강조/1회 적립·320/390/844가로/1280px 가로 넘침 없음·런타임 예외 없음. 전용 Chrome 스크린샷에서 홈/학습 화면을 직접 확인하고 TDS 기본 파란색/크기 차이를 조정. 초기 포커스 CSS 검사는 headless 페이지 비활성으로 실패하여 Page.bringToFront 추가, 플로팅 검사는 프로그램 스크롤 이벤트 완료를 기다리도록 보정한 뒤 통과. `git diff --check` 통과(LF/CRLF 안내).
- 범위: PWA 코드·도메인·데이터·의존성 변경 없음. 기존 공통 단위 테스트와 PWA 빌드는 이번 UI 변경에서 재실행하지 않음. lint 명령 미등록. 브라우저 검사는 전용 개발 Origin을 초기화하며 사용자 PWA 기록은 건드리지 않음.
- 적용/미완료: 로컬 토스 서버 http://127.0.0.1:5174/ 실행 중. 커밋·푸시·업로드·배포 미실행. 실제 토스 상단바/뒤로가기·기기 키보드/회전·저장 유지 및 .ait 번들/출시 검증은 대기. 영어 예문 TTS는 미구현 유지. 초기 구현 기록의 사슬/플로팅/별 미구현 문구는 이번 반영 전 상태임.

## 토스 미니앱 초기 구현 (2026-10-26)

- 요청: PWA 다음 단계인 토스 미니앱 개발. 대량 조사·콘텐츠 검수가 아닌 구현 작업으로 Codex가 직접 수행했고 외부 LLM 분담 없음.
- 변경: `apps/toss`에 React18·SDK3.9.0·TDS2.5.1·공식 Devtools 구성, 토스 전용 홈·한자/영어 연결 퀴즈·단어장·즐겨찾기·학습완료·오답·10문제 완주 집계. 앱별 저장 namespace 분리·손상/저장 실패 안내. `scripts/prepare-data.mjs toss`로 같은 검수 원본에서 독립 JSON 생성. PWA UI import 없음. SDK 3.x의 설정/CLI 변경은 공식 자료와 설치 타입으로 확인.
- 검증: `pnpm.cmd typecheck` 통과(양 앱), `pnpm.cmd test` 19개 통과, `pnpm.cmd --filter @idioms/toss build` 및 `pnpm.cmd --filter @idioms/web build` 통과. `node scripts/check-toss-browser.mjs` 통과: 전용 Chrome에서 홈·390px 폭·한자 후보/오답 힌트/정답·메뉴 복귀 상태·단어장·즐겨찾기·저장 격리·영어10문제 완주/1회 적립·런타임 예외 없음. 첫 반복 검사에서 기존 테스트 저장값 때문에 즐겨찾기 개수 가정이 실패하여 전용 Origin 초기화 추가 후 통과. `git diff --check` 통과(LF/CRLF 안내).
- 의존성: TDS React18 peer 충족, PWA React19 유지. lockfile의 PWA importer 변경은 새 CLI의 jiti가 Vite 선택 peer에 연결된 결과이며 기존 PWA 실제 빌드도 통과. 최초 npm 조회는 샌드박스 EACCES로 실패했고 권한 승인 후 조회·설치 성공. esbuild0.28.2/protobufjs 설치 스크립트 차단 경고가 남으나 웹 빌드/개발 실행 통과.
- 현재 실행: `pnpm.cmd --filter @idioms/toss dev`, http://127.0.0.1:5174/ . Devtools는 SDK 모사이며 실제 토스 기기 검사와 구분. 이전 PWA 서버는 중지 상태.
- 미검증/후속: 실제 콘솔 appName 미확정으로 `.ait` 생성 미실행. 콘솔 ID 확정→bundle→사용자 업로드→QR 실기기·테스트/공개 Origin 확인 필요. 배포·커밋·푸시·광고·로그인·서버 변경 없음. 토스 청크 2.44MB(gzip735KB) 경고, 데이터 지연 로딩 개선 가능. PWA의 사슬/플로팅/별/TTS 등 시각·보조 기능은 토스에 아직 동일 구현하지 않음. 토스 기기 저장·뒤로가기·상단바·키보드·회전 검증 대기. Android/iOS 하이브리드는 미구현 유지.

## PWA 로컬 실행 (2026-10-26)

- 요청/변경: PWA 실행 요청. 앱 코드 변경 없이 프로덕션 빌드 후 preview 서버 실행(http://127.0.0.1:4173/).
- 검증: pnpm.cmd build 통과(타입 검사 포함, 기존 영어 청크 크기 경고). pnpm.cmd --filter @idioms/web preview --host 127.0.0.1 --port 4173 --strictPort 실행, HTTP 접속 확인. 설치·오프라인·기기 검사는 미실행.
- 적용/남은 작업: 로컬 실행만 수행, 배포 미실행. 브라우저에서 접속해 확인.

## 작업 마무리·인수인계 (2026-10-24)

- 완료: 한자·영어 한 이음 10문제, UI·글꼴·간격·가독성 조정, 입력창 키보드 대응, 독음 전용/두음 변이 검색·후보 선정, 흰 배경 확대 고리 아이콘, 영어 단어장 예문 듣기/느리게/정지.
- 최종 확인: 직전 `pnpm.cmd build:vercel` 통과 및 루트 `dist/index.html` 존재 확인. 이번 `git diff --check` 통과. 마지막 기능 브라우저 검사 33개 통과, 이후 버튼 크기 변경은 빌드 검사만 수행. 기존 영어 청크 크기 경고 유지.
- Git/배포: 마무리 확인 시 작업 트리 깨끗함을 확인했고, 이번 인수인계 기록만 추가. 에이전트 커밋·푸시·배포 미실행. 실제 Vercel 배포 완료 여부는 사용자 보고 대기.
- 다음 확인: 사용자 배포 후 iPhone PWA 업데이트 적용, 입력창·키보드·메뉴·아이콘·TTS 실제 음성/느리게/정지 확인. 토스·Android/iOS 네이티브 및 TTS 오프라인 보장 미검증.

## 예문 읽기 버튼 크기·상태 라벨 행 정렬 (2026-10-24)

- 요청/변경: `styles.css`에서 듣기/느리게/정지를 학습완료 라벨과 같은 11px·패딩 2px/8px·둥글기 6px로 조정. 읽기 그룹을 inline-flex로 변경해 학습완료/오답 복습 라벨과 같은 줄에 배치, 좁으면 자연스럽게 줄바꿈.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 표시 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신 완료. 실제 기기 확인 대기. Git·배포 미실행.

## 영어 단어장 예문 읽기 구현 (2026-10-24)

- 요청/변경: 영어 단어장 예문에 브라우저 TTS 적용. `useExampleSpeech.ts`가 영어 음성 선택(로컬 영어 우선)·보통/0.75배 재생·정지·재생 교체·실패/10초 시작 지연 안내·화면 이탈 중단 처리. `EnglishLearning.tsx`에 예문 있는 항목만 듣기/느리게/정지·재생 상태·오류 안내 추가. 검색/분류/퀴즈 이동 시 중단. `styles.css` 44px 버튼 적용. 요구사항·웹 README 갱신. API 키·서버·음성 파일·의존성 추가 없음.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). `node scripts/check-browser.mjs` 최종 33개 통과. TTS 모사에서 영어 lang·속도·정지·취소 이벤트 무오류·재생 실패 표시·화면 이동 중단 확인. 초기 검사 모사 객체 정의가 window를 반환해 CDP 직렬화 오류로 실패, 원시 값 반환으로 고친 뒤 통과. 실제 음성 출력·iPhone PWA·음질·오프라인 재생은 미검증. 도메인 변경 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·배포 미실행. 실제 아이폰 영어 단어장 듣기/정지/느리게 및 무음/네트워크 전환 확인 대기. 기기 음성별 오프라인 가능 여부는 보장하지 않음.

## 한자·영어 작은 안내 글자 대비 개선 (2026-10-24)

- 요청/변경: 스마트폰에서 흰 배경의 작은 글자가 흐림. `styles.css`에서 양쪽 학습의 설명·단어 수/완주 수·후보 안내·버튼 보조 글자·목록 상태·단어장 안내·이음 기록 설명을 짙은 회녹색 `#465e50`, 굵기 500으로 조정. 소개/하단 안내도 진하게, 후보 빈 상태는 짙은 갈색으로 조정. 초록 문제 카드와 선택 탭 색은 유지.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 글자 색·굵기 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신 완료. 실제 스마트폰 확인 대기。 Git·배포 미실행.

## 현재 카드 줄간격·문단 간격 추가 축소 (2026-10-24)

- 요청/변경: 첨부 영어 카드가 여전히 넓어 공통 카드 줄높이 1.4→1.3·큰 글자 1.3→1.15, 큰 글자 상단 margin 4→2px, 뜻 여백 6→4px로 축소. 영어 동의어/예문 영역 여백 12→7px·상단 패딩 10→6px, 본문 여백 3px·줄높이 1.3 명시. 한자·영어 동시 적용, 글자 크기 유지(`styles.css`).
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 여백 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·배포 미실행, 실제 기기 확인 대기.

## 학습 단계 03 안내 글꼴 일치 (2026-10-24)

- 문제/변경: 사용자 첨부 영어 화면에서 03 문구가 01·02보다 작고 얇게 표시됨. `EnglishLearning.tsx`의 03 안내를 한자와 같은 span 구조로 변경해 13px/700 적용, ‘영어 단어 입력’ 묶음 줄바꿈 적용. `styles.css`의 입력 제목 굵기 700으로 양쪽 숫자도 제목과 일치.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 문구/스타일 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·배포 미실행, 실제 기기 확인 대기.

## 한자·영어 문제 카드 줄간격 축소 (2026-10-24)

- 요청/변경: `styles.css`의 공통 현재 카드 line-height 1.4, 큰 글자 1.5→1.3·상단 margin 7→4px, 뜻 상단 margin 9→6px, 독음/품사 줄간격 1.4·줄간 gap 4px 적용. 영어 동의어·예문 영역 위 여백 18→12px·안쪽 상단 14→10px 축소. 글자 크기 유지.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 스타일 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 루트 dist 갱신. Git·배포 미실행, 실제 기기 양쪽 카드 확인 대기.

## 전체 UI 세션 명칭을 이음으로 통일 (2026-10-24)

- 요청/변경: 한자·영어 `App.tsx`·`EnglishLearning.tsx`의 새로 시작 버튼·도움말·업데이트 안내에 있는 ‘세션’을 ‘이음’으로 변경. ‘새 세션으로 시작하기’는 ‘새 이음 시작하기’로 정리. 내부 함수·상수·저장 키는 유지. 요구사항에 UI 명칭 확정 기록.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). `rg -n '세션' apps/web/src apps/web/public apps/web/index.html` 결과 없음(종료 코드 1: 미일치). 문구 변경으로 단위·브라우저 검사 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 루트 dist 갱신. Git·실제 배포 미실행, 실제 기기 확인 대기. 개발 문서·과거 기록의 기술 용어는 기존 유지.

## 영어 알파벳 버튼 후보 수 생략 (2026-10-24)

- 요청/변경: 많은 후보 수로 영어 글자 선택 버튼이 복잡해 보여 개수 제거. `EnglishLearning.tsx` 버튼에는 알파벳만 표시하고 후보 없는 글자의 disabled·접근성 안내 유지. 후보 목록 상단 총개수 및 한자 버튼은 기존 유지.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 표시 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신 완료. Git·실제 배포 미실행, iPhone 확인 대기.

## 한자·영어 현재 카드 상하 여백 축소 (2026-10-24)

- 요청/변경: 첨부한 현재 문제 카드 상하 여백 축소 및 영어 동일 적용. `apps/web/src/styles.css`의 공통 idiom-card 패딩을 상단 25→16px·하단 23→14px로 변경. 좌우 20px·글자 크기 유지.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 여백 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·실제 배포 미실행, iPhone 양쪽 카드 확인 대기.

## 아이콘 고리 확대 (2026-10-24)

- 요청/변경: `apps/web/public/icon.svg` 고리 그룹을 중심 기준 1.25배 확대. 흰 배경·파랑/금색 유지. 192px·512px PNG 재렌더링, ICON-NOTES 갱신.
- 검증: `node tmp/render-app-icons.mjs` 완료, 192px 시각 확인. `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 이미지 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 루트 dist 갱신. Git·실제 배포 미실행, 설치 홈 화면 아이콘 확인 대기.

## 영어 글꼴·글자 크기 한자 기준 적용 (2026-10-24)

- 요청/변경: 영어의 현재 단어 카드·단어장 제목에 있던 전용 sans-serif/작은 크기 override를 제거하여 한자와 같은 Batang/Songti/serif 및 카드 기본 44px·모바일 38px, 단어장 제목 27px 적용(`styles.css`). 영어 이음 기록도 한자와 같은 Batang/serif 20px 적용. `EnglishLearning.tsx` 단어장 품사에 한자 독음과 동일한 book-reading 스타일 적용. 긴 영어 단어 줄바꿈 유지.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `node scripts/check-browser.mjs` 32개 통과(모바일 넘침·후보 입력·10문제 종료 포함), `git diff --check` 통과(LF→CRLF 안내 경고). 스타일 변경으로 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·배포 미실행, 실제 iPhone 글꼴·긴 단어 줄바꿈 확인 대기.

## 한자 기준 영어 학습 내용·UI 일치 (2026-10-24)

- 요청/변경: 한자 학습을 기준으로 양쪽 화면 내용·UI 정렬. `EnglishLearning.tsx`의 단계 제목·알파벳 후보 수·후보 없음·hints 박스·개수 배지·후보 번호·완주 설명·도움말·새 세션 확인/취소 추가. 영어 단어장 제목/소개·필터별 안내·학습완료 라벨·검색 placeholder·빈 상태·더 보기 개수 추가. `styles.css`에 영어 단어장 단어 단위 줄바꿈 적용. 영어 예문·품사·동의어·철자 판정·검색 범위·후보 40개 점진 표시 유지. 공유 UI 패키지 추가 없음.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). 브라우저 최초 기존 단어장 첫 book-note 가정으로 실패, 복수 안내에서 해당 문장을 찾도록 검사 보정 후 31개 통과. 새 영어 제목/라벨/검색 안내·세션 확인 취소 검사 추가, 최종 `node scripts/check-browser.mjs` 32개 통과. `git diff --check` 통과(LF→CRLF 안내 경고). 도메인 변경 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 갱신. Git·배포 미실행, iPhone 설치 PWA에서 영어 후보·단어장·키보드 확인 대기.

## 아이콘 흰 배경 변경 (2026-10-24)

- 요청/변경: 파란 고리가 초록 배경에서 잘 보이지 않아 아이콘 바탕을 흰색으로 변경. `apps/web/public/icon.svg` 배경 `#ffffff`, 심볼 색·형태 유지. 192px·512px PNG 재렌더링, `apps/web/ICON-NOTES.md` 갱신.
- 검증: `node tmp/render-app-icons.mjs` 완료, 192px 아이콘 시각 확인. `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 이미지 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용/남은 작업: 루트 dist 갱신 완료. Git·배포 미실행, 실제 홈 화면 아이콘 갱신 확인 대기.

## 모두의 이음 이름 확정·아이콘 교체 (2026-10-24)

- 요청/변경: 앱 이름 ‘모두의 이음’ 확정. 기존 manifest·화면 이름 일치 확인, AGENTS·요구사항 확정 표시 갱신. 사용자 첨부 파랑/금색 연결 심볼을 기존 `apps/web/public/icon.svg` 형식의 경로로 재현하고 초록 배경 `#214e3d` 적용. 원본 픽셀 추출이 아닌 벡터 재현이며 텍스트·워터마크 제외. `icon-192.png`·`icon-512.png`를 Chromium canvas로 렌더링. `apps/web/ICON-NOTES.md`에 제작 경위 기록. 생성형 이미지 API 사용 없음.
- 검증: 512px 아이콘 시각 확인, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 이미지/명칭 변경으로 단위·브라우저 검사 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 아이콘 갱신. Git·배포 미실행. iPhone 기존 홈 화면 아이콘 갱신 여부 확인 대기. 기존 설치 아이콘이 남으면 홈 화면 아이콘을 제거 후 다시 추가하되 사이트 데이터는 삭제하지 않도록 안내. 사용자 제공 이미지의 이용 권리 검증과는 구분.

## 두음법칙 적용 안내 추가 (2026-10-24)

- 요청/변경: `App.tsx` 한자 후보 안내와 `IdiomBook.tsx` 검색창 아래에 두음법칙 적용 및 녹/록·유/류·이/리 예시 추가. 후보 안내에 정답은 원래 독음으로 입력함을 명시. 영어 변경 없음.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 문구 추가로 단위·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 갱신 완료, 실제 기기 확인 대기. Git·배포 미실행.

## 문제 후보 선정에도 두음 변이 허용 (2026-10-24)

- 요청/변경: `packages/shared/src/index.ts`의 `candidatesFor`가 단어장과 동일한 독음 정규화 함수를 사용하도록 변경. 녹 선택 시 록, 류 선택 시 유 등도 연결 후보가 됨. 후보 수·글자 활성화·후보 소진 판단은 해당 함수로 함께 반영. 세션 기출 제외·미출제 우선 유지. 정답은 선택 후보 원본 독음 비교 유지, 영어 변경 없음. 요구사항 갱신.
- 검증: `pnpm.cmd test` 19개, `pnpm.cmd build`, `pnpm.cmd build:vercel`, `node scripts/check-browser.mjs` 31개 통과. 문제 두음 변이·받침 구분·세션 제외·미출제 우선·과거 기출 복귀 단위 검사 추가. `git diff --check` 통과(LF→CRLF 안내 경고). 기존 영어 청크 경고, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 배포본 갱신. Git·실제 배포 미실행. 과거 ‘검색에만 적용’ 기록은 이번 변경 이전 기준. iPhone 확인 대기.

## 독음 검색 두음 변이 허용 (2026-10-24)

- 요청/변경: 한자 단어장 독음 검색에서 녹/록·유/류·이/리·녀/여 등을 같은 값으로 비교. `packages/shared/src/index.ts`에 순수 검색 정규화 함수 공개, `IdiomBook.tsx`에 연결. 받침·공백 정규화 유지, 부분 검색의 각 음절에 적용. 원본 데이터·정답 판정·후보 연결·영어는 유지.
- 근거/범위: [국립국어원 한글 맞춤법 제10~12항](https://www.korean.go.kr/kornorms/m/m_regltn.do) 2026-10-24 확인. 단어 첫머리의 표기 규칙을 참고한 검색용 확장이며 원문을 일괄 교정하지 않음.
- 검증: `pnpm.cmd test` 18개, `pnpm.cmd build`, `pnpm.cmd build:vercel`, `node scripts/check-browser.mjs` 31개 통과. 두음 변이·받침 보존·비대상 음절·퀴즈 판정 유지 단위 검사 및 녹/록 동일 목록 브라우저 검사 추가. `git diff --check` 통과(LF→CRLF 안내 경고). 기존 영어 청크 경고, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 배포본 갱신. Git·배포 미실행, iPhone 확인 대기.

## 한자 단어장 독음 전용 검색 (2026-10-24)

- 요청/변경: `apps/web/src/IdiomBook.tsx` 검색 대상을 독음만으로 제한. 한자 표기·뜻 제외, 부분 일치·공백 무시 유지. 검색 라벨·placeholder·요구사항·웹 README 갱신. 영어 검색 변경 없음.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). `node scripts/check-browser.mjs` 31개 통과: 한자 입력 미일치 및 ‘녹’ 검색이 독음 일치 항목만 반환하는 회귀 검사 추가. `git diff --check` 통과(LF→CRLF 안내 경고). 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 배포본 갱신. Git·실제 배포 미실행, 실제 iPhone 확인 대기.

## 영어 정답 입력창에 한자 키보드 대응 적용 (2026-10-24)

- 요청/승인: 한자 정답 입력창의 방식을 영어에도 동일 적용.
- 변경: `apps/web/src/EnglishLearning.tsx`에서 후보 위 입력창 배치·키보드 높이 안정 후 180ms 재정렬·viewport scroll 시 좌표만 갱신·위치 갱신마다 재포커스 방지·타이머 해제를 한자와 동일 적용. `styles.css`에서 영어 입력 포커스 중에도 하단 메뉴 숨김/해제 시 복구. 제목 단어 단위 줄바꿈은 기존 공통 스타일 적용.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). `node scripts/check-browser.mjs` 30개 통과: 영어 390×430 높이 축소에서 후보 위 입력창·후보 가시성·연속 viewport scroll 시 페이지 재스크롤 없음·하단 메뉴 숨김/복구 검사 추가. `git diff --check` 통과(LF→CRLF 안내 경고). 업무 규칙 변경 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 및 루트 dist 배포본 갱신. Git·실제 배포 미실행. iPhone 설치 PWA 영어 키보드·후보 전환·회전 확인 대기.

## 한 이음 최대 10문제로 축소 (2026-10-24)

- 요청/변경: 세션 최대 정답 수 20→10. `packages/shared/src/index.ts`의 SESSION_LIMIT 변경, 한자·영어 종료/진행도/완주 별 적립 기준 동시 적용. `App.tsx`·`EnglishLearning.tsx`·`LearningMilestones.tsx` 안내·완성 문구 및 단계별 색 10개(마지막 금색) 정리. 기존 완주 횟수·별 namespace와 값 보존. 요구사항·AGENTS·웹 README 갱신.
- 검증: `pnpm.cmd test` 17개, `pnpm.cmd build`, `pnpm.cmd build:vercel`, `node scripts/check-browser.mjs` 29개 통과. 9문제까지 별 미적립·10문제 종료/별 적립·양쪽 11개 카드(시작 포함)·10단계 색·오프라인/갱신 확인. `git diff --check` 통과(LF→CRLF 안내 경고). 테스트에 SESSION_LIMIT=10 명시 확인 추가 후 단위 검사 17개 재통과. 기존 영어 청크 크기 경고 유지, lint 명령 미등록.
- 적용/남은 작업: 로컬 수정 및 루트 dist 배포본 갱신. Git·실제 배포 미실행. iPhone 설치 PWA 확인 대기. 과거 진행 기록의 20문제는 변경 전 기준.

## 한자 정답 입력 제목 줄바꿈 보정 (2026-10-24)

- 요청/변경: 입력창 제목의 ‘한글 독음 입력’이 ‘입/력’으로 끊어지는 현상 확인. `apps/web/src/App.tsx`에서 문구를 별도 span으로 묶고 `styles.css`에서 한 덩어리로 줄바꿈하도록 지정. 제목은 단어 단위 줄바꿈, 닫기 버튼 축소 방지 적용.
- 검증: `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 작은 문구 표시 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정 및 루트 dist 배포본 갱신 완료. 실제 배포·iPhone 확인 대기. 영어 문구 변경 없음.

## 한자 정답 입력 중 하단 메뉴 가림 방지 (2026-10-24)

- 문제/변경: 사용자 iPhone PWA에서 키보드와 함께 하단 고정 메뉴가 올라와 후보를 가림. `apps/web/src/styles.css`에서 한자 플로팅 입력의 포커스 중 하단 메뉴를 숨기고 포커스 해제 시 복구. 메뉴 높이·Safe Area·입력창 배치 유지. 영어 변경 없음.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). `scripts/check-browser.mjs`에 입력 포커스 중 메뉴 숨김·닫기 후 복구 검사 추가. 최초 검사는 비활성 CDP 탭에서 CSS :focus가 성립하지 않아 실패, Page.bringToFront 및 포커스 반영 대기 후 최종 `node scripts/check-browser.mjs` 29개 통과. 숨김 조건은 플로팅 여부와 무관하게 한자 정답 입력 포커스에 적용. `git diff --check` 통과(LF→CRLF 안내 경고). 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 수정 및 루트 dist 배포본 갱신 완료. 실제 iPhone PWA 키보드 확인 대기. Git·실제 배포는 사용자 담당.

## iPhone PWA 정답 입력창 반복 이동 보정 (2026-10-24)

- 문제: 사용자 보고로 웹에서는 후보 위에 입력창이 표시되지만 PWA에서는 입력창이 위아래로 심하게 움직임. 앞선 한자 키보드 보정의 visualViewport scroll 처리에서 페이지 scrollBy를 다시 실행하는 순환 경로 확인. 실제 기기 이벤트 로그는 미수집.
- 변경: `apps/web/src/App.tsx`에서 위치 계산과 후보 스크롤을 분리. 후보 선택 시 정렬하고, viewport 높이 변화가 180ms 멈춘 뒤 한 번 재정렬. visualViewport scroll은 입력창 좌표만 갱신하며 페이지를 움직이지 않음. floating 좌표 갱신이 다시 정렬 effect를 실행하지 않도록 의존성 수정, 닫기·해제 시 타이머 취소. 후보 위 입력창 배치 유지, 영어 변경 없음.
- 검증: `pnpm.cmd build`, `pnpm.cmd build:vercel` 통과(TypeScript 포함, 기존 영어 청크 경고). 기존 브라우저 27개 통과 후 연속 visualViewport scroll 20회에 scrollBy가 호출되지 않는 회귀 검사 추가, `node scripts/check-browser.mjs` 최종 28개 통과. `git diff --check` 통과(LF→CRLF 안내 경고). 업무 규칙 변경 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 수정 및 루트 `dist/` 배포본 갱신. Git·업로드·배포 미실행. 실제 iPhone 설치 PWA에서 키보드 애니메이션·흔들림·후보 변경·회전 재확인 대기.

## Vercel 배포본 루트 dist 생성·인수인계 (2026-10-24)

- 요청/승인 범위: 최신 수정본의 Vercel 배포 준비. Git 작업·실제 배포는 사용자 담당이며 에이전트가 수행하지 않음.
- 변경: `package.json`에 `build:vercel` 추가, `vercel.json`의 Build Command 연결. `apps/web/vite.config.ts`의 vercel 모드에서 `../../dist`로 출력하여 저장소 루트 `dist`와 `outputDirectory:dist` 일치. 기존 로컬 build/preview 경로 `apps/web/dist` 유지. `docs/deploy-vercel.md`에 Root Directory `.`·명령·출력 경로와 새 빌드의 이전 산출물 정리 안내 반영. 앞선 화면·키보드·오답 라벨·줄바꿈 변경 포함.
- 검증: Node v24.22.0 / pnpm10.34.7 확인. `pnpm.cmd build:vercel`, `pnpm.cmd typecheck`, `pnpm.cmd test` 17개 통과. Node assert로 루트 dist 필수 파일·Vercel 명령/출력 경로·CSV/env 제외·로컬 빌드와 9개 파일 바이트 일치 확인. `node scripts/check-browser.mjs` 27개 통과(기존 4173 로컬 preview 대상, 루트 dist와 바이트 동일 확인). 기존 영어 청크 크기 경고 유지. `git diff --check` 통과(LF→CRLF 안내 경고). lint 명령 미등록.
- 산출물/적용: 루트 `dist/` 생성 완료(Git 제외 대상). Vercel은 사용자가 소스 push 후 `pnpm run build:vercel`로 재생성. 새 패키지 의존성·lockfile 변경 없음. 커밋·푸시·업로드·배포 미실행.
- 남은 작업: 사용자가 기존 Vercel 프로젝트의 Root Directory가 저장소 루트인지 확인 후 Git 반영·배포. 실제 iPhone 키보드·PWA 갱신·설치/오프라인 검증 대기. 현재 브라우저 통과를 실제 iOS 검증으로 간주하지 않음.

## 한자 단어장 문장 줄바꿈 개선 (2026-10-24)

- 요청/변경: 첨부한 한자 단어장의 ‘보세요.’가 중간에서 끊어지는 현상 수정. `apps/web/src/styles.css`에서 한자 단어장 안내·뜻·추가 안내·빈 목록 문장에 `word-break:keep-all; overflow-wrap:anywhere` 적용. 단어 단위 줄바꿈을 우선하고 영역보다 긴 단일 문자열은 넘침 방지. 영어 확대 적용은 별도 확인 전 보류.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). CSS 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 iPhone 확인 대기.

## 한자·영어 오답 복습 라벨 일치 (2026-10-24)

- 요청/변경: 양쪽 오답 항목에 ‘오답 복습’ 라벨 표시. 한자는 `IdiomBook.tsx`에 기존 구현을 확인했고, `apps/web/src/EnglishLearning.tsx`에 오답 기록이 있는 단어의 라벨을 동일한 `book-badge`로 추가. 오답노트 외 목록에서도 오답 기록이 있으면 표시하며 정답 후에도 보존된 오답 기록 기준 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 경고), `git diff --check` 통과(LF→CRLF 안내 경고). 표시 변경으로 단위 테스트 추가·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 기기 확인 대기.

## 한자 정답 입력창 키보드 가림 보정 (2026-10-24)

- 요청/문제: iPhone 홈 화면 실행에서 후보 선택 후 입력창이 키보드·입력 보조 바에 가려짐. 선택 후보는 키보드 위, 입력창은 후보 위에 배치 요청.
- 변경: `apps/web/src/App.tsx`의 한자 입력 배치에서 후보 목록 내부 스크롤과 페이지 스크롤을 조정하고 입력창을 후보 위에 고정 배치. visualViewport 높이·offsetTop 및 resize/scroll에 재계산, 하단 56px 여유 확보. 자동 목록 이동은 닫기 처리에서 제외하고 위치 변경 때마다 입력을 다시 focus하던 동작 제거. 공간이 부족하면 입력창 내부 스크롤 유지. 영어 확대 적용은 사전 확인 규칙에 따라 미적용.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). 기존 브라우저 26개 통과 후 `scripts/check-browser.mjs`에 390×430 가시 높이 축소 회귀 검사 추가, 재실행 27개 통과: 후보 가시 영역·입력창이 후보 위·포커스 유지. 실제 iOS 키보드/입력 보조 바 동작과는 구분. `git diff --check` 통과(LF→CRLF 안내 경고). 업무 규칙 변경 없어 단위 테스트 재실행하지 않음, lint 명령 미등록.
- 적용/남은 작업: 로컬 수정. 배포·실제 iPhone 키보드 표시/숨김·후보 전환·긴 후보·회전 확인 대기. 실제 기기에서 키보드 높이·보조 바 여유 적합성 확인 필요.

## 한자·영어 학습 화면 보조 글자 확대 (2026-10-24)

- 요청/변경: 홈에서 조정한 글자 크기도 양쪽 학습 화면에 적용. `apps/web/src/styles.css`에서 소개 소제목 12px, 소개 본문 기본 15px/모바일 13px, 헤더 보조 문구 기본 13px/모바일 12px, 단어 수·완주 안내 13px, 학습 안내·주 탭 15px, 단어장 분류 탭 13px, 하단 저장 안내 12px 적용. 앞선 간격 축소 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 경고), `node scripts/check-browser.mjs` 26개 통과(390px/1280px 넘침·양쪽 입력·오프라인·갱신 포함), `git diff --check` 통과(LF→CRLF 안내 경고). 업무 규칙 변경 없어 단위 테스트 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 iPhone 글자·줄바꿈·키보드 확인 대기.

## 한자·영어 학습 화면 모바일 간격 축소 (2026-10-24)

- 요청/변경: 앞선 진하기 조정에 이어 양쪽 학습 화면에도 홈의 간격 축소 적용. `apps/web/src/styles.css`의 540px 이하에서 헤더 56px·소개 패딩 12px/10px·제목 여백 8px/10px, 학습 패널 상단 margin 0·패딩 16px/18px, 탭 상하 여백 14px/12px·간격 6px, 문제 수 상단 여백 10px 적용. Safe Area 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 경고), `node scripts/check-browser.mjs` 26개 통과(390px/1280px 넘침·양쪽 플로팅 입력·오프라인·갱신 포함), `git diff --check` 통과(LF→CRLF 안내 경고). 업무 규칙 변경 없어 단위 테스트 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포 및 실제 iPhone 간격·키보드·회전 확인 대기.

## 한자·영어 학습 탭 진하기 조정 (2026-10-24)

- 요청/변경: 양쪽 학습 화면의 탭에도 진하기 조정 적용. `apps/web/src/styles.css`에서 퀴즈 풀기/나의 단어장 및 단어장 분류 탭의 기본 색상 `#426b52→#2d6050`, 선택 탭 굵기 `800` 적용. 기본 굵기는 기존 `700` 유지. 공통 하단 메뉴의 앞선 변경은 이미 모든 화면에 적용됨.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 기기 확인 대기.

## 하단 메뉴 글자·아이콘 진하기 조정 (2026-10-24)

- 요청/변경: 첨부한 하단 메뉴를 약간 진하게 표시. `apps/web/src/styles.css`에서 공통 하단 메뉴 기본 색상 `#748078→#53665c`, 굵기 `600` 적용. 선택 메뉴 강조는 기존 유지. 사용자가 지정한 홈·한자·영어 메뉴에 적용.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 기기 확인 대기.

## 홈 하단 저장 안내 줄바꿈 보정 (2026-10-24)

- 문제/변경: 하단 저장 안내의 마지막 ‘요.’만 다음 줄에 표시됨. `apps/web/src/styles.css`의 홈 footer에 `word-break:keep-all`을 적용하여 단어 단위로 줄바꿈. 긴 단일 문자열의 넘침 방지를 위해 `overflow-wrap:anywhere` 병행, 글자 크기 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 기기 확인 대기.

## 홈 시작 안내 간격·하단 안내 글자 조정 (2026-10-24)

- 요청/변경: `apps/web/src/styles.css`에서 ‘이렇게 시작해요’ 단계 간격 `12px→6px`, 목록 상하 여백 `16px→10px`. 안내 문단 `12px→13px`, 홈 footer `12px`, 두 문단 줄 높이 `1.55` 적용.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포·실제 기기 확인 대기. 학습 화면 변경 없음.

## 홈 헤더 소개 문구 줄바꿈 수정 (2026-10-24)

- 문제/변경: 글자 확대 후 ‘한자와 영어, 이어지는 배움’의 마지막 글자가 줄바꿈됨. 모바일 `.brand span`의 `max-width:155px` 제한을 홈 전용 선택자에서 해제하고 `white-space:nowrap` 적용(`apps/web/src/styles.css`). 요청한 글자 크기 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 표시 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포 및 실제 iPhone 확인 대기.

## 홈 학습 카드 보조 글자 확대 (2026-10-24)

- 요청/변경: 홈의 두 학습 카드에서 제목 크기는 유지하고 분류 문구 `11px→13px`, 설명 모바일 `13px→15px`·기본 `14px→15px`, 항목 수/시작하기 `13px→15px`로 확대(`apps/web/src/styles.css`). 홈 카드 양쪽에 적용하며 학습 화면 변경 없음.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 글자 크기 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정. 배포·실제 iPhone 확인 대기.

## 홈 소개 본문 글자 크기 확대 (2026-10-24)

- 요청/변경: 홈의 ‘한자도 영어도, 한 글자씩 이어 보세요.’ 및 다음 문장의 크기 확대. `apps/web/src/styles.css`에서 홈 소개 본문만 기본 `14px→15px`, 540px 이하 모바일 `12px→13px`로 조정.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 크기 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포 및 실제 기기 확인 대기.

## 홈 헤더 소개 문구 글자 크기 확대 (2026-10-24)

- 요청/변경: ‘한자와 영어, 이어지는 배움’ 크기를 홈 전용 `.home-page .brand span`에서 확대. 기본 `12px→13px`, 540px 이하 모바일 `10px→12px`. 학습 화면 헤더는 유지.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 글자 크기 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포 및 실제 기기 확인 대기.

## 홈 소개 소제목 글자 크기 확대 (2026-10-24)

- 요청/변경: ‘한 글자에서 시작하는 발견’ 글자 크기를 `11px`에서 `12px`로 확대. `apps/web/src/styles.css`에서 홈 소개 소제목만 지정.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 글자 크기 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정. 배포 및 실제 기기 확인 대기.

## 모바일 홈 소개와 카드 사이 여백 축소 (2026-10-24)

- 요청/변경: 첨부 화면의 소개 문구와 첫 학습 카드 사이 여백 축소. `apps/web/src/styles.css`의 540px 이하 `.intro.home-intro` 하단 패딩을 `20px`에서 `10px`로 변경.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 여백 변경으로 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정, 배포 및 실제 iPhone 확인 대기. 학습 화면·다른 플랫폼 변경 없음.

## 모바일 홈 상단 여백 추가 축소 (2026-10-24)

- 요청/변경: 모바일 홈 헤더 아래 소개 영역의 상단 패딩을 `22px`에서 `12px`로 축소(`apps/web/src/styles.css`, 540px 이하).
- 사용자 확인 정정: 앞선 화면은 사용자가 iPhone 홈 화면 바로가기로 실행했다고 확인함. 아래 이전 기록의 Safari 주소창 판단은 잘못된 해석이며 설치형 실행 모드는 에이전트가 직접 검사하지 않음.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고). `git diff --check` 통과(LF→CRLF 안내 경고). CSS 여백만 변경하여 단위 테스트·브라우저 검사 재실행하지 않음. lint 명령 미등록.
- 적용/남은 작업: 로컬 수정. 배포 및 실제 iPhone에서 변경 간격 확인 대기.

## 모바일 홈 화면 간격 축소 (2026-10-24)

- 요청/문제: 사용자 제공 iPhone 15 Pro Max 화면에서 전체적인 간격이 넓음. 첨부 화면에는 Safari 주소창이 있으며 설치형 PWA 단독 실행 여부는 확인하지 않음.
- 변경: `apps/web/src/App.tsx`에 홈 전용 클래스 추가. `styles.css`의 540px 이하 홈에서 헤더 높이·소개 여백·제목 크기·카드 패딩·아이콘·시작 버튼 간격 축소, 헤더 보조 문구 생략. 홈의 두 학습 진입 카드에 적용하며 학습 화면은 변경하지 않음.
- 검증: `pnpm.cmd --filter @idioms/web build` 통과(TypeScript 포함, 기존 영어 청크 크기 경고 유지). `node scripts/check-browser.mjs` 최초 CDP 9223 연결 거부로 실패, 전용 headless Chrome 실행 권한 승인 후 재실행하여 26개 통과. `tmp/browser-checks/home-mobile.png` 390×844 시각 확인: 두 카드의 시작 버튼까지 표시. `git diff --check` 통과(LF→CRLF 안내 경고). lint 명령 미등록, 업무 규칙 변경 없어 단위 테스트 재실행하지 않음.
- 적용/남은 작업: 로컬 수정만 완료. 커밋·푸시·배포 미실행. 수정본 배포 후 iPhone Safari·홈 화면 설치 PWA의 Safe Area·간격 확인 대기. Toss·Android·iOS 네이티브 변경/검증 없음.

## Vercel 출력 경로 수정·사용자 배포 성공 확인 (2026-10-24)

- 요청/사용자 확인: `vercel.json`의 `outputDirectory`를 `dist`로 수정하여 Vercel 배포 성공했다고 사용자 보고.
- 변경: 사용자 수정 설정 `dist` 유지. `docs/deploy-vercel.md`의 Output Directory를 현재 설정과 일치시키고 배포 상태 갱신. 아래 준비 기록의 `apps/web/dist` 설정·실제 배포 대기는 이번 사용자 보고 이전 상태다.
- 검증: Node JSON 파싱·assert로 `vercel.json` 구문과 `outputDirectory: dist` 확인 통과. `git diff --check` 통과(문서 LF→CRLF 변환 안내 경고). 앱 코드 변경이 없어 타입·테스트·빌드는 재실행하지 않음.
- 적용/남은 작업: 배포는 사용자가 수행. 배포 주소·커밋·deployment 식별자 미제공. 실제 Vercel Root Directory·빌드 로그·HTTP 헤더·공개 접속·PWA 설치/오프라인/갱신·기기 검증은 별도 확인 대기. Toss·Android·iOS 변경 없음.

## Vercel 배포 설정·Git 인수인계 준비 (2026-10-24)

- 요청/승인 범위: Vercel 배포 가능 상태까지 준비. Git 커밋·푸시는 사용자 담당. 실제 업로드·프로젝트 생성·배포는 수행하지 않음.
- 설정: 루트 `vercel.json`에 Vite·저장소 루트 기준 pnpm frozen install/build·`apps/web/dist` 출력 및 HTML/SW/manifest HTTP 재검증 헤더 추가. 해시 탐색이라 전체 경로 rewrite 없음. Node를 검증된24.x로 고정, `.vercel/` Git 제외. 메타/manifest 소개에 한자·영어 반영. API 키·서버·의존성 추가 없음.
- 배포 장애 예방: Git 인덱스의 천자문 CSV는 LF, 현재 원본은 CRLF여서 Linux 체크아웃 시 검토 해시가 달라질 위험 확인. `.gitattributes`에서 학습 CSV·천자문 자료의 바이트 보존(-text)과 CRLF 검사 규칙 지정. 원본 파일은 재작성하지 않음. 사용자가 속성과 해당 데이터 변경을 함께 스테이징해야 하며 Git 인덱스는 조작하지 않음.
- 안내: `docs/deploy-vercel.md`에 Root Directory를 저장소 루트로 지정·Corepack 활성 환경 변수·Git 반영 파일·배포 후 PWA/HTTPS/업데이트/Origin별 기록 분리·사용자 실행 순서 작성. README·웹 README·AGENTS 최신화. 공식 Vercel 문서2026-10-24 확인 링크는 안내 문서에 기록.
- 검증: `pnpm.cmd typecheck` 통과, `pnpm.cmd test`17개 통과, `pnpm.cmd build` 통과, `node scripts/check-browser.mjs`26개 통과. `pnpm.cmd install --lockfile-only --frozen-lockfile --offline --ignore-scripts` 통과(클라우드 신규 의존성 설치와는 구분). Node 일회성 assert로 출력 필수5개 파일·검토 CSV해시·git hash-object 필터 전후 원본 바이트 동일·정적 출력에 CSV/검토JSON/환경파일 없음·재검증 헤더 설정 확인. `git diff --check` 최초 CRLF를 공백으로 인식하여 실패, 속성에 whitespace=cr-at-eol 지정 후 통과. 기존 영어 청크 크기 경고 유지.
- 미검증/다음: 실제 Vercel Linux 빌드·HTTP 헤더·고정 운영 주소·휴대폰 설치/키보드/업데이트 검증 대기. 실제 배포 성공으로 표시하지 않음. 커밋·푸시·업로드·배포 없음.

## 영어 학습 개선사항 한자 적용 (2026-10-24)

- 요청/승인: 영어 영역에서 작업한 기능 중 한자에도 적용 가능한 기능 적용.
- 변경: `App.tsx` 한자 이음 기록을 시작+정답 단일 카드의2열 지그재그로 변경. 독음·뜻·천자문 출처와 카드 사이 선택 한글 표시 유지. 단계별 색 테두리·n/20 배지·20번째 금색 완성 강조. 한자 제목 옆 완주 별 등급 추가, `idioms:web:hanja:completed-sessions:v1`에 영어와 분리 저장하며20문제 완주만 적립. 기존 이력 역산 없이0회부터 집계. 선택 후보 근처 플로팅 입력·오답 힌트·비겹침·스크롤 닫기·재열기 및 정답 후 카드 최상단 이동 적용.
- 구조: `LearningMilestones.tsx`에 웹 앱 내부 별 표시·기록 읽기·단계 색상만 추출하여 양쪽 사용. 새 패키지·플랫폼 공통 UI 없음. 영어 동의어·예문은 한자로 확대하지 않음. `styles.css` 한자 카드 독음·한자 서체와 스크롤 보정 추가. 요구사항 갱신.
- 검증: `pnpm.cmd build` 타입 포함 통과, `pnpm.cmd test`17개 통과, `node scripts/check-browser.mjs` 최종26개 통과. 한자 플로팅 선택·비겹침·스크롤 닫기·재열기, 지그재그·20색·완성 강조·19문제까지 미적립·9→10 완주 승급·정답 후 카드0px 정렬·재접속 및 영어 저장 분리 검사 추가. 첫 회귀 검사는 기존 카드 개수 기대값1(변경 후2)로 실패 후 갱신하여 통과. `git diff --check` 통과. 모바일 캡처 `tmp/browser-checks/hanja-journey-mobile.png` 시각 확인. 기존 영어 청크 경고 유지.
- 적용/남은 작업: 로컬만 변경. 사용자 화면·실제 휴대폰 키보드·플로팅 터치 확인 대기. 이전 ‘영어만 적용’ 기록은 이번 확대 전 상태. 커밋·업로드·배포 없음.

## 영어 정답 후 현재 단어 카드 상단 정렬 (2026-10-24)

- 요청: 정답 후 이음 기록의 하단이 보이지 않고 방금 맞힌 단어 카드가 화면 최상단에 오도록 이동.
- 변경: `EnglishLearning.tsx` 현재 카드 ref 및 정답 사슬 길이 변경 후 다음 프레임의 상단 스크롤 정렬 추가. 이음 기록은 위쪽에 유지. 메뉴 이동·뜻 펼치기에는 자동 스크롤하지 않음. 한자 변경 없음.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 24개 통과(영어1~19번째 정답 후 카드 상단 좌표가 화면0px±1px인지 확인 추가), `git diff --check` 통과. 단위 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 적용/미검증: 로컬만 변경. 실제 휴대폰 가상 키보드 종료 후 위치는 사용자 확인 대기. 커밋·업로드·배포 없음.

## 영어20문제 세션 완주 별 등급 (2026-10-24)

- 요청/확정: 영어 제목 옆 누적 풀이 등급, 이음1회는20문제 세션 완주로 확정. 작은 별1=1회·중간1=10회·큰1=100회.
- 변경: `EnglishLearning.tsx` 제목 옆 별 크기별 등급·누적 완주 횟수와 첫 별 안내 추가. 기존3339개 자료 수는 제목 아래에 유지. 20번째 정답에서만 별도 저장 키에 횟수 적립하고 세션 중복 적립 방지. 123회는 큰1·중간2·작은3, 큰 별10개 이상은 개수로 압축. 저장 경계의 안전한 정수 검사 및 읽기·쓰기 오류 안내. CSS에 반응형 별 크기·그룹 표시 추가. 과거 단어 기록에서 완주 수를 역산하지 않고 새로0회부터 집계. 한자 변경 없음.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 24개 통과: 19문제 이하 미적립·9→10 승급·20문제 완주 후 오프라인 재접속 유지·1/9/99/100/123/1000회 별 분해 및390px 넘침·잘못된 음수 기록 안내 검사 추가. `git diff --check` 통과. 기존 영어 청크 경고 유지.
- 적용/미검증: 로컬만 변경. 사용자 별 표시·실제 기기 확인 대기. 브라우저 데이터 삭제 시 별 기록도 삭제되며 기기간 동기화 없음. 커밋·업로드·배포 없음.

## 영어 이음 성취 단계 색상·완성 강조 (2026-10-24)

- 요청: 색상환보다 단계가 올라가는 성취감을 전달하도록 영어에 먼저 변경 승인.
- 변경: `EnglishLearning.tsx`의 20색을 초록1~5·청록/파랑6~10·남색/보라11~15·자주/주황16~19·금색20으로 변경. 각 카드에 색 배경 단계 배지(n/20), 기록 상단에 ‘이번 이음 n/20’ 표시. `styles.css`에서 마지막 카드 금색 배경·은은한 그림자와 ‘20개 이음 완성’ 강조. 시작 카드는 중립색 유지. 실제 실력 등급이나 점수는 추가하지 않음. 이전 먼셀20색 적용 기록은 변경 전 상태. 한자 화면 변경 없음.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 23개 통과(20개 단계 배지·완성 문구·20/20 표시 검사 추가), `git diff --check` 통과. UI 변경으로 단위 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 적용: 로컬만 변경. 사용자 화면·실제 기기 확인 대기. 커밋·업로드·배포 없음.

## 역유유외 보류 판단 정정·추가 (2026-10-24)

- 요청: 사용자 易輶攸畏(역유유외)의 경솔한 언행 경계 풀이 제시.
- 판단 정정: 기준 전사본 易의 역 훈음과 현대 대조표의 역유유외·경솔함 경계 풀이를 다시 확인. 이유유외 변경 근거 부족과 기존 역유유외의 출제 가능 여부를 혼동한 이전 보류는 과도하여 해제. 사용자 제시 문장만으로 승인한 것이 아니라 기존 직접 근거와 대조하여 판단.
- 변경: `six-followup-review.json` 199 승인·독음 유지·뜻 간결화. 재생성 스크립트·검토 CSV/해시·회귀 검사·카탈로그·요구사항·AGENTS·웹 README 최신화. 현재 천자문250개 중 중복1개 제외 신규249개·통합915개·보류0개. 과거 보류1개/914개 기록은 이번 적용 전 상태.
- 검증: `python -B scripts/finalize-cheonjamun.py`, `pnpm.cmd build` 타입 포함, `pnpm.cmd test` 17개, `node scripts/check-browser.mjs` 23개, `git diff --check` 통과. 기존 영어 청크 경고 유지.
- 적용: 로컬만 변경. 실제 기기 확인 대기. 커밋·업로드·배포 없음.

## Antigravity 보류6개 결과 검토·5개 추가 (2026-10-24)

- 요청: 사용자 Antigravity 완료 보고 후 결과 인수. `data/cheonjamun/evidence/run-six-20261024-1006/` 3개 파일 확인. 입력 해시·6개 ID 중복/누락·원본 값·제안 필수 필드·기존 근거 해시 일치 통과. 초안과 기존 근거·Qwen 결과·Antigravity 결과는 수정하지 않음.
- 검토: Codex가6개 제안 전부 확인. 석봉/광주 전사본·천자문 대조표·사기·한국민족문화대백과 직접 열람. 잘못된 백과 URL E0028096(서원리)을 E0028161(서전인물유취)로 별도 정정하여 부열 확인. 검색/홈페이지 링크만으로 사전 독음 확인을 주장하거나 판각 연대·이체자 오각을 확정한 설명은 채택하지 않음. 원본 스캔 전수·전문가 감수와 구분.
- 반영: 066·140·157·201·239 독음 유지, 구절 뜻 간결화 후 추가. 검토본249·신규248·통합914개. 199 易輶攸畏의 이유유외 변경은 직접 근거 부족으로 미채택·출제 보류 유지. 복수 독음 판정 추가 없음.
- 파일: `reviewed/six-followup-review.json`에 실제 근거·입력 해시·한계 기록, `scripts/finalize-cheonjamun.py`가 후속 결과 해시 확인·재생성하도록 수정. 검토 CSV/ledger·검사·카탈로그·AGENTS·요구사항·웹 README 갱신. 과거909개/보류6개 기록은 이번 적용 전 상태.
- 검증: `python -B scripts/finalize-cheonjamun.py`, `node scripts/prepare-data.mjs` 통과. `pnpm.cmd test` 최초 기존244/909 기대값으로2개 실패, 신규5개/보류1개 기대값 갱신 후17개 통과. `pnpm.cmd typecheck`, `pnpm.cmd build`, `node scripts/check-browser.mjs` 23개 통과. `git diff --check` 통과. 기존 영어 청크 경고 유지.
- 남은 작업/적용: 199 직접 독음 근거 보완, 사용자 새5개 화면·실제 기기 확인 대기. 로컬만 변경. 커밋·업로드·배포 없음.

## 영어 이음 단계별20색 테두리 (2026-10-24)

- 요청: 먼셀20색 상환으로1~20단계 진행도 표시.
- 변경: `EnglishLearning.tsx`에 R→YR→Y→GY→G→BG→B→PB→P→RP 순서의 화면 근사색20개를 두고 정답 순번별 테두리에 적용. 시작 카드는 중립색 유지. `styles.css` 테두리3px로 변경, 단계 숫자 유지. 한자 변경 없음.
- 근거/한계: 2026-10-24 X-Rite 공식 먼셀 안내의 색상환 순서 확인: https://www.xrite.com/-/media/xrite/files/literature/l10/l10-300_l10-399/l10-315_munsell_defining_color_multipage_brochure/l10-315_munsell_defining_color_en.pdf . 색은 별도 선택한 화면용 근사색이며 표준 색표·동일 명도/채도의 정확한 sRGB 변환으로 표시하지 않음.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 23개 통과(정답20개 테두리 색 고유성·20단계 확인 추가), `git diff --check` 통과. 기존 영어 청크 경고 유지. 단위 검사 재실행하지 않음.
- 적용: 로컬만 변경. 사용자 화면·기기 확인 대기. 커밋·업로드·배포 없음.

## 영어 이음 기록 지그재그 카드 배치 (2026-10-24)

- 요청: 첨부 붉은 그림처럼 영어 이음 기록을 두 칸씩 지그재그 연결.
- 변경: `EnglishLearning.tsx` 기록에 시작 단어+정답 단어를 각1회 카드로 표시하고 카드 사이 선택 알파벳·방향 화살표 추가. `styles.css`에 2열 오른쪽→아래→왼쪽 반복 배치·긴 단어 줄바꿈 추가. DOM 읽기 순서는 학습 순서 유지. 한자 화면은 변경하지 않음.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 23개 통과(영어 시작 포함21개 카드·20개 연결·첫6개 지그재그 위치 검사 갱신), `git diff --check` 통과. 기존 영어 청크 경고 유지. 단위 검사 재실행하지 않음.
- 적용/미검증: 로컬만 변경. 사용자 화면·실제 기기 확인 대기. 커밋·업로드·배포 없음.

## 영어 플로팅 열림 직후 자동 스크롤 닫힘 방지 (2026-10-24)

- 문제: 사용자 스크롤 후 후보가 선택되어도 입력창이 안 보인다는 재보고. 선택 직후 스크롤 이벤트가 발생하면 바로 닫히는 코드 경로 확인. 첨부 환경의 실제 이벤트 순서까지 확정한 것은 아님.
- 변경: `EnglishLearning.tsx`에서 열림 직후 두 프레임 동안 자동 scroll 이벤트의 닫기 처리를 보류. 사용자 wheel/touchmove는 즉시 닫기. `styles.css`에서 후보 목록 overflow-anchor 비활성화. 예약 프레임 정리 추가.
- 검증: `pnpm.cmd build` 타입 포함 통과(예약 프레임 정리 한 줄 추가 전). `node scripts/check-browser.mjs` 최종23개 통과: 재선택 직후 scroll 이벤트에도 열림 유지·사용자 wheel 시 닫힘 확인 추가. 중간 검사는 즉시 scroll 닫힘을 기대하던 조건과 버블링 없는 합성 wheel로 실패하여 실제 처리 방식에 맞게 보완. `git diff --check` 통과. 기존 영어 청크 경고 유지.
- 적용/미검증: 로컬만 변경. 사용자 환경 재확인·실제 휴대폰 키보드/관성 스크롤 대기. 커밋·업로드·배포 없음.

## 영어 후보 스크롤 후 플로팅 재열기 보완 (2026-10-24)

- 문제/원인: 위아래 공간이 부족하면 플로팅을 닫던 조건과 라디오/라벨에 한정된 클릭 영역으로 재선택 때 입력창이 보이지 않을 수 있었음.
- 변경: `EnglishLearning.tsx`에서 후보 뜻·여백 클릭도 선택·재열기 지원. 공간이 부족하면 더 넓은 쪽에 높이를 제한하여 내부 스크롤로 표시하고 선택 후보는 덮지 않음. 이전 ‘공간 부족 시 하단 입력 복귀’ 기록은 변경 전 상태.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 23개 통과. 실제 목록 scrollTop 변경→닫힘→스크롤 후 보이는 후보의 뜻 클릭→재열기·비겹침 확인 추가. `git diff --check` 통과. 단위 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 적용/미검증: 로컬만 변경. 실제 휴대폰 키보드·관성 스크롤 확인 대기. 커밋·업로드·배포 없음.

## 플로팅 입력창의 선택 후보 가림 수정 (2026-10-24)

- 문제: 화면 하단에서 입력창 위치를 강제 보정하며 선택한 후보 위에 겹칠 수 있었음.
- 변경: `EnglishLearning.tsx`에서 선택 카드와 실제 입력창 높이를 측정해 카드 아래 우선·부족하면 위에 배치. 양쪽 모두 공간이 없으면 플로팅을 닫고 기존 하단 입력으로 복귀하여 후보를 덮지 않음. 오답 힌트 높이·가상 키보드 가시 영역 변경에도 재계산.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 최종23개 통과. 후보1·후보2 선택 시 입력창과 카드 비겹침 검사 추가, `tmp/browser-checks/english-floating.png` 시각 확인. 최초 브라우저 검사는 화면 밖 후보를 클릭하는 기존 테스트 조건으로 실패, 화면에 후보를 보인 후 클릭하도록 보완하여 통과. `git diff --check` 통과. 기존 영어 청크 경고 유지.
- 적용/미검증: 로컬만 변경. 실제 휴대폰 키보드 동작 확인 대기. 커밋·업로드·배포 없음.

## 영어 후보 선택 시 플로팅 정답 입력 (2026-10-24)

- 요청: 하단 정답 영역까지 스크롤하지 않고 후보 근처에서 입력. 후보 목록을 스크롤하면 플로팅 닫기.
- 변경: `EnglishLearning.tsx`의 기존 입력 폼을 선택 카드 근처에 고정 위치로 표시하고 preventScroll 포커스 적용. 후보 전환·같은 후보 재클릭 지원, 목록 스크롤·닫기·Escape·메뉴 이동·정답 후 닫기. 입력값·선택은 닫힌 뒤 유지하고 기존 하단 입력 사용 가능. 플로팅 내부에 오답 힌트 표시. visualViewport/화면 크기에 따른 위치 보정. `styles.css`에 입력 카드 스타일 추가. 영어에만 적용.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 최종23개 통과(플로팅 생성·포커스·목록 스크롤 닫힘·재열기·후보 전환 추가). 키보드 위치 보완 후 빌드·브라우저 재검사도 통과. `git diff --check` 통과. 단위 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 미검증/적용: 실제 휴대폰 가상 키보드·입력창 위치·터치 스크롤은 사용자 확인 대기. 로컬만 변경. 커밋·업로드·배포 없음.

## 영어 후보 동의어 라벨 추가 (2026-10-24)

- 요청/변경: `EnglishLearning.tsx` 후보 동의어 앞에 ‘동의어:’ 라벨 추가. 브라우저 검사의 기대 문구도 갱신.
- 검증: `pnpm.cmd build` 타입 포함 통과, `git diff --check` 통과. 문구만 변경하여 브라우저·단위 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 적용: 로컬만 변경. 커밋·업로드·배포 없음.

## 영어 후보 글자 수·동의어 배치 (2026-10-24)

- 요청: 영어 후보 첫 줄은 라디오·글자 수·동의어, 다음 줄은 뜻으로 변경.
- 변경: `EnglishLearning.tsx` 후보 번호·품사 표시 대신 글자 수와 기존 동의어 표시. 동의어 빈 값은 생략하며 접근성 후보 이름 유지. `styles.css`에 라디오 고정 너비·왼쪽 정렬·긴 동의어 줄바꿈 추가. 요구사항의 이전 동의어 후보 제외 정책 갱신.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 22개 통과(영어 후보 글자 수·동의어·뜻 데이터 일치 검사 추가), `git diff --check` 통과. 기존 영어 청크 크기 경고 유지. 단위 검사 재실행하지 않음.
- 적용: 로컬만 변경. 사용자 화면 확인 대기. 커밋·업로드·배포 없음.

## 한자 후보 첫 줄 배치 정리 (2026-10-24)

- 요청: 첫 줄을 라디오 버튼·01·한자로 배치하고 다음 줄에 뜻 표시. 우측 ‘후보 1 선택’ 문구 제거.
- 변경: `App.tsx` 한자 후보의 label 안에 라디오·번호·한자를 묶고 접근성 이름 유지. `styles.css`에서 한자 라디오 너비·왼쪽 정렬 지정. 영어는 이번 적용 대상에서 제외.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 기존22개 통과, `git diff --check` 통과. 기존 영어 청크 경고 유지. 단위 검사 재실행하지 않음.
- 적용: 로컬만 변경. 사용자 화면 확인 대기. 커밋·업로드·배포 없음.

## 영어 동의어 표시 추가 (2026-10-24)

- 문제: 기존 영어 데이터의 synonym 필드는 이관되어 있으나 UI 표시가 누락됨.
- 변경: `EnglishLearning.tsx` 현재 단어 카드의 예문 위와 단어장 뜻 아래에 기존 동의어 표시. 공백/빈 값이면 생략. 원본 어휘 내용과 후보 힌트는 변경하지 않음.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 최종22개 통과(현재 카드 동의어와 데이터 일치 추가). 추가 검사 변수 중복 선언·초기화 순서 오류로 중간2회 실패 후 수정하여 통과. `git diff --check` 통과. 기존 영어 청크 경고 유지. 단위 검사 재실행하지 않음.
- 적용: 로컬만 변경. 기존 동의어의 의미 정확성 재검수는 수행하지 않음. 실제 기기 확인 대기. 커밋·업로드·배포 없음.

## 영어 예문 해석 펼치기 (2026-10-24)

- 요청: 영어 ‘예문’ 옆에 해석 보기 버튼 추가.
- 변경: `EnglishLearning.tsx`에 해석 보기/접기·접근성 상태 추가. 한국어 해석 기본 숨김, 정답·새 세션에서 접힘. 영어 예문은 계속 표시하며 해석 없는 항목은 버튼 생략. `styles.css`에 예문 제목과 작은 버튼 가로 정렬 추가. 이전 예문 해석 상시 표시 기록은 변경 전 상태.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 21개 통과(예문 해석 기본 숨김·펼침·접기 추가), `git diff --check` 통과. 단위 검사 재실행하지 않음. 기존 영어 청크 크기 경고 유지.
- 적용: 로컬만 변경. 실제 기기 확인 대기. 커밋·업로드·배포 없음.

## 이음 표현 및 잠정 앱 이름 반영 (2026-10-24)

- 요청: 한자·영어의 ‘연결’을 ‘이음’ 등으로 변경 승인. 잠정 앱 이름 ‘모두의 이음’ 제시.
- 변경: `App.tsx`·`EnglishLearning.tsx` 학습 안내를 ‘이음의 시작’·‘이어갈 글자’ 등으로 수정. 상단·하단, `index.html` 제목, `manifest.webmanifest` 이름에 잠정 이름 적용. `AGENTS.md`·요구사항에 잠정 상태 기록. 네트워크 연결 문구·패키지명·저장 namespace 유지.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 20개 통과(390px/1280px 넘침·오프라인·갱신 포함), `git diff --check` 통과(LF→CRLF 안내). 기존 영어 청크 크기 경고 유지. 문구 변경으로 단위 검사 재실행하지 않음.
- 적용/남은 작업: 로컬만 변경. 공식 이름 확정·실제 기기 설치 이름 확인 대기. 커밋·업로드·배포 없음.

## 뜻 보기 버튼 크기 축소 (2026-10-24)

- 요청: 사용자 첨부 한자·영어 화면의 뜻 보기 버튼이 큼.
- 변경: 양쪽 `.meaning-toggle`의 테두리·배경 제거, 높이44px→28px·글자11px·여백 축소. 키보드 포커스·펼침 동작 유지. 앞선 44px 기록은 변경 전 상태.
- 검증: `pnpm.cmd build` 타입 포함 통과, `git diff --check` 통과. 스타일만 변경하여 단위·브라우저 검사 재실행하지 않음. 기존 영어 청크 경고 유지.
- 적용: 로컬만 변경. 사용자 화면 확인 대기. 커밋·업로드·배포 없음.

## 한자·영어 현재 카드 뜻 펼치기 (2026-10-24)

- 요청: 한자 독음 옆 뜻 보기 라벨을 영어에도 적용. 향후 한자 변경의 영어 확대 적용은 사전 확인하도록 `AGENTS.md`와 요구사항에 기록.
- 변경: `App.tsx`·`EnglishLearning.tsx` 현재 카드에 뜻 보기/접기 버튼 및 접근성 펼침 상태·대상 연결 추가. 기본 숨김, 정답 연결·새 세션에서 접힘. CSS에 44px 터치 영역·키보드 포커스 표시 추가. 후보·단어장·사슬 뜻 및 영어 예문 유지.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 20개 통과(한자 뜻 보기/접기·정답 후 접힘, 영어 뜻 보기/접기 포함). `git diff --check` 통과. 도메인 변경이 없어 단위 검사 재실행하지 않음. 기존 영어 청크 크기 경고 유지.
- 적용/남은 작업: 로컬 변경만 완료. 실제 기기 확인 대기. 커밋·업로드·배포 없음.

## 상단 안내 문구 높이 정렬 (2026-10-24)

- 문제: 브랜드 내부의 작은 소개 문구가 큰 제목의 글자 기준선에 맞춰져 오른쪽 안내보다 아래에 표시됨.
- 변경: `apps/web/src/styles.css`의 `.brand`를 inline-flex 및 세로 중앙 정렬로 변경하여 소개 문구와 오른쪽 안내의 중심 높이를 맞춤.
- 검증: `pnpm.cmd build` 타입 포함 통과, `git diff --check` 통과(LF→CRLF 안내). 단순 CSS 정렬 변경으로 단위·전체 브라우저 검사 재실행하지 않음. 사용자 화면 확인 대기.
- 적용: 로컬만 변경. 커밋·업로드·배포 없음.

## 학습 선택 홈 화면 추가 (2026-10-24)

- 요청/분담: 사용자 화면 확인(1번)과 Antigravity 천자문 보류6개 지시(3번)는 사용자 진행. 앱 홈 화면을 먼저 구현하고 공개 준비·Toss/Android/iOS는 1·2·3 이후 진행.
- 변경: `apps/web/src/App.tsx`에 기본 홈·한자909개/영어3339개 학습 카드·이용 순서·하단 홈 메뉴·브랜드 홈 이동 추가. 기존 직접 링크와 홈 왕복 시 퀴즈 상태 유지. `styles.css`에 반응형 홈 및 숨김 스타일, `docs/requirements.md`에 동작 기록.
- 검사 변경: `scripts/check-browser.mjs`에 홈 기본 진입·카드·390px·퀴즈 유지 검사 추가. 실행 중 발견한 기존 한자 선택 기대값을 현재 한글 독음 선택 규칙으로 교정. 한자 정규화의 브라우저 검사 한 항목은 한글 후보 연결 검사로 변경했으며 정규화 자체의 신규 검증으로 표시하지 않음.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 최종18개 통과(홈·한자·영어·오프라인·갱신 포함). 최초 CDP 연결 실패 후 권한 승인받아 전용 headless Edge 재실행. 이어진 기존 검사 기대값 불일치는 수정 후 통과. `git diff --check` 통과(LF→CRLF 안내). 업무 규칙 변경이 없어 단위 검사 재실행하지 않음. 모바일 홈 캡처 `tmp/browser-checks/home-mobile.png` 시각 확인.
- 남은 작업: 사용자 화면 확인·실제 휴대폰 PWA 설치/standalone·키보드·회전·갱신 검증, 천자문 보류6개 근거 결과 인수. 기존 영어 청크 약1.03MB 경고 유지.
- 적용: 로컬 구현만 완료. 커밋·푸시·업로드·배포 없음. 실제 기기 검증은 이번 앱 내부 홈 구현과 별도.

## 영어 하단 단어 수 표시 통일 (2026-10-24)

- 요청: 두 학습 화면의 하단 안내 형식을 맞추고 영어 단어 수도 표시.
- 변경: `App.tsx`에서 기존 `data/english/source.json`의 rows를 사용해 ‘글자잇기 · 영어 학습 3339개’ 표시. 한자는 기존 ‘글자잇기 · 한자 학습 909개’ 유지. 영어 전체 데이터를 추가 로딩하지 않고 이관 메타데이터의 개수 사용.
- 검증: `pnpm.cmd build` 타입 포함 통과, `git diff --check` 통과(LF→CRLF 안내 존재). 기존 영어 청크 크기 경고 유지. 단순 문구 변경으로 단위·브라우저 검사 재실행하지 않음.
- 적용: 로컬만 변경. Git 커밋·푸시·배포 없음.

## 한자·영어 소개 문구 복원 (2026-10-24)

- 요청: 이전 한자 소개 문구 복원 및 영어에도 같은 위치·스타일로 소개 추가.
- 변경: `App.tsx`에 학습별 소개 영역 추가. 한자는 ‘아는 말이 이어지면, 배움이 되는 순간.’, 영어는 ‘아는 단어가 이어지면, 배움이 되는 순간.’ 표시. `styles.css`에서 소개 폭을 학습 패널과 맞추고 요구사항 갱신. 앞선 소개 제거 기록은 이번 복원 전 상태.
- 검증: `pnpm.cmd build` 타입 포함 통과. `git diff --check` 통과(LF→CRLF 안내 존재). 현재 .git 생성 확인으로 이전 ‘Git 저장소 없음’은 과거 상태다. 문구/스타일 변경으로 단위·브라우저 검사 재실행하지 않음. 기존 영어 청크 크기 경고 유지.
- 적용: 로컬만 변경. 사용자 담당 Git 커밋·푸시 및 배포는 수행하지 않음.

## 작업 마무리·다음 작업 인수인계 (2026-10-24)

- 현재 상태: 한자 학습909개(기존666·천자문 신규243) 및 영어 학습3339개 로컬 구현. 상위 한자/영어 메뉴·각 퀴즈/단어장 계층과 화면 배치 통일, 영어 반복 철자·예문/해석·학습별 하단 안내 반영.
- 최종 코드 검증: 직전 예문/하단 안내 변경에서 `pnpm.cmd build` 타입 포함 및 `node scripts/check-browser.mjs` 16개 통과. 단위 검사17개는 앞선 메뉴 계층 변경 시 통과했으며 이후 UI 변경에서 재실행하지 않았다. 기존 영어 청크 약1.03MB 경고 유지. 예문 표시 자체의 별도 자동 검사는 미실행. 이번 마무리는 기록 정리만 수행.
- 다음 작업: Antigravity에 `docs/prompts/cheonjamun-six-followup.md`를 전달해 천자문 보류6개만 근거 보완 → Codex가 결과 검토 후 추가 반영. 사용자 브라우저 확인·PWA 실제 설치/기기 검증 대기. 이미지는 보류 유지.
- 적용/승인: 로컬 변경만 완료. 커밋·푸시·업로드·배포·공개 출시를 수행하지 않았다. 공개 배포와 출시는 사용자 담당. `.git`이 없어 Git diff/커밋 검증 불가.

## 영어 예문 표시·하단 안내 교정 (2026-10-24)

- 요청: 영어 단어에 예문을 표시하고 영어 화면에 나오는 한자성어 안내 교정.
- 변경: `EnglishLearning.tsx` 현재 단어 카드에 기존 데이터의 영어 예문·한국어 해석 추가(빈 값은 생략). `styles.css`에 예문 구역 스타일 추가. `App.tsx` footer를 선택 학습에 맞게 표시하고 요구사항 갱신. 후보 목록에는 정답이 포함된 예문을 추가하지 않았다.
- 검증: `pnpm.cmd build` 타입 포함 통과. `node scripts/check-browser.mjs` 기존 16개 시나리오 통과(390px·영어·오프라인 포함). 이번 예문 문구 자체의 별도 자동 검사는 미실행. 기존 영어 청크 경고 유지. `.git` 부재로 `git diff --check` 미실행.
- 적용: 로컬만 변경. 배포 없음.

## 한자·영어 학습 화면 배치 통일 (2026-10-24)

- 문제: 이전 메뉴 계층 변경 후 한자는 탭 아래 큰 소개 영역, 영어는 패널 내부 제목·탭으로 시작하여 배치가 달랐다.
- 변경: `App.tsx` 한자 소개 영역 제거 및 제목·항목 수·탭을 패널 내부로 이동. `EnglishLearning.tsx`와 같은 learning-shell/learning-tabs/learning-count 스타일 적용. 두 화면 모두 제목 → 탭 → 안내 → 진행 표시 → 문제 카드 순서와 동일한 폭·모바일 여백 사용. 기존 퀴즈·기록 상태 유지. CSS·요구사항·브라우저 선택자 갱신.
- 검증: `pnpm.cmd build` 타입 포함 통과, `node scripts/check-browser.mjs` 16개 통과(390px/1280px·메뉴·사슬·영어·오프라인/갱신). 업무 규칙 변경이 없어 단위 검사는 재실행하지 않음. 기존 영어 대용량 청크 경고 유지. 실제 기기 미검증. `.git` 부재로 `git diff --check` 미실행.
- 적용: 로컬만 변경. 배포 없음.

## 한자·영어 학습 메뉴 계층 정리 (2026-10-24)

- 요청: 한자 학습과 영어 학습을 같은 상위 수준에 두고 각 학습 아래 단어장 배치.
- 변경: `App.tsx` 하단 메뉴를 한자 학습·영어 학습 두 개로 정리. 한자 내부에 퀴즈 풀기·나의 단어장 메뉴를 추가하여 기존 영어 내부 메뉴와 계층을 맞췄다. 한자 메뉴는 마지막 하위 화면을 기억하며 퀴즈 컴포넌트를 유지한다. 헤더 학습 명칭·styles.css·요구사항·브라우저 검사 선택자 갱신.
- 검증: `pnpm.cmd build` 타입 포함 통과, `pnpm.cmd test` 17개 통과, `node scripts/check-browser.mjs` 16개 통과(하위 메뉴 이동 중 퀴즈 유지·단어장·영어·390px·오프라인/갱신 회귀). 기존 영어 청크 크기 경고 유지. 실제 기기 검증 미실행. `.git`이 없어 `git diff --check` 미실행.
- 적용: 로컬만 변경. 업로드·배포 없음.

## 영어 선택 글자의 중복 표시 통일 (2026-10-23)

- 요청: 영어도 한자성어처럼 원래 철자 순서대로 중복 글자를 표시.
- 변경: `packages/shared/src/english.ts`의 선택 글자 중복 제거 해제. `EnglishLearning.tsx`의 버튼 key에 위치를 포함하여 반복 글자도 개별 렌더링. THAT은 T·H·A·T로 표시. 요구사항과 기존 영어 회귀 검사 기대값 갱신.
- 검증: `pnpm.cmd test` 17개 통과(THAT 및 LIVING ROOM의 반복 글자 포함). `pnpm.cmd build` 타입 검사 포함 통과. 기존 영어 대용량 청크 경고 유지. 브라우저 화면 검사는 이번 변경에서 미실행. `.git`이 없어 `git diff --check` 미실행.
- 적용: 로컬만 변경. 배포 없음.

## Qwen 결과 검토·천자문 부분 통합 (2026-10-23)

- 요청: Qwen 완료 결과 검토 후 기존 한자성어와 통합. 가성비 원칙에 따라 수정/불확실 85개와 유지 표본 10개만 Codex가 개별 검토했다. Qwen 전체 완료 250개(유지165/수정79/불확실6). 이전 ‘진행 중’ 기록은 이번 확인 전 상태다.
- 판단: 8자 대구 번역을 4자에 합치는 오류 및 기준 전사본의 이체자 교체 제안은 제외했다. Qwen 제안은 231 독음(염필륜지)만 채택하고 225/231 뜻을 추가 교정했다. 남은 유지155개는 개별 의미 재검토 없이 구조 검사만 수행했으며 전문가 전수 감수로 표시하지 않는다.
- 데이터: `scripts/finalize-cheonjamun.py`와 `data/cheonjamun/reviewed/`에 입력 해시·250개 처리·실제 범위·출제 가능한244개를 기록. 보류066/140/157/199/201/239는 출제 제외. 원본 초안·근거·기존666개 CSV와 영어 데이터는 불변. 기존 부창부수 1개는 ID·뜻·종류를 유지하여 통합909개(천자문 신규243개). 기준 전사본을 1583 간행본이라고 확정한 조사 설명은 채택하지 않았다.
- 구현: `scripts/prepare-data.mjs`에서 검토본 해시 확인·자료 종류 검사·검색 정규화 중복 제거 후 앱 JSON 생성. 기존 출처 컴포넌트가 천자문 카드·후보·사슬·한자성어장에 표시된다. 분류 카탈로그·요구사항·AGENTS·웹 README 갱신. `docs/prompts/cheonjamun-six-followup.md`는 Antigravity의 6개만 보완할 지시문이며 아직 실행하지 않았다.
- 검증: `python -B scripts/finalize-cheonjamun.py`, `node scripts/prepare-data.mjs` 통과(검토본244/통합909). `pnpm.cmd test` 17개 통과. `pnpm.cmd build` 타입 검사 포함 통과. `node scripts/check-browser.mjs` 16개 통과: 천자문 출처 네 위치·정답 연결, 20개 무중복 사슬·기존 기록·영어·오프라인·갱신 회귀 확인. 브라우저 검사는 통합 JSON을 사용하도록 수정했다.
- 환경: 프리뷰 최초 실행은 고정 node 경로 부재로 실패해 실제 설치 경로 사용. headless Edge는 샌드박스 GPU 프로세스 종료로 첫 검사 실패, 도구 권한 승인 후 실행하여 최종 검사 통과. `.git`이 없어 `git diff --check` 미실행.
- 남은 항목: 보류6개 직접 근거 보완·사용자 브라우저/실제 설치·기기 확인. 기존 영어 청크 약1.03MB 경고 유지. 이미지는 보류 유지. 로컬만 반영했으며 업로드·배포·출시 없음.

## 기존 영어 데이터 이관·알파벳 연결 학습 구현 (2026-10-23)

- 요청: t-crossword-app의 words_completed.csv/기존 JSON을 활용해 알파벳 선택→뜻·품사·글자 수로 후보 선택→영어 단어 입력 방식의 학습 추가.
- 데이터: 기존 프로젝트 규칙·변환 코드 확인. CSV/JSON 각3339개, 단어 중복0, 복합어/영미 철자4개 확인. `scripts/import-english.mjs`로 모든 학습 필드·난이도·순서 대조 후 `data/english/words.json` 스냅샷 및 `source.json` 입력 해시 생성. 즐겨찾기/출제 상태 제외, 원본 프로젝트 읽기만 수행. 새 어휘 의미 전수 검수는 범위 밖이며 기존 사용자 자료를 재사용.
- 구현: 순수 `packages/shared/src/english.ts`에 후보·정답·길이·철자 힌트 규칙. `EnglishLearning.tsx`에 20문제 사슬·선택 후보 판정/오답·후보40개 추가·단어장(검색/즐겨찾기/완료/오답)·예문. 영어 저장 namespace 별도. App 하단 영어 메뉴와 지연 로딩·메뉴 이동 상태 유지, 반응형 스타일 추가. 한자 계약/화면을 영어에 억지로 재사용하지 않음. 카탈로그·요구사항·AGENTS·웹 안내 갱신.
- 검증: `node scripts/import-english.mjs D:\DEV\t-crossword-app` 통과(3339개 CSV/JSON 전 필드 대조). `pnpm.cmd test` 최종15개 통과. 최초 빌드는 내부 .ts import 옵션 누락으로 실패, noEmit 환경에 allowImportingTsExtensions 추가 후 `pnpm.cmd build` 재실행 통과(타입 포함). 이관 스크립트로 재생성 후 테스트/빌드 재검증 통과.
- 브라우저: `node scripts/check-browser.mjs` 15개 시나리오 통과. 영어 정답 후보 숨김·선택 후보만 오답/힌트·20개 무중복·단어장 저장·390px 넘침 없음·오프라인 재접속 확인. 기존 한자 퀴즈·사슬·저장·PWA 갱신 회귀도 통과. `tmp/browser-checks/english-mobile.png` 캡처 생성. 최종 데이터 재생성은 필드 순서 변경만이며 동일 학습 내용 검증 후 브라우저 반복 생략.
- 경고/미검증: 영어 별도 JS 청크 약1.03MB(gzip 약283KB)로 Vite 500KB 크기 경고 유지. 영어 메뉴 진입 시 로딩하되 PWA 설치 캐시에 포함하므로 캐시 용량 증가. 실제 설치·사용자 기기 검증 및 배포 미실행. .git 부재로 Git diff 검사 불가.
- 적용: 로컬 PWA·데이터 스냅샷만 변경. 기존 영어 프로젝트·천자문 초안·이미지 변경 없음. Qwen 천자문 작업과 별개로 진행.

## 한자성어·천자문 종류 식별 및 출처 표시 준비 (2026-10-23)

- 요청: 현재 자료를 한자성어/천자문으로 식별하고 천자문만 '출처: 천자문' 표시.
- 구현: `packages/shared/src/index.ts`의 학습 계약에 필수 category(idiom/cheonjamun) 추가, 기존 CSV는 로딩 시 idiom 분류·명시한 잘못된 종류 거절·기존 ID 유지. `scripts/prepare-data.mjs`의 생성 JSON은 모든 행에 종류 포함. `App.tsx`에서 JSON 종류를 실행 시 검증. `ContentSource.tsx`를 현재 카드·후보·사슬 양쪽·한자성어장에 연결. 한자성어는 라벨 없이 유지.
- 파일 식별: `data/content-catalog.json`에 기존 CSV·검수 이력·천자문 초안/근거/검수 파일의 종류와 역할 등록. 기존 원본·스냅샷·현재 진행 중인 Qwen 입력/결과는 해시를 깨뜨리지 않고 경로·입력 ID로 식별. AGENTS·요구사항·Qwen 지시문에 규칙 반영. 미승인 천자문을 앱에 통합하지 않음.
- 검증: `pnpm.cmd test` 12개 통과(분류 보존/잘못된 종류 거절/기존 ID 검사 추가). 최초 빌드/타입 검사는 JSON의 string 추론과 리터럴 타입 차이로 실패, 로딩 경계에서 종류 검증·타입 축소 후 `pnpm.cmd build`, `pnpm.cmd typecheck` 재실행 통과. 기존666개로 생성 확인. 브라우저 및 천자문 포함 실제 화면 검사는 이번에 미실행(통합 전).
- 적용: 로컬 코드·식별 카탈로그·문서만 변경. Qwen 전수 작업이나 원본 CSV·검수 해시 변경 없음. 배포 없음. .git 부재로 Git diff 검사 불가.

## 천자문 보완 근거 인수·로컬 Qwen 검수 시험 (2026-10-23)

- 후속 재검증: 최종 프롬프트로 같은 명령 재실행 완료. `qwen-20261023-232300-457030/results.json`의 5개 중 001/004 유지, 140/201/239 불확실. 001의 다음 구절 혼합 제안 해소, 결과 형식·원본 불변 검사 통과. 아래 '최종 프롬프트 재실행 전'은 이 후속 확인 전 상태.
- 전수 실행 시작: `python -B scripts/review-cheonjamun-local.py --all`을 숨김 로컬 프로세스 PID 31628로 실행. 진행 로그 `tmp/qwen-cheonjamun-20261023-232411.out.log`, 오류 로그 같은 이름의 `.err.log`. 아직 250개 완료/최종 검수로 표시하지 않음. 다음 인수 시 실제 완료 수·오류 및 수정/불확실 항목 확인 필요.

- 요청: Antigravity 근거 보완 완료 보고 후 결과 인수.
- 검증: 초안 해시·250개 근거 ID 일치, supported235/partial15 집계 확인. Antigravity 전용 캐시의 원자료 3개를 실제 읽어 기존 해시 일치 확인. 이 분류는 의미 승인 수가 아님.
- 구현: `scripts/review-cheonjamun-local.py` 작성. localhost Ollama qwen3:14b에 구절·근거 전달, 4096 컨텍스트·추론 출력 비활성·JSON Schema·입력/응답 저장·ID/원본 값/출처 ID 검증·원본 불변 확인. `data/cheonjamun/review/pilot-review.md`에 결과와 후속 범위 기록.
- 실행: `python -B scripts/review-cheonjamun-local.py` 첫 실행은 결과 필드 형식 오류로 004에서 중단. 스키마 강제 후 동일 명령 재실행은 지정 5개 완료(001수정 제안, 004/140/201/239 불확실). 항목당 약7~20초. 최종 결과 `data/cheonjamun/review/qwen-20261023-232046-801251/results.json`.
- 판단/보완: 001 제안이 다음 구절 뜻을 합치는 오류여서 미채택. 서지 연대·사전 검색 URL 대응 재확인 필요. 대구 상대 구절과 기준 판본 유지 지시를 추가했으나 이 최종 보완 프롬프트는 아직 재실행 전. 전체250 검수도 미실행이며 통과로 세지 않음.
- 적용: 초안/기존 CSV/앱 변경 없음. 실제 의미 검토 한계를 기록했고 자동 승인·배포·이미지 작업 없음. Python 구문 확인 수행, 앱 검사 미실행. .git 부재로 Git diff 불가.

## Antigravity 천자문 초안 인수·구조 검사 (2026-10-23)

- 요청: 사용자 보고에 따라 Antigravity 자료 생성 결과 확인.
- 인수: `data/cheonjamun/draft/`의 CSV·sources.json·review-notes.json·handoff.md 4개 파일 확인. 250행·1000자·고유999자(戚 2회), 전부 draft. 이견 기록 55개. 초안과 기존 학습 데이터는 수정하지 않음.
- 검증: `python -B scripts/check-cheonjamun-draft.py` 통과. ID/순서·4자/4음절·필수 값·상태·출처 ID 참조 검사 및 기록된 CSV SHA-256 일치. 결과 `data/cheonjamun/review/intake.json` 작성. 내용 정확성 승인과 구분.
- 미확인: 인수 기록의 scratch 원자료 파일 3개 부재. 사전 URL은 홈페이지 수준으로 항목별 독음 근거 불충분. Qwen에 전달할 한정된 외부 근거 발췌 없음. 초안의 미확인0 주장과 후속 결정 목록을 보완해야 함.
- 후속: `docs/prompts/cheonjamun-antigravity-evidence.md` 작성. 기존 Antigravity 대화에 근거 보완 요청 후 Qwen 배치 검수 연결. 대량 재조사·Qwen 자체 기억 검증·앱 통합은 미실행. 이미지 작업 보류 유지. 문서/인수 도구 변경으로 앱 검사 미실행, .git 부재로 Git diff 검사 불가.

## 천자문 자료 생성·초벌 검수 지시문 준비 (2026-10-23)

- 요청: 천자문 자료 생성부터 맡길 도구를 지정하고 실행 프롬프트 작성.
- 변경: `docs/prompts/cheonjamun-antigravity.md`에 공개 근거 조사·판본 선정·4자 250구절 CSV·출처/이견/인수인계 산출물 지시 작성. `docs/prompts/cheonjamun-qwen.md`에 근거 기반 배치 비교와 JSON 결과 계약 작성. 요구사항에 사용자 확정 4자 단위와 분담 등록.
- 검증: 문서 경로·내용·후행 공백 확인. 문서만 변경하여 앱 검사 미실행. .git 부재로 Git diff 검사 불가.
- 적용/남은 작업: 프롬프트만 준비. 조사·자료 생성·Qwen 검수는 아직 실행하지 않음. 사용자가 Antigravity에 첫 프롬프트를 실행한 뒤 실제 결과를 인수. Qwen 파일 전달/저장 스크립트는 산출물 확인 후 준비. 기존 CSV·앱·이미지·배포 변경 없음.

## 로컬 Qwen 설치·실행 상태 확인 (2026-10-23)

- 요청: 천자문 조사·검수 분담 전 로컬 Qwen 설치 준비.
- 결과: 기존 Ollama 0.40.8과 `qwen2.5-coder:14b`(9.0 GB, ID `9ec8897f747e`) 설치 확인. 추가 설치·모델 다운로드 없이 기존 모델 사용. AGENTS 분담 절에 확인 상태 기록.
- 검증: `Get-Command ollama,lms,llama-cli,nvidia-smi -ErrorAction SilentlyContinue`에서 Ollama 발견. 샌드박스 하드웨어 조회는 권한 거부로 실패, 도구 권한 승인 후 `ollama --version`, `ollama list` 확인. `ollama run qwen2.5-coder:14b "Reply with exactly READY and nothing else."` 종료 코드 0·`READY` 응답 확인.
- 범위/남은 작업: 기본 추론 동작만 확인. 천자문 자료 검수 성능·자동 파일 인수인계·Antigravity 직접 실행은 아직 미검증. 앱 변경·배포 없음. 천자문은 4자 구절 단위라는 사용자 확정에 따라 후속 지시문 준비 가능.

## 로컬 LLM·Antigravity 조사 분담 원칙 등록 (2026-10-23)

- 요청: Codex는 사용자와 코딩을 중심으로 작업하고 조사·자료 검수는 로컬 Qwen2.5 Coder 14B/Antigravity CLI를 활용. 분담 가능한 업무는 착수 전에 알리고 다른 프로젝트에도 응용할 수 있게 AGENTS에 기록.
- 변경: `AGENTS.md` 9절에 도구별 역할, 사전 안내, 프롬프트/인수인계 형식, 원본 보존, 결과 형식·입력 버전 검사, 수정/충돌 중심 검토와 표본 확인, 최종 반영 책임, 실행 환경 미확인 시 사용자 실행 인계 원칙 추가.
- 검증: 변경 내용 및 문서 후행 공백 검사. 문서 변경만으로 앱 테스트·빌드는 미실행. .git 부재로 Git diff 검사 불가.
- 적용/남은 항목: 현재 저장소 문서만 갱신. 도구 설치·연결·호출·자료 전달·배포는 수행하지 않음. 실제 분담 작업 시 설치/명령/접근 기능 확인 후 지시문 준비. 다른 저장소에는 해당 절을 병합해야 적용됨.

## 후보 선택 판정·오답 대상 및 힌트 수정 (2026-10-23)

- 요청/문제: 대언장어에서 대기만성을 맞히려다 틀렸는데 출발 한자성어인 대언장어가 오답으로 기록됨. 사용자가 후보를 먼저 선택하는 흐름으로 변경 요청.
- 구현: `App.tsx`에서 후보 라디오 선택 후 입력 활성화, 선택 후보만 독음 판정. 오답은 선택 후보 ID로 저장하고 후보별 시도 횟수·선택 후보만 독음 힌트 표시. 후보 전환 시 입력 비움. 사후 동음이의어 선택 UI 제거. `IdiomBook.tsx`에 정확한 후보 오답 안내, 기존 v1은 보존하되 새 v2 오답 목록에서 제외하고 이전 기록 안내 표시. 스타일·AGENTS·요구사항·웹 안내 갱신. 과거 '출발 한자성어 복습' 기록은 변경 전 기준.
- 검증: `pnpm.cmd build` 통과(타입 포함), `pnpm.cmd test` 11개 통과. `node scripts/check-browser.mjs` 최종 14개 통과. 후보 선택 전 제출 불가·다른 후보 독음 거절·힌트 1개·대언장어→대기만성 오답/정답·후보 전환 시 힌트 격리와 복귀·기존 v1 보존 및 목록 제외를 검사. 기존 20개 사슬·학습장·오프라인·갱신 검사 통과. 추가 재현 검사 추가 후 브라우저 재실행.
- 작업 중 조치: 첫 Python 치환 명령은 PowerShell 따옴표 해석으로 실패해 파일 변경 없이 중단, 명시적 패치로 수정. 이후 타입 검사·빌드 통과 확인.
- 적용/미검증: 로컬 Web/PWA만 변경, 배포 없음. 기존 오답에서 의도한 후보를 복원할 수 없어 자동 변환하지 않음. 사용자 실제 기기 확인 대기. .git 부재로 Git diff 검사 불가.

## 나의 한자성어장 추가 (2026-10-23)

- 요청: 첨부 단어장 화면처럼 한자성어를 살펴보고 모아 두는 별도 페이지 구성.
- 구현: `apps/web/src/IdiomBook.tsx`에 전체·즐겨찾기·학습완료·오답노트, 한자/독음/뜻 검색(NFKC·爲/為), 한자·독음·뜻 목록, 별표 토글, 결과 없음 안내, 40개씩 더 보기 추가. `App.tsx`에 해시 기반 메뉴 전환과 브라우저 기록 저장 연결. 메뉴 이동 중 퀴즈 상태 유지. `styles.css`에 반응형 목록·고정 하단 메뉴·Safe Area 반영. 요구사항 갱신.
- 기록 기준: 완료는 새 기능 추가 후 실제 정답 항목만 기록(과거 출제 이력에서 완료 추정 안 함). 오답노트는 오답 당시 출발 한자성어를 복습 대상으로 기록하며 특정 정답 후보를 틀렸다고 단정하지 않는다. 즐겨찾기/완료/복습은 별도 브라우저 저장소 사용, 저장 실패 안내 제공. 로그인·동기화 미추가.
- 검증: `pnpm.cmd build` 통과(타입 검사 포함), `pnpm.cmd test` 11개 통과. `node scripts/check-browser.mjs` 13개 시나리오 통과: 검색 정규화·즐겨찾기 저장/해제·학습완료·오답 복습·메뉴 이동 시 퀴즈 유지·390px 가로 넘침 검사 추가. 기존 사슬20개·오프라인·갱신 검사도 통과. `tmp/browser-checks/idiom-book-mobile.png` 캡처를 직접 확인.
- 적용/미검증: 로컬 Web/PWA 변경. 실제 설치·사용자 기기 확인·Toss/Android/iOS 검증·배포 없음. .git 부재로 Git diff 검사 불가. 이미지는 보류 유지. 예문·유의어는 별도 검수 데이터가 없어 표시하지 않음.

## 페이지 용어 한자성어로 통일 (2026-10-23)

- 요청/변경: `apps/web/src/App.tsx`의 소개·사슬 제목·현재 카드·힌트·안내·피드백·완료 메시지·접근성 이름에서 '성어'를 '한자성어'로 통일. 이미 '한자성어'인 문구는 중복 치환하지 않음.
- 검증: 정규식으로 단독 '성어' 잔존 및 '한자한자성어' 중복 없음 확인. `pnpm.cmd build` 통과(타입 검사 포함). 문구 변경으로 브라우저·단위 검사 반복 미실행. `.git` 부재로 Git diff 검사 불가.
- 적용: 로컬 Web/PWA 문구만 변경. 학습 데이터·판정 규칙 변경 및 배포 없음.

## 중복 연결 여정 패널 제거 (2026-10-23)

- 요청/변경: 위쪽 문제 사슬과 중복되는 '나의 연결 여정' 패널을 `apps/web/src/App.tsx`에서 제거. 연결 기록은 기존 사슬만 표시하며 사용법·새 세션 시작 버튼 유지. `docs/requirements.md` 반영.
- 검증: `pnpm.cmd build` 통과(타입 검사 포함). `node --check scripts/check-browser.mjs` 통과. 브라우저 검사 스크립트의 삭제된 패널 참조를 실제 사슬 기준으로 교체하고 패널 부재 확인 추가. 이번 단순 패널 제거에서는 브라우저 전체 실행은 미실행, 사용자 화면 확인 대기. `.git` 부재로 Git diff 검사 불가.
- 적용: 로컬 Web/PWA만 변경. 데이터·업무 규칙 변경 및 배포 없음.

## 정답 이후 문제 사슬 누적 표시 (2026-10-23)

- 요청: 정답을 입력한 뒤에도 이전 문제들이 사라지지 않고 사슬처럼 이어져 보이도록 변경.
- 구현: `apps/web/src/App.tsx`에서 연결 시 선택한 한자를 함께 기록하고 현재 카드 위에 이전 성어 → 정답 성어를 순서대로 누적 표시. 각 성어의 한자·독음·뜻과 연결 글자를 표시하며 20개까지 유지한다. 새 세션에서 연결 글자와 누적 목록을 함께 초기화한다. `styles.css`에 작은 화면에서도 줄바꿈되는 사슬 카드 추가. `docs/requirements.md`에 동작 명시.
- 검증: `pnpm.cmd test` 11개 통과. `pnpm.cmd build` 통과(타입 검사 포함). `node scripts/check-browser.mjs` 12개 시나리오 통과: 첫 문제/정답/선택 글자 표시, 20개 연결 누적 보존, 새 세션 초기화 검증 추가. 기존 390px·1280px 가로 넘침/오프라인/업데이트 검사도 통과.
- 실행 중 조치: 샌드박스 내 브라우저 실행 뒤 CDP 연결 거부로 최초 브라우저 검사 2회 실패. 도구 권한 승인으로 전용 숨김 Edge 실행 후 동일 검사 통과. 첫 스타일 조회의 파일명 오류는 실제 `styles.css`로 정정해 확인.
- 적용/미검증: 로컬 PWA 변경만 반영. 사용자 브라우저 화면 확인 대기. 새로고침 시 진행 세션 초기화 정책 유지. 실제 설치·모바일 기기 검증 및 배포는 미실행. `.git` 부재로 Git diff 검사 불가.

## 보충 38개 교차 검수 완료 (2026-10-23)

- 요청: 사전 직접 정의가 없다는 이유로 남겨둔 38개를 에이전트가 직접 찾아 한자·독음·뜻까지 검토하고 필요한 교정을 반영.
- 결과: 38개 모두 대조·판단 완료. 가무담석 등 34개 유지, 갈이천정·견위수명·기취여란·회자인구 4개 뜻 보완. EBS 해설·고전 원문·기관 자료·구성 낱말/속담 사전·교육 해설을 교차 확인했다. 불벌부덕의 상충 웹 해설은 고전 문맥으로 배제. 모든 역사적 용례의 전문가 감수와는 구분한다.
- 변경 파일: 최종 CSV의 meaning 4개, `scripts/apply-supplementary-review.py`, `data/content-audit/supplementary-review.json`(38개 판단·근거), `applied-supplementary-review.json`, 최신 검수 대기표·semantic-review·review-notes·supplementary-sources·structural. `docs/content-audit-supplementary.md`에 38개 표와 수정 전후를 기록하고 본 보고서·요구사항·AGENTS 갱신.
- 보존: `data/content-audit/history/2026-10-23-before-supplementary-review/`에 적용 전 CSV·문서·보고서 보관. 666개 행·순서·ID·한자·독음·이미지 파일명·제작 승인 필드 유지, 뜻 4개가 있는 행 외 원본 바이트 동일. 누적 교정은 36개 행(뜻30·한자6·독음1, 중복 포함). 현재 SHA-256 `156dc218768679eae5213e618881370023f0205d91a4eb9b8eb98218b6f7914b`.
- 검증: `python -B scripts/apply-supplementary-review.py` 통과(38개 일치·4개 교정·데이터 보존 검증). `python -B scripts/audit-content.py --unihan tmp/content-audit/Unihan.zip` 완료(중복0, 기존 별음 후보3·자료누락1 유지). `pnpm.cmd test` 11개 통과. `pnpm.cmd build` 통과(tsc 타입 검사 포함, 666개 학습 JSON 재생성).
- 적용/미검증: 로컬 데이터·문서·빌드만 변경. UI·업무 로직 변경이 없어 브라우저 검사는 반복하지 않음. Git 저장소 부재로 `git diff --check` 불가. 실제 설치·기기·출시 대기, Toss·Android·iOS 상태 변화 없음. 이미지 작업은 보류 유지, 업로드·배포 없음.
- 후속 확인: 아래 이전 기록의 '38개 추가 확인 필요'는 이번 검수 전 상태이며 해소됨. 직접 사전 조회 원본의 해시는 당시 입력을 보존한다. 이전 `scripts/finalize-content-review.py`는 이전 검수 입력용이며 최신 CSV의 재검증에는 이번 적용 로그·자동 내용 검사를 사용한다.

## 한자 검색 정규화·대표 뜻 전수 1차 대조 (2026-10-23)

- 요청: 한자 검색 정규화와 뜻 정확성 검수. 아래 과거의 정규화 미구현·사전 대조 대기는 이번 작업 전 상태다.
- 구현: `packages/shared/src/index.ts`에 NFKC·爲/為 후보 검색 정규화와 명시적 ID 이력 이전표 추가. `apps/web/src/App.tsx`에서 이전 이력을 보존한다. 같은 세션 제외·다른 세션 미출제 우선 유지. 단위·브라우저 회귀 검사 추가.
- 데이터: 666개 우리말샘 조회 완료(최종 오류 0). 628개 직접 사전 정의와 대표 뜻을 대조하고 38개는 보조 자료 확인으로 구분. 근거에 따라 32개 행에 뜻 26개·한자 6개·독음 1개 교정(중복 포함). 백락일고를 백낙일고로 교정. 춘치자명은 이전 확대 제안을 철회하고 기존 뜻 유지.
- 주요 파일: 최종 CSV, `scripts/fetch-dictionary.py`, `scripts/apply-content-review.py`, `scripts/finalize-content-review.py`, `scripts/audit-content.py`, `data/content-audit/` 근거·수정 전후·대기표, `docs/content-audit.md`, 요구사항·웹 안내. 교정 전 자료는 `history/2026-10-23-before-meaning-review/`에 보존.
- 검증: `python -B scripts/finalize-content-review.py` 통과(666행·지정 32행만 변경, 뜻26/한자6/독음1, 나머지 필드·행 바이트 보존). `python -B scripts/audit-content.py --unihan tmp/content-audit/Unihan.zip` 완료(중복0, 기존 별음 후보3·자료누락1 유지). `pnpm.cmd test` 11개, `pnpm.cmd typecheck`, `pnpm.cmd build` 통과. `node scripts/check-browser.mjs` 11개 통과(이력 이전·利/利 연결·20문제·오프라인·갱신 포함).
- 수집 중 조치: 최초 네트워크 제한은 도구 권한 승인 후 재실행. 사전 무결과 페이지를 오류로 세던 파서와 일시적 응답 수신 실패를 보완해 전체 재조회 성공. .git 부재로 Git diff 검사는 불가.
- 적용: 로컬 CSV·코드·문서·빌드만 변경. 현재 CSV SHA-256 `913d0ea44242ce821f3b361199b953bb8ede83c808a4ea35bc4b22e6310728a1`. 이미지·제작 승인 필드 유지. 업로드·배포·출시 없음.
- 미검증/다음: 38개 직접 사전 근거 보강 및 전체 용례·교육 표현 전문가 검수. 실제 설치·실기기 확인 대기. Toss·Android·iOS 미구현 상태 유지. 사용자 공개 승인·출시 작업은 별도이며 이미지 작업은 계속 보류.


## 텍스트 우선 공개 및 이미지 보류 확정 (2026-10-23)

- 요청/확정: 이미지 제작은 작업 중 일시 보류. 텍스트 학습으로 먼저 공개하고, 데이터 정제 후 이미지를 완성해 추가한다.
- 변경: `AGENTS.md`, `docs/requirements.md`, `docs/content-audit.md`, `apps/web/README.md`에 공개 범위·우선순위 반영. 이미지 완성·매핑 검증은 첫 공개 조건에서 제외하고 후속 이미지 추가 단계로 분리했다. 기존의 이미지 후속 작업 기록은 이 계획에 따라 해석한다.
- 검증: `rg -n`으로 이미지·공개 관련 문구 확인, 변경 문서 후행 공백 검사 통과. 문서만 변경하여 앱 검사 미실행. 현재 텍스트 앱 코드·CSV·이미지·제작 자료는 변경하지 않았다. `.git` 부재로 Git diff 검사 불가.
- 적용: 로컬 계획 문서만 갱신. 이미지 생성·API 호출·업로드·배포 없음. 사용자의 이번 설명은 공개 방향 확정이며 실제 배포 실행 위임은 아니다.
- 다음 작업: 한자 검색 정규화와 텍스트 내용 검수. 공개 전 텍스트 기능·PWA 검증 및 사용자 출시 절차 준비. 이미지 제작 재개는 별도 요청 시 진행.

## 글자 수 제한 없음 확정 (2026-10-23)

- 요청/확정: 4자 낱말 퀴즈가 아니며 한자성어·한자어의 글자 수를 제한하지 않는다.
- 변경: `AGENTS.md`, `docs/requirements.md`, `docs/content-audit.md`에 명시. 현재 구현도 한자 전체를 순회하고 입력 길이를 4자로 제한하지 않아 코드·CSV 변경은 불필요했다.
- 검증: `rg -n`으로 관련 규칙 확인. 변경 문서 후행 공백 검사 통과. 문서만 변경하여 앱 검사 미실행. `.git` 부재로 Git diff 검사 불가.
- 적용/남은 작업: 로컬 문서만 변경. 검색 정규화·뜻 전수 대조는 별도 후속 작업이며 글자 수로 콘텐츠를 제외하지 않는다.

## 표기 중복 3쌍 정리 (2026-10-23)

- 요청/승인: 사용자가 권토중래·귤화위지·맥수지탄을 각각 하나만 남기도록 명시적으로 지시. '귤화위치'는 기존 데이터의 '귤화위지'로 해석했다.
- 변경: 최종 CSV에서 卷土重來·橘化爲枳·麥秀之歎 3행 제거. 捲土重來·橘化為枳·麥秀之嘆 유지, 669개 → 666개. 나머지 행의 원본 바이트·인코딩·이미지 파일명 보존. 정리 전 CSV·검수 자료·보고서를 `data/content-audit/history/2026-10-23-before-dedup/`에 보관했다.
- 변경 파일: `sajaseongeo_image_working.csv`, `packages/shared/test/quiz.test.mjs`, `data/content-audit/` 현재 보고서·검수표 및 이전 스냅샷, `AGENTS.md`, `README.md`, `docs/requirements.md`, `docs/content-audit.md`, 이 진행 기록. 앱용 JSON·빌드도 재생성했다. 과거 695개 제작·승인 자료는 변경하지 않았다.
- 검증: 정리 전 원본에서 지정 3행만 제거한 바이트와 최종 CSV가 일치함을 확인. `python -B scripts/audit-content.py --unihan tmp/content-audit/Unihan.zip` 통과: 666행, 동일 독음 그룹 0. `pnpm.cmd test` 7개 통과(세 그룹 단일 항목·세션 재출제 방지 회귀 포함). `pnpm.cmd typecheck`, `pnpm.cmd build` 통과.
- 후속 확인: 현재 검수 대기표·앱용 JSON도 각각 666행이며 세 대상 독음이 하나씩만 존재함을 확인했다. 부가 PowerShell 개수 확인은 처음에 JSON 배열을 한 번 더 감싸 잘못 집계하여 실패했고, 래핑을 제거한 재확인은 통과했다. 원본 대비 지정 3행 외 바이트 불변 확인도 통과했다.
- 남은 항목: 뜻 전수 사전 대조·뜻 보완안은 미적용. 호환 한자 검색 정규화도 별도 후속 작업. 이번에는 UI 변경이 없어 브라우저·기기 재검사 미실행. `.git` 부재로 Git diff 검사 불가.
- 적용: 승인된 로컬 CSV 중복 제거 및 로컬 빌드만 수행. 배포 없음. 이전 669행 검사·3쌍 미정리 기록은 정리 전 상태다.

## 한자·독음·뜻 1차 검증 (2026-10-23)

- 요청: 최종 학습 데이터의 한자·독음·뜻 검증.
- 변경: 읽기 전용 `scripts/audit-content.py`, `data/content-audit/structural.json`, `review-notes.json`, `review-queue.csv` 및 `docs/content-audit.md` 추가. 원본 CSV·review_status·앱·기존 제작 승인 자료는 변경하지 않았다.
- 결과: 669행의 누락·문자 종류·길이·중복·한자별 독음 검사. 총 2,685자리 중 Unihan 독음 대조 가능 2,684자리. 대표음 불일치 3자리·자료 누락 1자리는 별음·표기 변이 근거를 검토했으며 자동 수정하지 않았다. 표기 중복 검토 3쌍(권토중래·귤화위지·맥수지탄), 뜻 보완 검토 2개(춘치자명·홍로점설). 97행의 호환 한자 코드 차이가 앱 후보 연결을 나누는 현상 확인.
- 검증: `python --version`=3.11.9. 공식 Unicode 17.0.0 Unihan 자료를 내려받아 `python -B scripts/audit-content.py --unihan tmp/content-audit/Unihan.zip` 실행 통과. 원본 전후 SHA-256 동일. 일부 항목은 법제처·한국민족문화대백과·국립국어원 자료·고전 주석·전문가 해설과 대조. 자세한 근거·검증 한계는 보고서에 기록.
- 미검증: 669개 뜻의 사전 원문·전체 용례 전수 대조는 미완료. 일부 공식 사전 검색 페이지는 웹 도구로 읽지 못함. 외부 근거가 있는 11행도 확인 범위를 넘는 검수 완료로 표시하지 않음. 앱 변경이 없어 빌드·브라우저 검사 미실행. `.git` 부재로 Git diff 검사 불가.
- 적용: 로컬 보고서·검수 대기표만 작성. 원본 수정·병합·삭제·배포 없음. 후속은 표기 동치·검색 정규화 처리 및 뜻 전수 대조.

## PWA 연결 퀴즈 첫 구현 (2026-10-23)

- 요청: 확정한 기획을 바탕으로 PWA부터 개발 시작.
- 구현: 최종 CSV 669개를 검증해 한자·독음·뜻만 번들에 포함. 글자 선택·후보 힌트·한글 입력·복수 후보 정답·연결 이력·20문제 종료·새 세션 구현. 세션 내 중복 차단, 과거 미출제 우선 및 소진 시 기출 허용. 오답 독음 추가 힌트와 동음이의 후보 선택 처리.
- 임시 기준: 시작 성어 제외 정답 20개 집계, 힌트에만 표시된 후보는 기출 미집계, 후보 소진 시 조기 종료, NFC·공백 정규화, 새로고침 시 세션 초기화. 과거 시작·정답 성어 이력은 정답 처리 시 로컬 저장. `docs/requirements.md`에 기록했으며 사용자 테스트 후 조정 가능.
- 변경 파일: `packages/shared/src/index.ts`, `packages/shared/test/quiz.test.mjs`(순수 규칙·검사), `scripts/prepare-data.mjs`(데이터 준비), `scripts/check-browser.mjs`(전용 브라우저 회귀), `apps/web/src/App.tsx`, `styles.css`, `register-pwa.ts`(화면·로컬 저장·갱신), `apps/web/pwa.ts`, `vite.config.ts`, `index.html`, `public/`(정적 PWA), 루트·웹 package scripts, `.gitignore`, 운영·요구사항·규칙·진행 문서.
- 환경: 의존성 추가 없음. Node 기본 TypeScript 직접 실행을 위해 engines 최소 버전을 22.18.0으로 조정. 실제 실행은 Node v24.22.0 / pnpm 10.34.7.
- 검증: `node scripts/prepare-data.mjs` 669개 준비 통과. `pnpm.cmd test` 6개 통과(CSV 검증, 중복 제외·기출 fallback, 모든 후보 정답, 동음 독음, 20회 연결). `pnpm.cmd typecheck` 통과. `pnpm.cmd build` 통과(이후 코드 보완에 따른 빌드·브라우저 재검사 포함).
- 브라우저: `pnpm.cmd --filter @idioms/web preview --host 127.0.0.1 --port 4173 --strictPort` 및 전용 headless Edge/CDP에서 `node scripts/check-browser.mjs` 실행. 9개 시나리오 통과: 오답·포커스·시작 제외, 정답·연결·저장, 20문제 종료·중복 없음, 390/1280px 넘침 없음, 오프라인 재접속, PWA 설치 적합성 오류 없음, 손상 이력 복구, 캐시 삭제 후 복구, 새 버전 적용·이전 캐시 정리. 스크린샷 시각 확인 완료. 실제 설치를 수행한 것은 아니다.
- PWA: 처음 온라인 접속 후 텍스트·앱 정적 자산을 캐시. 만화·외부 API 캐시 없음. 새 버전은 사용자 적용 시 현재 세션을 종료하며 과거 이력은 유지. 실제 호스팅은 미정, 현재 `/` 루트 배포 기준.
- 최종 검토: `node --check apps/web/dist/sw.js` 통과. PowerShell로 변경 소스·문서의 후행 공백·충돌 마커 없음 및 생성 JSON 669개·제작 메모 제외 확인 통과. 전용 테스트 브라우저는 종료했고 로컬 preview(4173)는 사용자 확인용으로 유지했다.
- 미검증/남은 작업: 실제 모바일 홈 화면 설치·standalone·가상 키보드·회전·기기별 업데이트. 진행 중 세션 복구·이력 초기화 UI·만화 매핑은 미구현. Toss·Android·iOS 미구현. lint 미설정. `.git` 부재로 Git diff 검사 불가.
- 적용: 로컬 구현·빌드·preview까지만 완료. 업로드·공개 배포·출시는 하지 않음. 승인·출시는 사용자 담당.

## 최종 데이터 및 복수 후보 정답 확정 (2026-10-23)

- 요청/확정: 사용자가 신규 `sajaseongeo_image_working.csv`를 중복 정리한 현재 최종본으로 확정. 후보 중 맞게 입력한 성어를 정답으로 인정하고 다음 출발 성어로 사용한다.
- 변경: `AGENTS.md`, `docs/requirements.md`, `progress.md`에 반영. 이전 기록의 행 수 차이 원인·단일 정답 여부 미결정은 이번 확정으로 해소. 과거 제작 자료·CSV·앱 코드는 변경하지 않았다.
- 검증: 관련 문서 읽기 및 PowerShell `Get-Content -Encoding UTF8`·`Where-Object`로 변경 문서 후행 공백 검사. 중복 제거의 개별 내역 대조는 미실행(최종본 지정과 제거 사유는 사용자 보고). 문서만 변경해 앱 검사 미실행. `.git` 부재로 Git diff 검사 불가.
- 남은 작업: 추가 힌트 규칙, 이력 보관 범위, 연결 후보 소진 처리 및 세션 집계 기준 구체화. 최종 CSV의 앱 연결은 후속 구현 대상.
- 적용: 로컬 문서만 변경. 업로드·배포 없음.

## 학습 데이터·입력·기출 제외 규칙 확정 (2026-10-23)

- 요청: 학습 데이터를 `sajaseongeo_image_working.csv`로 지정. 한글 직접 입력 및 첨부 후보 힌트 형식 적용. 세션 내 재출제 금지, 세션 간 미출제 우선·소진 시 기출 허용.
- 변경: `AGENTS.md`, `docs/requirements.md`, `progress.md` 갱신. 이전 기록의 데이터 경로·답안 방식·중복 규칙 미결정 내용은 이번 기록으로 갱신한다. 앱·CSV·이미지·승인 자료는 변경하지 않았다.
- 검증: `rg --files`로 파일 위치 확인. `Get-Content -Encoding UTF8 sajaseongeo_image_working.csv -TotalCount 3` 및 `Import-Csv -Encoding UTF8 sajaseongeo_image_working.csv`로 669행·9개 열 확인. 문서 후행 공백 검사 수행. 코드 변경이 없어 앱 검사 미실행. `.git`이 없어 Git diff 검사 불가.
- 미검증/남은 결정: 기존 695개 제작 데이터와의 행 수 차이 원인, 후보 중 아무 성어나 정답인지 단일 목표 정답인지, 오답 추가 힌트 내용, 과거 세션 이력 저장 범위, 시작 성어 집계 및 연결 후보 소진 처리.
- 적용: 로컬 문서만 변경. 배포·기기 검증 없음.

## 서비스 흐름 및 프로젝트 규칙 구체화 (2026-10-23)

- 요청: 전 연령 대상 한자성어 연결 퀴즈, 세션 최대 20문제, 영어 확장 계획과 개발·출시 역할 반영.
- 변경: `AGENTS.md`에 실제 프로젝트 정보·명령·문서 경로·사용자 출시 책임을 반영. `docs/requirements.md`에 학습 흐름·화면 참고·미결정 규칙 작성. 이 파일의 이전 미결정 상태는 아래 후속 확인으로 갱신한다.
- 후속 확인: 플랫폼 순서는 PWA → Toss → Android → iOS로 확정. 로그인·동기화는 보류하고 필요 기능 요청 시 재안내. 승인·출시는 사용자가 수행하며 에이전트는 사전 준비·검사·실행 안내 담당.
- 검증: `Get-Content -Encoding UTF8`로 규칙·진행 기록·CSV 헤더 확인. `node --version`=v24.22.0, `pnpm.cmd --version`=10.34.7. PowerShell의 `Get-Content`·`Test` 대신 실제 사용한 `Where-Object` 공백 검사 및 `ConvertFrom-Json` scripts 조회로 문서 3개 읽기·후행 공백 없음·등록 명령 존재 확인 통과. 앱 코드 변경이 없어 타입 검사·빌드·테스트는 미실행. `git diff --check` 실행 실패: 현재 폴더에 `.git`이 없음.
- 남은 결정: 답안 방식, 힌트 종류·순서, 기출 제외 범위, 연결 후보 소진 처리, 20문제 집계 기준. 상세 목록은 요구사항 문서 참고.
- 적용: 로컬 문서만 변경. 업로드·배포·기기 검증 없음.

## 진행 기록 점검 및 초기 작성 (2026-10-23)

- 요청/문제: PROGRESS.MD 확인 및 부족한 부분을 채우기 위한 필요 정보 정리. 현재 작업 폴더에 대소문자 변형을 포함한 진행 문서가 없어 이 파일을 생성했다.
- 변경: `progress.md`만 추가. 기존 README, 앱 소스, CSV, 승인 자료는 수정하지 않았다.
- 확인 근거: `README.md`, 앱별 README, `package.json`, `apps/web/src/App.tsx`, `packages/shared/src/index.ts`, `tools/image-generator/ID1_PRESERVATION.md`, `data/step8_tests.json`, `data/step8_validation.json`, 제작 manifest 및 preparation report.
- 현재 상태: 웹은 정적 초기 화면이며 학습 기능과 공유 모델은 미구현. 모바일·토스는 준비 README만 존재한다. PWA 설치·오프라인 지원은 확인되지 않았다.
- 콘텐츠: 제작 manifest를 `Import-Csv`로 조회한 결과 completed 1개, pending 694개. ID 1(가가호호)은 review_status=approved. preparation report에는 나머지 694개 의미 검수 대기가 기록되어 있다.
- 기존 기록: `data/step8_tests.json`에는 95개 통과·13개 제외가 기록되어 있으나 이번 작업에서 재실행하지 않았다. 과거 보고서 결과를 현재 코드의 검사 통과로 간주하지 않는다.
- 문서 불일치: 루트 README의 '695개 모두 의미 검수 대기', data README의 원본 미추가 안내는 현재 파일·후속 보고서와 맞지 않는다. 후속 문서 정비 필요.
- 검증: `rg --files`로 문서·소스 경로 확인, `Get-Content -Encoding UTF8`로 관련 자료 확인, `Import-Csv` 및 `Group-Object status`로 제작 상태 집계 완료. `git status --short`는 .git이 없어 실패했다. `git diff --check`는 같은 이유로 미실행. 타입 검사·빌드·테스트·기기 검사는 이번 문서 점검 범위에서 미실행.
- 사용자 확인: 플랫폼 우선순위, 학습 기능 범위, 콘텐츠 검수 기준 및 출시 계획 확인 대기.
- 적용: 로컬 문서만 추가. 커밋·업로드·배포 없음.

### 보완에 필요한 결정과 자료

- 제품 범위: 핵심 사용자, 첫 버전에 넣을 학습·퀴즈·오답·진도 저장 기능과 완료 기준.
- 플랫폼: Web/PWA·Android·Toss·iOS 중 실제 지원 대상과 개발 순서. 현재 준비 폴더가 지원 확정을 의미하지 않는다.
- 콘텐츠: 남은 694개 의미·대본의 검수 담당과 기준, 전체 제작 전 소량 검수 여부, 원본 CSV·폰트·이미지의 이용 권한 근거.
- 이미지 제작: 수동 ChatGPT 반입과 API 경로 중 운영 방식. API 사용 시 별도 호출 승인·예산·계정 접근 검증 필요. 현재 config의 allow_live=false 유지.
- 저장·운영: 로컬 진도 저장만 필요한지, 로그인·기기간 동기화가 필요한지. 후자가 필요하면 백엔드·인증·호스팅 선택.
- 기존 이력: 이전 빌드·기기 확인·배포가 있었다면 날짜·대상·결과·식별자. 실제 Git 저장소 위치 또는 이 폴더가 복사본인지 확인 필요.
- 후속 기술 작업: 다음 ID 승인 전에 ID 1 트랜잭션 불변 보관 및 보존 검사 확장. 템플릿 버전별 검증기 선택은 기존 보존 문서에 미구현으로 명시되어 있다.

## 단계별 진행 현황

아래 완료 표시는 파일·기록의 존재를 확인한 범위이며 실행 검증 여부는 별도 항목으로 구분한다. 지원 순서는 PWA → Toss → Android → iOS다.

### Phase 1. 공통 기반·데이터

- [x] pnpm workspace 및 웹·shared 패키지 구성 파일 존재
- [x] 원본 CSV 및 이미지 제작·검수 도구 존재
- [x] 제작 manifest에서 ID 1 승인 완료 기록 확인
- [x] 공통 학습 도메인·모델·데이터 연결 구현
- [x] 천자문 Qwen 250개 초벌 비교·Codex 수정/불확실85개 및 유지 표본10개 검토
- [x] 천자문 검토본244개 중 중복1개 정리·신규243개 앱 통합
- [x] 천자문 보류6개 후속 결과 검토·5개 추가(2026-10-24)
- [x] 천자문199 易輶攸畏 기존 직접 근거 재검토·역유유외 유지로 보류 해제
- [ ] 이미지 콘텐츠 제작 재개 (현재 사용자 요청으로 보류; 과거 '남은694개' 제작 항목 대체)
- [x] 현재 코드 기준 단위 검사·영향 앱 타입 검사 결과 확보
- [x] 영어 MP3 3,839개 ID·파일·해시·디코딩/분리 위치 전수 검사 및 공유 매핑

### Phase 2. Web/PWA

- [x] React·Vite 정적 초기 화면 존재
- [x] 학습 UI·연결 퀴즈·과거 이력 로컬 저장 구현 (진행 중 세션 복구 제외)
- [x] 현재 코드 타입 검사·프로덕션 빌드
- [x] Chromium 브라우저 자동 검사·스크린샷 확인
- [x] PWA 우선 개발 결정
- [x] PWA manifest·정적 캐시·사용자 갱신 기본 구현
- [x] 브라우저 캐시·오프라인·갱신·캐시 삭제 복구 검사
- [x] Cloudflare 영어 MP3 연결·구간 재생 및 Chromium 실MP3 표본 자동 검사
- [x] 퀴즈 단어 전용1배속 듣기·기존 예문 컨트롤 회귀 검사
- [ ] 실제 기기 설치·standalone·키보드·회전·갱신 확인

### Phase 3. Toss

- [x] PWA 다음 개발 대상으로 확정
- [x] Toss 전용 기본 UI·SDK·Devtools 구현 및 타입/웹 빌드/브라우저 자동 검사
- [x] 콘솔 appName modu-ieum 확인·.ait 번들 생성 및 현재 기능 자동 검사
- [x] 전체 영어 MP3 연결·단어/예문 분리·재생 상태·취소 구현
- [ ] 토스앱 기기 검증
- [ ] 사용자 업로드·검토 요청·공개 출시 및 출시 후 검증

### Phase 4. Android

- [x] React·Vite·Capacitor 구현 및 웹 빌드·sync·Debug APK 빌드 (Ionic UI 미사용)
- [x] 영어 MP3 연결·구간 재생 및 APK 내부 자산·서명/메타데이터 검사
- [x] 퀴즈 단어 전용1배속 듣기·브랜드 런처15개 및 Adaptive 아이콘 적용·자동 검사
- [x] Android AdMob·UMP·Debug/Release ID 분리·토스 대응 광고 정책 및12% 아이콘 확대·Debug APK 자동 검사
- [ ] 실제 테스트 기기 등록·Test Ad·UMP/철회·광고 위치/실패 복구 기기 확인
- [ ] Android 기기 검증
- [ ] 사용자 출시

### Phase 5. iOS

- [ ] iOS 구성·빌드
- [ ] iOS 기기 검증
- [ ] 사용자 출시

### 운영 준비

- [x] 승인·출시는 사용자, 사전 준비·검사·안내는 에이전트로 역할 확정
- [x] Web/PWA 호스팅 Vercel 선택·배포 설정과 사용자 인수인계 준비
- [ ] 사용자 Git 반영·Vercel 프로젝트 연결·실제 배포 및 HTTPS/PWA 검증
