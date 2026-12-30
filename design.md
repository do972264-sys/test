# RE:TRIP Design System — 최종 A안 · 저장함 및 여행 폴더 추가

> **일상적이고 실용적인 여행 메이트**  
> 화이트 기반의 사진 중심 로컬 장소 탐색과 AI 일정 구성

- 업데이트: 2026-12-28
- 확정 화면: S01 장소 탐색, S02 지도 탐색, S02-1 저장함, S02-2 여행 폴더 상세, S03 일정 테마 선택, S04 일정 조건 입력, S05 AI 추천 일정, S06 일정 변경 비교.
- 근거: 사용자가 확정한 6개 A안 통합 시안의 최종 수정 이미지(장소 카드 무테두리·무배경, S01 키워드, S02 세로 목록, S05 설명문과 요약 컨테이너 제거).
- 구현 기준: `index.html` / `style.css`. 디자인 이미지에서 직접 측정한 수치가 아닌, 확정 시안을 참고해 **실제 코드에 정의한 규격**이다.
- HTML/CSS와 기존 JavaScript 기반 단일 화면 전환 프로토타입. 기존 인터랙션 및 데모 데이터는 유지하며 실제 외부 검색·저장·AI 추천 연동은 이번 수정 범위가 아니다. 목록의 세로 스크롤은 CSS가 제공한다.
- 모바일 참조 402 × 874px 유지. 8개 화면은 기존처럼 한 번에 한 화면만 표시하며, 실제 뷰포트에 맞게 유동적으로 확장한다. 기존 `wireframe.html`은 변경하지 않음.
- [유지] 기존 규칙 / [변경] 요구사항에 따라 수정 / [신규] 후속 화면을 구현하며 정한 값 / [미적용] 후속 기능이나 상태 및 실기기 확인 필요.

## 1. 변경 이력 (이전 design.md → 최신)

| 구분 | 기존 | 확정 구현 |
|---|---|---|
| 적용 범위 | S01 단일 Discover → 기존 6개 화면 | **[변경] S02-1·S02-2 추가, 총 8개 화면** |
| 공통 컬러 | 16개 HEX 공통 컬러 | [유지] 값 변경 없음. 역할 별칭: 아이콘 = primary, 선택 = selected |
| 공통 좌우 여백 | 24px, Discover만 20px | [변경] 8개 화면 모두 20px (375px 이하 16px) |
| 장소 카드 | 흰색 배경 + 1px 라인, 카드 전체 Radius 16/24px | [변경] S01·S02 컨테이너 background transparent, border 0px, shadow none. 사진만 Radius 12/16/24px |
| S01 추천 메타 | 도보 5분/8분/12분 | [변경] 장소 유형 및 특성 키워드. 이동시간 삭제 |
| S02 장소 탐색 | 향후 지도/리스트 확장 | [신규] 지도 상단 252px, 바텀시트 겹침 20px, 세로 목록 썸네일 112×84px, 행 92px, 간격 12px, 가로 슬라이드·점 표시 없음 |
| S03 테마 | 미정 | [신규] 3열×3행 아이콘 그리드, 간격 8px, 카드 Radius16px, 아이콘 44px |
| S04 조건 | 미정 | [신규] 섹션 선택(컨디션 3열, 예산 2열) 및 폴더 기본 조건 요약, 아이콘 20px, 칩 높이 44px |
| 선택 상태 | 선택 border 2px 규칙 | [변경] 선택 border 0px, 연한 블루 fill + 필요 시 체크. 키보드 focus ring 2px 별도 유지 |
| 아이콘 | 일부 dark text와 동일 | [변경] 카테고리·테마·조건·여행 요약 등 기능 아이콘 primary와 본문 text 분리. 헤더는 dark, 진한 CTA는 white |
| S05 요약 | 서브 설명 + 요약 surface | [변경] 제목만 표시, 5개 아이콘 요약 컨테이너 fill·border 0. 아이콘/라벨 유지 |
| S05 일정 | 기존 타임라인 행 80px, 시간열 56px | [변경] 장소 행 60px, 이동시간 26px 연결 행. 체류시간/도착 시각 삭제, 장소 간 도보 시간만 표기 |
| S06 일정 비교 | 개념 규칙만 정의 | [신규] 정렬된 2열 경로 카드, 수정 선택은 pale blue 헤더+check, 동일한 일반 경계. 경로별 합계·차이 계산 |
| CTA | 주 버튼 56px, Pill | [유지] 56px, 999px. 보조 52px, 일정 하단 2버튼 48px |
| 사진 | 기존 4분할 WebP atlas | [변경] 확정 시안·기존 이미지에서 필요한 사진/지도 시각 요소를 추출, WebP 데이터 URL로 CSS에 내장 |

### 1.1 UI 검토 후 간격·폭 개선 [변경]

기존 확정 6개 화면의 UX·컬러·카피·카드 무테두리 규칙은 유지한다. UI 검토에서 지적된 터치 영역, 요약과 일정 사이 여백, 비교 컬럼 폭 및 정렬만 보완했다.

| 항목 | 기존 구현 | 개선 규격 |
|---|---|---|
| S01 위치 선택 높이 | 28px | 44px (터치 최소 토큰 연결) |
| S01 브랜드 줄높이 | body 24px 상속 | 명시적 28px |
| S02 필터 | 높이36px, flex 배치 | 44px 높이·최소 폭, 텍스트 길이에 맞춘 5열 가변 grid, 350px 이하 3열 자동 줄바꿈 |
| S02 지도·목록 | 지도260px, 사진124×92px | 지도252px, 사진112×84px, 행92px·gap12px 유지. 확대된 필터 공간 확보 및 장소명 폭 확대 |
| S05 요약·일정 | 요약64px, 일정 전 실제 gap40px(16+24) | 요약56px, 실제 gap24px(16+8), 라벨 줄바꿈 허용 |
| S05 일정 사진 폭 | 120px | 108px (장소명 영역 12px 확대), 행 높이60px 유지 |
| S06 장소 정보 | 사진54×54px, 12px 장소명, 행54px | 사진44×44px, 14px/20px 장소명, 행60px, 이동 연결22px |
| S06 비교 정렬 | 각각의 컬럼에서 높이 결정 | 동일한 2열 너비 및 공유 행 높이: CSS subgrid 지원 시 내용에 따라 양쪽 함께 확장, 고정 규격 fallback |
| S06 주요 차이점 | 수정 값 폭110px 고정, 행34px | 전·후 각각 1fr, 라벨72px, 행36px 이상, 변화량 독립 요소로 자연스럽게 줄바꿈 |

갤러리의 402×874px 기준과 공통 20px 여백은 그대로 유지한다. 후속 검증에서 스크롤 및 폰트 확대를 확인한다. 시각화된 수정 시안은 코드의 실제 브라우저 캡처가 아닌 수정 방향을 나타내는 이미지다.

## 2. Design Principles

| 원칙 | 디자인 규칙 |
|---|---|
| Everyday companion | 흰 배경, 차분한 저채도 블루, 자연광 사진으로 일상적인 여행 탐색을 지원한다. |
| Photo-led discovery | S01은 큰 대표 사진과 2열 보조 사진, S02는 가로형 썸네일을 반복한다. 장소 카드는 라인·fill·그림자 없이 사진과 텍스트만 배치한다. |
| Practical decision | 장소명·키워드·평점, 일정의 조건·이동시간·비용 정보를 구분한다. 도보 시간은 두 장소 사이의 연결 영역에만 배치한다. |
| Clear action | 핵심 다음 행동은 solid primary CTA. 선택 버튼에는 테두리를 추가하지 않고 연한 블루 fill과 체크를 활용한다. |
| Calm & minimal | 그라데이션, 장식 주석, 그림자, 반복되는 설명을 배제한다. |
| Consistency | 같은 역할에는 공통 CSS 변수와 컴포넌트 클래스를 재사용한다. |
| Accessibility | 텍스트/배경 대비 4.5:1 목표, 버튼의 명시적 라벨과 aria-pressed 활용. 기본 조작 영역 44px 이상 목표. 키보드 focus와 선택 상태를 구분한다. 실제 접근성 테스트는 후속 검증 대상. |

## 3. Color

공통 HEX는 이전 확정 디자인 시스템과 동일하다.

| 토큰 | HEX | 역할 |
|---|---|---|
| --color-bg | #FFFFFF | 페이지, 헤더, 하단 CTA 영역 |
| --color-surface | #F3F6F8 | 카테고리/테마/미선택 옵션, 비용 카드, 일정 행 |
| --color-border | #DFE6EB | 화면 프레임, 검색 경계, 일반 비교 카드, 섹션 구분선 |
| --color-sub | #A8C3D5 | 보조 색, 바텀시트 핸들, 사진 로딩 전 배경 |
| --color-primary | #466D89 | 주요 CTA, 블루 기능 아이콘, 필터 선택, 타임라인 |
| --color-text | #18232D | 제목, 본문, 라벨, 헤더 아이콘 |
| --color-muted | #536575 | 메타정보, 키워드, 보조 문구 |
| --color-control-border | #778A99 | 대비가 필요한 입력 경계 (확장 토큰) |
| --color-on-primary | #FFFFFF | 진한 CTA/체크 아이콘 |
| --color-selected | #E7F0F6 | 선택된 버튼/비교 헤더 |
| --color-pressed | #35556E | 눌림 상태 [미적용] |
| --color-disabled-bg | #DFE6EB | 비활성 상태 [미적용] |
| --color-disabled-text | #536575 | 비활성 상태 [미적용] |
| --color-error | #A83232 | 오류 [미적용] |
| --color-success | #28634D | 완료 [미적용] |
| --color-overlay | #18232DB3 | 사진 위 북마크의 단색 배경 |

역할 별칭: `--color-icon` = primary, `--selection-bg` = selected, `--selection-icon` = primary. S01/S02의 장소 카드 배경·경계는 `transparent`로 관리한다. 색상만으로 선택을 표현하지 않도록 선택 컨트롤에 `aria-pressed`를 선언한다. 선택 체크를 필요한 곳에 명시한다. 배경과 색상은 단색으로만 적용한다.

## 4. Typography

Pretendard → Noto Sans KR → Noto Sans CJK KR → sans-serif. 별도 폰트 파일을 로드하지 않아 설치 폰트에 따라 글자 폭 및 줄바꿈이 달라질 수 있다.

| 역할 | 크기 / 굵기 / 줄높이 |
|---|---|
| 브랜드, 섹션 H2 | 20px / 600~700 / 28px |
| S01, S03, S04 대표 제목 | 28px / 700 / 36px (자간 -0.6px) |
| S02, S05, S06 대표 제목 | 24px / 700 / 32px |
| 일정 섹션 및 Hero 장소명 | 18px / 600~700 / 26px |
| 본문/테마 라벨/검색 결과 장소명 | 16px / 400~700 / 24px |
| 검색·선택 버튼·부가 설명·장소명 | 14px / 400~700 / 20px |
| S06 비교 장소명 | 14px / 700 / 20px (375px 이하 12px / 18px) |
| 키워드·보조 카드 메타·카테고리·이동시간 | 12px / 400~600 / 18px |
| CTA | 16px / 600 / 24px |
| 디바이스 상태바 | 13px / 700 |

## 5. Layout & Grid / Spacing

| 구분 | 구현 규격 |
|---|---|
| 기준 프레임 | 모바일 참조 402 × 874px, 실제 화면 폭 모바일 100%, 태블릿·데스크톱 뷰포트 폭에서 좌우 80px 제외 |
| 공통 여백 | 모바일 좌우 20px (375px 이하 16px), 태블릿 24px, 데스크톱 32px. 태블릿 이상 앱 외부 좌우 80px. 외부 배경 흰색, 콘텐츠 상한 유지. |
| 상태바/헤더 | 36px / 44px, 헤더 아이콘 조작 44×44px |
| 기본 섹션 | gap 16px, 12px 좁은 간격, 20px 일정 입력 그룹 간격 |
| 기본 스케일 | 4/8/12/16/20/24/32/40/48px |
| 추천 장소 | S01 대표 1개(10:7), 보조 2열(2:1), gap 12px |
| S02 지도/목록 | 지도 전체 영역 + 하단 오버레이 시트. 시트 확장 74%, 접힘 104px, 기존 필터와 독립 세로 스크롤 목록 유지. |
| 테마/조건 | S03 3열 정사각형, gap 8px. S04 조건 3열, 예산 2열, 날짜·지역은 S02-2에서 입력 후 요약 |
| 일정/비교 | S05 요약→타임라인 24px, S06 좌우 동등 2열 비교, 비교 열 간 8px 및 공유 행 정렬 |
| Footer | 모바일 기존 좌우 20px(375px 이하 16px), 상단8px, 하단16px; 태블릿·데스크톱 상단12px/하단24px, 본문과 동일한 좌우 정렬. 하단 CTA 유지. |
| 반응형 | 767px 이하 모바일 전체폭, 768–1023px 태블릿, 1024px 이상 데스크톱. 기존 375/350/330px 좁은 화면 규칙은 유지. 520px 이하 높이는 외부 세로 스크롤 허용. |

## 6. Border & Radius / Shadow

| 요소 | 경계 및 Radius |
|---|---|
| 앱 외곽 프레임 | border 0px, radius 0px, shadow none, 흰 바깥 배경 |
| 검색창 | 1px 기본 구분선, Radius 999px, 48px 높이 |
| 장소 카드 (S01·S02) | 컨테이너 border 0px, fill transparent, shadow none |
| 추천 사진 | Hero 24px, 보조 16px; S02 썸네일 12px |
| 테마 아이콘 타일 | 16px, 선택은 fill만 변경 |
| 조건 버튼 | 12px; 선택 border 0px |
| 시트 | 상단 24px radius, 흰색 |
| 주 CTA | Radius 999px, 별도 선 없음 |
| 보조 CTA | outlined(재추천) 1px, soft(필터/편집/기존 일정 유지) 0px |
| 일정 행·요약·비용 | Rad 16px, S05 상단 요약 컨테이너 fill/border 0 |
| 비교 카드 | 일반 1px 중립 경계 동일, Radius16px. 수정 선택은 헤더 fill 및 체크, 선택 경계 추가 금지 |
| Shadow | 전 화면 none. 기존 float 확장 토큰만 유지(미적용) |
| 키보드 focus | 선택 상태와 별개로 2px primary outline + 2px offset |

## 7. Reusable Components (HTML/CSS)

| 클래스 | 사양 및 조립 규칙 |
|---|---|
| .phone / .screen-body / .footer | 402×874px 참조, 뷰포트 대응 단일 화면. 본문 세로 스크롤, footer 본문과 동일한 폭/배경 흰색. |
| .status-bar / .app-header / .icon-button | 36px / 44px / 44×44px, 헤더 역할별 액션 재사용. |
| .search | 48px, radius999, 16px 좌우 padding, 아이콘24px, readonly input. |
| .location | S01 위치 선택 최소높이44px, 4px 아이콘·텍스트 간격, 투명 배경. |
| .category / .category-tile | S01 6열, tile 44px, radius16px, label12px, gap4px. |
| .place-card / .place-photo / .place-detail | **무테두리·무배경**. 사진만 라운드. 제목 아래 키워드 텍스트. 대표 사진 10:7, 보조 2:1. Hero 북마크·chevron 유지. |
| .place-row / .place-text / .place-rating | S02 가로형 행. 112×84px 사진 + 텍스트 column + 44px 북마크. 메타/평점12/14px. 행 92px+, gap12px, 배경/선 없음. 한 열로 아래에 반복. |
| .map-panel / .map-sheet / .place-list | 지도 영역 위 시트 오버레이, 확장 74% / 접힘 104px. 스와이프 및 핸들 버튼 조작, 목록 독립 세로 스크롤, CTA 유지. |
| .filter | 44px 높이·최소44px 폭, pill, 12px 글씨, 5열 가변 그리드 gap4px. 350px 이하 3열 줄바꿈. 인기순 primary fill, 미선택 surface. 선택 테두리 없음. |
| .progress / .progress-segment | 48×8px, gap4px, 진행 primary, 나머지 border 컬러. |
| .choice / .is-selected / .selected-check | 선택 컨트롤 공통, 44px+높이, radius12px, padding8px. 선택은 #E7F0F6 배경만, 체크(22px 또는 compact 18px), aria-pressed. |
| .theme-grid / .theme-choice | 3열 1:1, gap8px, radius16px, 44px 파란 아이콘, 16px 텍스트. |
| .condition-group / .option-grid | 섹션 제목+20px 아이콘, gap8px, 그룹 간12px + 1px 구분선. 컨디션80px, 예산44px. 폴더 조건은 읽기 전용 요약으로 표시. |
| .trip-summary / .summary-item | 5열 gap8px, 최소높이56px, 일정 섹션까지 24px(기본 gap16px + margin8px), 24px 파란 아이콘 및 12px 라벨. **배경·선 없음**, S05 제목 밑에 서브 설명문 없음. |
| .route / .route-stop / .route-leg / .travel-time | 일정 타임라인 rail20px, 선1px, 점8px; 행60px, 썸네일108×60px, gap4px, 연결 행26px. 이동시간은 장소 사이 연결 요소에만. |
| .cost-card | surface, padding12px, radius16px. 비용 제목18px, 상세12px. |
| .compare-grid / .compare-card / .compact-route | 2열 gap8px. 헤더60px 이상, 44×44px 사진, 장소 행60px, 연결 행22px, rail14px, 이름14px/20px. CSS subgrid 지원 환경에서 양쪽 행 높이를 공유하며 미지원 환경은 고정 행 규격을 사용한다. 일반 경계 동일. 수정 일정 selected fill+check. |
| .differences / .diff-row | 주요 차이 surface, pad8px, radius16px. 36px+ 행 높이, 라벨72px, 전/후 동일한 가변 폭. 차이는 독립 span으로 감싸 줄바꿈을 허용한다. |
| .button.primary / .button.secondary / .button.soft | solid primary 높이56px, secondary52px, pill999, soft surface. 일정 하단 button-grid는 2열 각 48px 높이·radius12px. |

### 7.1 재사용 HTML 예시

```html
<article class="place-card hero">
  <div class="place-photo photo-brunch" role="img" aria-label="브런치 하우스 예시 사진"></div>
  <button class="place-detail" type="button" aria-label="브런치 하우스 상세 보기">
    <span class="place-text">
      <span class="place-name">브런치 하우스</span>
      <span class="place-meta">브런치 · 감성카페</span>
    </span>
    <span class="icon icon-chevron xs" aria-hidden="true"></span>
  </button>
</article>

<button class="choice theme-choice is-selected" type="button" aria-pressed="true">
  <span class="icon icon-heart" aria-hidden="true"></span><span>데이트</span>
  <span class="selected-check"><span class="icon icon-check xs" aria-hidden="true"></span></span>
</button>

<li class="route-leg">
  <span class="travel-time"><span class="icon icon-walk xs" aria-hidden="true"></span>도보 8분</span>
</li>
```

### 7.2 시간 정보 규칙

- S01은 도보 시간 대신 키워드. S02는 장소 정보와 평점/키워드.
- S05/S06 시간은 **체류시간이나 도착 시각이 아니라 장소 사이 예상 이동시간**.
- 기존 경로: 도보 8 + 12 + 10 = 30분. 수정 경로: 8 + 7 + 5 = 20분. 차이 -10분.
- 기존 예상비용 약 4.8만원, 수정 약 4.5만원, 차이 -0.3만원. 예시 일정과 장소·이동시간은 실제 지도 데이터가 아니다.

## 8. Image & Icon

- 자연광의 실제 장소를 연상시키는 생성 사진을 사용하며 동일 장소는 같은 사진을 재사용한다.
- 사진은 `.place-photo`의 배경 이미지 + CSS cover로 배치. 원래 생성된 사진 및 승인된 시안에서 필요한 사진·지도 부분만 추출해 WebP 내장. 실제 장소의 검증된 사진/지도는 아님.
- 외부 서버/추가 이미지 파일 없이 실행하도록 `style.css`에 data URL로 관리한다. 사진과 지도 원본 용량은 사용 환경에 맞게 추후 최적화한다.
- 아이콘은 동일한 24px 아웃라인 계열, small 20px, extra-small 16px, 테마 44px. mask data URI + currentColor.
- 콘텐츠 아이콘은 #466D89, 본문 텍스트 #18232D. 헤더 아이콘 dark, 진한 primary CTA 및 선택 체크 white.
- 그라데이션·일반 카드 그림자 금지. 사진 북마크는 필요 시 단색 overlay.

## 9. CSS Design Tokens

아래 두 블록은 최신 `style.css`의 실제 `:root` 선언을 그대로 동기화한 것이다. 색상 HEX와 공통 크기는 원안을 유지하고, 위 변경 이력에서 [변경] 및 [신규]를 구분했다. 임베디드 이미지 및 아이콘의 긴 data URL은 구현 파일에서만 관리한다.

### 9.1 공통 토큰

```css
:root {
  --color-bg: #FFFFFF;
  --color-surface: #F3F6F8;
  --color-border: #DFE6EB;
  --color-sub: #A8C3D5;
  --color-primary: #466D89;
  --color-text: #18232D;
  --color-muted: #536575;
  --color-control-border: #778A99;
  --color-on-primary: #FFFFFF;
  --color-selected: #E7F0F6;
  --color-pressed: #35556E;
  --color-disabled-bg: #DFE6EB;
  --color-disabled-text: #536575;
  --color-error: #A83232;
  --color-success: #28634D;
  --color-overlay: #18232DB3;
  --font-family: 'Pretendard', 'Noto Sans KR', 'Noto Sans CJK KR', sans-serif;
  --font-size-display: 32px;
  --font-weight-display: 700;
  --line-height-display: 40px;
  --font-size-h1: 24px;
  --font-weight-h1: 700;
  --line-height-h1: 32px;
  --font-size-h2: 20px;
  --font-weight-h2: 600;
  --line-height-h2: 28px;
  --font-size-title: 18px;
  --font-weight-title: 600;
  --line-height-title: 26px;
  --font-size-body: 16px;
  --font-weight-body: 400;
  --line-height-body: 24px;
  --font-size-small: 14px;
  --font-weight-small: 400;
  --line-height-small: 20px;
  --font-size-caption: 12px;
  --font-weight-caption: 400;
  --line-height-caption: 18px;
  --font-size-button: 16px;
  --font-weight-button: 600;
  --line-height-button: 24px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --viewport-reference: 402px;
  --page-margin: var(--space-5);
  --grid-columns: 4;
  --grid-gutter: var(--space-3);
  --border-width: 1px;
  --border-selected: 0px;
  --focus-ring-width: 2px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-pill: 999px;
  --shadow-none: none;
  --shadow-float: 0px 4px 12px #18232D14;
  --touch-min: 44px;
  --header-height: 56px;
  --input-height: 48px;
  --chip-height: 36px;
  --card-padding: var(--space-4);
  --card-gap: var(--space-3);
  --cta-height: 56px;
  --cta-secondary-height: 52px;
  --timeline-row-min: 60px;
  --timeline-marker-size: 8px;
  --map-marker-size: 32px;
  --thumbnail-size: 76px;
  --icon-size: 24px;
  --icon-size-sm: 20px;
  --icon-stroke: 2px;
  --icon-stroke-sm: 1.5px;
  --focus-offset: 2px;
  --image-ratio-card: 4 / 3;
  --image-ratio-immersive: 3 / 4;
}
```

### 9.2 화면 및 컴포넌트 토큰

```css
:root {
  --phone-height: 874px;
  --gallery-gap: var(--space-8);
  --status-height: 36px;
  --status-font: 13px;
  --app-header-height: 44px;
  --screen-heading-size: 28px;
  --screen-heading-line: 36px;
  --screen-heading-tracking: -0.6px;
  --color-icon: var(--color-primary);
  --color-place-card: transparent;
  --color-place-border: transparent;
  --place-border-width: 0px;
  --selection-bg: var(--color-selected);
  --selection-icon: var(--color-primary);
  --selection-check-size: 22px;
  --compact-check-size: 18px;
  --compact-check-icon-size: 12px;
  --brand-tracking: -0.35px;
  --location-control-height: var(--touch-min);
  --filter-icon-size: 12px;
  --section-gap: var(--space-4);
  --screen-padding-top: var(--space-2);
  --footer-padding-top: var(--space-2);
  --footer-padding-bottom: var(--space-4);
  --footer-gap: var(--space-2);
  --category-columns: 6;
  --category-grid-gap: var(--space-2);
  --category-tile-height: 44px;
  --category-tile-radius: var(--radius-lg);
  --hero-image-ratio: 10 / 7;
  --hero-image-radius: var(--radius-xl);
  --secondary-image-ratio: 2 / 1;
  --secondary-image-radius: var(--radius-lg);
  --secondary-card-columns: 2;
  --place-copy-padding: var(--space-1);
  --search-radius: var(--radius-pill);
  --search-bg: var(--color-bg);
  --map-height: 252px;
  --map-sheet-overlap: 20px;
  --map-sheet-radius: var(--radius-xl);
  --sheet-handle-width: 36px;
  --sheet-handle-height: 5px;
  --filter-height: var(--touch-min);
  --filter-columns: minmax(0, 1fr) minmax(0, 1.45fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, .9fr);
  --filter-padding-inline: var(--space-1);
  --filter-font-size: var(--font-size-caption);
  --filter-gap: var(--space-1);
  --result-row-height: 92px;
  --result-thumb-width: 112px;
  --result-thumb-height: 84px;
  --result-gap: var(--space-3);
  --result-thumb-radius: var(--radius-md);
  --step-width: 48px;
  --step-height: 8px;
  --step-gap: var(--space-1);
  --theme-columns: 3;
  --theme-icon-size: 44px;
  --theme-gap: var(--space-2);
  --theme-radius: var(--radius-lg);
  --choice-radius: var(--radius-md);
  --choice-height: 44px;
  --mood-height: 80px;
  --condition-gap: var(--space-3);
  --condition-divider: var(--color-border);
  --summary-gap: var(--space-2);
  --summary-height: 56px;
  --summary-bg: transparent;
  --summary-border-width: 0px;
  --summary-bottom-space: var(--space-2);
  --route-thumb-width: 108px;
  --route-row-height: var(--timeline-row-min);
  --route-leg-height: 26px;
  --route-rail-width: 20px;
  --route-line-width: 1px;
  --route-leg-gap: var(--space-1);
  --route-radius: var(--radius-lg);
  --compare-columns: 2;
  --compare-gap: var(--space-2);
  --compare-heading-height: 60px;
  --compare-photo-width: 44px;
  --compare-photo-height: 44px;
  --compare-content-gap: var(--space-1);
  --compare-stop-height: 60px;
  --compare-leg-height: 22px;
  --compare-rail-width: 14px;
  --compare-name-size: var(--font-size-small);
  --compare-name-line: var(--line-height-small);
  --diff-label-width: 72px;
  --diff-row-height: 36px;
  --diff-value-gap: var(--space-1);
  --compact-button-height: 48px;
  --icon-size-xs: 16px;
  --status-icon-size: 17px;
  --outline-stroke-source: 1.8px;
  --nav-height: calc(var(--touch-min) + var(--space-4));
  --nav-gap: var(--space-1);
  --folder-section-gap: var(--space-6);
  --folder-field-gap: var(--space-2);
  --folder-choice-gap: var(--space-2);
}
```

## 10. 구현/검증 및 확장

- [x] S01, S02, S02-1, S02-2, S03~S06 단일 HTML에 8개 독립 모바일 화면 구현.
- [x] JavaScript 없이 HTML 앵커로 주요 화면 이동 연결. 입력·저장·추천은 정적 데모 데이터.
- [x] S01/S02 장소 카드 line/fill 제거, S01 키워드로 변경.
- [x] S02 단일 열, 세로 스크롤 CSS, 하단 CTA 분리.
- [x] 선택 버튼 테두리 0px, 배경색 변경, 아이콘/라벨 컬러 분리.
- [x] S05 부가 문구와 5개 아이콘 컨테이너 배경 제거.
- [x] S05/S06 이동시간만 표시, 기존/수정 합계 일치.
- [x] 공통 CSS 토큰 및 컴포넌트 사용, 사진 및 아이콘 자체 포함.
- [x] UI 검토에 따른 간격·폭 개선: 위치/필터 44px 조작 높이, S02 썸네일 폭 조정, S05 요약 간격 24px, S06 동일 행·비교값 폭 및 글자 크기.
- [x] 원본 와이어프레임 변경 없음.
- [x] 정적 검증: 8개 프레임 및 고유 ID, 앵커 대상, 4개 탭, 필수 방문 상태 예시, CSS 변수 참조 및 design.md 토큰 동기화 확인.
- [ ] 브라우저 렌더링 및 모바일 실기기 검증. 로컬 Chromium 실행 파일이 없어 화면 캡처 및 실제 스크롤 검증은 수행하지 못했다. 폰트 설치 여부에 따른 줄바꿈과 실제 터치는 이후 확인한다.
- [ ] 실제 지도·검색·장소 저장·인공지능 일정 추천·일정 편집·공유 등은 기능 구현 단계에 연결한다.

최종 결정되지 않은 오류, 비활성, 눌림 상태는 공통 컬러 토큰만 유지하여 후속 기능 단계에서 정의한다. 새로운 기능이나 레이아웃은 별도 승인 이후 반영한다.


## 11. [신규] 저장함 → 여행 폴더 → 일정 생성 (2026-12-24)

**사용자 흐름:** S01 장소 탐색 → S02 지도 탐색 → S02-1 저장함 → S02-2 여행 폴더 상세 → S03 일정 테마 선택 → S04 일정 조건 입력 → S05 AI 추천 일정 → S06 일정 변경 비교. 기존 화면 ID는 유지한다.

| 화면 | 화면 구성 및 역할 |
|---|---|
| S02-1 저장함 | RE:TRIP 헤더, 저장함 제목 28px, 여행 폴더 목록, 새 폴더 버튼, 최근 저장한 장소 2열 미리보기. 폴더는 대표 사진·폴더명·저장 장소 수·지역 또는 키워드. 예시 폴더 ‘성수에서 보내는 하루’ 선택 시 S02-2 이동. |
| S02-2 여행 폴더 상세 | 뒤로·폴더 관리 헤더, 폴더명 24px, 장소 수, 여행 일자와 활동 범위 2열 선택 필드, 꼭 가고 싶은 장소(선택 사항), 필수 방문 장소 직접 추가, 저장 장소 목록, 고정 AI 일정 만들기 CTA, 하단 네비게이션. 장소 목록은 본문 세로 스크롤로 확인한다. |
| S03 일정 테마 선택 | 기존 목적 선택 UI 유지. 뒤로는 S02-2. |
| S04 일정 조건 입력 | 컨디션·예산 직접 선택, 여행 일자·활동 범위·필수 방문 장소 수는 S02-2에서 전달받은 조건으로 표시. 수정 링크는 S02-2로 연결. |
| S05/S06 | 필수 방문 후보를 유지한 두 추천 경로 예시. 브런치 하우스와 오프닝 커피에 필수 방문 라벨을 표시한다. |

### 11.1 공통 컴포넌트·토큰 재사용

| 항목 | 규격 / 기존 토큰 |
|---|---|
| 프레임·여백 | 402 × 874px 참조, 모바일 좌우 20px(375px 이하 16px), 태블릿 24px, 데스크톱 32px |
| 컬러 | primary #466D89, surface #F3F6F8, selected #E7F0F6, text #18232D, muted #536575, border #DFE6EB. 새로운 HEX 없음. |
| 폴더·장소 행 | `.place-row` + `.place-photo` + `.place-text`: 112×84px 썸네일, radius12px, 행 최소92px, 목록 gap12px. 컨테이너 line/fill/shadow 없음. |
| 최근 저장 | `.secondary-grid` + `.place-card`: 2열, gap12px, 사진 2:1/radius16px, 텍스트 14px 및 12px 메타. |
| 새 폴더 및 수정 | `.text-action`, 기존 primary, 44px 조작 최소높이, 14px 텍스트. |
| 기본 조건 | `.button.soft.location-field`, 48px, pill, 2열, 8px 간격. 375px 이하 1열로 전환. |
| 필수 방문 | `.must-chip`: 선택 배경, 44px, radius999, 체크 아이콘·텍스트. `.choice.must-toggle`: 44×44px, 미선택 surface + plus, 선택 selected + check. |
| 직접 추가 | `.button.secondary.direct-add`, 높이44px 이상, pill, primary 경계 및 글자. |
| 하단 CTA | `.footer .button.primary`, 높이56px, pill, 기존 primary. 폴더 상세에서 하단 탭과 별도 영역. |
| 하단 네비게이션 | `.bottom-nav` + `.nav-item`, 4열 균등 폭, 최소높이60px(44+16), 24px outline 아이콘, 12px 라벨, border 토큰의 상단 1px 구분선. 활성 탭은 primary+bold, aria-current. 홈(S01) / 장소 탐색(S02) / 저장함(S02-1·S02-2) / 내 일정(S05 예시 앵커). S03~S06은 몰입형 일정 흐름으로 네비게이션을 숨긴다. |
| 요약·필수 라벨 | `.carried-conditions` surface, radius16px, padding12px. 루트 필수 방문 라벨은 primary + 12px 체크 텍스트. |

### 11.2 일정 추천 규칙 및 후속 구현

- 폴더 내 저장 장소는 방문 **후보군**이다. 사용자 지정 필수 장소는 장소정보 확인 후 추천/재추천에 우선 포함한다. 지정하지 않아도 일정 생성 가능.
- 저장하지 않은 장소는 직접 추가 버튼 → 장소 검색/검증 → 필수 장소 지정 또는 검색 실패 안내의 실서비스 흐름이 필요하다.
- 날짜·지역·영업시간·이동 동선과 충돌할 경우 사용자에게 확인받고 조건 변경 또는 필수 장소 해제를 제안한다. 필수 장소를 임의로 빼지 않는다.
- 필수 장소의 추가·해제, 날짜 미정, 빈 폴더, 직접 입력 검증, 저장 및 AI 추천은 기능 구현 단계에서 연결한다.
- 데모의 날짜·장소·폴더 개수·가격·이동시간·사진은 예시 데이터이다. S05/06은 성수 예시에 맞춰 국밥집 이름을 정리했으며 실제 지리 검증은 하지 않았다.
- 홈 네비게이션과 주요 단계 이동은 HTML 앵커 미리보기다. 내 일정은 기존 S05 예시 화면을 연결하며 실제 저장 일정 목록은 별도 구현 대상이다.
- 기존 PRD, wireframe.html 및 interaction.md는 이번 시각 디자인 수정 범위에서 변경하지 않았다.


## 12. [이전 변경 이력] 화면 너비 및 여백 반응형 개선 (2026-12-28)

> 이 절의 외부 여백 및 지도 분할 규칙은 13절에서 대체되었다.

기존 화면 ID, 한 화면씩 이동하는 흐름, JavaScript 상태 전환, 콘텐츠, 컬러·타이포그래피·라운드·선택 상태와 조작 높이는 변경하지 않는다. 단순 모바일 화면 확대가 아니라 넓은 화면의 폭과 여백만 조정하며, 기존 요소의 배치를 필요한 범위에서 확장한다.

| 너비 | 앱 바깥 여백 | 기본 안쪽 여백 | 앱 전체 최대 너비 |
|---|---:|---:|---:|
| 모바일 375px 이하 | 0px | 16px | 뷰포트 100% |
| 모바일 376–767px | 0px | 20px | 뷰포트 100% |
| 태블릿 768–1023px | 24px | 24px | 1200px |
| 데스크톱 1024px 이상 | 32px | 32px | 1200px |

- 앱 높이: 뷰포트의 동적 높이(100dvh)에서 바깥 여백을 제외. 높이 520px 이하에서는 최소 높이와 외부 세로 스크롤로 하단 조작 영역 접근을 보장하도록 구성.
- 기본 콘텐츠의 최대 너비 720px, 테마/조건 560px, 홈 추천 1040px, 일정 비교 920px. 상한은 태블릿 이상에 적용하며, 본문과 CTA의 좌우 기준을 공유한다.
- 지도 탐색: 모바일의 지도/바텀시트 구조 유지. 태블릿부터 기존 지도와 세로 장소 목록을 좌우 배치(태블릿 1:1, 데스크톱 1.25:1), 필터는 3열 줄바꿈. 하단 탐색 CTA와 내비게이션 유지.
- 홈: 넓은 화면에서 대표 사진과 두 보조 카드를 좌우 배치하며 기존 사진 비율 및 무테두리·무배경 사용. 테마 카드의 넓은 화면 최소 높이 112px로 확대를 제한한다.
- 비교: 기존 좌우 2열과 동일 행 정렬 유지, 태블릿 gap 16px, 데스크톱 gap 24px. 장소 사진 64×56px, 비교값 영역의 폭을 확장한다.
- 추가 변수: `--app-max-width:1200px`, `--app-outer-margin:0px`(태블릿 24px, 데스크톱 32px), `--content-max-width:100%`(태블릿 이상 화면별 상한). 기존 spacing 변수를 재사용한다.
- 구현: `index.html` 내부 CSS와 `style.css`에 동일한 반응형 규칙 반영. JavaScript 및 기존 콘텐츠 불변. 실제 브라우저 렌더링 검증은 실행 환경의 Chromium 바이너리 부재로 후속 확인 필요.

## 13. [변경] 외곽 제거·좌우 80px 및 지도 목록 스와이프

- 외곽 프레임 border 0, radius 0, shadow none, body 배경은 기존 white 토큰. 내부 입력·카드·선택·키보드 포커스 규칙은 변경하지 않는다.
- 태블릿(768px 이상)과 데스크톱: 앱 바깥 좌우 80px, 상하 0px, 전체 폭 상한 제거. 모바일은 공간 확보를 위해 외부 0px 및 기존 내부 16/20px 유지. 내부 화면별 최대 콘텐츠 폭 및 정렬 규칙 유지.
- S02: 기존 좌우 분할을 제거하고 모든 너비에서 지도와 목록을 같은 그리드 영역에 겹쳐 배치. 하단 CTA와 내비게이션은 지도 영역 바깥에 고정. 지도 자체는 기존 데모 자산.
- 기본 확장 높이: 지도 영역 74%, 최대 지도 영역 높이에서 64px 제외. 접힘 104px, 제목 및 스와이프 핸들이 보이며 필터·목록을 숨긴다. 흰색 시트, 기존 상단 24px radius, 36×5px 핸들 유지.
- 핸들 및 제목 영역을 드래그하면 시트가 손가락/마우스를 따라 높이를 바꾼다. 세로 48px 이상 위로 이동 시 확장, 아래로 이동 시 접힘. 목록 최상단에서 아래로 스와이프 시 접힘; 일반 목록 스크롤 우선.
- 핸들은 44px 높이 버튼으로 변경, 클릭/탭 또는 위·아래 방향키 지원. Escape로 접기. aria-expanded, aria-controls, 접힌 영역 inert 적용. 동작 감소 설정 시 전환 애니메이션 없음.
- 취소·짧은 드래그는 이전 상태로 복귀. 검색어 입력 또는 지도 탐색 CTA를 조작하면 결과 목록 확장. 검색·필터·저장·일정의 기존 상태 전환 로직은 유지.
- 변경된 CSS는 HTML과 외부 CSS에 동기화. JavaScript 구문 및 가상 이벤트 기반 스와이프/취소/키보드/스크롤 상태 테스트 통과. 실제 브라우저/실기기 렌더링과 터치 검증은 별도 확인 필요.

| UI 상태 | 이벤트 | 다음 상태 |
|---|---|---|
| 접힘 | 핸들 위로 48px 이상 스와이프 / 클릭 / 위 방향키 | 확장 |
| 확장 | 핸들 아래로 48px 이상 스와이프 / 목록 최상단 아래 스와이프 / 클릭 / 아래 방향키 / Escape | 접힘 |
| 접힘·확장 | 짧은 드래그·입력 취소 | 이전 상태 유지 |
| 접힘 | 검색·현재 지도로 탐색 | 확장 및 기존 검색 결과 표시 |
| 확장 | 일반 세로 목록 스크롤 | 확장 유지 |
 
## 14. [변경] 콘텐츠 좌우 정렬 및 홈 빈 상태

- 기존 앱 외부 여백(태블릿·데스크톱 좌우 80px, 모바일 0px) 및 화면별 최대 콘텐츠 너비를 유지한다.
- `--content-inset: max(var(--page-margin), calc((100% - var(--content-max-width)) / 2))`를 화면별 공통 기준으로 사용하여 상태바·헤더·본문·하단 CTA의 좌우 경계를 맞춘다.
- 하단 내비게이션은 본문과 같은 최대 너비 및 좌우 여백으로 중앙 정렬하고 상단 구분선도 해당 영역에 맞춘다. 지도 배경 및 시트 제스처는 유지하고 지도 검색 도구·시트 내부 콘텐츠의 좌우 경계를 본문 기준으로 통일한다.
- S01 검색 결과 없음 상태는 기존 2열 추천 레이아웃의 첫 번째 열에 제한되지 않도록 결과 영역 전체 너비를 차지하며, 검색창·카테고리와 CTA를 유지한 상태로 남은 결과 영역의 가로·세로 중앙에 배치한다. 기존 문구 및 검색 데이터는 변경하지 않는다.
- 정상 검색 결과의 카드 그리드, S02 지도 검색의 빈 상태, 기존 JavaScript 및 다른 기능은 변경하지 않는다.


## 15. [최종 통합 수정] 홈·탐색·여행 폴더·AI 일정·내 일정 (2026-12-29)

이 장의 규칙은 앞선 화면별 변경 이력과 충돌할 때 우선한다. 기존 컬러, 타입, 공간, 라운드, 접근성 토큰은 유지하며 새로운 브랜드 컬러를 추가하지 않는다.

### 15.1 공통 화면 규격 및 이미지

- 모바일 기준 402 × 874px. 한 번에 하나의 화면만 표시한다. 화면 폭은 최대 402px로 통일하고 768px 이상에서는 중앙 배치한다(바깥 좌우 여백 최소 80px). 좁은 기기에서는 가용 폭·높이를 사용하며, 아주 짧은 뷰포트는 스크롤로 접근한다.
- 상태바, 헤더, 본문, 하단 CTA와 내비게이션의 기본 좌우 기준은 page-margin 20px(375px 이하 16px). 화면 전환 시 콘텐츠 최대 너비가 바뀌지 않는다.
- primary #466D89, white #FFFFFF, surface #F3F6F8, selected #E7F0F6, text #18232D, muted #536575. 미선택 상태는 surface/muted, 선택 상태는 selected/primary 사용. 기존 텍스트 및 간격 토큰 유지.
- 홈의 여행지 사진 3개는 각 512 × 1024px, 교체한 장소 썸네일은 512 × 512px의 생성된 예시 사진이다. 원본 이미지 비율을 유지하고 CSS cover로 영역을 채우며, 가로·세로를 강제로 변형하지 않는다. 기존 330px 썸네일은 유지한다.
- 고해상도 사진은 CSS data URI에 내장하고, 같은 CSS를 index와 style에 동기화했다. 외부 이미지 경로·API·별도 이미지 파일 없이 실행 가능하다.
- 지도는 벡터 캔버스를 기기 픽셀 비율에 맞춰 그리므로 확대·이동 중에도 텍스트와 선을 재렌더링한다. 지도 좌표·장소 데이터는 예시이며 실제 지도 정보가 아니다.

### 15.2 화면별 확정

| ID / 화면 | 변경 사항 | 행동과 결과 |
|---|---|---|
| S01 홈 | 여행 사진, 한 줄 문구, 탐색하기 CTA, 기존 하단 내비게이션 | 문서 최초 접속마다 이미지 3개 중 1개를 무작위 선택하고 접속 중 유지. 슬라이드, 자동 전환, 인디케이터 없음. 탐색 CTA → S02 |
| S02 장소 탐색 | 기존 홈의 검색창 및 6개 카테고리 이동. 예시 지도 및 장소 목록 | 검색·카테고리로 목록 갱신. 지도 드래그·휠·핀치·버튼으로 위치와 배율 변경, 현재 지도에서 탐색 시 노출 영역 내 예시 장소 갱신. 마커 클릭 시 목록에서 해당 장소 표시. 기존 바텀시트 접기/펼치기 유지 |
| S02-1 저장함 | 기존 여행 폴더 목록 유지 | 기존 성수 폴더 → S02-2 |
| S02-2 여행 폴더 | 날짜 캘린더 입력, 필수 방문 0개 초기값, 홈 아이콘, 기존 폴더 데이터 유지 | 날짜 선택값 전달. 선택 아이콘 프레임 전체 44 × 44px 클릭으로 지정/해제; 장소 행 클릭으로는 변경 안 됨. 직접 입력 → S02 필수 방문 선택 모드 → 해당 지역 장소 선택 후 폴더 복귀 |
| S03 테마 선택 | 둥글고 가는 라운드 스트로크 아이콘, 기존 테마 배열 | 버튼을 누르면 선택 상태 갱신. 다음으로 → S04 |
| S04 일정 조건 | 컨디션 체크박스 제거, 미선택 배경 surface/라벨 muted | 컨디션·예산 선택값 및 여행 기본 조건 전달. 날짜 미선택 등 필수 조건 누락 시 안내 |
| S05 AI 추천 일정 | 헤더 홈 아이콘, 장소 행 무색 배경, 이름 아래 장소 카테고리 | 홈 → S01. 일정 편집 → S02-2(입력 조건 유지). 일정 저장 → S07 새 일정 폴더. 다른 일정 추천 → S06 |
| S06 일정 변경 비교 | 기존 비교 구조와 확정/취소 흐름 유지 | 기존 일정 유지 또는 변경 확정 → S05 |
| S07 내 일정 | S02-1과 동일한 폴더 행 컴포넌트 재사용(썸네일/일정명/장소 수/지역·날짜/화살표) | 저장 버튼 누르면 현재 일정·조건 스냅샷 1개 생성 후 내 일정 탭 이동. 폴더 누르면 저장된 일정 열기. 동일한 조건과 장소 순서 반복 저장은 중복 생성하지 않음 |

### 15.3 범위 및 검증

- 저장된 일정은 기존 프로토타입 방식대로 세션 메모리에만 유지한다. 새로고침 시 초기화된다. 서버 저장, 로그인, 실제 지도 연동 및 실제 AI 추천은 이번 수정 범위 밖이다.
- 실제 위치를 요청하지 않는다. 예시 지도 초기 위치 버튼은 데모 좌표로 복귀한다. 여행 폴더는 현재 성수동 예시 데이터만 지원한다.
- 기존 interaction.md의 이전 상태 전환 규칙을 기반으로 구현하였고, 이번 추가·변경 사항은 위 15.2 표를 최신 기준으로 사용한다.
- JavaScript 구문 검사, 화면 ID 및 링크 참조 검사, CSS 동기화 검사, 검색·필수 방문·날짜 전달·편집·대체 추천·저장/재열기/중복 방지 상태 전환 테스트 통과.
- 실제 브라우저 레이아웃·터치 렌더링은 실행 환경의 로컬 파일 미리보기 제한으로 확인하지 못했으므로 실기기 QA가 필요하다.

## 16. [최종 변경] 홈 서브 카피·사진 그라데이션 및 너비 기준 반응형 화면 (2026-12-29)

이 절은 앞선 15.1의 화면 폭 및 높이 규칙을 대체한다. 다른 디자인 토큰과 인터랙션은 유지한다.

- S01 홈의 기존 제목 아래 작은 2줄 안내 문구를 추가한다: “최근 검색한 장소와 비슷한 곳을 / 찾아보세요.” 제목, 서브 카피, 탐색하기 버튼의 순서를 유지한다. 추천 알고리즘이나 검색 이력 데이터 연동은 추가하지 않는다.
- 홈 사진 위의 균일한 오버레이 대신 기존 텍스트 컬러 계열(#18232D)의 하단→상단 투명도 그라데이션을 적용한다. 하단 0%에서 진하게, 상단 방향으로 옅어지며 70% 지점부터 투명하다. 텍스트는 흰색이고, 이미지 원본 비율 및 랜덤 노출 방식은 유지한다.
- 실제 앱 폭은 가용 화면 너비에 따라 유동적으로 변화하며 최대 512px로 중앙 정렬된다. 데스크톱 바깥 여백 최소 80px을 유지한다. 402px 기준의 기존 UI 디자인을 기본으로 활용한다.
- 모든 화면 높이는 현재 앱 실 너비 × 874 / 402로 동일하게 결정한다. CSS aspect-ratio(402/874)와 컨테이너 너비 단위(cqw)를 사용하고, 브라우저 높이 기반 100dvh 고정/최소 높이 규칙은 최종 화면에 적용하지 않는다. 동일 너비에서는 뷰포트 높이가 달라도 동일한 화면 비율을 유지한다.
- 세로 공간이 부족하면 전체 페이지에서 스크롤할 수 있다. 기존 화면 내부 목록 스크롤, 하단 액션, 지도 시트 인터랙션은 유지한다. 모바일 페이지 좌우 여백 20px(375px 이하 16px)과 타이포그래피 규칙을 공유한다.
- 홈 제목·서브 카피는 실제 앱 너비에 따라 완만하게 조절하며, CSS cover를 유지한다. 사용자 요청에 따라 그라데이션 금지 규칙은 홈 사진의 가독성 오버레이에 한해 예외로 적용한다.
- HTML 내부 CSS와 별도 CSS를 동일하게 유지한다.

## 17. [최종 변경] 가변 너비와 화면 하단 고정 푸터 (2026-12-29)

이 절은 15.1 및 16절의 화면 최대 너비와 너비 비례 세로 높이 규칙을 대체한다. 홈의 제목, 서브 카피, 사진 그라데이션 및 모든 인터랙션은 유지한다.

- 모바일 및 태블릿·데스크톱의 실제 브라우저 너비에 맞게 앱 너비를 유동적으로 조절한다. 402px/512px 최대 너비 제한을 해제하고 모바일에서는 가용 너비 100%, 768–1024px 구간에서는 바깥 여백이 0px에서 80px까지 부드럽게 증가하며, 1024px 이상에서는 기존 외부 좌우 80px을 제외한 전체 가용 너비를 사용한다.
- 모든 화면은 고정 종횡비가 아닌 실제 뷰포트 높이(100dvh, 100vh fallback)를 사용한다. 같은 창 크기에서 모든 화면은 동일한 바깥 너비와 높이, 콘텐츠 좌우 여백을 적용한다.
- 화면 자체는 스크롤하지 않는다. 헤더·푸터 및 하단 내비게이션은 flex의 고정 행으로 배치하고, 본문(.screen-body)만 남은 높이의 내부 세로 스크롤을 사용한다. 푸터와 탭 바가 함께 있는 경우 푸터는 탭 바 바로 위에 고정된다. 지도 탐색은 지도/목록의 가변 중간 행과 고정 CTA/탭 바 행을 사용하는 기존 grid 구조를 유지한다.
- 콘텐츠 여백: 모바일 20px(375px 이하 16px), 태블릿 24px, 데스크톱 32px. 상태바·헤더·본문·CTA와 탭 바의 콘텐츠 경계를 동일하게 정렬한다.
- 넓은 화면에서 테마 선택 카드를 과도하게 확대하지 않도록 최소 높이 112px로 조정하고, 비교 화면의 이미지 크기 및 간격을 조절한다. 기존 UI 순서와 디자인 토큰은 유지한다.
- 홈 사진은 가변 영역을 cover로 채우며 원본 비율을 유지한다. 완전히 넓은 화면에서는 이미지가 일부 잘릴 수 있다. 이미지를 강제로 늘려 찌그러뜨리지 않는다.
- 아주 짧은 화면에서는 하단 액션이 접근 가능하도록 푸터 내부의 세로 스크롤을 허용한다.
- HTML 내부 CSS와 별도 CSS를 동기화한다.

## 18. [최종 변경] 장소 탐색(S02) 태블릿·데스크톱 좌우 분할

- 이 절은 768px 이상의 S02 지도/장소 목록 배치 규칙만 대체한다. 모든 다른 화면, 공통 너비 반응형, 하단 네비게이션, 푸터 고정 규칙은 유지한다.
- 767px 이하: 기존 검색·카테고리·지도·스와이프 바텀시트와 하단 CTA 유지.
- 768px 이상: 왼쪽(검색·6개 카테고리·지도) / 오른쪽(추천 장소 제목, 필터, 목록, 현재 지도에서 탐색 CTA)의 2열로 배치한다. 768–1023px 1:1, 1024px 이상 1.15:1이며 열 간격은 각각 16px, 24px이다.
- 오른쪽 목록은 가용 높이를 채우고 목록만 세로 스크롤된다. 탐색 CTA는 오른쪽 하단, 하단 네비게이션은 양쪽 전체 너비의 화면 하단에 고정한다.
- 넓은 화면 목록은 접을 수 없는 고정 패널로 동작하므로 스와이프 핸들·접기 제스처를 비활성화한다. 다시 모바일 너비로 변경하면 기존 바텀시트 및 제스처를 복원한다. 리사이즈 시 목록 상태는 펼침으로 초기화하되 검색어, 필터 및 장소 상태는 유지한다.
- 지도 드래그·확대/축소 및 마커 동작은 기존대로 유지한다. 넓은 화면에서는 지도 전체 영역을 노출 범위로 계산하고 지도 중심을 수직 가운데에 배치한다.
- 기존 블루·화이트 토큰, 이미지, 데이터 및 다른 화면은 변경하지 않는다. HTML 내부 CSS와 별도 CSS를 동기화한다.

## 19. [최종 변경] 전체 화면 홈 사진 · 공통 상단 메뉴 · 상태바 삭제 (2026-12-29)

이 절은 이전 홈 사진/그라데이션과 네비게이션 위치 및 상태바 규칙에 우선한다. 기존 콘텐츠, 사진 원본, 데이터, JavaScript 및 S02 좌우 분할 비율은 유지한다.

- 모든 9개 화면의 모의 기기 상태바(시계·통신·배터리) HTML을 제거한다. 별도 상태바 여백 없이 기존 앱 헤더 및 콘텐츠를 배치하며 뒤로가기 등 실제 서비스 조작 헤더는 유지한다.
- S01 홈은 모든 뷰포트에서 외부 여백 0, 사진 radius 0, 화면 전체 너비·높이 cover. 하단에서 상단으로 투명해지는 primary #466D89 그라데이션을 사용한다. 기존 제목 및 서브 카피를 유지하고 탐색하기 버튼을 좌측 정렬한다.
- 모바일(767px 이하): 기존 4개 하단 탭과 단계별 몰입형 화면 규칙을 유지한다. 홈의 하단 탭은 사진 위 투명 배경과 흰색 아이콘·텍스트를 사용한다.
- 태블릿·데스크톱(768px 이상): 모든 화면에서 공통 상단 가로형 메뉴(홈·장소 탐색·저장함·내 일정)를 표시하고 하단 탭을 숨긴다. 활성 메뉴는 primary 색상과 하단선, 홈에서는 흰색으로 구분한다. 공통 상단 메뉴 높이는 최소 64px이며 다른 화면은 기존 콘텐츠 여백을 유지한다.
- S02는 기존 좌측 검색·장소 카테고리·지도 / 우측 필터·장소 목록·탐색 CTA를 유지한다. 제거된 상태바와 하단 네비게이션의 공간을 본문에 할당한다. CTA는 오른쪽 하단(모바일에서는 지도 아래)에 유지한다.
- HTML 내장 CSS와 별도 CSS를 동일하게 동기화한다. 상단 메뉴는 기존 화면 이동 이벤트를 재사용한다.

## 20. GitHub Pages 배포용 파일 구성

- 기존 UI·인터랙션은 유지하고, HTML의 내장 CSS와 JavaScript를 각각 style.css, script.js로 분리한다.
- 기존 CSS 내 WebP 이미지와 SVG 아이콘은 원본 바이트 그대로 assets/images 및 assets/icons에 저장한다. 상대 경로로 연결하여 저장소 이름이 포함된 GitHub Pages 경로에서도 작동하도록 구성한다.
- 본 문서의 이전 절에 포함된 내장 CSS·data URL 관련 설명은 이전 구현 기준이며, 이번 배포 구성에서는 위 규칙을 우선한다.

## 21. 데스크톱 중앙 콘텐츠 너비 조정 (2026-12-30)

- 1024px 이상에서 앱 공통 영역을 중앙 정렬한다. 너비는 clamp(864px, 62vw, 1184px), 좌우 외부 여백은 최소 80px이며 넓은 화면에서는 동일한 비율로 확장한다.
- 1920px 뷰포트에서는 앱 외곽 너비 1184px, 외부 여백 각 368px, 내부 기본 여백 32px에 따라 실 콘텐츠 너비 1120px 및 실 콘텐츠 좌우 여백 각 400px을 적용한다.
- 홈 사진의 전체 화면 cover와 radius 0, 그라데이션은 그대로 유지하고 상단 메뉴·제목·서브 카피·탐색 CTA만 공통 콘텐츠 좌우 경계에 맞춘다.
- 장소 탐색의 좌우 분할 비율(1.15:1)과 모든 화면 콘텐츠 및 기존 인터랙션을 유지한다. 1024px 미만의 태블릿·모바일 규칙은 변경하지 않는다.

## 22. 홈 사진과 저장함 폴더 정리 (2026-12-30)

- S01 홈 사진 3종을 첨부 원본 WebP 사진으로 교체한다. home-1.webp는 버드나무와 연못, home-2.webp는 카페 디저트, home-3.webp는 기차 창밖 풍경이다. 기존 랜덤 노출, 화면 전체 cover, 그라데이션 및 정렬 규칙은 유지한다.
- S02-1 저장함의 여행 폴더는 기존에 실제 화면 이동이 가능한 ‘성수에서 보내는 하루’ 1개만 노출한다. 미연결 예시 폴더 2개를 제거하고 여행 폴더 개수는 1로 표시한다. 최근 저장한 장소, 새 폴더 버튼, 남은 폴더의 상세 화면 및 기존 인터랙션은 유지한다.
