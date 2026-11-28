# 모두의 이음 공통 React UI

PWA에서 이동한 화면·CSS·학습 상태 코드를 소유한다. 순수 학습 규칙은 `@idioms/shared`의 공개 API를 사용한다. 별도 번들 빌드는 없으며 소비 앱의 Vite가 TypeScript 소스를 처리한다.

```tsx
import { createLearningApp } from '@idioms/learning-app';
import '@idioms/learning-app/styles.css';

// 앱 시작 시 한 번 생성하여 컴포넌트 identity와 학습 상태를 유지한다.
const App = createLearningApp(options);
```

`LearningAppOptions`로 한자·음훈·사전·출처 데이터, 영어 데이터 지연 로더, 음훈 고지 URL, 업데이트 실행 콜백을 주입한다. 영어 화면과 데이터는 처음 진입할 때 함께 로드한다. 웹은 `apps/web/src/content.ts`에서 구성하며 이 패키지가 앱 소스를 역으로 import하지 않는다.

C단계에서는 `storage: RecordStorage`, `speech: SpeechEngine`, `privacyPolicyUrl`을 options로 주입한다. 웹 구현은 `apps/web/src/platform/`에 있으며 PWA의 실제 저장 키·동기 읽기/쓰기·음성 선택을 유지한다. 읽기/JSON 검증에 실패한 저장 키는 해당 앱 인스턴스에서 쓰기를 막아 원본을 보존한다. 다시 읽으려면 재접속한다. 비동기 쓰기는 키별 순서를 유지하고 실패 안내에 연결한다.

향후 비동기 저장 구현은 optional `prepare()`에서 snapshot을 준비한다. Promise가 있으면 준비 완료 전에는 학습 화면을 마운트하지 않고, 실패 시 오류만 표시하여 기본값 저장을 방지한다. 현재 웹은 prepare가 없어 기존처럼 즉시 화면을 표시한다. 음성 Hook은 UI 상태·재생 순서·간격을 유지하고 엔진의 create/start/stop과 이벤트만 주입한다. Android Preferences/TTS 구현은 아직 없다.

해시 라우팅·브라우저 화면 이벤트·PWA 알림 이벤트는 유지한다. 웹 SW 생성·등록과 승인 업데이트 콜백도 `apps/web`에 남는다. 네이티브 앱·광고·네트워크 프레임워크는 추가하지 않는다. 개인정보 링크는 기존 anchor 동작을 유지하고 URL만 주입한다.

React는 peer 의존성이다. 웹과 향후 Android는 같은 React 인스턴스를 사용하고 토스 React 18에는 영향을 주지 않는다. CSS는 앱 entry에서 한 번만 import한다.

타입 검사: `pnpm.cmd --filter @idioms/learning-app typecheck`.
저장·음성 어댑터 검사: `node --test packages/learning-app/test/*.test.mjs`.
