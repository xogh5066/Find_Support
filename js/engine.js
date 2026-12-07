/*
 * 자격 판정 · 마감 · 추천 · 도움말 로직 (화면과 분리된 순수 함수 모음)
 * 브라우저에서는 window.SF, Node에서는 module.exports 로 사용합니다.
 */
(function (root) {
  "use strict";

  const ALL_CATS = ["장학금", "주거지원", "긴급지원", "생활비 지원", "교통비 지원"];

  const VERDICT_LABEL = {
    match: "가능성 높음",
    check: "서류·정보 확인 필요",
    mismatch: "조건 일부 불충족"
  };
  const PUBLIC_MATCH_THRESHOLD = 0.65;
  const VERDICT_ORDER = { match: 0, check: 1, mismatch: 2 };
  const PHASE_LABEL = { open: "신청 중", upcoming: "신청 예정", closed: "마감", always: "상시 모집" };
  const STAGES = ["관심등록", "서류준비", "신청완료", "결과대기", "선정", "탈락"];

  // 진단 1단계 "필요한 지원" 선택지 → 카테고리
  const NEED_MAP = {
    "장학금": ["장학금"],
    "주거": ["주거지원"],
    "긴급": ["긴급지원"],
    "생활비·교통비": ["생활비 지원", "교통비 지원"],
    "모름": ALL_CATS
  };

  const pad = (n) => String(n).padStart(2, "0");
  const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => toDateStr(new Date());
  // to - from (일수)
  const dayDiff = (from, to) =>
    Math.round((new Date(to + "T00:00:00") - new Date(from + "T00:00:00")) / 86400000);
  const addDays = (s, n) => {
    const d = new Date(s + "T00:00:00");
    d.setDate(d.getDate() + n);
    return toDateStr(d);
  };
  const won = (n) => (n == null ? "-" : Number(n).toLocaleString("ko-KR") + "원");
  const isUnknown = (v) => v === null || v === undefined || v === "" || (typeof v === "number" && isNaN(v));

  function incomeLimit(p, size) {
    if (!p.incomeLimits) return null;
    const a = p.incomeLimits;
    if (size <= a.length) return a[size - 1];
    return a[a.length - 1] + (size - a.length) * (p.extraPerMember || 0);
  }

  function getPhase(p, today) {
    if (!p.applyEnd) return "always";
    if (p.applyStart && today < p.applyStart) return "upcoming";
    if (today > p.applyEnd) return "closed";
    return "open";
  }

  /**
   * 한 제도에 대해 사용자 정보를 판정한다.
   * 판정 우선순위: 명시 조건 불일치 → mismatch, API는 확인 근거 비율, 시연은 기존 조건 비교
   */
  function evaluate(p, pr, today) {
    pr = pr || {};
    const checks = [];
    const push = (key, label, value, ok, okText, failText, unknownText) => {
      if (isUnknown(value)) {
        checks.push({ key, label, ok: null, detail: unknownText });
      } else {
        checks.push({ key, label, ok: !!ok, detail: ok ? okText : failText });
      }
    };

    // 자격 규칙이 없는 항목(공공데이터 원본 등)은 해당 항목을 건너뛴다
    if (p.statuses) {
      push("status", "신분", pr.status,
        p.statuses.includes(pr.status), `${pr.status} 대상`,
        `대상: ${p.statuses.join(", ")}`, "재학 상태를 입력하면 확인됩니다");
    }

    if (p.regions) {
      push("region", "거주지", pr.region,
        p.regions.includes("전국") || p.regions.includes(pr.region),
        p.regions.includes("전국") ? "전국 대상" : `${pr.region} 대상`,
        `대상 지역: ${p.regions.join(", ")}`, "거주 지역을 입력하면 확인됩니다");
    }

    const allowedDistricts = p.residenceDistricts?.[pr.region];
    if (allowedDistricts?.length) {
      push("district", "거주 시·군·구", pr.district,
        allowedDistricts.includes(pr.district), `${pr.district} 거주 조건 충족`,
        `대상 시·군·구: ${allowedDistricts.join(", ")}`, "거주 시·군·구를 선택하면 확인할 수 있어요");
    }

    // 원문 확인은 미확인 항목으로 남기며 충족 점수에 넣지 않는다
    if (p.needsReview) {
      checks.push({ key: "source", label: "공고 원문", ok: null, detail: "대상 조건은 공고 원문에서 확인해야 해요" });
    }

    if (p.minAge != null || p.maxAge != null) {
      const lo = p.minAge != null ? p.minAge : 0;
      const hi = p.maxAge != null ? p.maxAge : 999;
      push("age", "나이", pr.age,
        pr.age >= lo && pr.age <= hi, "나이 조건 충족",
        `대상 나이: ${lo}~${hi}세`, "나이를 입력하면 확인됩니다");
    }

    if (p.grades) {
      push("grade", "학년", pr.grade,
        p.grades.includes(pr.grade), `${pr.grade}학년 대상`,
        `대상 학년: ${p.grades.join(", ")}학년`, "학년을 입력하면 확인됩니다");
    }

    if (p.employment === "unemployed") {
      push("employment", "취업 여부", pr.employed,
        pr.employed === false, "미취업 조건 충족",
        "취업 중이면 대상이 아닙니다", "취업 여부를 입력하면 확인됩니다");
    }

    if (p.householdTypes) {
      push("household", "가구 유형", pr.household,
        p.householdTypes.includes(pr.household), "가구 유형 조건 충족",
        `대상 가구: ${p.householdTypes.join(", ")}`, "가구 상황을 입력하면 확인됩니다");
    }

    if (p.minGpa != null) {
      push("gpa", "학점", pr.gpa,
        pr.gpa >= p.minGpa, `학점 기준 충족`,
        `기준 학점: ${p.minGpa} 이상`, "학점을 입력하면 확인됩니다");
    }

    const limit = incomeLimit(p, pr.size || 1);
    if (limit != null) {
      push("income", "소득", pr.income,
        pr.income <= limit, `월 ${won(limit)} 이하 충족`,
        `기준: 월 ${won(limit)} 이하 (입력 ${won(pr.income)})`,
        `기준: 월 ${won(limit)} 이하 · 소득을 입력하면 확인됩니다`);
    }

    const fails = checks.filter((c) => c.ok === false);
    const unknown = checks.filter((c) => c.ok === null);
    const isPublic = /^(lh|bokjiro|gov24)-/.test(p.id || "") && p.dataKind !== "demo";
    // API 지역은 공급·서비스 범위일 수 있으므로 적합도 가점으로 쓰지 않는다.
    const evidence = isPublic ? checks.filter(c => c.key !== "region") : [];
    const matchedCount = evidence.filter(c => c.ok === true).length;
    const checkedCount = evidence.length;
    const canPromote = matchedCount >= 2 && matchedCount / checkedCount >= PUBLIC_MATCH_THRESHOLD;
    const verdict = fails.length ? "mismatch" : isPublic
      ? (canPromote ? "match" : "check")
      : (unknown.length ? "check" : "match");
    const passes = checks.filter((c) => c.ok === true).map((c) => c.detail);

    const reason = fails.length
      ? `${fails.map((c) => c.label).join(", ")} 조건이 맞지 않아요`
      : passes.length
        ? passes.join(" · ")
        : p.needsReview ? "신청 자격은 공식 공고에서 확인해 주세요" : "입력한 정보로 확인할 조건이 없어요";

    return {
      verdict,
      partialMatch: isPublic && verdict === "match" && unknown.length > 0,
      label: VERDICT_LABEL[verdict],
      checks,
      reason,
      phase: getPhase(p, today),
      dday: p.applyEnd ? dayDiff(today, p.applyEnd) : null
    };
  }

  // 추천 정렬: 마감 뒤로 → 판정 → 같은 판정 내 지역 → 마감일
  function rank(items, profile) {
    return items.slice().sort((a, b) =>
      (a.r.phase === "closed") - (b.r.phase === "closed") ||
      VERDICT_ORDER[a.r.verdict] - VERDICT_ORDER[b.r.verdict] ||
      locationOrder(a.p, profile) - locationOrder(b.p, profile) ||
      (a.p.applyEnd || "9999-12-31").localeCompare(b.p.applyEnd || "9999-12-31")
    );
  }

  // 마감까지 남은 일수 (마감 없으면 null, 지났으면 음수)
  function deadlineLeft(p, today) {
    return p.applyEnd ? dayDiff(today, p.applyEnd) : null;
  }

  // 신규 모집 시작 여부: 시작일이 3일 전 ~ 7일 후
  function isOpening(p, today) {
    if (!p.applyStart) return false;
    const diff = dayDiff(today, p.applyStart);
    return diff >= -3 && diff <= 7;
  }

  // 공고 정보가 즐겨찾기 저장 이후 바뀌었는지
  function changedSince(fav, p) {
    return !!(fav && fav.seenUpdatedAt && p.updatedAt > fav.seenUpdatedAt);
  }

  function progress(done, total) {
    return total ? Math.round((done / total) * 100) : 0;
  }

  /* ---------- 질문형 도움말 ---------- */

  // "나는 뭐부터 해야 하나요?"
  function answerNextSteps(pr, programs, today) {
    if (!pr) {
      return { text: "먼저 '맞춤 진단'을 완료하면 맞춤 순서를 알려드릴게요.", steps: [] };
    }
    const items = programs
      .filter((p) => pr.cats.includes(p.category) && matchesDiscoveryLocation(p, pr))
      .filter((p) => !p.id.startsWith('lh-') || !/용지|임대상가|어린이집|^토지/.test(p.amount || '') && !/용지|임대상가|어린이집/.test(p.name))
      .filter((p) => {
        if (!pr.region || !/^(lh|bokjiro|gov24)-/.test(p.id)) return true;
        if (!p.locations?.length) return false;
        const ds = discoveryDistricts(p)[pr.region] || [];
        return !pr.district || !ds.length || ds.includes(pr.district);
      })
      .map((p) => ({ p, r: evaluate(p, pr, today) }))
      .filter((x) => x.r.phase !== "closed" && x.r.verdict !== "mismatch");
    const best = rank(items, pr)[0];
    if (!best) {
      return { text: "지금 조건에 맞는 제도가 없어요. 관심 분야나 지역 조건을 넓혀 보세요.", steps: [] };
    }
    const { p } = best;
    return {
      text: `가장 먼저 볼 제도는 "${p.name}"입니다.`,
      steps: [
        `자격 확인: '자세히 보기'의 대상 조건을 읽고 본인 상황과 비교하세요.`,
        `서류 준비: ${p.docs.map((d) => d.name).join(", ")}`,
        `접수: ${p.channel}`,
        `마감: ${p.applyEnd ? p.applyEnd : "상시 모집"}`
      ]
    };
  }

  // "이 소득이면 신청 가능해요?"
  function answerIncome(pr, programs) {
    if (!pr || pr.income == null) {
      return { text: "월 가구 소득을 입력하면 소득 기준이 있는 제도별로 확인해 드릴게요.", rows: [] };
    }
    const rows = programs
      .filter((p) => incomeLimit(p, pr.size || 1) != null && pr.cats.includes(p.category))
      .map((p) => {
        const lim = incomeLimit(p, pr.size || 1);
        return { name: p.name, ok: pr.income <= lim, detail: `기준 월 ${won(lim)} 이하 (입력 ${won(pr.income)})` };
      });
    return {
      text: rows.length ? "소득 기준이 있는 제도를 기준으로 확인했어요." : "입력한 분야에 소득 기준이 있는 제도가 없어요.",
      rows
    };
  }

  // "재학 중인데 휴학 중이면 되나요?"
  function answerLeave(programs) {
    const st = (p) => p.statuses || [];
    const withLeave = programs.filter((p) => st(p).includes("휴학생"));
    const studentOnly = programs.filter((p) => st(p).includes("대학생") && !st(p).includes("휴학생"));
    return {
      text: `휴학생도 신청할 수 있는 제도는 ${withLeave.length}개, 재학생만 가능한 제도는 ${studentOnly.length}개입니다. 각 제도의 '대상 조건(신분)'을 꼭 확인하세요.`,
      withLeave: withLeave.map((p) => p.name),
      studentOnly: studentOnly.map((p) => p.name)
    };
  }

  // Location limits personalized discovery, not eligibility.
  const locationAliases = {서울:['서울특별시'],부산:['부산광역시'],대구:['대구광역시'],인천:['인천광역시'],광주:['광주광역시'],대전:['대전광역시'],울산:['울산광역시'],세종:['세종특별자치시'],경기:['경기도'],강원:['강원도','강원특별자치도'],충북:['충청북도'],충남:['충청남도'],전북:['전라북도','전북특별자치도'],전남:['전라남도'],경북:['경상북도'],경남:['경상남도'],제주:['제주도','제주특별자치도']};
  function matchesDiscoveryLocation(p, profile) {
    if (!/^(lh|bokjiro|gov24)-/.test(p.id) || !profile?.region) return true;
    const known = Array.isArray(p.locations) && p.locations.length > 0;
    return known ? p.locations.includes('전국') || p.locations.includes(profile.region)
      : !p.id.startsWith('lh-') && !p.id.startsWith('bokjiro-local-') && p.provider !== '지자체';
  }
  const DISTRICTS = {"서울": ["종로구", "중구", "용산구", "성동구", "광진구", "동대문구", "중랑구", "성북구", "강북구", "도봉구", "노원구", "은평구", "서대문구", "마포구", "양천구", "강서구", "구로구", "금천구", "영등포구", "동작구", "관악구", "서초구", "강남구", "송파구", "강동구"], "부산": ["중구", "서구", "동구", "영도구", "부산진구", "동래구", "남구", "북구", "해운대구", "사하구", "금정구", "강서구", "연제구", "수영구", "사상구", "기장군"], "대구": ["중구", "동구", "서구", "남구", "북구", "수성구", "달서구", "달성군", "군위군"], "인천": ["중구", "동구", "미추홀구", "연수구", "남동구", "부평구", "계양구", "서구", "강화군", "옹진군", "제물포구", "영종구", "검단구"], "광주": ["동구", "서구", "남구", "북구", "광산구"], "대전": ["동구", "중구", "서구", "유성구", "대덕구"], "울산": ["중구", "남구", "동구", "북구", "울주군"], "세종": ["세종시"], "경기": ["수원시", "성남시", "의정부시", "안양시", "부천시", "광명시", "평택시", "동두천시", "안산시", "고양시", "과천시", "구리시", "남양주시", "오산시", "시흥시", "군포시", "의왕시", "하남시", "용인시", "파주시", "이천시", "안성시", "김포시", "화성시", "광주시", "양주시", "포천시", "여주시", "연천군", "가평군", "양평군"], "강원": ["춘천시", "원주시", "강릉시", "동해시", "태백시", "속초시", "삼척시", "홍천군", "횡성군", "영월군", "평창군", "정선군", "철원군", "화천군", "양구군", "인제군", "고성군", "양양군"], "충북": ["청주시", "충주시", "제천시", "보은군", "옥천군", "영동군", "증평군", "진천군", "괴산군", "음성군", "단양군"], "충남": ["천안시", "공주시", "보령시", "아산시", "서산시", "논산시", "계룡시", "당진시", "금산군", "부여군", "서천군", "청양군", "홍성군", "예산군", "태안군"], "전북": ["전주시", "군산시", "익산시", "정읍시", "남원시", "김제시", "완주군", "진안군", "무주군", "장수군", "임실군", "순창군", "고창군", "부안군"], "전남": ["목포시", "여수시", "순천시", "나주시", "광양시", "담양군", "곡성군", "구례군", "고흥군", "보성군", "화순군", "장흥군", "강진군", "해남군", "영암군", "무안군", "함평군", "영광군", "장성군", "완도군", "진도군", "신안군"], "경북": ["포항시", "경주시", "김천시", "안동시", "구미시", "영주시", "영천시", "상주시", "문경시", "경산시", "의성군", "청송군", "영양군", "영덕군", "청도군", "고령군", "성주군", "칠곡군", "예천군", "봉화군", "울진군", "울릉군"], "경남": ["창원시", "진주시", "통영시", "사천시", "김해시", "밀양시", "거제시", "양산시", "의령군", "함안군", "창녕군", "고성군", "남해군", "하동군", "산청군", "함양군", "거창군", "합천군"], "제주": ["제주시", "서귀포시"]};
  function discoveryDistricts(p) {
    if (p.locationDistricts) return p.locationDistricts;
    const text = p.districtSource || '';
    return Object.fromEntries((p.locations || []).map(region=>[region,(DISTRICTS[region] || []).filter(d=> {
      const escaped=d.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      return new RegExp('(?:^|[^가-힣])'+escaped+'(?:$|[^가-힣])').test(text);
    })]));
  }
  function locationOrder(p, pr) {
    if (!pr?.region) return 0;
    const places=p.locations || p.regions || [];
    const ds=p.residenceDistricts?.[pr.region] || discoveryDistricts(p)[pr.region] || [];
    if (places.includes(pr.region)) return !pr.district || !ds.length ? 1 : ds.includes(pr.district) ? 0 : 3;
    return places.includes('전국') ? 2 : 4;
  }
  function matchesDiscoveryQuery(p, query) {
    const q = query.trim().toLowerCase();
    const locations = [...(p.locations || []), ...(p.regions || [])];
    const aliases = locations.flatMap(x=>locationAliases[x] || []);
    return !q || [p.name,p.org,p.locationLabel,...locations,...aliases,...Object.values(discoveryDistricts(p)).flat()].filter(Boolean).join(' ').toLowerCase().includes(q);
  }
  const api = { matchesDiscoveryLocation, matchesDiscoveryQuery, locationOrder, discoveryDistricts, DISTRICTS, locationAliases,
    ALL_CATS, VERDICT_LABEL, PHASE_LABEL, STAGES, NEED_MAP,
    todayStr, dayDiff, addDays, won,
    incomeLimit, getPhase, evaluate, rank,
    deadlineLeft, isOpening, changedSince, progress,
    answerNextSteps, answerIncome, answerLeave
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SF = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
