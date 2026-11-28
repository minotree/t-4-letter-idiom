# 모두의 이음 공통 React UI

PWA에서 이동한 화면·CSS·학습 상태 코드를 소유한다. 순수 학습 규칙은 `@idioms/shared`의 공개 API를 사용한다. 별도 번들 빌드는 없으며 소비 앱의 Vite가 TypeScript 소스를 처리한다.

```tsx
import { createLearningApp } from '@idioms/learning-app';
import '@idioms/learning-app/styles.css';

// 앱 시작 시 한 번 생성하여 컴포넌트 identity와 학습 상태를 유지한다.
const App = createLearningApp(options);
```

`LearningAppOptions`로 한자·음훈·사전·출처 데이터, 영어 데이터 지연 로더, 음훈 고지 URL, 업데이트 실행 콜백을 주입한다. 영어 화면과 데이터는 처음 진입할 때 함께 로드한다. 웹은 `apps/web/src/content.ts`에서 구성하며 이 패키지가 앱 소스를 역으로 import하지 않는다.

B단계에서는 기존 localStorage·Web Speech·해시 라우팅·PWA 알림 이벤트 사용을 유지한다. 플랫폼 어댑터 분리와 Android 지원은 후속 단계이며 현재 패키지만으로 네이티브 기능 구현이 완료된 것은 아니다. 웹 SW 생성·등록은 `apps/web`에 남는다.

React는 peer 의존성이다. 웹과 향후 Android는 같은 React 인스턴스를 사용하고 토스 React 18에는 영향을 주지 않는다. CSS는 앱 entry에서 한 번만 import한다.

타입 검사: `pnpm.cmd --filter @idioms/learning-app typecheck`.
