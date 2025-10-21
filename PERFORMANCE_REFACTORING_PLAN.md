# 성능 리팩토링 계획

## 프로젝트 개요

**프로젝트명:** Tunic Language Translator
**분석 날짜:** 2025-10-21
**기술 스택:** React 17 + TypeScript + Vite + Jotai + Chakra UI

## 발견된 성능 병목 지점

### 1. 치명적 이슈: Canvas 무한 재렌더링 🔴
- **파일:** `src/components/TunicCharacterRenderer/TunicCharacterRenderer.tsx:57-64`
- **문제:** useEffect에 의존성 배열이 없어 매 렌더링마다 캔버스를 다시 그림
- **영향도:** 심각한 성능 저하, 불필요한 CPU 사용
- **예상 개선율:** 70-90%

### 2. 배열 조작 문제 🔴
- **파일:** `src/modules/LanguageParer/LanguageParser.tsx:3-8`
- **문제:**
  - `isSameArray` 함수가 원본 배열을 변경 (sort 사용)
  - 매번 새로운 배열을 정렬하여 불필요한 메모리 할당
- **영향도:** 중간

### 3. 비효율적인 검색 알고리즘 🟡
- **파일:** `src/modules/LanguageParer/LanguageParser.tsx:10-15`
- **문제:** `filter`를 사용한 선형 탐색 (O(n))
- **개선:** Map/Dictionary 사용 시 O(1) 조회 가능
- **예상 개선율:** 50-70%

### 4. React Key 최적화 부족 🟡
- **파일:** `src/App.tsx:79-92`
- **문제:** 배열 index를 key로 사용
- **영향:** 리스트 변경 시 불필요한 재렌더링
- **예상 개선율:** 20-30%

### 5. 반복적인 함수 호출 🟡
- **파일:** `src/App.tsx:94`
- **문제:** 매 렌더링마다 `parsingCharacter` 호출
- **개선:** useMemo로 메모이제이션
- **예상 개선율:** 20-40%

### 6. 컴포넌트 메모이제이션 부족 🟡
- **컴포넌트:** TunicCharacterRenderer, ToggleButton, CurrentTunicCharacterDisplay
- **문제:** React.memo 미사용으로 불필요한 재렌더링
- **예상 개선율:** 30-50%

### 7. 불필요한 배열 생성 🟢
- **파일:** `src/modules/Drawer/Drawer.tsx:26`
- **문제:** `map` 대신 `forEach` 사용 필요
- **영향도:** 낮음

### 8. 함수 재생성 오버헤드 🟡
- **파일:** `src/components/ToggleButton/ToggleButton.tsx`
- **문제:** 매 렌더링마다 함수들을 재생성
- **개선:** useMemo, useCallback 활용

### 9. Import 경로 오류 🔴
- **파일:** `src/App.tsx:11`
- **문제:** `\b` 백슬래시 문자가 포함된 잘못된 import 경로

### 10. 구버전 React 사용 🟢
- **문제:** React 17 사용
- **개선:** React 18 업그레이드로 자동 배칭 등 성능 개선
- **예상 개선율:** 10-20%

---

## Phase 1: 긴급 수정 (High Priority)

### 1.1 Canvas 렌더링 최적화
**대상 파일:** `src/components/TunicCharacterRenderer/TunicCharacterRenderer.tsx`

**변경 전:**
```typescript
useEffect(() => {
  const canvas = canvasRef.current;
  _render(canvasRef.current, lineWidth, lineColor);

  return () => {
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };
});
```

**변경 후:**
```typescript
useEffect(() => {
  const canvas = canvasRef.current;
  _render(canvasRef.current, lineWidth, lineColor);

  return () => {
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };
}, [consonants, vowels, lineColor, lineWidth, isReversePoint, isDrawingFrame, rows, columns, width, height]);
```

### 1.2 Import 경로 수정
**대상 파일:** `src/App.tsx`

**변경 전:**
```typescript
import { TunicCharacterVirtualKeyboard } from "./components/\bTunicCharacterVirtualKeyboard/TunicCharacterVirtualKeyboard";
```

**변경 후:**
```typescript
import { TunicCharacterVirtualKeyboard } from "./components/TunicCharacterVirtualKeyboard/TunicCharacterVirtualKeyboard";
```

### 1.3 배열 비교 함수 개선
**대상 파일:** `src/modules/LanguageParer/LanguageParser.tsx`

**변경 전:**
```typescript
const isSameArray = (a: number[], b: number[]) => {
  a.sort((_a, _b) => _a - _b);
  b.sort((_a, _b) => _a - _b);

  return a.length === b.length && a.every((_a, index) => _a === b[index]);
};
```

**변경 후:**
```typescript
const isSameArray = (a: number[], b: number[]) => {
  if (a.length !== b.length) return false;

  const sortedA = [...a].sort((x, y) => x - y);
  const sortedB = [...b].sort((x, y) => x - y);

  return sortedA.every((val, index) => val === sortedB[index]);
};
```

---

## Phase 2: 알고리즘 최적화 (Medium Priority)

### 2.1 파싱 로직 최적화 - Map 기반 검색
**대상 파일:** `src/modules/LanguageParer/LanguageParser.tsx`

**추가 코드:**
```typescript
// Map 생성 (초기화 시 한 번만)
const consonantMap = new Map(
  predefinedConsonants.map(c => [c.list.slice().sort((a, b) => a - b).join(','), c.ipa])
);

const vowelMap = new Map(
  predefinedVowels.map(v => [v.list.slice().sort((a, b) => a - b).join(','), v.ipa])
);
```

**변경 후:**
```typescript
export const parsingConsonantsToIPA = (consonants: number[]) => {
  const key = [...consonants].sort((a, b) => a - b).join(',');
  return consonantMap.get(key) ?? "";
};

export const parsingVowelsToIPA = (vowels: number[]) => {
  const key = [...vowels].sort((a, b) => a - b).join(',');
  return vowelMap.get(key) ?? "";
};
```

### 2.2 Drawer 최적화
**대상 파일:** `src/modules/Drawer/Drawer.tsx`

**변경 전:**
```typescript
export const drawLines = (
  context: CanvasRenderingContext2D,
  lines: Line[],
  options?: Options
) => {
  lines.map(line => drawLine(context, line, options));
};
```

**변경 후:**
```typescript
export const drawLines = (
  context: CanvasRenderingContext2D,
  lines: Line[],
  options?: Options
) => {
  lines.forEach(line => drawLine(context, line, options));
};
```

---

## Phase 3: React 최적화 (Medium Priority)

### 3.1 컴포넌트 메모이제이션
**대상 파일:**
- `src/components/TunicCharacterRenderer/TunicCharacterRenderer.tsx`
- `src/components/ToggleButton/ToggleButton.tsx`
- `src/components/CurrentTunicCharacterDisplay/CurrentTunicCharacterDisplay.tsx`

**변경:**
```typescript
import { memo } from "react";

export const TunicCharacterRenderer = memo(({ ... }) => {
  // 기존 코드
});
```

### 3.2 App.tsx 메모이제이션 및 Key 최적화
**대상 파일:** `src/App.tsx`

**추가:**
```typescript
import { useMemo } from "react";

// 컴포넌트 내부
const parsedWord = useMemo(
  () => word.map((character, index) => ({
    id: `${index}-${character.consonants.join()}-${character.vowels.join()}-${character.isReverse}`,
    character,
    parsed: parsingCharacter(character)
  })),
  [word]
);

const displayText = useMemo(
  () => parsedWord.map(({ parsed }) => parsed).join(""),
  [parsedWord]
);
```

**렌더링 부분 변경:**
```typescript
{parsedWord.map(({ id, character }) => (
  <TunicCharacterRenderer
    key={id}
    width={40}
    height={70}
    isReversePoint={character.isReverse}
    consonants={character.consonants}
    vowels={character.vowels}
    lineColor="#D5D5D5"
    isDrawingFrame={false}
  />
))}
<Text>{displayText}</Text>
```

### 3.3 ToggleButton 내부 최적화
**대상 파일:** `src/components/ToggleButton/ToggleButton.tsx`

**추가:**
```typescript
import { useCallback, useMemo } from "react";

const pickCurrentState = useCallback((): ToggleButtonPropsState => {
  if (isDisabled) return disabled;
  if (isToggled) return toggled;
  if (isHovered) return hovered;
  return normal;
}, [isDisabled, isToggled, isHovered, normal, disabled, toggled, hovered]);

const lineColor = useMemo(() => {
  const _current = pickCurrentState();
  return _current.lineColor ?? color;
}, [pickCurrentState, color]);

const background = useMemo(() => {
  const _current = pickCurrentState();
  return _current.color ?? color;
}, [pickCurrentState, color]);

const shadow = useMemo(() => {
  const _current = pickCurrentState();
  const _colors = calculateShadowColors(
    _current.color ?? color,
    _current.intensity ?? intensity
  );
  return calculateBackgroundShadowProps(
    _current.distance ?? distance,
    _current.blur ?? blur,
    _colors?.shadow ?? shadow,
    _colors?.highlight ?? highlight,
    _current.isReverseShadow ?? false
  );
}, [pickCurrentState, color, intensity, distance, blur, shadow, highlight]);
```

---

## Phase 4: 고급 최적화 (Low Priority - 추후 진행)

### 4.1 React 18 업그레이드
- package.json 업데이트
- main.tsx에서 createRoot API 사용

### 4.2 Canvas 계산 결과 캐싱
- WeakMap을 활용한 메모이제이션

### 4.3 Code Splitting
- React.lazy와 Suspense 활용

---

## 구현 순서

1. **Phase 1 (긴급)** - 즉시 진행
   - ✅ Canvas 렌더링 최적화
   - ✅ Import 경로 수정
   - ✅ 배열 비교 함수 개선

2. **Phase 2 (중요)** - Phase 1 완료 후
   - ✅ Map 기반 파싱 로직
   - ✅ Drawer 최적화

3. **Phase 3 (성능)** - Phase 2 완료 후
   - ✅ React.memo 적용
   - ✅ useMemo/useCallback 추가
   - ✅ Key 최적화

4. **Phase 4 (장기)** - 별도 계획 수립
   - React 18 업그레이드
   - Canvas 캐싱
   - Code Splitting

---

## 예상 성능 개선 효과

| 최적화 항목 | 예상 개선율 | 우선순위 | 상태 |
|------------|-----------|---------|------|
| Canvas useEffect 의존성 배열 추가 | 70-90% | 🔴 High | Pending |
| Map 기반 파싱 로직 변경 | 50-70% | 🟡 Medium | Pending |
| React.memo 적용 | 30-50% | 🟡 Medium | Pending |
| useMemo/useCallback 활용 | 20-40% | 🟡 Medium | Pending |
| Key 최적화 | 20-30% | 🟡 Medium | Pending |
| 배열 비교 함수 개선 | 10-20% | 🔴 High | Pending |
| Drawer forEach 사용 | 5-10% | 🟢 Low | Pending |

---

## 주의사항

1. 각 변경 후 기능 테스트 필수
2. Canvas 렌더링이 정상적으로 작동하는지 확인
3. 문자 파싱 로직이 정확한지 검증
4. 컴포넌트 재렌더링 동작 확인

---

**문서 생성일:** 2025-10-21
**작성자:** Claude Code
**상태:** 구현 진행 중
