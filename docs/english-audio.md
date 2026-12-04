# 세 플랫폼 영어 MP3 음성 (2026-12-02)


2026-12-03 후속: PWA·Android 현재 영어 카드에 단어만 듣기(1배속) 아이콘을 추가했다. 공통 훅은 토스와 동일하게 `:word` 접미사를 실제 단어 ID로 변환한다. 예문 영역의 기존 연속/느리게/정지는 유지하고 `active` 변경에도 중단한다. 토스 소스는 변경하지 않았다. `node scripts/check-quiz-word-audio.mjs`는 production preview4173/4174/5175와 전용 CDP9223에서 세 플랫폼 모의 음성 회귀를 확인한다. 실제 스피커 검증과 구분한다.

구현·자동 검사까지 준비했다. **토스 Android 문제 해결 및 전체 완료로 판정하지 않는다.** 사용자가 현재 토스 기기 검증 불가라고 답했다. 최초 ADB는 A23 unauthorized, 후속에는 기기 없음이었다. 토스 Android → 토스 iOS → PWA 기기 → 독립 Android 순서의 스피커·청취 검증이 남아 있다.

## 자산과 계약

영어 낱말의 `content/word-audio/full-manifest.json`·`full-generation-report.json`·기존 MP3를 읽기 전용 재사용한다. 원본 프로젝트·Cloudflare 서버는 변경하지 않았다. 새 음성 합성·영구 파일 생성·중복 업로드는 없다.

`packages/shared/src/english-audio.json`은 이음 ID/sourceId/word/example/file/SHA-256/bytes/pauseStartSample/sampleRate/pauseMs와 원본 manifest 해시를 담는다. 약1.18MB, 별도 JSON gzip348,644 bytes이며 최종 번들 전송량과 구분한다. sampleRate24000/pauseMs500을 제작 보고서에서 확인했다. 전체3,839개 매핑·파일·해시·디코딩·분리 무음·양 구간 비무음 통과. 중복 표제어0, 같은 예문8그룹/16단어이므로 ID·구간으로 매핑한다.

공개 manifest에 분리 위치가 없어 검수한 로컬 메타데이터를 사용한다. 서버는 `https://crossword-word-audio.minotree0902.workers.dev/word-audio/`만 사용한다. 기존 해시 파일 삭제·교체는 양 앱에 영향을 준다.

`SpeechEngine.create(text, rate, {id, part})`로 선택적 요청 문맥을 추가하고 이벤트/start/stop 형태를 유지했다. MP3 엔진에는 ID/구간이 필요하다. 각 앱이 브라우저 객체를 주입하며 공유 엔진은 React/SDK/window/document를 참조하지 않는다. 토스 훅은 독립 유지한다.

## 재생·생명주기

클릭한 MP3 전체만 fetch → MIME/길이/SHA-256 확인 → decodeAudioData → 실제 디코딩 sampleRate로 pauseStartSample 환산 → 예상 무음 중앙에서 연속 무음 확인 → 단어/예문 PCM을 임시 메모리 WAV Blob으로 재생한다. 서버 Range/206에 의존하지 않는다. 안전한 분리가 불가능하면 실패한다. 경계5ms 여유를 두며 실제 기기의 정확한 청취 검증은 남아 있다.

HTMLAudioElement 하나를 클릭 스택에서 만들고 짧은 무음으로 활성화를 시도해 재사용한다. iOS 정책 통과는 실기기 미검증이다. 이전 fetch/콜백/Blob을 취소·해제하고 PCM 캐시는 최대4개이면서8MiB 이하로 제한한다. 현재 디코딩/Blob 임시 메모리는 캐시 제한 외이며 HTTP 캐시는 브라우저가 관리한다. 앱 시작에 음성을 요청하지 않는다.

HTMLAudio playbackRate1/.75, preservesPitch=true. 기존 훅의 단어 종료→400ms→예문을 유지한다. 파일의 삽입 무음500ms는 분리 시 제거한다. Web Audio rate만 낮추면 음높이도 내려가므로 재생에는 사용하지 않는다.

문서 숨김/pagehide/화면·메뉴 이동 시 중단하고 자동 재개하지 않는다. Android MainActivity onPause/onResume는 `idioms-audio-interrupt`로 재생·400ms 대기를 취소한다. A23 네이티브 이벤트 전달은 미검증이다. 음성 서버 실패가 학습·저장·오프라인 진입을 막지 않는다. SW 정책·화면·문구·저장 키·광고·별·폭죽 소스는 유지했다.

## 검사 및 결과

```powershell
python scripts/prepare-english-audio.py --source D:/DEV/t-crossword-app --check --decode
pnpm.cmd typecheck
pnpm.cmd test
node --test packages/learning-app/test/*.test.mjs scripts/check-toss-interstitial.mjs
pnpm.cmd --filter @idioms/web build
pnpm.cmd --filter @idioms/mobile build
$env:TOSS_APP_NAME = 'modu-ieum'
pnpm.cmd --filter @idioms/toss bundle
node scripts/check-browser.mjs
node scripts/check-toss-browser.mjs
node scripts/check-toss-banner.mjs
node scripts/check-toss-celebration.mjs
node scripts/check-learning-celebration.mjs
node --test scripts/check-service-worker.mjs
node scripts/check-sw-redirect-browser.mjs
node scripts/check-mp3-browser.mjs
pnpm.cmd --filter @idioms/mobile exec cap sync android
# apps/mobile/android에서 기존 JAVA_HOME=JDK21
.\gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:assembleDebug
python -X utf8 scripts/check-audio-artifacts.py
git diff --check
```

전용 CDP9223와 preview4173(web)/5175(toss)/4174(mobile)가 필요하다. 실제 MP3 검사는4188 임시 서버를 사용한다. 생산 UI에 진단 전역/API를 추가하지 않는다. 원본 경로는 명령 인수이며 운영 설정이 아니다.

Chromium 실MP3 표본: 단어/예문8회, 동일 예문 양쪽 ID, 1/.75, 중단·재시작·숨김·오프라인 실패, 단일 객체·파일 재사용 통과. 연속 예약 간격409.8ms. YOU 기본주파수 추정:1배216.2Hz / HTMLAudio .75배214.3Hz / Web Audio .75배160Hz. 사람의 발음·자연스러움 평가나 기기 스피커 성공이 아니다. `tmp/audio-checks/browser-real-mp3.json`에 기록했다.

PWA35항목 회귀·별도 업데이트 검사에서 오프라인 학습·승인 업데이트 후 기록 보존을 확인했다. 토스 광고는 모의 SDK 검사다. 최종 명령·산출물 식별자는 progress.md 참조. 기존 대형 청크·Gradle flatDir/SDK XML 경고가 남는다. 초기 단위 테스트의 소수점 기대값, 토스 검사 포트 불일치, mobile preview 미기동은 수정·준비 후 통과했다. cap sync/Gradle의 샌드박스 프로필 제한은 도구 승인 후 동일 명령으로 통과했다.

## 권리·개인정보 및 실기기 게이트

기존 Kokoro v1.0/af_heart 제작·Apache 고지·권리 검토 한계를 유지한다. 원본 `content/word-audio/README.md`, `model-provenance.json`, 배포 NOTICE를 참조한다. 전수 사람 청취는 미완료다.

화면 문구 보존 요청에 따라 기존의 ‘기기 영어 음성’ 안내·오류 문구도 유지했다. 실제 MP3 방식과 안내의 정합성은 공개 전에 별도 승인 범위로 검토해야 한다.

credentials:omit/referrerPolicy:no-referrer이며 답안·학습 이력·사용자 ID를 보내지 않는다. Cloudflare는 IP/시각/클라이언트/요청 파일 경로를 처리할 수 있다. web 정책 URL은 `https://mnuappstudio.com/privacy/idiom/web/`, Android 링크는 미게시로 비활성이다. 이번 웹 도구에서 web/android 정책 본문 접근에 실패해 현행 문구 일치를 확인하지 못했다. 토스 콘솔 정책·로그 보유 설정도 미확인. 기존 정책을 수정·공개하지 않았다. 공개 전 운영자가 원격 음성 목적·접속 정보·보유 정책 고지를 확인해야 한다.

- [ ] 토스 Android: 사용자가 새 .ait 업로드/테스트 진입 후 Audio/fetch/play/시작·종료/스피커, 단어/예문/연속·반복·다른 단어·중단·네트워크 실패·백그라운드 확인
- [ ] 토스 iOS: Android 통과 후 객체 재사용·비동기 play·.75배 청취·동일 생명주기 확인
- [ ] 설치 PWA: 실음성·음질·백그라운드·업데이트/오프라인 기록 확인
- [ ] A23 독립 앱: 같은 패키지·서명으로 업데이트 후 기록·음성·native pause/resume 확인

토스 Android 미해결 시 전체 완료로 표시하지 않는다. Git Add/Commit/Push·Cloudflare 배포·.ait 업로드는 별도 승인 대상이다.
