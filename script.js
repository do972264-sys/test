
/* RE:TRIP · interaction.md N01–N14 / E01–E10
   세션 메모리 샘플 프로토타입. 예시 벡터 지도와 일정 저장/재열기 지원. 실제 지도·AI·API·서버 저장 없음.
   최신 레이아웃에 따라 날짜와 지역 입력은 S02-2, S04에는 전달된 조건을 표시한다. */
(() => {
  "use strict";
  // === 1. 기존 UI에서 확인된 샘플 데이터 ===
  const PLACES = {
    brunch: { name: "브런치 하우스", meta: "브런치 · 감성카페", category: 1, region: "성수동", photo: "brunch", rating: 4.8, reviews: 2314 },
    sujiGukbap: { name: "수지 돼지국밥", meta: "국밥 · 든든한 한 끼", category: 2, region: "용인시 수지구", photo: "gukbap" },
    culture: { name: "수지문화센터", meta: "전시 · 문화체험", category: 4, region: "용인시 수지구", photo: "culture" },
    coffee: { name: "오프닝 커피", meta: "스페셜티 · 조용한", category: 1, region: "성수동", photo: "coffee", rating: 4.7, reviews: 1892 },
    roaster: { name: "성수 로스터즈", meta: "로스터리 · 핸드드립", category: 1, region: "성수동", photo: "roaster", rating: 4.6, reviews: 1348 },
    mono: { name: "모노 카페", meta: "디저트 · 미니멀", category: 1, region: "성수동", photo: "mono", rating: 4.5, reviews: 987 },
    street: { name: "성수동 카페거리 산책", meta: "산책 · 거리", category: 5, region: "성수동", photo: "street" },
    forest: { name: "서울숲 산책", meta: "공원 · 산책", category: 5, region: "성수동", photo: "forest" },
    seongsuGukbap: { name: "성수 국밥집", meta: "맛집 · 한식", category: 2, region: "성수동", photo: "gukbap" },
    shop: { name: "성수 편집숍", meta: "쇼핑 · 편집숍", category: 0, region: "성수동", photo: "shop" }
  };
  const HOME_IDS = ["brunch", "sujiGukbap", "culture"];
  const MAP_IDS = ["brunch", "coffee", "roaster", "mono"];
  const CATEGORIES = ["전체", "카페", "맛집", "술", "문화체험", "여행명소", "숙소"];
  const THEMES = ["", "데이트", "힐링", "산책", "쇼핑", "맛집탐방", "회식", "비즈니스", "가족", "애견동반"];
  const MOODS = ["", "좋아요", "보통이에요", "피곤해요"];
  const BUDGETS = ["", "~3만원", "3~5만원", "5~10만원", "10만원 이상"];
  const DATES = ["", "오늘", "이번 주말", "다음 주", "직접 선택"];
  const FOLDER_IDS = ["brunch", "coffee", "roaster", "mono", "street", "forest", "seongsuGukbap", "shop"];
  const DEFAULT_REQUIRED = [];
  const SUPPORTED_REGION = "성수동";
  // 기존 샘플의 이동 시간·비용 자료만 재사용하고 미확인 값은 표시하지 않는다.
  const SAMPLE_PLANS = {
    1: { stops: ["brunch", "street", "coffee", "seongsuGukbap"], legs: [8, 12, 10], cost: 48000,
      breakdown: "식사 2.5만원　|　카페 1.5만원　|　기타 0.8만원", keywords: "카페·맛집·산책" },
    2: { stops: ["brunch", "forest", "coffee", "shop"], legs: [8, 7, 5], cost: 45000,
      breakdown: null, keywords: "카페·산책·쇼핑" }
  };

  // === 2. 상태 및 전환표: 결과코드 0 유지, 1 화면 갱신, 2 이동, 3 복귀 ===
  const screenNumber = view => Number(view.slice(1, 3));
  const makeState = () => ({
    screen: 1, view: "S01", query: { S01: "", S02: "" },
    category: 0, sort: 1, results: { S01: [...HOME_IDS], S02: [...FOLDER_IDS] },
    theme: 1, condition: 1, budget: 2, region: SUPPORTED_REGION, date: 4, customDate: null,
    required: [...DEFAULT_REQUIRED], directMode: false, saved: [], savedKey: null, plans: {}, activePlan: 0, candidatePlan: 0, selectedPlan: 2, planContext: null,
    error: 0, errorView: null, message: ""
  });
  const normalize = v => String(v || "").trim().toLocaleLowerCase("ko");
  const inRange = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const validDate = value => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const d = new Date(value + "T00:00:00Z");
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  };
  function searchIds(view, query, category, sort, places = PLACES) {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    const source = Object.keys(places);
    const matches = source.filter(id => {
      const p = places[id];
      if (!p || (category && p.category !== category)) return false;
      const haystack = normalize([p.name, p.meta, p.region, CATEGORIES[p.category]].join(" "));
      return tokens.every(token => haystack.includes(token));
    });
    // 인기순은 기존 예시 순서만 복원한다. 실제 인기 점수는 없다.
    if (view === "S02" && sort === 3) matches.sort((a, b) => (places[b].rating ?? -1) - (places[a].rating ?? -1));
    if (view === "S02" && sort === 4) matches.sort((a, b) => (places[b].reviews ?? -1) - (places[a].reviews ?? -1));
    if (view === "S02" && sort === 2) return matches.filter(id => places[id].open === true);
    if (view === "S02" && sort === 5) matches.sort((a, b) => places[a].price - places[b].price);
    return matches;
  }
  function validPlan(plan) {
    return !!plan && Array.isArray(plan.stops) && plan.stops.length > 0 &&
      new Set(plan.stops).size === plan.stops.length &&
      plan.stops.every(id => !!PLACES[id]) && plan.required.every(id => plan.stops.includes(id)) &&
      Array.isArray(plan.legs) && plan.legs.length === plan.stops.length - 1 &&
      plan.legs.every(v => v === null || (Number.isFinite(v) && v >= 0)) &&
      (plan.cost === null || (Number.isFinite(plan.cost) && plan.cost >= 0)) && !!plan.keywords;
  }
  const totalMinutes = plan => plan.legs.includes(null) ? null : plan.legs.reduce((sum, next) => sum + next, 0);
  const contextOf = state => ({ theme: state.theme, condition: state.condition, budget: state.budget,
    region: state.region, date: state.date, customDate: state.customDate, required: [...state.required] });
  const themesOrder = {
    1: ["brunch","street","coffee","seongsuGukbap","forest","shop","mono","roaster"],
    2: ["forest","coffee","roaster","mono","street","brunch","shop","seongsuGukbap"],
    3: ["street","forest","coffee","brunch","mono","roaster","shop","seongsuGukbap"],
    4: ["shop","street","mono","coffee","brunch","forest","roaster","seongsuGukbap"],
    5: ["seongsuGukbap","brunch","coffee","mono","roaster","street","forest","shop"],
    6: ["seongsuGukbap","brunch","coffee","street","mono","roaster","shop","forest"],
    7: ["coffee","roaster","brunch","seongsuGukbap","mono","street","shop","forest"],
    8: ["forest","brunch","seongsuGukbap","mono","coffee","street","shop","roaster"],
    9: ["forest","street","coffee","brunch","mono","roaster","shop","seongsuGukbap"]
  };
  function buildPlans(ctx) {
    // Prototype only: use saved places, honor every required stop, and never invent missing costs or walking times.
    const required = [...ctx.required];
    const order = [...new Set([...(themesOrder[ctx.theme] || FOLDER_IDS), ...required])];
    const preferredCount = Math.min(ctx.condition === 3 ? 2 : ctx.condition === 2 ? 3 : 4, ctx.budget === 1 ? 3 : 4);
    const count = Math.min(order.length, Math.max(required.length, preferredCount));
    const pick = priority => {
      const included = new Set(required);
      priority.forEach(id => { if (included.size < count) included.add(id); });
      return [...new Set([...priority, ...required])].filter(id => included.has(id));
    };
    let first = pick(order);
    const alternateOrder = ctx.theme === 1
      ? ["brunch","forest","coffee","shop","street","seongsuGukbap","mono","roaster"]
      : [...order.slice(1), order[0]];
    let second = pick(alternateOrder);
    if (second.join() === first.join() && second.length > 1) second = [...second.slice(1), second[0]];
    const knownLegs = new Map();
    Object.values(SAMPLE_PLANS).forEach(plan => plan.legs.forEach((minutes,i) => {
      knownLegs.set(plan.stops[i] + "|" + plan.stops[i+1], minutes);
    }));
    const categoryName = id => ["쇼핑","카페","맛집","술","문화체험","산책","숙소"][PLACES[id].category];
    const make = stops => {
      const sample = Object.values(SAMPLE_PLANS).find(p => p.stops.join() === stops.join());
      return { stops, required: [...required],
        legs: stops.slice(1).map((id,i) => knownLegs.get(stops[i] + "|" + id) ?? null),
        cost: sample ? sample.cost : null, breakdown: sample ? sample.breakdown : null,
        keywords: sample ? sample.keywords : [...new Set(stops.map(categoryName))].join("·") };
    };
    return {1: make(first), 2: make(second)};
  }
  function missingConditions(s) {
    const missing = [];
    if (!inRange(s.theme, 1, 9)) missing.push("테마");
    if (!inRange(s.condition, 1, 3)) missing.push("컨디션");
    if (!inRange(s.budget, 1, 4)) missing.push("예산");
    if (s.region !== SUPPORTED_REGION) missing.push("활동 범위");
    if (!inRange(s.date, 1, 4) || (s.date === 4 && !validDate(s.customDate))) missing.push("여행 일자");
    return missing;
  }
  function transition(previous, event, places = PLACES) {
    if (event.duplicate) return { state: previous, result: 0, rule: "E10" };
    const s = { ...previous, query: { ...previous.query }, results: { ...previous.results } };
    const view = event.view || s.view;
    const go = next => { s.view = next; s.screen = screenNumber(next); };
    const clear = () => { s.error = 0; s.errorView = null; s.message = ""; };
    const fail = (code, message, rule, result = 0) => {
      s.error = code; s.errorView = view; s.message = message; go(view);
      return { state: s, result, rule };
    };
    const done = (result, rule, next = view) => { clear(); go(next); return { state: s, result, rule }; };
    const refresh = v => { s.results[v] = searchIds(v, s.query[v], s.category, s.sort, places); };
    const searchDone = (rule, result = 1, next = view) => {
      if (!s.results[next].length) {
        s.error = 1; s.errorView = next; s.message = "검색 결과가 없어요."; go(next);
        return { state: s, result, rule: "E01" };
      }
      return done(result, previous.error === 1 ? "E02" : rule, next);
    };
    switch (event.type) {
      case "SEARCH":
        s.query[view] = String(event.value || "");
        refresh(view);
        return searchDone("N01");
      case "CATEGORY":
        s.category = s.category === event.value ? 0 : event.value;
        refresh("S01"); refresh("S02");
        return searchDone("N02");
      case "OPEN_MAP":
        s.directMode = false;
        refresh("S02");
        return searchDone("N03", 2, "S02");
      case "FILTER": {
        // E03: 필드가 하나라도 부족하면 전체 목록과 이전 활성 필터를 그대로 유지한다.
        const allMap = searchIds("S02", s.query.S02, s.category, 1, places).map(id => places[id]);
        const field = ({2: "open", 3: "rating", 4: "reviews", 5: "price"})[event.value];
        if (field && (!allMap.length || allMap.some(p => field === "open" ? typeof p[field] !== "boolean" : !Number.isFinite(p[field])))) {
          const label = ({2: "영업시간", 3: "평점", 4: "리뷰 수", 5: "가격"})[event.value];
          return fail(2, label + " 정보가 부족해 필터를 적용할 수 없어요. 기존 필터를 유지했어요.", "E03");
        }
        s.sort = event.value; refresh("S02");
        return searchDone("N04");
      }
      case "EXPLORE":
        refresh("S02");
        return searchDone("N05");
      case "TOGGLE_REQUIRED":
        if (!PLACES[event.value] || PLACES[event.value].region !== SUPPORTED_REGION) return {state: previous, result: 0, rule: "invalid"};
        s.required = s.required.includes(event.value) ? s.required.filter(id => id !== event.value) : [...s.required, event.value];
        return done(1, "required-toggle");
      case "DIRECT_OPEN":
        s.directMode = true; s.query.S02 = ""; s.category = 0; s.sort = 1;
        refresh("S02"); return done(2, "direct-open", "S02");
      case "DIRECT_PICK":
        if (!PLACES[event.value] || PLACES[event.value].region !== SUPPORTED_REGION)
          return fail(3, "현재 여행 범위의 장소를 선택해 주세요.", "direct-region");
        if (!s.required.includes(event.value)) s.required = [...s.required, event.value];
        s.directMode = false; return done(2, "direct-pick", "S02-2");
      case "EDIT_PLAN":
        if (s.planContext) Object.assign(s, contextOf(s.planContext));
        return done(2, "edit-plan", "S02-2");
      case "SAVE_PLAN": {
        const plan = s.plans[s.activePlan];
        if (!validPlan(plan) || !s.planContext) return fail(4, "저장할 일정이 없어요.", "save-empty");
        const key = JSON.stringify([s.planContext, plan.stops]);
        if (!s.saved.some(item => item.key === key)) s.saved = [...s.saved, {
          key, plan: structuredClone(plan), ctx: structuredClone(s.planContext), title: "성수에서 즐기는 " + THEMES[s.planContext.theme] + " 코스"
        }];
        s.savedKey = key; return done(2, "save-plan", "S07");
      }
      case "OPEN_SAVED": {
        const entry = s.saved.find(item => item.key === event.value);
        if (!entry) return {state: previous, result:0, rule:"invalid"};
        Object.assign(s, contextOf(entry.ctx)); s.planContext = structuredClone(entry.ctx);
        s.plans = buildPlans(s.planContext); s.plans[1] = structuredClone(entry.plan);
        s.activePlan = 1; s.candidatePlan = 0; s.selectedPlan = 2; s.savedKey = entry.key;
        return done(2, "open-saved", "S05");
      }
      case "THEME":
        s.theme = event.value;
        return done(1, "N06");
      case "NEXT":
        if (!inRange(s.theme, 1, 9)) return fail(3, "여행 테마를 선택해 주세요.", "E04");
        return done(2, "N07", "S04");
      case "CONDITION":
        if (!["condition", "budget", "region", "date"].includes(event.field)) return { state: previous, result: 0, rule: "invalid" };
        s[event.field] = event.value;
        if (event.field === "date" && event.value !== 4) s.customDate = null;
        return done(1, "N08");
      case "CUSTOM_DATE":
        s.date = 4; s.customDate = validDate(event.value) ? event.value : null;
        if (event.value && !s.customDate) return fail(3, "유효한 여행 날짜를 입력해 주세요.", "E05", 1);
        return done(1, "N09");
      case "RECOMMEND": {
        const missing = missingConditions(s);
        if (missing.length) return fail(3, missing.join(" · ") + " 항목을 확인해 주세요.", "E05");
        s.planContext = contextOf(s);
        s.plans = buildPlans(s.planContext);
        if (!validPlan(s.plans[1])) return fail(4, "추천 일정을 만들 수 없어요.", "E06");
        s.activePlan = 1; s.candidatePlan = 0; s.selectedPlan = 2;
        return done(2, "N10", "S05");
      }
      case "ALTERNATE": {
        if (!validPlan(s.plans[s.activePlan]) || !s.planContext)
          return fail(4, "다른 추천 일정을 만들 수 없어요. 먼저 조건에 맞는 일정을 추천받아 주세요.", "E07");
        const other = [1,2].find(id => id !== s.activePlan && validPlan(s.plans[id]) && s.plans[id].stops.join() !== s.plans[s.activePlan].stops.join());
        if (!other) return fail(4, "다른 추천 일정이 없어요. 기존 일정을 유지할 수 있어요.", "E07");
        s.candidatePlan = other; s.selectedPlan = 2;
        return done(2, "N11", "S06");
      }
      case "ACCEPT":
        if (s.candidatePlan === s.activePlan || !validPlan(s.plans[s.activePlan]) || !validPlan(s.plans[s.candidatePlan]))
          return fail(5, "비교할 일정 정보가 부족해요. 기존 일정 유지로 돌아갈 수 있어요.", "E08");
        s.activePlan = s.candidatePlan; s.candidatePlan = 0; s.selectedPlan = 2;
        return done(3, "N12", "S05");
      case "KEEP":
        if (!validPlan(s.plans[s.activePlan])) return fail(5, "유지할 일정이 없어요. 뒤로 이동해 일정을 추천받아 주세요.", "E08");
        s.candidatePlan = 0; s.selectedPlan = 1;
        return done(3, previous.error === 5 ? "E09" : "N13", "S05");
      case "BACK": {
        const back = {S02: s.directMode ? "S02-2" : "S01", "S02-1": "S01", "S02-2": "S02-1", S03: "S02-2", S04: "S03", S05: "S04", S06: "S05"};
        if (view === "S02") s.directMode = false;
        if (view === "S06") { s.candidatePlan = 0; s.selectedPlan = 2; }
        return done(3, "N14", back[view] || "S01");
      }
      case "NAV": {
        // 기존 탭은 유지하되 일정 생성 전에는 예시 결과를 실제 결과처럼 보여주지 않는다.
        if (view === "S06" && event.target !== "S06") s.candidatePlan = 0;
        const target = event.target === "S05" && !s.activePlan ? "S02-1" : event.target;
        if (target !== "S02") s.directMode = false;
        return done(2, "existing-link", target);
      }
      default: return { state: previous, result: 0, rule: "unknown" };
    }
  }
  const won = value => (value / 10000).toFixed(1).replace(/\.0$/, "") + "만원";
  const signed = (value, unit, scale = 1) => {
    const magnitude = scale === 1 ? String(Math.abs(value)) : (Math.abs(value) / scale).toFixed(1).replace(/\.0$/, "");
    return (value > 0 ? "+" : value < 0 ? "-" : "") + magnitude + unit;
  };
  const timeText = v => v === null ? "확인 필요" : v + "분";
  const costText = v => v === null ? "확인 필요" : "약 " + won(v);
  function compare(active, candidate) {
    const timeOld = totalMinutes(active), timeNew = totalMinutes(candidate);
    return { timeOld, timeNew, timeDelta: timeOld === null || timeNew === null ? null : timeNew - timeOld,
      costOld: active.cost, costNew: candidate.cost,
      costDelta: active.cost === null || candidate.cost === null ? null : candidate.cost - active.cost };
  }

  // === 3. 기존 HTML 요소에 상태를 반영 (디자인 토큰/사진/레이아웃 그대로) ===
  let state = makeState();
  const screen = id => document.getElementById("screen-" + id);
  const find = (id, selector) => screen(id).querySelector(selector);
  const all = (id, selector) => Array.from(screen(id).querySelectorAll(selector));
  const mapList = find("S02", ".place-list");
  const mapInput = find("S02", 'input[type="search"]');
  
  const baseRoute = find("S05", ".route");
  const compareRoutes = all("S06", ".compact-route");
  const compareTotals = all("S06", ".compare-total");
  const compareDiffRows = all("S06", ".diff-row");
  const messages = new Map();
  const icon = (name, size = "") => '<span class="icon icon-' + name + (size ? " " + size : "") + '" aria-hidden="true"></span>';
  const check = '<span class="selected-check" aria-hidden="true">' + icon("check", "xs") + '</span>';
  const el = (tag, className, text) => {
    const node = document.createElement(tag); if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function createMessage(id, parent, before = null) {
    const node = el("p", "interaction-message");
    node.hidden = true;
    node.setAttribute("role", "status"); node.setAttribute("aria-live", "polite");
    node.id = "feedback-" + id;
    parent.insertBefore(node, before);
    messages.set(id, node);
  }
  createMessage("S02", find("S02", ".map-sheet"), mapList);
  ["S02-2", "S03", "S04", "S05", "S06"].forEach(id => {
    const footer = find(id, ".footer");
    createMessage(id, footer, footer.firstElementChild);
  });
  // S02 바텀시트: 지도/검색 결과 데이터를 건드리지 않는 독립 UI 상태.
  const mapSheet = find("S02", ".map-sheet");
  const sheetHandle = find("S02", ".sheet-handle");
  const sheetHeading = find("S02", ".sheet-heading");
  const mapPanel = find("S02", ".map-panel");
  const sheetFilters = find("S02", ".filters");
  const splitExplore = window.matchMedia("(min-width: 768px)");
  function setMapSheet(expanded) {
    if (splitExplore.matches) expanded = true;
    if (!expanded && (mapList.contains(document.activeElement) || sheetFilters.contains(document.activeElement))) {
      sheetHandle.focus({preventScroll: true});
    }
    mapSheet.dataset.sheetState = expanded ? "expanded" : "collapsed";
    sheetHandle.setAttribute("aria-expanded", String(expanded));
    sheetHandle.setAttribute("aria-label", expanded ? "장소 목록 접기" : "장소 목록 펼치기");
    mapList.inert = !expanded;
    sheetFilters.inert = !expanded;
  }
  const isSheetExpanded = () => mapSheet.dataset.sheetState === "expanded";
  const SWIPE_THRESHOLD = 48;
  let sheetDrag = null, ignoreSheetClickUntil = 0;
  function beginSheetDrag(e) {
    if (splitExplore.matches || !e.isPrimary || e.button !== 0 || sheetDrag) return;
    if (e.currentTarget === sheetHeading && e.target.closest("a, button")) return;
    const min = parseFloat(getComputedStyle(mapSheet).minHeight) || 104;
    const area = mapPanel.clientHeight;
    sheetDrag = {id: e.pointerId, startY: e.clientY, startX: e.clientX,
      height: mapSheet.getBoundingClientRect().height, min,
      max: Math.max(min, Math.min(area * .59, area - 80)),
      expanded: isSheetExpanded(), target: e.currentTarget, moved: false};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function moveSheetDrag(e) {
    if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
    const dy = e.clientY - sheetDrag.startY;
    if (!sheetDrag.moved && (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.clientX - sheetDrag.startX))) return;
    sheetDrag.moved = true;
    mapSheet.dataset.dragging = "";
    const height = Math.max(sheetDrag.min, Math.min(sheetDrag.max, sheetDrag.height - dy));
    mapSheet.style.setProperty("--sheet-drag-height", height + "px");
  }
  function finishSheetDrag(e, canceled = false) {
    if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
    const drag = sheetDrag;
    sheetDrag = null;
    const dy = e.clientY - drag.startY;
    if (drag.moved) ignoreSheetClickUntil = Date.now() + 350;
    delete mapSheet.dataset.dragging;
    mapSheet.style.removeProperty("--sheet-drag-height");
    if (!canceled && drag.moved && Math.abs(dy) >= SWIPE_THRESHOLD) setMapSheet(dy < 0);
    else setMapSheet(drag.expanded);
    if (drag.target.hasPointerCapture(e.pointerId)) drag.target.releasePointerCapture(e.pointerId);
  }
  [sheetHandle, sheetHeading].forEach(target => {
    target.addEventListener("pointerdown", beginSheetDrag);
    target.addEventListener("pointermove", moveSheetDrag);
    target.addEventListener("pointerup", finishSheetDrag);
    target.addEventListener("pointercancel", e => finishSheetDrag(e, true));
    target.addEventListener("lostpointercapture", e => finishSheetDrag(e, true));
  });
  sheetHandle.addEventListener("click", e => {
    if (splitExplore.matches) return;
    if (e.detail && Date.now() < ignoreSheetClickUntil) { e.preventDefault(); return; }
    setMapSheet(!isSheetExpanded());
  });
  sheetHandle.addEventListener("keydown", e => {
    if (splitExplore.matches) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault(); setMapSheet(e.key === "ArrowUp");
    }
  });
  mapSheet.addEventListener("keydown", e => {
    if (!splitExplore.matches && e.key === "Escape" && isSheetExpanded()) { e.preventDefault(); setMapSheet(false); sheetHandle.focus({preventScroll:true}); }
  });
  // 목록 스크롤을 우선 보장하고, 최상단에서 아래로 당겼을 때만 접는다.
  let listSwipe = null;
  mapList.addEventListener("touchstart", e => {
    const touch = e.touches[0];
    listSwipe = !splitExplore.matches && e.touches.length === 1 && mapList.scrollTop <= 0 && isSheetExpanded() && !e.target.closest("button, a")
      ? {id:touch.identifier, x:touch.clientX, y:touch.clientY} : null;
  }, {passive:true});
  mapList.addEventListener("touchend", e => {
    if (splitExplore.matches || !listSwipe) {listSwipe = null; return;}
    const touch = Array.from(e.changedTouches).find(t => t.identifier === listSwipe.id);
    if (touch && mapList.scrollTop <= 0) {
      const dy = touch.clientY - listSwipe.y, dx = touch.clientX - listSwipe.x;
      if (dy >= SWIPE_THRESHOLD && dy > Math.abs(dx)) setMapSheet(false);
    }
    listSwipe = null;
  }, {passive:true});
  mapList.addEventListener("touchcancel", () => { listSwipe = null; }, {passive:true});
  setMapSheet(true);
  splitExplore.addEventListener("change", () => {
    if (sheetDrag) {
      const drag = sheetDrag; sheetDrag = null;
      delete mapSheet.dataset.dragging;
      mapSheet.style.removeProperty("--sheet-drag-height");
      if (drag.target.hasPointerCapture(drag.id)) drag.target.releasePointerCapture(drag.id);
    }
    listSwipe = null;
    setMapSheet(true);
    requestAnimationFrame(() => {
      drawMap();
      if (state.view === "S02" && mapAreaFilter) renderMap();
    });
  });

  // Offline vector map prototype. Coordinates and roads are illustrative, not real navigation data.
  const mapCanvas = find("S02","#interactive-map"), mapCtx = mapCanvas.getContext("2d");
  const mapCamera = {x:0,y:0,zoom:1};
  const mapMarkers = {brunch:[-85,-55],coffee:[30,-62],roaster:[102,5],mono:[-40,65],street:[125,-98],forest:[-155,100],seongsuGukbap:[10,120],shop:[-110,-140],sujiGukbap:[420,-220],culture:[360,220]};
  let mapMetrics = {w:402,h:420,cy:110}, mapPointers = new Map(), mapMoved=false;
  function markerScreen(id){const p=mapMarkers[id];return [mapMetrics.w/2+(p[0]-mapCamera.x)*mapCamera.zoom,mapMetrics.cy+(p[1]-mapCamera.y)*mapCamera.zoom]}
  function isMarkerVisible(id){const [x,y]=markerScreen(id);const visibleHeight=splitExplore.matches?mapMetrics.h:Math.max(0,mapMetrics.h-mapSheet.getBoundingClientRect().height);return x>=0&&x<=mapMetrics.w&&y>=0&&y<=visibleHeight}
  function drawMap(){
    const rect=mapCanvas.getBoundingClientRect(); if(rect.width<1||rect.height<1)return;
    const w=rect.width,h=rect.height,dpr=Math.min(window.devicePixelRatio||1,3); mapMetrics={w,h,cy:splitExplore.matches?h/2:Math.min(h*.26,135)};
    if(mapCanvas.width!==Math.round(w*dpr)||mapCanvas.height!==Math.round(h*dpr)){mapCanvas.width=Math.round(w*dpr);mapCanvas.height=Math.round(h*dpr)}
    const c=mapCtx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle="#E8EDF0";c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,mapMetrics.cy);c.scale(mapCamera.zoom,mapCamera.zoom);c.translate(-mapCamera.x,-mapCamera.y);
    const line=(pts,color,width)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.lineJoin="round";c.lineCap="round";c.strokeStyle=color;c.stroke()};
    c.fillStyle="#D1E6D7";c.fillRect(-255,35,105,150);c.fillRect(170,-230,180,100);
    c.fillStyle="#C5DEEA";c.beginPath();c.moveTo(-800,200);c.bezierCurveTo(-250,220,-160,330,240,265);c.bezierCurveTo(420,250,620,180,800,210);c.lineTo(800,400);c.bezierCurveTo(200,370,-400,420,-800,330);c.closePath();c.fill();
    for(let x=-780;x<850;x+=67){line([[x,-650],[x+45,-180],[x-20,150],[x+26,610]],"#D4DEE4",10);line([[x,-650],[x+45,-180],[x-20,150],[x+26,610]],"#FFFFFF",7)}
    for(let y=-530;y<560;y+=59){line([[-850,y],[ -240,y+30],[250,y-13],[850,y+30]],"#D4DEE4",10);line([[-850,y],[-240,y+30],[250,y-13],[850,y+30]],"#FFFFFF",7)}
    line([[-840,-175],[-350,-160],[-110,-90],[210,-38],[850,-120]],"#D1DCE2",19);line([[-840,-175],[-350,-160],[-110,-90],[210,-38],[850,-120]],"#FFFFFF",15);
    line([[-300,-650],[-240,-200],[-140,70],[-90,300],[-32,670]],"#D1DCE2",19);line([[-300,-650],[-240,-200],[-140,70],[-90,300],[-32,670]],"#FFFFFF",15);
    c.font="13px sans-serif";c.fillStyle="#657D87";c.textAlign="center";c.fillText("성수동",80,-130);c.fillText("서울숲",-205,95);c.fillText("한강",100,300);
    c.restore();
    const ids=state.results.S02||[];
    for(const id of ids){if(!mapMarkers[id])continue;const [x,y]=markerScreen(id);if(x<-25||x>w+25||y<-25||y>h+25)continue;
      c.fillStyle="#466D89";c.strokeStyle="#FFFFFF";c.lineWidth=2;
      c.beginPath();c.arc(x,y-6,10,0,Math.PI*2);c.fill();c.stroke();
      c.beginPath();c.moveTo(x-5,y);c.lineTo(x,y+9);c.lineTo(x+5,y);c.closePath();c.fill();
      c.fillStyle="#FFFFFF";c.beginPath();c.arc(x,y-6,3,0,Math.PI*2);c.fill();
    }
    mapCanvas.dataset.camera=JSON.stringify(mapCamera);
  }
  function setZoom(z){mapCamera.zoom=Math.max(.65,Math.min(2.5,z));drawMap()}
  function pan(dx,dy){mapCamera.x=Math.max(-540,Math.min(540,mapCamera.x-dx/mapCamera.zoom));mapCamera.y=Math.max(-380,Math.min(380,mapCamera.y-dy/mapCamera.zoom));drawMap()}
  mapCanvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;mapCanvas.setPointerCapture(e.pointerId);mapPointers.set(e.pointerId,[e.clientX,e.clientY]);mapMoved=false});
  mapCanvas.addEventListener("pointermove",e=>{
    const old=mapPointers.get(e.pointerId);if(!old)return;
    const pts=[...mapPointers.entries()]; const dx=e.clientX-old[0],dy=e.clientY-old[1];
    if(Math.hypot(dx,dy)>2)mapMoved=true;
    if(pts.length===2){const other=pts.find(([id])=>id!==e.pointerId)[1];const a=Math.hypot(old[0]-other[0],old[1]-other[1]);const b=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(a>0)setZoom(mapCamera.zoom*b/a)}
    else if(pts.length===1)pan(dx,dy);
    mapPointers.set(e.pointerId,[e.clientX,e.clientY]);
  });
  function endMap(e){const prior=mapPointers.has(e.pointerId);mapPointers.delete(e.pointerId);if(!prior||mapMoved||mapPointers.size||e.type!=="pointerup")return;
    const r=mapCanvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const id=(state.results.S02||[]).find(id=>{const p=markerScreen(id);return Math.hypot(p[0]-x,p[1]-y)<20});
    if(id){mapAreaFilter=false;renderMap();setMapSheet(true);requestAnimationFrame(()=>{const row=mapList.querySelector('[data-place-id="'+id+'"]');if(row){row.scrollIntoView({block:"nearest"});row.classList.add("map-highlight");setTimeout(()=>row.classList.remove("map-highlight"),1000)}})}
  }
  ["pointerup","pointercancel","lostpointercapture"].forEach(name=>mapCanvas.addEventListener(name,endMap));
  mapCanvas.addEventListener("wheel",e=>{e.preventDefault();setZoom(mapCamera.zoom*(e.deltaY<0?1.13:.885))},{passive:false});
  mapCanvas.addEventListener("keydown",e=>{const dirs={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]};if(dirs[e.key]){e.preventDefault();pan(...dirs[e.key])}else if(e.key==="+"||e.key==="="){e.preventDefault();setZoom(mapCamera.zoom*1.2)}else if(e.key==="-"){e.preventDefault();setZoom(mapCamera.zoom/1.2)}});
  all("S02","[data-map-action]").forEach(button=>button.addEventListener("click",()=>{const action=button.dataset.mapAction;if(action==="reset"){mapCamera.x=mapCamera.y=0;setZoom(1)}else setZoom(mapCamera.zoom*(action==="in"?1.25:.8))}));
  new ResizeObserver(drawMap).observe(mapCanvas);

  let mapStatus = "";
  function feedback() {
    messages.forEach((node, id) => {
      // 검색 결과 없음은 목록 안에서 표시하고 다른 예외는 버튼 근처에 표시한다.
      const visible = id === state.errorView && state.error !== 0 && state.error !== 1;
      const success = id === "S02" && !visible && mapStatus;
      node.hidden = !(visible || success);
      node.classList.toggle("is-info", Boolean(success));
      node.textContent = visible ? state.message : success || "";
    });
  }
  function selectButtons(nodes, value, checks) {
    nodes.forEach((button, i) => {
      const isSelected = i + 1 === value;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
      const mark = button.querySelector(".selected-check");
      if (checks && isSelected && !mark) button.insertAdjacentHTML("beforeend", check);
      if ((!checks || !isSelected) && mark) mark.remove();
    });
  }
  function emptyList(view) {
    const area = el("div", "interaction-empty");
    area.setAttribute("role", "status");
    area.append(el("strong", "", "검색 결과가 없어요."));
    area.append(el("p", "", view === "S02" && state.category ?
      "검색어를 바꾸거나 선택한 카테고리를 해제해 주세요." :
      "다른 검색어를 입력하거나 검색 조건을 바꿔 보세요."));
    return area;
  }
  function mapRow(id) {
    const p = PLACES[id], row = el("article","place-row");
    row.dataset.placeId = id;
    const photo = el("div","place-photo photo-" + p.photo);
    photo.setAttribute("role","img"); photo.setAttribute("aria-label",p.name+" 예시 사진");
    const details = el("div","place-text");
    details.append(el("h3","place-name",p.name));
    if (Number.isFinite(p.rating)) {
      const rating = el("div","place-rating"); rating.innerHTML = icon("star","xs");
      rating.append(document.createTextNode(p.rating.toFixed(1)+" ("+p.reviews.toLocaleString("ko-KR")+")")); details.append(rating);
    }
    details.append(el("span","place-meta",p.meta));
    const button = el("button","icon-button map-place-action"); button.type = "button";
    if (state.directMode) {
      button.innerHTML = icon(state.required.includes(id)?"check":"plus");
      button.setAttribute("aria-label",p.name+" 필수 방문 선택");
      button.addEventListener("click",()=>dispatch({type:"DIRECT_PICK",view:"S02",value:id}));
      button.disabled = p.region !== SUPPORTED_REGION;
    } else {
      button.innerHTML=icon("bookmark");
      button.setAttribute("aria-label",p.name+" 저장");
      button.addEventListener("click",()=>{
        if (p.region !== SUPPORTED_REGION) { mapStatus="현재 예시 여행 폴더의 활동 범위와 달라요."; feedback(); return; }
        mapStatus=FOLDER_IDS.includes(id)?"이미 여행 폴더에 저장된 장소예요.":"이 장소는 예시 폴더에 추가할 수 없어요.";
        feedback();
      });
    }
    row.append(photo,details,button); return row;
  }
  let mapAreaFilter = false;
  function renderMap() {
    find("S02",".map-screen").dataset.directMode=String(state.directMode);
    if (mapInput.value !== state.query.S02) mapInput.value = state.query.S02;
    find("S02",".sheet-heading h1").textContent = state.directMode ? "필수 방문 장소 선택" : (state.query.S02 ? "검색 결과" : state.category ? CATEGORIES[state.category] + " 장소" : "이 주변 추천 장소");
    selectButtons(all("S02",".category"),state.category,false);
    selectButtons(all("S02",".filters .filter"),state.sort,false);
    let ids = state.results.S02;
    if (state.directMode) ids = ids.filter(id=>PLACES[id].region===SUPPORTED_REGION);
    if (mapAreaFilter) ids=ids.filter(isMarkerVisible);
    mapList.replaceChildren(...(ids.length ? ids.map(mapRow) : [emptyList("S02")]));
    drawMap();
    return ids.length;
  }
  // Native select uses the existing visual field as its face. Default layout is unchanged.
  function makePicker(field, options, label, key, callback) {
    const visual = field.querySelector("button.location-field");
    const wrap = el("div", "interaction-picker");
    field.insertBefore(wrap, visual); wrap.append(visual);
    visual.tabIndex = -1; visual.setAttribute("aria-hidden", "true");
    const select = el("select", "interaction-native-select");
    select.setAttribute("aria-label", label); select.id = "picker-" + key;
    options.forEach(([value, name]) => {
      const entry = el("option", "", name); entry.value = String(value); select.append(entry);
    });
    select.addEventListener("change", () => callback(select.value));
    wrap.append(select);
    return { select, label: visual.querySelector(".button-label") };
  }
  const fields = all("S02-2", ".folder-settings .folder-field");
  const datePicker = find("S02-2", "#folder-date");
  datePicker.addEventListener("change",()=>dispatch({type:"CUSTOM_DATE",value:datePicker.value,view:"S02-2"}));
  datePicker.addEventListener("click",()=>{if(datePicker.showPicker){try{datePicker.showPicker()}catch(_){}}});
  const regionPicker = makePicker(fields[1], [["", "지역을 선택해 주세요"], [SUPPORTED_REGION, "서울 성수동"]], "활동 범위 선택", "region",
    value => dispatch({type: "CONDITION", field: "region", value, view: "S02-2"}));
  const carried = all("S04", ".carried-row strong");
  const todayLabel = () => {
    const d = new Date();
    return "오늘 · " + (d.getMonth() + 1) + "월 " + d.getDate() + "일";
  };
  function dateLabel(ctx, detailed = false) {
    if (ctx.date === 4) return ctx.customDate || "날짜를 선택해 주세요";
    if (ctx.date === 1 && detailed) return todayLabel();
    return DATES[ctx.date] || "날짜를 선택해 주세요";
  }
  const requiredChips = find("S02-2", ".must-chips");
  const requiredRows = all("S02-2", ".saved-place");
  const requiredCount = find("S02-2", ".must-section .section-count");
  requiredCount.setAttribute("aria-live", "polite");
  function renderRequired() {
    requiredCount.textContent = String(state.required.length);
    requiredChips.replaceChildren();
    requiredChips.classList.toggle("is-empty",!state.required.length);
    state.required.forEach(id => {
      const chip = el("button", "must-chip");
      chip.type = "button";
      chip.setAttribute("aria-label", PLACES[id].name + " 필수 방문 해제");
      chip.innerHTML = icon("check", "xs");
      chip.append(document.createTextNode(PLACES[id].name));
      chip.addEventListener("click", () => dispatch({type:"TOGGLE_REQUIRED", view:"S02-2", value:id}));
      requiredChips.append(chip);
    });
    requiredRows.forEach((row,i) => {
      const id = FOLDER_IDS[i], selected = state.required.includes(id);
      const button = row.querySelector(".must-toggle");
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.setAttribute("aria-label", PLACES[id].name + (selected ? " 필수 방문 해제" : " 필수 방문 지정"));
      button.innerHTML = icon(selected ? "check" : "plus", "sm");
      const label = row.querySelector(".must-label");
      if (selected && !label) row.querySelector(".place-text").append(el("span", "must-label", "필수 방문"));
      if (!selected && label) label.remove();
    });
  }
  function renderChoices() {
    renderRequired();
    selectButtons(all("S03", ".theme-grid .theme-choice"), state.theme, true);
    selectButtons(all("S04", ".mood-grid .choice"), state.condition, false);
    selectButtons(all("S04", ".budget-grid .choice"), state.budget, false);
    datePicker.value = state.customDate || "";
    regionPicker.select.value = state.region;
    regionPicker.label.textContent = state.region ? "서울 " + state.region : "지역 선택";
    carried[0].textContent = dateLabel(state, true);
    carried[1].textContent = state.region ? "서울 " + state.region : "지역 선택 필요";
    carried[2].textContent = state.required.length + "개";
    datePicker.setAttribute("aria-invalid", String(state.error === 3 && state.date === 4 && !state.customDate));
    regionPicker.select.setAttribute("aria-invalid", String(state.error === 3 && !state.region));
  }
  function routeHtml(plan, compact = false) {
    return plan.stops.map((id, index) => {
      const p = PLACES[id];
      const requiredLabel = plan.required.includes(id) ? '<span class="route-required">' + icon("check", "xs") + '필수 방문</span>' : "";
      const stop = '<li class="route-stop"><div class="place-photo photo-' + p.photo +
        '" role="img" aria-label="' + p.name + ' 예시 사진"></div><span class="route-name">' + p.name +
        '<span class="route-category">' + p.meta + '</span>' + requiredLabel + '</span>' + (compact ? "" : icon("chevron", "xs")) + '</li>';
      const leg = index < plan.legs.length ? '<li class="route-leg"><span class="travel-time">' +
        (compact ? "" : icon("walk", "xs")) + (plan.legs[index] === null ? "이동시간 확인 필요" : "도보 " + plan.legs[index] + "분") + '</span></li>' : "";
      return stop + leg;
    }).join("");
  }
  function renderPlan() {
    if (!validPlan(state.plans[state.activePlan]) || !state.planContext) return;
    const plan = state.plans[state.activePlan], ctx = state.planContext;
    find("S05", ".intro h1").textContent = "성수에서 즐기는 " + THEMES[ctx.theme] + " 코스";
    const summary = all("S05", ".trip-summary .summary-item > span:last-child");
    [THEMES[ctx.theme], MOODS[ctx.condition], BUDGETS[ctx.budget], ctx.region, dateLabel(ctx)].forEach((text, i) => {
      summary[i].textContent = text;
    });
    find("S05", ".itinerary .section-title").textContent = "총 이동시간 " + timeText(totalMinutes(plan));
    baseRoute.innerHTML = routeHtml(plan);
    find("S05", ".cost-value").textContent = costText(plan.cost);
    find("S05", ".cost-card p").textContent = plan.breakdown || "실제 비용 및 예산 충족 여부는 확인이 필요해요.";
  }
  function renderComparison() {
    const active = state.plans[state.activePlan], candidate = state.plans[state.candidatePlan];
    if (!validPlan(active) || !validPlan(candidate) || state.activePlan === state.candidatePlan) return;
    [active, candidate].forEach((plan, i) => {
      compareRoutes[i].innerHTML = routeHtml(plan, true);
      compareTotals[i].innerHTML = icon("clock", "xs") + "총 이동시간 " + timeText(totalMinutes(plan));
    });
    const dif = compare(active, candidate);
    compareDiffRows[0].querySelector(".diff-old").textContent = timeText(dif.timeOld);
    compareDiffRows[0].querySelector(".diff-value").textContent = timeText(dif.timeNew);
    compareDiffRows[0].querySelector(".diff-delta").textContent = dif.timeDelta === null ? "" : "(" + signed(dif.timeDelta, "분") + ")";
    compareDiffRows[1].querySelector(".diff-old").textContent = costText(dif.costOld);
    compareDiffRows[1].querySelector(".diff-value").textContent = costText(dif.costNew);
    compareDiffRows[1].querySelector(".diff-delta").textContent = dif.costDelta === null ? "" : "(" + signed(dif.costDelta, "만원", 10000) + ")";
    compareDiffRows[2].querySelector(".diff-old").textContent = active.keywords;
    compareDiffRows[2].querySelector(".diff-new").textContent = candidate.keywords;
  }
  function renderSaved() {
    const list=find("S07","#schedule-list");
    find("S07","#schedule-count").textContent=String(state.saved.length);
    list.replaceChildren();
    if (!state.saved.length) {const empty=el("div","interaction-empty");empty.append(el("strong","","저장한 일정이 없어요."),el("p","","추천받은 일정을 저장하면 여기에 모여요."));list.append(empty);return}
    state.saved.slice().reverse().forEach(entry=>{
      const row=el("button","place-row folder-row");row.type="button";
      const p=PLACES[entry.plan.stops[0]], photo=el("div","place-photo photo-"+p.photo);
      photo.setAttribute("aria-label",p.name+" 예시 사진");photo.setAttribute("role","img");
      const text=el("div","place-text"),meta=el("span","folder-meta");
      meta.innerHTML=icon("folder","xs");meta.append(document.createTextNode("장소 "+entry.plan.stops.length+"개"));
      text.append(el("span","place-name",entry.title),meta,el("span","place-meta","서울 "+entry.ctx.region+" · "+dateLabel(entry.ctx)));
      row.append(photo,text);row.insertAdjacentHTML("beforeend",icon("chevron","sm"));
      row.addEventListener("click",()=>dispatch({type:"OPEN_SAVED",view:"S07",value:entry.key}));list.append(row);
    });
  }
  const root = document.querySelector(".screen-gallery");
  // 현재 단계만 노출한다. 나머지 화면은 DOM과 상태를 유지하되 표시 및 조작 대상에서 제외한다.
  function showView(id, moveFocus = false) {
    const target = screen(id);
    if (!target) return;
    root.querySelectorAll(":scope > .screen").forEach(section => {
      const active = section === target;
      section.hidden = !active;
      section.inert = !active;
    });
    root.dataset.view = id;
    if (id === "S02") requestAnimationFrame(()=>{drawMap();renderMap();});
    if (moveFocus) {
      const body = target.querySelector(".screen-body");
      if (body) body.scrollTop = 0;
      const list = target.querySelector(".place-list");
      if (list) list.scrollTop = 0;
      const heading = target.querySelector(".phone h1") || target.querySelector(".phone .header-title");
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
  }
  // 마지막 전환을 데이터 속성으로 기록해 상태표의 결과를 검증할 수 있게 한다.
  function dispatch(event) {
    const old = state;
    const outcome = transition(state, event);
    state = outcome.state;
    if (state === old && outcome.rule === "E10") {
      root.dataset.transition = "E10"; root.dataset.result = "0"; return;
    }
    mapStatus = "";
    root.dataset.view = state.view; root.dataset.transition = outcome.rule; root.dataset.result = String(outcome.result);
    if (["SEARCH","CATEGORY","OPEN_MAP","DIRECT_OPEN","FILTER","EXPLORE"].includes(event.type)) {
      if (event.type === "EXPLORE") mapAreaFilter=true;
      else if(event.type!=="FILTER") mapAreaFilter=false;
      if (outcome.rule!=="E03") {
        const count=renderMap();
        if(event.type==="EXPLORE") mapStatus="지도 영역 내 예시 장소 "+count+"개를 갱신했어요.";
      }
    }
    renderChoices();
    if (["N10","N12","N13","E09","open-saved"].includes(outcome.rule)) renderPlan();
    if (outcome.rule==="N11") renderComparison();
    if (state.view==="S07") renderSaved();
    feedback();
    if (["OPEN_MAP","DIRECT_OPEN"].includes(event.type) || (event.view === "S02" && ["SEARCH", "EXPLORE"].includes(event.type))) setMapSheet(true);
    if (outcome.result === 2 || outcome.result === 3) {
      showView(state.view, true);
      try { history.replaceState(null, "", "#screen-" + state.view); } catch (_) { /* 파일 미리보기에서도 화면 전환 유지 */ }
    }
  }

  // === 4. 실제 사용자 행동 연결 ===
  const busyScreens = new Set();
  function bindClick(node, event, guard = false) {
    node.dataset.interaction = event.type;
    node.classList.add("interaction-control");
    node.addEventListener("click", e => {
      e.preventDefault();
      if (state.view !== event.view) return;
      if (guard && (node.dataset.busy === "true" || busyScreens.has(event.view))) {
        dispatch({...event, duplicate: true}); return;
      }
      if (guard) {
        busyScreens.add(event.view);
        node.dataset.busy = "true"; node.setAttribute("aria-busy", "true");
        setTimeout(() => {
          busyScreens.delete(event.view);
          delete node.dataset.busy; node.removeAttribute("aria-busy");
        }, 450);
      }
      dispatch(event);
    });
  }
  // 검색어 변경은 실제 dataset의 이름, 키워드, 범주에 따라 목록을 다시 그린다.
  [mapInput].forEach((input) => {
    const search = () => dispatch({type: "SEARCH", view: "S02", value: input.value});
    input.addEventListener("input", e => { if (!e.isComposing) search(); });
    input.addEventListener("compositionend", search);
    input.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault(); dispatch({type: "SEARCH", view: "S02", value: input.value});
      }
    });
  });
  all("S02", ".category").forEach((node, i) => bindClick(node, {type:"CATEGORY",view:"S02",value:i+1}));
  bindClick(find("S01", ".home-explore"), {type: "OPEN_MAP", view: "S01"}, true);
  all("S02", ".filters .filter").forEach((node, i) => bindClick(node, {type: "FILTER", view: "S02", value: i + 1}));
  bindClick(find("S02", ".footer .button.primary"), {type: "EXPLORE", view: "S02"});
  requiredRows.forEach((row,i) => {
    const button = row.querySelector(".must-toggle");
    bindClick(button, {type:"TOGGLE_REQUIRED", view:"S02-2", value:FOLDER_IDS[i]});

  });
  bindClick(find("S02",".return-folder"),{type:"BACK",view:"S02"});
  bindClick(find("S02-2",".direct-add"),{type:"DIRECT_OPEN",view:"S02-2"});
  bindClick(find("S05",".button-grid .button.soft"),{type:"EDIT_PLAN",view:"S05"});
  bindClick(find("S05",".button-grid .button.primary"),{type:"SAVE_PLAN",view:"S05"},true);
  bindClick(find("S05",'button[aria-label="일정 저장"]'),{type:"SAVE_PLAN",view:"S05"},true);
  all("S03", ".theme-grid .theme-choice").forEach((node, i) => bindClick(node, {type: "THEME", view: "S03", value: i + 1}));
  bindClick(find("S03", ".footer .button.primary"), {type: "NEXT", view: "S03"}, true);
  all("S04", ".mood-grid .choice").forEach((node, i) => bindClick(node, {type: "CONDITION", view: "S04", field: "condition", value: i + 1}));
  all("S04", ".budget-grid .choice").forEach((node, i) => bindClick(node, {type: "CONDITION", view: "S04", field: "budget", value: i + 1}));
  bindClick(find("S04", ".footer .button.primary"), {type: "RECOMMEND", view: "S04"}, true);
  bindClick(find("S05", ".footer .button.secondary"), {type: "ALTERNATE", view: "S05"}, true);
  bindClick(find("S06", ".footer .button.primary"), {type: "ACCEPT", view: "S06"}, true);
  bindClick(find("S06", ".footer .button.soft"), {type: "KEEP", view: "S06"}, true);
  ["S02", "S02-2", "S03", "S04", "S05", "S06"].forEach(id => {
    const back = find(id, 'a[aria-label="뒤로"]');
    if (back) bindClick(back, {type: "BACK", view: id});
  });
  // 이미 존재하는 하단 탭/폴더/수정 링크만 기존 화면으로 연결한다.
  document.querySelectorAll('.screen-gallery a[href^="#screen-"]:not([data-interaction])').forEach(node => {
    const id = node.closest(".screen").id.slice(7);
    bindClick(node, {type: "NAV", view: id, target: node.getAttribute("href").slice(8)});
  });
  root.dataset.view = state.view;
  renderChoices();
  let randomIndex = Math.floor(Math.random()*3);
  try {
    const last=Number(sessionStorage.getItem("retrip-last-hero"));
    if(sessionStorage.getItem("retrip-last-hero")!==null && last===randomIndex)
      randomIndex=(last+1+Math.floor(Math.random()*2))%3;
    sessionStorage.setItem("retrip-last-hero",String(randomIndex));
  } catch (_) { /* Storage unavailable: random per document load. */ }
  find("S01",".home-hero").dataset.photo=String(randomIndex);
  renderMap(); renderSaved();

  showView(state.view);
  // 새로 열면 항상 S01에서 시작한다.
  try { history.replaceState(null, "", "#screen-S01"); } catch (_) {}
})();
