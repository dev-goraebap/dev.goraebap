---
title: 컴포넌트 목록
summary: 디자인 시스템 컴포넌트 39개를 쓰임별로 고르는 목록
group: 컴포넌트 기준
order: 23
---

화면에 컴포넌트를 쓰거나 고칠 때 이 목록에서 해당 컴포넌트 문서 하나만 엽니다. 각 문서는 쓰임, 구성, 변형, 접근성, 관련 컴포넌트를 다루고 구현 코드는 스택 글에 있습니다.

## 동작과 입력

| 컴포넌트 | 쓰임 |
| - | - |
| [Button](../components/button/index.md) | 동작을 실행하거나 링크로 이동하는 버튼 |
| [Input](../components/input/index.md) | 한 줄 텍스트 입력과 invalid 오류 상태를 함께 표현하는 입력 칸 |
| [Textarea](../components/textarea/index.md) | 여러 줄 설명이나 메모를 작성하는 입력 칸 |
| [Switch](../components/switch/index.md) | 즉시 반영되는 켜짐·꺼짐 설정용 토글 스위치 |
| [Checkbox](../components/checkbox/index.md) | 여러 항목 선택이나 동의 여부 확인용 체크박스 |
| [Toggle](../components/toggle/index.md) | 켜짐과 꺼짐 두 상태를 전환하는 토글 버튼 |
| [Toggle Group](../components/toggle-group/index.md) | 여러 옵션 중 하나 또는 복수를 고르는 세그먼트 토글 그룹 |
| [Select](../components/select/index.md) | 미리 정해진 목록에서 하나의 값을 고르는 선택 컨트롤 |
| [Radio Group](../components/radio-group/index.md) | 서로 배타적인 여러 선택지 중 하나를 고르는 라디오 그룹 |
| [Slider](../components/slider/index.md) | 정해진 범위 안에서 연속된 값을 드래그로 조절하는 슬라이더 |
| [Combobox](../components/combobox/index.md) | 텍스트 입력으로 후보 목록을 필터링해 값을 고르는 콤보박스 |
| [Autocomplete](../components/autocomplete/index.md) | 자유 입력을 허용하면서 추천 검색어나 후보를 제안하는 자동완성 입력 칸 |
| [OTP Field](../components/otp-field/index.md) | 이메일·문자 인증번호처럼 고정 길이 코드를 한 자리씩 입력하는 칸 |

## 표시와 구조

| 컴포넌트 | 쓰임 |
| - | - |
| [Badge](../components/badge/index.md) | 상태, 역할, 분류처럼 짧은 메타데이터를 보여 주는 배지 |
| [Card](../components/card/index.md) | 페이지 면 위에 한 단계 올라오는 카드 컨테이너 |
| [Alert](../components/alert/index.md) | 안내, 성공, 경고, 오류 메시지를 문맥 안에 인라인으로 알리는 배너 |
| [Separator](../components/separator/index.md) | 영역이나 항목 사이를 나누는 1px 구분선 |
| [Skeleton](../components/skeleton/index.md) | 데이터를 불러오는 동안 콘텐츠 자리를 미리 잡는 자리 표시 |
| [Table](../components/table/index.md) | 여러 항목의 속성을 같은 열 기준으로 비교하는 표 |
| [Accordion](../components/accordion/index.md) | 여러 항목을 접고 펼치며 긴 정보를 단계적으로 보여 주는 아코디언 |
| [Collapsible](../components/collapsible/index.md) | 단일 보조 영역을 필요할 때만 펼치거나 접는 컨테이너 |
| [Avatar](../components/avatar/index.md) | 프로필 이미지와 로드 실패 시 이니셜 대체 표시를 묶은 아바타 |
| [Progress](../components/progress/index.md) | 작업 완료율이나 업로드 진행 상태를 보여 주는 막대 |
| [Scroll Area](../components/scroll-area/index.md) | 고정 높이 영역 안에서 일관된 커스텀 스크롤바를 제공하는 스크롤 컨테이너 |

## 오버레이와 탐색

| 컴포넌트 | 쓰임 |
| - | - |
| [Tabs](../components/tabs/index.md) | 키보드 화살표 이동으로 같은 맥락 안의 보기를 전환하는 탭 |
| [Dialog](../components/dialog/index.md) | 현재 화면을 유지한 채 짧은 확인이나 몇 칸짜리 입력을 받는 대화상자 |
| [Tooltip](../components/tooltip/index.md) | 아이콘 버튼이나 컨트롤에 포인터를 올릴 때 띄우는 짧은 보조 설명 |
| [Popover](../components/popover/index.md) | 트리거 요소 근처에 띄우는 짧은 설정과 보조 콘텐츠 패널 |
| [Menu](../components/menu/index.md) | 버튼을 눌러 실행 가능한 작업 목록을 펼치는 드롭다운 메뉴 |
| [Alert Dialog](../components/alert-dialog/index.md) | 삭제·초기화처럼 되돌리기 어려운 동작 전 명시적 확인을 받는 대화상자 |
| [Drawer](../components/drawer/index.md) | 화면 좌우에서 슬라이드되어 열리는 보조 탐색과 필터 패널 |
| [Bottom Sheet](../components/bottom-sheet/index.md) | 화면 아래에서 올라와 한 손으로 조작하고 끌어내려 닫는 패널 |
| [Toast](../components/toast/index.md) | 저장 완료나 복사 같은 짧은 처리 결과를 화면 모서리에 띄우는 알림 |
| [Context Menu](../components/context-menu/index.md) | 대상 영역을 우클릭할 때 포인터 위치에 열리는 컨텍스트 메뉴 |
| [Preview Card](../components/preview-card/index.md) | 링크나 사용자 이름에 포인터를 올릴 때 요약 정보를 미리 보여 주는 카드 |
| [Menubar](../components/menubar/index.md) | 파일·편집·보기처럼 상단 메뉴 항목을 가로로 묶는 데스크톱 메뉴바 |
| [Navigation Menu](../components/navigation-menu/index.md) | 사이트 상단에서 하위 링크 패널을 전환하는 내비게이션 메뉴 |
