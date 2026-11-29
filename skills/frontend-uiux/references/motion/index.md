---
title: 움직임
summary: 콘텐츠 영역 교차 페이드, 움직임의 시간, 완료 축하와 동작 줄이기 기준
group: 파운데이션
order: 7
icon: transition
---

## 화면 전환

준비된 화면끼리는 콘텐츠 영역만 200ms 교차 페이드합니다. 화면 전환은 View Transitions로 하고, 문서 전체의 기본 스냅숏을 빼고 전환 이름을 콘텐츠 영역 하나에만 붙입니다. 앞뒤 화면에서 같은 부분(사이드바 등)은 같은 픽셀끼리 겹쳐 그대로 있는 듯 보이므로 화면별 예외를 두지 않습니다. 전환은 라우터가 다음 화면의 데이터 준비를 마친 뒤 시작해, 준비하는 동안 진행 표시가 멈추지 않게 합니다.

```css
/* 루트 기본 스냅숏을 끄고 콘텐츠 영역에만 200ms 교차 페이드 적용 */
:root {
  view-transition-name: none;
}

.page-content {
  view-transition-name: page-content;
}

::view-transition-old(page-content),
::view-transition-new(page-content) {
  animation-duration: 200ms;
  animation-timing-function: ease-out;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(page-content),
  ::view-transition-new(page-content) {
    animation-duration: 0ms;
  }
}
```

지원하지 않는 브라우저, 동작 줄이기 설정, 로그인 오가기, 진행 중인 전환, 열린 대화상자에서는 전환 없이 바로 바꿉니다.

- 둥근 면(본문 카드, 휴대폰 하단 막대)이 전환할 때 스냅숏이 각진 사각형으로 번쩍이지 않게, 그 면의 전환 묶음(`::view-transition-image-pair`)을 면의 모서리 반지름으로 자릅니다.
- 대화상자의 바꿔 끼우기(불러오는 중 → 내용, 대화상자 → 대화상자)는 View Transitions로 두 내용을 겹쳐 바꿉니다. 이 전환 동안 페이지 콘텐츠에는 전환 이름을 두지 않습니다. 같이 잡히면 대화상자가 다시 뜨는 것처럼 보입니다.
- 대화상자의 "페이지로 열기"는 대화상자가 그 자리에서 페이지의 콘텐츠 영역으로 커지는 공유 요소(shared element) 전환입니다. 같은 전환 이름이 동시에 두 요소에 붙지 않게, 이름은 전환 종류(`types`)가 맞을 때만 붙입니다.

스택별 구현: [react.md](react.md#crossfade)의 「crossfade」 절

## 움직임의 시간

움직임은 위치가 바뀌었거나 새 내용이 도착했음을 알릴 때, 또는 절차 완료를 한 번 축하할 때만 씁니다. 장식으로 반복하는 움직임을 두지 않습니다.

| 쓰임 | 시간 |
| - | - |
| 꺾쇠 회전·작은 상태 전환 | 100ms (빠름 기준) |
| 메뉴·시트 등장 | 250ms (중간 기준) 또는 컴포넌트 기본값 |
| 상태 화면 문구가 자리 잡기 | 420ms, `cubic-bezier(0.2, 0, 0, 1)` |
| 상태 그림이 도착해 나타나기 | 600ms, 한 번만 |
| 화면 전환(캐시가 있을 때) | 200ms 교차 페이드 |
| 스플래시 화면 걷기 | 최소 0.3초 보인 뒤 700ms 페이드([렌더링과 초기 로딩](../../../frontend-engineering/references/rendering/index.md)) |

이미 본 그림·내용은 다시 흐리게 시작하지 않습니다. 흐림(blur) 전환은 매 프레임 다시 그려 무거우므로 쓰지 않습니다.

## 완료 축하

신청 제출이나 최종 승인, 초기 설정 완료처럼 사용자의 절차가 성공으로 끝난 순간에는 기준 요소에서 한 번 터져 사라지는 색종이 효과를 더할 수 있습니다. 이 효과는 화면의 완료 상태 확정·안내 문구를 대신하지 않는 별개 장식이며, 실패·반려·취소에는 쓰지 않습니다.

## 동작 줄이기

`prefers-reduced-motion: reduce`이면 이동·등장·회전·화면 전환을 끄고 결과 상태를 바로 보입니다. 완료 축하 효과도 실행하지 않습니다. CSS 전환을 더하면 같은 파일에 줄이기 규칙도 둡니다. 스크립트에서 부드러운 스크롤·애니메이션을 시작할 때도 같은 설정을 확인합니다.
