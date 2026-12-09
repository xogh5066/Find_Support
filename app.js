(function () {
  "use strict";

  const surface = document.querySelector('.hero');
  if (surface) {
    const style = document.createElement('style');
    style.textContent = `
      .hero.sf-wave{position:relative;isolation:isolate;overflow:hidden;background:#050408;color:#f8f6ff}
      .hero.sf-wave::before,.hero.sf-wave::after{display:none}
      .hero.sf-wave .hero-inner{position:relative;z-index:2;grid-template-columns:minmax(0,1fr)}
      @media(min-width:850px){.hero.sf-wave .hero-inner{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}}
      .hero.sf-wave h1{color:#fff}.hero.sf-wave h1 span{color:#c4afff}
      .hero.sf-wave .hero-sub,.hero.sf-wave .notice,.hero.sf-wave .eyebrow{color:#e0d9ef}
      .sf-wave-canvas,.sf-wave-shade{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .sf-wave-canvas{display:block;z-index:0;background:radial-gradient(ellipse at 78% 42%,#2b1850,#050408 74%)}
      .sf-wave-shade{z-index:1;background:linear-gradient(90deg,#050408 0%,#050408e8 28%,#0504085c 55%,transparent 78%)}
      @media(max-width:650px){.sf-wave-shade{background:linear-gradient(90deg,#050408ef,#05040895)}}`;
    document.head.append(style);
    surface.classList.add('sf-wave');
    const canvas = document.createElement('canvas'), shade = document.createElement('span');
    canvas.className='sf-wave-canvas'; shade.className='sf-wave-shade';
    canvas.setAttribute('aria-hidden','true'); shade.setAttribute('aria-hidden','true');
    surface.prepend(canvas,shade);
    const ctx=canvas.getContext('2d');
    if(ctx){
      const reduce=matchMedia('(prefers-reduced-motion: reduce)');
      let w=1,h=1,px=.72,py=.42,tx=px,ty=py,frame=0;
      function paint(ms){
        frame=0;
        const t=reduce.matches?0:ms*.00032;
        px+=(tx-px)*.075; py+=(ty-py)*.075;
        ctx.fillStyle='#050408'; ctx.fillRect(0,0,w,h);
        const glow=ctx.createRadialGradient(px*w,py*h,0,px*w,py*h,Math.max(w,h)*.51);
        glow.addColorStop(0,'rgba(110,75,255,.42)');glow.addColorStop(1,'rgba(25,10,58,0)');
        ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
        for(let i=0;i<100;i++){
          const v=i/99;
          const g=ctx.createLinearGradient(w*.22,0,w,0);
          g.addColorStop(0,'rgba(80,40,160,0)');
          g.addColorStop(.42,`rgba(132,78,255,${.22+.34*Math.pow(Math.sin(i*.39),2)})`);
          g.addColorStop(.73,`rgba(224,222,255,${.22+.60*Math.pow(Math.sin(i*.39),2)})`);
          g.addColorStop(1,'rgba(132,63,255,.20)');
          ctx.strokeStyle=g; ctx.lineWidth=i%9===0?1.8:.85;
          ctx.beginPath();
          for(let j=0;j<=105;j++){
            const u=j/105, x=w*(.19+.86*u);
            const d=Math.exp(-((u-(px-.19)/.86)**2*13+(v-py)**2*4));
            const fold=Math.sin(u*7.4+v*4.1+t)*(.12+.19*u)+Math.sin(u*13-v*4.6-t*.8)*.07;
            const y=h*(v*1.30-.15+fold+d*((py-.5)*.58+.12*Math.sin(v*10+t)));
            if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          ctx.stroke();
        }
        if(!reduce.matches && !document.hidden && surface.getBoundingClientRect().bottom>0) frame=requestAnimationFrame(paint);
      }
      function wake(){if(!frame)frame=requestAnimationFrame(paint);}
      function resize(){const r=surface.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);wake();}
      new ResizeObserver(resize).observe(surface);
      new IntersectionObserver(([e])=>{if(e.isIntersecting)wake();}).observe(surface);
      document.addEventListener('visibilitychange',wake);
      reduce.addEventListener('change',wake);
      surface.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduce.matches)return;const r=surface.getBoundingClientRect();tx=(e.clientX-r.left)/w;ty=(e.clientY-r.top)/h;wake();},{passive:true});
      surface.addEventListener('pointerleave',()=>{tx=.72;ty=.42;wake();});
      resize();
    }
  }

  const navArrow = (dir) => `<svg class="sf-nav-arrow" data-dir="${dir}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="${dir < 0 ? 'm13.5 8.5-3.5 3.5 3.5 3.5' : 'm10.5 8.5 3.5 3.5-3.5 3.5'}"/></svg>`;
  const navStyle = document.createElement('style');
  navStyle.textContent = `
    [data-page-delta],[data-alert-page],[data-carousel-dir],#cal-prev,#cal-next{display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
    button.sf-nav-standalone.btn{width:36px;height:36px;min-width:36px;padding:0;border:0;background:transparent!important;box-shadow:none;color:inherit;border-radius:50%}
    button.sf-nav-standalone.btn:not(:disabled):hover{color:var(--primary,#2469e6)}
    button.sf-nav-standalone.btn:focus-visible{outline:2px solid var(--primary,#2469e6);outline-offset:2px}
    .sf-nav-arrow{width:29px;height:29px;flex:none;overflow:visible;--step:3px}
    .sf-nav-arrow[data-dir="-1"]{--step:-3px}
    @media(prefers-reduced-motion:no-preference){
      button:not(:disabled):focus-visible>.sf-nav-arrow>path{animation:sf-chevron 1s ease-in-out}
      @media(hover:hover){button:not(:disabled):hover>.sf-nav-arrow>path{animation:sf-chevron 1s ease-in-out}}
      @keyframes sf-chevron{0%,100%{transform:translateX(0)}32%{transform:translateX(var(--step))}60%{transform:translateX(calc(var(--step) * -.3))}82%{transform:translateX(calc(var(--step) * .25))}}
    }`;
  document.head.append(navStyle);
  for(const [id, dir] of [['cal-prev',-1],['cal-next',1]]){
    const button=document.getElementById(id);
    if(button){button.classList.add("sf-nav-standalone");button.innerHTML=navArrow(dir);}
  }

  const actionIcon = (kind) => {
    const shapes = {
      bell:'<g class="sf-moving"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></g><path class="sf-extra" d="M3 5 1 8m20-3 2 3"/>',
      star:'<path class="sf-moving" d="m10 3 2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L1.6 9l5.8-.8Z"/><path class="sf-extra" d="M20 14v7m-3.5-3.5h7"/>',
      cal:'<path d="M7 2v4m10-4v4M3 9h18M3 5h18v16H3z"/><path class="sf-moving" d="M15.5 13a3.6 3.6 0 0 0-6.4 1M9 12v2h2m-2.5 3a3.6 3.6 0 0 0 6.4-1m.1 2v-2h-2"/>',
      link:'<path class="sf-moving" d="M6 18 18 6M8 6h10v10"/>'
    };
    return `<svg class="sf-action-icon sf-icon-${kind}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[kind]}</svg>`;
  };
  const actionIconStyle=document.createElement('style');
  actionIconStyle.textContent=`
     .sf-icon-action.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;border-color:transparent;background:#f2f6fd;color:#20334f;box-shadow:none}
    .sf-icon-action.btn:hover{background:#e5eeff}
    .sf-icon-action.btn.on{background:#dceaff;color:#13469d}
    .sf-icon-action.btn:focus-visible{outline:2px solid #1559d6;outline-offset:2px}
    .sf-action-icon{width:20px;height:20px;flex:none;overflow:visible;color:var(--primary,#1559d6)}
    .sf-action-icon :is(.sf-moving,.sf-extra){transform-box:fill-box;transform-origin:center}
    .sf-icon-bell .sf-moving{transform-origin:center top}
    @media(prefers-reduced-motion:no-preference){
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-bell .sf-moving{animation:sf-bell .72s ease-in-out}
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-bell .sf-extra{animation:sf-signal .72s ease-in-out}
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-star .sf-moving{animation:sf-star .72s ease-in-out}
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-star .sf-extra{animation:sf-signal .72s ease-in-out}
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-cal .sf-moving{animation:sf-sync .72s ease-in-out}
      .sf-icon-action:is(:hover,:focus-visible) .sf-icon-link .sf-moving{animation:sf-link .56s ease-in-out}
      @keyframes sf-bell{20%,60%{transform:rotate(-16deg)}40%,78%{transform:rotate(15deg)}}
      @keyframes sf-signal{0%,30%{opacity:.2;transform:scale(.65)}65%{opacity:1;transform:scale(1.22)}}
      @keyframes sf-star{35%{transform:rotate(-24deg) scale(.88)}70%{transform:rotate(12deg) scale(1.12)}}
      @keyframes sf-sync{to{transform:rotate(360deg)}}
      @keyframes sf-link{45%{transform:translate(3px,-3px)}}
    }`;
  document.head.append(actionIconStyle);

  const fadeButtons = document.createElement('style');
  fadeButtons.textContent = `
    @property --sf-fill { syntax:'<percentage>'; inherits:false; initial-value:0%; }
    :is(.hero.sf-wave a.btn.big[href="#diagnose"],button.btn[data-opening-id],button.btn[data-list-mode],button.btn[data-remove],#restart,#wiz-reset) {
      --sf-fill:0%;
      background-image:linear-gradient(90deg,#fff var(--sf-fill),#18243b var(--sf-fill)),linear-gradient(90deg,#11101a var(--sf-fill),#f0f4ff var(--sf-fill));
      background-origin:border-box;background-clip:text,padding-box;color:transparent;
      transition:--sf-fill .38s cubic-bezier(.22,.7,.25,1);
    }
    @media(hover:hover){:is(.hero.sf-wave a.btn.big[href="#diagnose"],button.btn[data-opening-id],button.btn[data-list-mode],button.btn[data-remove],#restart,#wiz-reset):not(:disabled):hover{--sf-fill:100%;color:transparent}}
    :is(.hero.sf-wave a.btn.big[href="#diagnose"],button.btn[data-opening-id],button.btn[data-list-mode],button.btn[data-remove],#restart,#wiz-reset):focus-visible{--sf-fill:100%;color:transparent;outline:2px solid #8065db;outline-offset:2px}
    @media(prefers-reduced-motion:reduce){:is(.hero.sf-wave a.btn.big[href="#diagnose"],button.btn[data-opening-id],button.btn[data-list-mode],button.btn[data-remove],#restart,#wiz-reset){transition:none}}
  `;
  document.head.append(fadeButtons);

  const motionMark = (type) => `<svg class="sf-mark sf-mark-${type}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${{
    message:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path class="sf-mark-part" d="M12 7v6m-3-3h6"/>',
    arrow:'<path d="M2 10v4m4-4v4"/><path class="sf-mark-part" d="M10 10h4V6l7 6-7 6v-4h-4z"/>',
    list:'<path d="M3 6h8M3 12h8M3 18h8"/><path class="sf-mark-up" d="m15 9 3-3 3 3"/><path class="sf-mark-down" d="m15 15 3 3 3-3"/>'
  }[type]}</svg>`;
  const marks = document.createElement('style');
  marks.textContent = `
    .sf-mark{width:21px;height:21px;flex:none;vertical-align:middle;overflow:visible}
    .sf-mark-arrow{margin-inline-start:6px;color:#8064cf}
    .sf-mark-message{color:#925113}
    details>summary.sf-mark-summary{list-style:none;display:inline-flex;align-items:center;gap:6px}
    .sf-mark-summary::-webkit-details-marker{display:none}
    details>summary.sf-mark-summary::after,details>summary.sf-mark-summary::before{content:none}
    @media(prefers-reduced-motion:no-preference){
      .alert:has(.sf-mark-message):hover .sf-mark-message,.alert:focus-within .sf-mark-message,.alert:hover .sf-mark-message{animation:sf-message .6s ease}
      .sf-mark-message .sf-mark-part{transform-origin:center}
      .icon:hover .sf-mark-message .sf-mark-part,.alert:hover .sf-mark-message .sf-mark-part{animation:sf-plus .6s ease}
      a:is(:hover,:focus-visible) .sf-mark-arrow .sf-mark-part{animation:sf-dash .65s ease}
      .sf-mark-summary:is(:hover,:focus-visible) .sf-mark-up{animation:sf-chev-up .6s ease}
      .sf-mark-summary:is(:hover,:focus-visible) .sf-mark-down{animation:sf-chev-down .6s ease}
      @keyframes sf-message{40%{transform:translateY(-2px) rotate(-6deg)}}
      @keyframes sf-plus{40%{transform:scale(1.35)}}
      @keyframes sf-dash{45%{transform:translateX(3px)}}
      @keyframes sf-chev-up{45%{transform:translateY(-2px)}}
      @keyframes sf-chev-down{45%{transform:translateY(2px)}}
    }`;
  document.head.append(marks);
  const heroCta = document.querySelector('.hero a.btn.big[href="#diagnose"]');
  if(heroCta){heroCta.textContent=heroCta.textContent.replace(/→\s*$/, '').trim();heroCta.insertAdjacentHTML('beforeend',motionMark('arrow'));}

  const E = window.SF;
  const P = window.PROGRAMS;
  let demoLists = false;
  const isDemo = (p) => p.dataKind === "demo" || (p.dataKind == null && /^\[샘플\]/.test(p.name || ""));
  const listingPrograms = () => P.filter((p) => isDemo(p) === demoLists);
  const listModeLabel = () => demoLists ? "시연용 공고" : "실제 공고";

  function renderListModes() {
    $$("[data-list-mode]").forEach((button) => {
      button.textContent = demoLists ? "실제 공고로 돌아가기" : "시연용 공고 보기";
      button.nextElementSibling.textContent = demoLists
        ? "시연 모드 · 실제 신청할 수 없는 가상 공고입니다."
        : "실제 공고만 표시 중";
    });
  }

  const K = {
    profile: "sf2_profile",
    fav: "sf2_fav",
    check: "sf2_check",
    alerts: "sf2_alerts",
    notified: "sf2_notified",
    memos: "sf2_memos"
  };

  const STATUS_OPTIONS = ["고등학생", "대학생", "대학원생", "휴학생", "졸업·취업준비"];
  const REGION_OPTIONS = [
    "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종",
    "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"
  ];
  const DISTRICTS = E.DISTRICTS;
  const PROVIDERS = ["중앙정부", "지자체", "학교", "재단", "민간기관"];
  const NEED_CHIPS = [
    ["장학금", "🎓 장학금"], ["주거", "🏠 주거지원"], ["긴급", "🆘 긴급지원"],
    ["생활비·교통비", "🚌 생활비·교통비"], ["모름", "🤔 아직 모르겠음"]
  ];
  const HOUSEHOLD_CHIPS = [
    ["1인 가구", "1인 가구"], ["가족과 동거", "가족과 동거"], ["한부모 가정", "한부모 가정"], ["기타", "기타"]
  ];
  const EMP_CHIPS = [["미취업", "미취업"], ["취업 중", "취업 중"]];
  const STEP_TITLES = [
    "지금 가장 필요한 지원은 무엇인가요?",
    "재학(신분) 상태를 알려주세요",
    "어디에 살고 계신가요?",
    "가구 상황을 알려주세요",
    "마지막으로, 선택 입력이에요"
  ];
  const VERDICT_CLASS = { match: "ok", check: "warn", mismatch: "bad" };
  const CARD_CLASS = { match: "match", check: "check", mismatch: "mismatch" };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, "0");
  const today = () => E.todayStr();

  function load(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function store(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  // [개선 ⑤] 출처 태그([복지로], [실시간], [LH주거], [샘플])와 순수 사업명 분리
  function renderProgramTitleHtml(rawName = "", compact = false) {
    const match = String(rawName || "").match(/^\s*\[(실시간|복지로|LH주거|샘플)\]\s*(.+)$/);
    if (!match) return `<span class="program-title-text">${esc(rawName)}</span>`;

    const [, tag, title] = match;
    const badgeClassMap = {
      "실시간": "badge-gov24",
      "복지로": "badge-bokjiro",
      "LH주거": "badge-lh",
      "샘플": "badge-sample"
    };
    const cls = badgeClassMap[tag] || "badge-default";
    return `<div class="program-header-wrap${compact ? " is-compact" : ""}">
      <span class="source-badge ${cls}">${esc(tag)}</span>
      <span class="program-title-text">${esc(title)}</span>
    </div>`;
  }

  // [개선 ④] 신청 기간 포맷 ('상시 ~ 상시' 중복 제거)
  function formatApplyPeriod(p) {
    if (!p.applyStart && !p.applyEnd) return "상시 접수";
    const start = p.applyStart || "공고일";
    const end = p.applyEnd || "상시";
    return start === end ? start : `${start} ~ ${end}`;
  }

  const findProgram = (id) => P.find((p) => p.id === id);
  const favs = () => load(K.fav, {});
  const alertIds = () => load(K.alerts, []);
  const checksStore = () => load(K.check, {});
  const dl = (l) => (l === 0 ? "오늘" : `D-${l}`);
  const numOrNull = (v) => (v === "" || v == null || isNaN(Number(v)) ? null : Number(v));

  /* ---------- 진단 상태 ---------- */
  const initialWizard = () => ({
    step: 0, need: null, status: null, grade: null, region: null, district: null, age: null,
    household: null, size: 1, income: null, employed: null, gpa: null
  });
  const wiz = initialWizard();

  function buildProfile(w) {
    return {
      cats: E.NEED_MAP[w.need] || E.NEED_MAP["모름"],
      status: w.status || null,
      grade: numOrNull(w.grade),
      region: w.region || null,
      district: (DISTRICTS[w.region] || []).includes(w.district) ? w.district : null,
      age: numOrNull(w.age),
      household: w.household || null,
      size: Math.max(1, numOrNull(w.size) || 1),
      income: numOrNull(w.income),
      gpa: numOrNull(w.gpa),
      employed: w.employed === "미취업" ? false : w.employed === "취업 중" ? true : null
    };
  }

  function getProfile() {
    const raw = load(K.profile, null);
    return raw && raw.saved ? buildProfile(raw) : null;
  }

  /* ---------- 공통 UI ---------- */
  let toastTimer;
  function toast(title, description = "", undo) {
    const el = $("#toast");
    clearTimeout(toastTimer);
    const copy = document.createElement("div");
    copy.setAttribute("role", "status");
    copy.setAttribute("aria-atomic", "true");
    const heading = document.createElement("strong");
    const detail = document.createElement("small");
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "알림 닫기");
    function hide() { clearTimeout(toastTimer); el.hidden = true; el.replaceChildren(); }
    close.onclick = hide;
    copy.append(heading, detail);
    el.replaceChildren(copy, close);
    if (undo) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "실행 취소";
      button.onclick = () => { hide(); undo(); };
      el.insertBefore(button, close);
    }
    const bar = document.createElement("span");
    bar.className = "toast-progress";
    bar.setAttribute("aria-hidden", "true");
    el.append(bar);
    el.hidden = false;
    heading.textContent = title;
    detail.textContent = description;
    detail.hidden = !description;
    bar.onanimationend = () => {
      if (el.contains(document.activeElement) || el.matches(":hover")) return;
      hide();
    };
    const resume = () => {
      if (!el.contains(document.activeElement) && !el.matches(":hover") && !el.hidden) {
        clearTimeout(toastTimer);
        toastTimer = setTimeout(hide, 6000);
        bar.style.animationName = "none";
        void bar.offsetWidth;
        bar.style.animationName = "";
      }
    };
    el.onmouseenter = el.onfocusin = () => clearTimeout(toastTimer);
    el.onmouseleave = resume;
    el.onfocusout = () => queueMicrotask(resume);
    toastTimer = setTimeout(hide, 6000);
  }

  function emptyHTML(title, desc, action) {
    return `<div class="empty">
      <strong>${esc(title)}</strong>
      <p>${esc(desc)}</p>
      ${action || ""}
    </div>`;
  }

  /* ---------- 진단 초기화 확인 모달 ---------- */
  function openResetConfirmModal(triggerEl, onConfirm) {
    let dialog = document.getElementById("sf-reset-dialog");
    if (!dialog) {
      document.body.insertAdjacentHTML("beforeend", `
        <dialog id="sf-reset-dialog" class="sf-confirm-dialog" aria-labelledby="sf-reset-title">
          <div class="sf-confirm-box">
            <h3 id="sf-reset-title" class="sf-confirm-title">입력한 진단 답변과 저장된 맞춤 결과를 초기화할까요?</h3>
            <div class="sf-confirm-actions">
              <button type="button" class="btn sf-confirm-cancel" data-reset-cancel>취소</button>
              <button type="button" class="btn primary sf-confirm-ok" data-reset-ok>확인</button>
            </div>
          </div>
        </dialog>
      `);
      dialog = document.getElementById("sf-reset-dialog");

      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) closeDialog(false);
      });
      dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        closeDialog(false);
      });
      dialog.querySelector("[data-reset-cancel]").addEventListener("click", () => closeDialog(false));
      dialog.querySelector("[data-reset-ok]").addEventListener("click", () => closeDialog(true));
    }

    let closing = false;
    function closeDialog(confirmed) {
      if (closing || !dialog.open) return;
      closing = true;
      dialog.classList.add("is-closing");
      setTimeout(() => {
        dialog.classList.remove("is-closing");
        dialog.close();
        closing = false;
        if (confirmed) {
          onConfirm();
        } else {
          triggerEl?.focus({ preventScroll: true });
        }
      }, 170);
    }

    dialog.classList.remove("is-closing");
    dialog.showModal();
    dialog.querySelector("[data-reset-ok]")?.focus({ preventScroll: true });
  }

  /* ---------- 내 데이터 모두 지우기 확인 모달 ---------- */
  function openClearDataModal(triggerEl, onConfirm) {
    let dialog = document.getElementById("sf-clear-dialog");
    if (!dialog) {
      document.body.insertAdjacentHTML("beforeend", `
        <dialog id="sf-clear-dialog" class="sf-confirm-dialog" aria-labelledby="sf-clear-title" aria-describedby="sf-clear-desc">
          <div class="sf-confirm-box">
            <div>
              <h3 id="sf-clear-title" class="sf-confirm-title">내 데이터를 모두 지울까요?</h3>
              <p id="sf-clear-desc" class="sf-confirm-desc">진단 답변, 저장한 공고, 서류 체크, 상담 메모를 이 브라우저에서 모두 지울까요? 되돌릴 수 없어요.</p>
            </div>
            <div class="sf-confirm-actions">
              <button type="button" class="btn sf-confirm-cancel" data-clear-cancel>취소</button>
              <button type="button" class="btn primary sf-confirm-ok sf-confirm-danger" data-clear-ok>확인</button>
            </div>
          </div>
        </dialog>
      `);
      dialog = document.getElementById("sf-clear-dialog");
      dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog._close?.(false); });
      dialog.addEventListener("cancel", (e) => { e.preventDefault(); dialog._close?.(false); });
      dialog.querySelector("[data-clear-cancel]").addEventListener("click", () => dialog._close?.(false));
      dialog.querySelector("[data-clear-ok]").addEventListener("click", () => dialog._close?.(true));
    }
    let closing = false;
    dialog._close = (confirmed) => {
      if (closing || !dialog.open) return;
      closing = true;
      dialog.classList.add("is-closing");
      setTimeout(() => {
        dialog.classList.remove("is-closing");
        dialog.close();
        closing = false;
        if (confirmed) onConfirm();
        else triggerEl?.focus({ preventScroll: true });
      }, 170);
    };
    dialog.classList.remove("is-closing");
    dialog.showModal();
    dialog.querySelector("[data-clear-cancel]")?.focus({ preventScroll: true });
  }

  /* ---------- 진단 마법사 ---------- */
  function chipGroup(field, items, selected) {
    return `<div class="chips">${items.map(([v, label]) => `
      <label class="chip">
        <input type="radio" name="${field}" value="${esc(v)}" ${selected === v ? "checked" : ""}>
        <span>${esc(label)}</span>
      </label>`).join("")}</div>`;
  }

  function selectHTML(id, options, selected, placeholder) {
    return `<select id="${id}">
      <option value="">${esc(placeholder)}</option>
      ${options.map((o) => `<option value="${esc(o)}" ${String(selected) === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
    </select>`;
  }

  function districtHTML() {
    const html = selectHTML("w-district", DISTRICTS[wiz.region] || [], wiz.district, wiz.region ? "시·군·구 선택" : "시·도를 먼저 선택하세요");
    return wiz.region ? html : html.replace("<select", "<select disabled");
  }
  function stepHTML(s) {
    switch (s) {
      case 0:
        return chipGroup("need", NEED_CHIPS, wiz.need);
      case 1:
        return `
          <label class="field"><span>재학 · 신분 상태 <b class="req">*</b></span>
            ${selectHTML("w-status", STATUS_OPTIONS, wiz.status, "선택해 주세요")}</label>
          <label class="field"><span>학년 <em>(선택)</em></span>
            ${selectHTML("w-grade", ["1", "2", "3", "4"], wiz.grade, "선택 안 함")}</label>`;
      case 2:
        return `
          <div class="region-grid">
            <label class="field"><span>시·도 <b class="req">*</b></span>${selectHTML("w-region", REGION_OPTIONS, wiz.region, "시·도 선택")}</label>
            <label class="field"><span>시·군·구 <em>(선택)</em></span><span id="district-slot">${districtHTML()}</span></label>
          </div>
          <label class="field"><span>나이 <em>(선택)</em></span>
            <input id="w-age" type="number" min="15" max="80" value="${wiz.age ?? ""}"></label>`;
      case 3:
        return `
          <div class="field"><span>가구 상황 <em>(선택)</em></span>
            ${chipGroup("household", HOUSEHOLD_CHIPS, wiz.household)}</div>
          <label class="field"><span>가구원 수</span>
            <input id="w-size" type="number" min="1" max="10" value="${wiz.size}"></label>
          <label class="field"><span>월 가구 소득 <em>(만원, 선택 · 예: 120만원이면 120)</em></span>
            <input id="w-income" type="number" min="0" step="0.0001" inputmode="decimal" value="${wiz.income == null || wiz.income === "" ? "" : Number(wiz.income) / 10000}"></label>`;
      case 4:
        return `
          <div class="field"><span>취업 여부 <em>(선택)</em></span>
            ${chipGroup("employed", EMP_CHIPS, wiz.employed)}</div>
          <label class="field"><span>학점 <em>(4.5 만점, 선택)</em></span>
            <input id="w-gpa" type="number" min="0" max="4.5" step="0.01" value="${wiz.gpa ?? ""}"></label>`;
    }
    return "";
  }

  function renderWizard() {
    const last = STEP_TITLES.length - 1;
    $("#wiz-title").textContent = STEP_TITLES[wiz.step];
    const body = $("#wiz-body");
    body.innerHTML = stepHTML(wiz.step);
    body.classList.remove("step-in");
    void body.offsetWidth;
    body.classList.add("step-in");
    $("#wiz-bar").style.width = `${(wiz.step / last) * 100}%`;
    $("#wiz-count").textContent = `${wiz.step + 1} / ${last + 1}`;
    $("#wiz-prev").hidden = wiz.step === 0;
    $("#wiz-next").textContent = wiz.step === last ? "결과 보기" : "다음";
    updateLive();
  }

  function readStepInputs() {
    const v = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : null;
    };
    if (v("w-status") !== null) wiz.status = v("w-status") || null;
    if (v("w-grade") !== null) wiz.grade = v("w-grade") || null;
    if (v("w-region") !== null) {
      const region = v("w-region") || null;
      wiz.district = region === wiz.region && (DISTRICTS[region] || []).includes(v("w-district")) ? v("w-district") : null;
      wiz.region = region;
    }
    if (v("w-age") !== null) wiz.age = v("w-age");
    if (v("w-size") !== null) wiz.size = v("w-size") || 1;
    if (v("w-income") !== null) {
      const amount = numOrNull(v("w-income"));
      wiz.income = amount !== null && Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 10000) : null;
    }
    if (v("w-gpa") !== null) wiz.gpa = v("w-gpa");
  }

  function updateLive() {
    const pr = buildProfile(wiz);
    const t = today();
    const items = listingPrograms().filter((p) => pr.cats.includes(p.category) && E.matchesDiscoveryLocation(p, pr))
      .map((p) => ({ p, r: E.evaluate(p, pr, t) }))
      .filter((x) => x.r.phase !== "closed");
    const match = items.filter((x) => x.r.verdict === "match").length;
    const check = items.filter((x) => x.r.verdict === "check").length;
    const live = $("#live");
    live.hidden = true;
    const preview = $("#sf-live-preview");
    if (!preview) return;
    const top = E.rank(items.filter(x => x.r.verdict !== "mismatch"), pr).slice(0, 3);
    const scope = `${listModeLabel()} · ${wiz.need || "지원 분야 미선택"}${pr.region ? ` · ${pr.region}${pr.district ? ` ${pr.district}` : ""}` : ""}`;
    preview.innerHTML = `<div class="sf-preview-head"><strong>예상 지원사업</strong><span>${esc(scope)}</span></div>
      ${!wiz.need ? '<p>지원 분야를 선택하면 예상 공고가 바로 보여요.</p>' : `
      <div class="sf-preview-counts"><span>가능성 높음 <b>${match}건</b></span><span>확인 필요 <b>${check}건</b></span></div>
      ${top.length ? `<ol>${top.map(x => `<li><div class="sf-preview-notice"><span>${esc(x.p.name)}</span><small class="sf-preview-line" title="${esc(String(x.p.amount || x.p.eligibilityText || "").replace(/\s+/g, " ").trim())}">${esc(String(x.p.amount || x.p.eligibilityText || "").replace(/\s+/g, " ").trim())}</small></div><small class="sf-preview-status">${esc(x.r.label)}</small></li>`).join("")}</ol>` : '<p>현재 입력으로 표시할 후보가 없어요.</p>'}
      <p>현재 입력과 불러온 공고 기준이며, 최종 신청 자격은 아니에요.</p>`}`;
  }

  const pages = { reco: 1, ex: 1 };
  const PAGE_SIZES = { reco: 9, ex: 8 };
  function pageItems(key, items) {
    const pageSize = PAGE_SIZES[key];
    const total = Math.max(1, Math.ceil(items.length / pageSize));
    const current = pages[key] = Math.max(1, Math.min(total, pages[key]));
    const nav = $(`#${key}-pages`);
    nav.hidden = total <= 1;
    nav.innerHTML = total <= 1 ? "" : `
      <button type="button" class="btn small sf-nav-standalone" aria-label="이전 페이지" data-page-list="${key}" data-page-delta="-1" ${current === 1 ? 'disabled' : ''}>${navArrow(-1)}</button>
      <span role="status">${current} / ${total} 페이지 · 총 ${items.length}건</span>
      <button type="button" class="btn small sf-nav-standalone" aria-label="다음 페이지" data-page-list="${key}" data-page-delta="1" ${current === total ? 'disabled' : ''}>${navArrow(1)}</button>`;
    return items.slice((current - 1) * pageSize, current * pageSize);
  }

  /* ---------- 맞춤 진단 포커스 스케일링 슬라이더 ---------- */
  const recoCarousel = { index: 0, items: [] };

  function updateRecoCarousel(animate = true) {
    const track = $("#reco-track");
    const viewport = $("#reco-viewport");
    if (!track || !viewport || !recoCarousel.items.length) return;

    const total = recoCarousel.items.length;
    const slides = Array.from(track.children);
    const activeDomIdx = total > 1 ? recoCarousel.index + 1 : 0;

    slides.forEach((slide, idx) => {
      const dist = Math.abs(idx - activeDomIdx);
      slide.classList.toggle("is-active", dist === 0);
      slide.classList.toggle("is-adjacent", dist === 1);
      slide.classList.toggle("is-far", dist >= 2);
      slide.setAttribute("aria-hidden", dist > 1 ? "true" : "false");
    });

    const activeSlide = slides[activeDomIdx];
    if (!activeSlide) return;

    const slideWidth = activeSlide.offsetWidth;
    const viewportWidth = viewport.clientWidth;
    const offset = (viewportWidth - slideWidth) / 2 - activeSlide.offsetLeft;

    track.style.transition = animate ? "" : "none";
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    $$("#reco-dots button").forEach((dot, i) => {
      const isCurrent = i === recoCarousel.index;
      dot.classList.toggle("is-active", isCurrent);
      dot.setAttribute("aria-selected", String(isCurrent));
    });

    const counter = $("#reco-counter");
    if (counter) counter.textContent = `${recoCarousel.index + 1} / ${total}건`;
  }

  function stepRecoCarousel(delta) {
    const total = recoCarousel.items.length;
    if (total <= 1) return;

    const track = $("#reco-track");
    const nextIdx = recoCarousel.index + delta;

    if (nextIdx < 0 || nextIdx >= total) {
      const targetCloneDomIdx = nextIdx < 0 ? 0 : total + 1;
      const slides = Array.from(track.children);
      slides.forEach((s, i) => {
        const d = Math.abs(i - targetCloneDomIdx);
        s.classList.toggle("is-active", d === 0);
        s.classList.toggle("is-adjacent", d === 1);
        s.classList.toggle("is-far", d >= 2);
      });
      const cloneSlide = slides[targetCloneDomIdx];
      const offset = ($("#reco-viewport").clientWidth - cloneSlide.offsetWidth) / 2 - cloneSlide.offsetLeft;
      track.style.transition = "";
      track.style.transform = `translate3d(${offset}px, 0, 0)`;

      recoCarousel.index = (nextIdx + total) % total;
      setTimeout(() => updateRecoCarousel(false), 360);
      return;
    }

    recoCarousel.index = nextIdx;
    updateRecoCarousel(true);
  }

  function renderReco() {
    const pr = getProfile();
    const wrap = $("#reco-wrap");
    wrap.hidden = !pr;
    if (!pr) return;

    const t = today();
    const ranked = E.rank(
      listingPrograms()
        .filter((p) => pr.cats.includes(p.category) && E.matchesDiscoveryLocation(p, pr))
        .map((p) => ({ p, r: E.evaluate(p, pr, t) })),
      pr
    );

    const eligible = ranked.filter(({r}) => r.verdict !== "mismatch" && r.phase !== "closed");
    const items = eligible.slice(0, 20);
    const match = items.filter(({r}) => r.verdict === "match").length;
    $("#reco-summary").textContent = `${listModeLabel()} · 추천 ${items.length}건 / 후보 ${eligible.length}건 · 표시 결과 중 가능성 높음 ${match}건`;

    const list = $("#reco-list");
    const pagesNav = $("#reco-pages");
    pagesNav.hidden = true;
    pagesNav.innerHTML = "";

    if (!items.length) {
      recoCarousel.items = [];
      list.className = "cards";
      list.innerHTML = emptyHTML(`조건에 맞는 ${listModeLabel()}를 찾지 못했어요`, "관심 분야나 지역 조건을 넓혀 보세요.");
      return;
    }

    recoCarousel.items = items;
    recoCarousel.index = 0;
    list.className = "sf-focus-carousel";
    list.setAttribute("role", "region");
    list.setAttribute("aria-roledescription", "carousel");
    list.setAttribute("aria-label", "맞춤 진단 공고 슬라이더");

    const slidesData = items.length > 1
      ? [items[items.length - 1], ...items, items[0]]
      : items;

    const showControls = items.length > 1;
    list.innerHTML = `
      <div class="sf-carousel-stage">
        ${showControls ? `<button type="button" class="btn small sf-nav-standalone sf-carousel-btn prev" data-carousel-dir="-1" aria-label="이전 공고">${navArrow(-1)}</button>` : ""}
        <div class="sf-carousel-viewport" id="reco-viewport">
          <div class="sf-carousel-track" id="reco-track">
            ${slidesData.map((x, i) => `
              <div class="sf-carousel-slide" role="group" aria-roledescription="slide">
                ${cardHTML(x.p, x.r, i, true)}
              </div>`).join("")}
          </div>
        </div>
        ${showControls ? `<button type="button" class="btn small sf-nav-standalone sf-carousel-btn next" data-carousel-dir="1" aria-label="다음 공고">${navArrow(1)}</button>` : ""}
      </div>
      ${showControls ? `
        <div class="sf-carousel-footer">
          <div class="sf-carousel-counter" id="reco-counter" aria-live="polite"></div>
        </div>` : ""}
    `;

    requestAnimationFrame(() => updateRecoCarousel(false));
  }

  /* ---------- 카드 ---------- */
  function cardHTML(p, r, i, isDiagnosis = false) {
    const publicNotice = /^(lh|bokjiro|gov24)-/.test(p.id);
    const regionLabel = p.id.startsWith("lh-") ? "공급 지역" : "서비스 지역";
    const places = p.locations || [];
    const selectedRegion = getProfile()?.region;
    const regionText = places.includes("전국") ? "전국" : places.includes(selectedRegion)
      ? [selectedRegion, ...(E.discoveryDistricts(p)[selectedRegion] || []).filter(d => (DISTRICTS[selectedRegion] || []).includes(d))].join(" · ")
      : "공고 원문 확인";
    const pr = getProfile();
    const t = today();
    const phase = E.getPhase(p, t);
    const left = E.deadlineLeft(p, t);
    const isFav = !!favs()[p.id];
    const isAlert = alertIds().includes(p.id);
    const canAlert = !!p.applyEnd && phase !== "closed";
    const recent = p.updatedAt && E.dayDiff(p.updatedAt, t) <= 14;

    const verdict = r && pr ? `<span class="badge ${VERDICT_CLASS[r.verdict]}">${esc(r.label)}</span>` : "";
    let dday = "";
    if (phase === "open") {
      dday = `<span class="badge dday ${left <= 3 ? "pulse" : ""}">${left === 0 ? "오늘 마감" : `마감 D-${left}`}</span>`;
    } else if (phase === "upcoming") {
      dday = `<span class="badge">신청 시작 D-${E.dayDiff(t, p.applyStart)}</span>`;
    }

    const checks = r ? r.checks.map((c) => {
      const cls = c.ok === true ? "ok" : c.ok === false ? "bad" : "warn";
      const mark = c.ok === true ? "✓" : c.ok === false ? "✕" : "?";
      return `<li class="${cls}"><span class="mark">${mark}</span>
        <div>${esc(c.label)}<small>${esc(c.detail)}</small></div></li>`;
    }).join("") : "";

    const cardCls = r ? CARD_CLASS[r.verdict] : "";
    return `
      <article class="card ${cardCls} ${phase === "closed" ? "closed" : ""}" style="--i:${i}">
        <div class="card-top">
          <span class="org">${esc(p.provider)} · ${esc(p.org)}</span>
          ${recent ? '<span class="badge new">최근 변경</span>' : ""}
        </div>
        <h3>${renderProgramTitleHtml(p.name)}</h3>
        <div class="badges">
          ${verdict}
          <span class="badge">${esc(p.category)}</span>
          <span class="badge">${E.PHASE_LABEL[phase]}</span>
          ${dday}
          ${r?.partialMatch ? '<span class="badge warn">남은 조건 확인 필요</span>' : p.needsReview ? '<span class="badge warn">원문 확인 필요</span>' : ""}
        </div>
        <div class="amount">💰 ${esc(p.amount)}</div>
        ${isDiagnosis && publicNotice ? `<div class="period">${regionLabel}: ${esc(regionText)}</div>` : publicNotice ? `<div class="period">${p.id.startsWith("lh-") ? "공급 지역" : "서비스 참고 지역"}: ${esc(p.locationLabel || p.locations?.join(", ") || "원문 확인")} · 거주 자격은 원문 확인</div>` : ""}
        <div class="period">📅 ${p.id.startsWith("lh-") ? `공고 기간 ${esc(p.applyStart || "미확인")} ~ ${esc(p.applyEnd || "미확인")} · 실제 접수 일정은 원문 확인` : `${esc(p.applyStart || "시작일 미확인")} ~ ${esc(p.applyEnd || (p.recurring ? "상시" : "마감일 미확인"))}${p.recurring ? " · 반복 모집" : ""}`}</div>
        ${r && pr ? `<p class="reason">💡 ${esc(r.reason)}</p>` : ""}
        <details>
          <summary class="sf-mark-summary">자세히 보기${motionMark("list")}</summary>
          <div class="detail">
            ${(() => {
              if (!/^(lh|bokjiro|gov24)-/.test(p.id)) return r ? `<h4>대상 조건</h4><ul class="checks">${checks}</ul>` : "";
              if (isDiagnosis) return `<h4>대상 조건</h4>${r ? `<ul class="checks">${checks}</ul>` : ""}<p>신청자 거주 요건은 공식 공고에서 확인해 주세요.</p>`;
              const areas = [...new Set(Object.values(E.discoveryDistricts(p)).flat())];
              const location = p.locationLabel || p.locations?.filter(x => x !== "전국").join(", ");
              const label = p.id.startsWith("lh-") ? "공급 지역" : "서비스 참고 지역";
              const regionalChecks = r?.checks.filter(c => c.key === "region" || c.key === "district") || [];
              const matched = r?.checks.filter(c => c.key !== "source" && c.ok === true) || [];
              const supplyMatch = pr?.region && p.locations?.includes(pr.region);
              return `<h4>지역 정보 및 대상 조건</h4>
                ${supplyMatch ? `<p><strong>✓ 선택 지역 일치</strong> · ${esc(pr.region)} (${label} 기준)</p>` : ""}
                ${regionalChecks.length && regionalChecks.every(c => c.ok === true) ? `<p><strong>✓ 거주 자격 요건 충족</strong> · 공고에 명시된 지역 조건 기준</p>` : ""}
                ${matched.length ? `<p><strong>확인된 자격 조건 ${matched.length}개 충족</strong> · 최종 신청 자격을 뜻하지 않아요.</p>` : ""}
                <p><strong>${label}:</strong> ${esc(location || (p.id.startsWith("bokjiro-central-") ? "중앙부처 사업 · 세부 지역 원문 확인" : "공식 공고에서 확인"))}</p>
                ${p.regionReview ? `<p><strong>지역 근거 검토:</strong> ${esc(({reviewed:"공식 API 자료 검토 완료",pending:"검토 중 · 잠시 후 새로고침",unavailable:"검토 응답 확인 불가",not_reviewed:"검토 자료 없음 또는 미설정"})[p.regionReview.status])}</p>${[["residence","신청자 거주 요건"],["service","서비스·공급 지역"],["contact","문의처"]].map(([key,label])=>{ const v=p.regionReview[key]; return v ? `<p><strong>${label}:</strong> ${v.status === "conflict" ? "근거 충돌 · " : ""}${v.status !== "unknown" ? v.evidence.map(x=>esc(x.quote)).join(" / ") : "미확인"}</p>` : ""; }).join("")}` : ""}
                ${areas.length ? `<p><strong>탐색에 사용한 시·군·구:</strong> ${esc(areas.join(", "))}</p>` : ""}
                <p>이 지역 정보는 검색·정렬에 사용하며, 신청자의 거주 자격을 뜻하지 않아요.</p>
                ${r ? `<ul class="checks">${checks}</ul>` : ""}
                ${p.needsReview ? `<p>신청자 거주 요건 등 전체 자격은 공식 공고에서 확인해 주세요.</p>` : ""}`;
            })()}
            ${p.benefitDetail && p.benefitDetail !== p.amount ? `<h4>지원 내용 상세</h4><p class="raw-text">${esc(p.benefitDetail)}</p>` : ""}
            ${p.eligibilityText ? `<h4>원문 대상 요약</h4><p class="raw-text">${esc(p.eligibilityText)}</p>` : ""}
            <h4>필요 서류</h4>
            <ul class="docs">${p.docs.map((d) => `<li><b>${esc(d.name)}</b><small>${esc(d.how)}</small></li>`).join("")}</ul>
            <h4>신청 경로</h4>
            <p>접수처: ${esc(p.channel)}<br>심사: ${esc(p.reviewer)}</p>
            <h4>실제 신청 순서</h4>
            <ol class="steps">${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
            <h4>자주 탈락하는 이유</h4>
            <ul class="reject">${p.rejectReasons.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
            <p class="source">출처: ${esc(p.source || p.org)}${p.updatedAt ? ` · 공고 업데이트 ${esc(p.updatedAt)}` : ""}${p.url ? ` · <a href="${esc(p.url)}" target="_blank" rel="noopener">공고 원문</a>` : ""}</p>
          </div>
        </details>
        <div class="card-foot">
          <button type="button" class="btn small sf-icon-action ${isFav ? "on" : ""}" data-fav="${esc(p.id)}">${actionIcon("star")}${isFav ? "저장됨" : "즐겨찾기"}</button>
          ${canAlert ? `<button type="button" class="btn small sf-icon-action ${isAlert ? "on" : ""}" data-alert="${esc(p.id)}">${actionIcon("bell")}${isAlert ? "알림 끄기" : "마감 알림"}</button>` : ""}
          ${p.applyEnd ? `<button type="button" class="btn small sf-icon-action" data-ics="${esc(p.id)}">${actionIcon("cal")}캘린더</button>` : ""}
          ${p.url ? `<a class="btn small sf-icon-action" href="${esc(p.url)}" target="_blank" rel="noopener">공식 페이지${actionIcon("link")}</a>` : ""}
        </div>
      </article>`;
  }

  /* ---------- 탐색 ---------- */
  const exp = { q: "", cat: "all", prov: "all", fit: false };

  function renderExplore() {
    const pr = getProfile();
    const t = today();
    const q = exp.q.trim().toLowerCase();
    let items = listingPrograms().filter((p) =>
      (exp.cat === "all" || p.category === exp.cat) &&
      (exp.prov === "all" || p.provider === exp.prov) &&
      E.matchesDiscoveryQuery(p, q)
    ).map((p) => ({ p, r: pr ? E.evaluate(p, pr, t) : null }));

    if (pr && exp.fit) items = items.filter((x) => x.r.verdict !== "mismatch" && E.matchesDiscoveryLocation(x.p, pr));
    items = pr
      ? E.rank(items, pr)
      : items.sort((a, b) => (a.p.applyEnd || "9999").localeCompare(b.p.applyEnd || "9999"));

    $("#ex-count").textContent = `${listModeLabel()} ${items.length}건`;
    const visible = pageItems("ex", items);
    $("#ex-list").innerHTML = items.length
      ? visible.map((x, i) => cardHTML(x.p, x.r, i)).join("")
      : emptyHTML(`조건에 맞는 ${listModeLabel()}를 찾지 못했어요`, "조건을 조금 넓혀 보세요.",
        '<button type="button" class="btn small" data-reset>필터 초기화</button>');
  }

  /* ---------- 내 지원 (즐겨찾기 · 서류 · 진행) ---------- */
  const cmp = new Set();

  function mineCategory(p, fav) {
    if (["신청 완료","결과대기","선정","탈락"].includes(fav.stage)) return "submitted";
    return p.applyEnd && p.applyEnd < today() ? "expired" : "prepare";
  }
  function applyMineFilter() {
    const value = $("#mine-filter").value;
    const cards = [...$("#mine-list").querySelectorAll("[data-mine-category]")];
    cards.forEach(card => { card.hidden = value !== "all" && card.dataset.mineCategory !== value; });
    $("#mine-filter-empty").hidden = !cards.length || cards.some(card => !card.hidden);
  }
  $("#mine-filter").addEventListener("change", applyMineFilter);

  /* 서류 준비 게이지: 이전 값(처음엔 0)에서 새 값까지 차오르는 애니메이션 */
  const minePct = new Map();
  let lastToggledDoc = "";
  const gaugeObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      gaugeObserver.unobserve(entry.target);
      fillGauge(entry.target);
    });
  }, { threshold: 0.4 }) : null;

  function renderMine() {
    const f = favs();
    const ids = Object.keys(f).filter((id) => findProgram(id));
    const list = $("#mine-list");
    const openDocs = new Set([...list.querySelectorAll(".mine-docs[open]")].map(el => el.closest("[data-mine-card]").dataset.mineCard));
    const priority = $("#mine-priority");
    const savedChecks = checksStore();
    const unchecked = p => p.docs.filter((_, i) => !savedChecks[p.id]?.[i]);
    const next = ids.map(findProgram).filter(p => mineCategory(p, f[p.id]) === "prepare" && unchecked(p).length)
      .sort((a,b) => (a.applyEnd || "9999").localeCompare(b.applyEnd || "9999"))[0];
    priority.hidden = !next;
    priority.innerHTML = next ? `<div class="mp-copy"><span class="mp-label">다음 할 일</span><strong class="mp-title">${esc(unchecked(next)[0].name)} 확인하기</strong><span class="mp-program">${esc(next.name)}</span></div><ul class="mp-meta" aria-label="다음 할 일 요약"><li>${next.applyEnd ? `${esc(next.applyEnd)} 마감` : "상시 모집"}</li><li>남은 서류 ${unchecked(next).length}개</li></ul><button type="button" class="btn small primary" data-mine-focus="${esc(next.id)}">공고로 이동</button>` : "";
    if (!ids.length) {
      list.innerHTML = emptyHTML(
        "아직 저장한 지원이 없어요",
        "카드의 ☆ 즐겨찾기를 누르면 여기서 서류 준비와 진행 상황을 관리할 수 있어요."
      );
      $("#compare").hidden = true;
      applyMineFilter();
      return;
    }
    const c = checksStore();
    // 다시 그릴 때 기존 카드는 등장 애니메이션을 생략해 흔들림을 막는다
    const prevIds = new Set([...list.querySelectorAll("[data-mine-card]")].map((el) => el.dataset.mineCard));
    const active = list.contains(document.activeElement) ? document.activeElement : null;
    const focusKey = active && ["data-doc", "data-idx", "data-stage", "data-cmp", "data-ack"]
      .filter((a) => active.hasAttribute(a)).map((a) => `[${a}="${CSS.escape(active.getAttribute(a))}"]`).join("");
    const toggled = lastToggledDoc;
    lastToggledDoc = "";
    list.innerHTML = ids.map((id, i) => {
      const p = findProgram(id);
      const fav = f[id];
      const checked = c[id] || p.docs.map(() => false);
      const done = checked.filter(Boolean).length;
      const pct = E.progress(done, p.docs.length);
      const changed = E.changedSince(fav, p);
      return `
        <article tabindex="-1" data-mine-card="${esc(id)}" data-mine-category="${mineCategory(p,fav)}" class="track ${changed ? "changed" : ""} ${prevIds.has(id) ? "is-static" : ""}" data-result-stage="${esc(fav.stage || "")}" style="--i:${i}">
          <div class="track-top">
          <div class="track-head">
            <div>
              <span class="org">${esc(p.provider)} · ${esc(p.org)}</span>
              <h3>${renderProgramTitleHtml(p.name, true)}</h3>
            </div>
          </div>
          ${changed ? `<div class="change-note">🔄 공고 정보가 ${esc(p.updatedAt)}에 바뀌었어요. 조건을 다시 확인하세요.
            <button type="button" class="btn small" data-ack="${esc(id)}">확인함</button></div>` : ""}
          </div>
          <div class="track-status">
          <div class="deadline-note">${p.applyEnd ? `마감 ${esc(p.applyEnd)}` : "상시 모집"}</div>

          <label class="stage-row">진행 단계
            <select data-stage="${esc(id)}">
              ${!["준비 중", "신청 완료", "결과대기", "선정", "탈락"].includes(fav.stage) ? '<option value="" disabled selected>선택해 주세요</option>' : ""}
              ${["준비 중", "신청 완료", "결과대기", "선정", "탈락"].map((s) => `<option ${s === fav.stage ? "selected" : ""}>${esc(s)}</option>`).join("")}
            </select>
          </label>
          <div class="progress" data-progress-id="${esc(id)}" data-pct="${pct}" role="progressbar" aria-label="서류 준비" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="bar" style="width:${minePct.get(id) ?? 0}%"></div><span><span class="pct-label">서류 준비 <span class="pct-num">${minePct.get(id) ?? 0}</span>%</span></span></div>
          <p class="mine-doc-count">서류 ${done}/${p.docs.length} 완료${p.docs.length ? ` · ${p.docs.length-done}개 남음` : ' · 등록된 서류 안내 없음'}</p>
          </div>
          <details class="mine-docs" ${openDocs.has(id) ? "open" : ""}><summary>서류 준비 계속하기</summary>
          <details class="mine-prep"><summary>신청 준비 도와줘</summary>
            ${p.applyEnd && p.applyEnd < today() ? '<p>마감일이 지났어요. 공고에서 추가 모집 여부를 확인하세요.</p>' : p.docs.length === 0 ? '<p>등록된 공고 정보에 제출서류 안내가 없어요. 공고 원문을 확인하세요.</p>' : p.docs.some((_, k) => !checked[k]) ? `<ol>${p.docs.filter((_, k) => !checked[k]).slice(0,3).map(d => `<li>${esc(d.name)} 확인${d.how ? ` — ${esc(d.how)}` : " · 발급·제출 방법은 등록 정보에서 확인되지 않아요."}</li>`).join("")}</ol>` : '<p>등록된 서류는 모두 체크했어요. 제출 전에 공고 원문과 대조하세요.</p>'}
            <small>근거: 등록된 공고의 제출서류 정보와 내 체크리스트</small>
          </details>
          <ul class="doc-list">
            ${p.docs.map((d, k) => `
              <li>
                <label class="doc ${toggled === `${id}:${k}` ? "just-toggled" : ""}">
                  <input type="checkbox" data-doc="${esc(id)}" data-idx="${k}" ${checked[k] ? "checked" : ""}>
                  <span class="tick"></span>
                  <span><b>${esc(d.name)}</b><small>${esc(d.how)}</small></span>
                </label>
              </li>`).join("")}
          </ul>
          </details>
            <div class="track-actions">
              <label class="cmp"><input type="checkbox" data-cmp="${esc(id)}" ${cmp.has(id) ? "checked" : ""}> 비교</label>
              <button type="button" class="btn small" data-remove="${esc(id)}">삭제</button>
            </div>

        </article>`;
    }).join("");
    applyMineFilter();
    renderCompare(ids);
    animateMineProgress();
    if (focusKey) list.querySelector(focusKey)?.focus({ preventScroll: true });
  }

  function fillGauge(el) {
    const id = el.dataset.progressId;
    const to = Number(el.dataset.pct) || 0;
    const from = minePct.get(id) ?? 0;
    minePct.set(id, to);
    const bar = el.querySelector(".bar");
    const num = el.querySelector(".pct-num");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === to) { bar.style.width = to + "%"; num.textContent = to; return; }
    const dur = from === 0 ? 900 : 600;
    bar.style.transitionDuration = dur + "ms";
    void bar.offsetWidth;
    bar.style.width = to + "%";
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      if (!num.isConnected) return;
      const t = Math.min(1, (now - start) / dur);
      num.textContent = Math.round(from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function animateMineProgress() {
    gaugeObserver?.disconnect();
    $$("#mine-list .progress[data-progress-id]").forEach((el) => {
      if (gaugeObserver) gaugeObserver.observe(el); else fillGauge(el);
    });
  }

  function renderCompare(ids) {
    const box = $("#compare");
    const sel = ids.filter((id) => cmp.has(id)).slice(0, 3).map(findProgram);
    if (sel.length < 2) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const row = (label, fn) =>
      `<tr><th>${label}</th>${sel.map((p) => `<td>${fn(p)}</td>`).join("")}</tr>`;
    const clampCell = (text) => {
      const safe = esc(text || "-");
      return `<div class="compare-cell-clamp" title="${safe}">${safe}</div>`;
    };
    box.hidden = false;
    box.innerHTML = `
      <h3>지원사업 비교 <small>(최대 3개)</small></h3>
      <div class="table-wrap"><table class="compare">
        <thead><tr><th></th>${sel.map((p) => `<th>${renderProgramTitleHtml(p.name, true)}</th>`).join("")}</tr></thead>
        <tbody>
          ${row("구분", (p) => esc(p.provider))}
          ${row("지원 금액", (p) => clampCell(p.amount))}
          ${row("신청 기간", (p) => esc(formatApplyPeriod(p)))}
          ${row("필요 서류", (p) => clampCell(p.docs.map((d) => d.name).join(", ")))}
          ${row("접수처", (p) => clampCell(p.channel))}
          ${row("자주 탈락하는 이유", (p) => clampCell(p.rejectReasons.join(", ")))}
        </tbody>
      </table></div>`;
  }

  /* ---------- 일정 (캘린더) ---------- */
  const calendarInitialDay = today();
  const [calendarYear, calendarMonth] = calendarInitialDay.split("-").map(Number);
  const cal = { y: calendarYear, m: calendarMonth - 1, sel: calendarInitialDay, page: 1 };

  const calendarMotion = new Map();
  function animateCalendar(direction) {
    for (const animation of calendarMotion.values()) animation.cancel();
    calendarMotion.clear();
    if (!direction || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = $("#cal-grid").children;
    const x = direction * 18;
    for (const target of targets) {
      const animation = target.animate([
        { translate: `${x}px 0`, opacity: .35 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 240, easing: "cubic-bezier(.215,.61,.355,1)" });
      calendarMotion.set(target, animation);
      animation.onfinish = () => calendarMotion.delete(target);
    }
  }

  function renderCalendar() {
    const first = new Date(cal.y, cal.m, 1);
    const days = new Date(cal.y, cal.m + 1, 0).getDate();
    const t = today();
    const favMap = favs();
    $("#cal-title").textContent = `${cal.y}년 ${cal.m + 1}월`;

    const byDay = {};
    P.forEach((p) => {
      if (!p.applyEnd) return;
      (byDay[p.applyEnd] = byDay[p.applyEnd] || []).push(p);
    });

    let html = ["일", "월", "화", "수", "목", "금", "토"].map((d) => `<div class="dow">${d}</div>`).join("");
    for (let i = 0; i < first.getDay(); i++) html += '<div class="day blank"></div>';
    for (let d = 1; d <= days; d++) {
      const key = `${cal.y}-${pad(cal.m + 1)}-${pad(d)}`;
      const list = byDay[key] || [];
      const hasFav = list.some((p) => favMap[p.id]);
      html += `<button type="button" class="day ${key === t ? "today" : ""} ${list.length ? "has" : ""} ${cal.sel === key ? "sel" : ""}" data-day="${key}" aria-pressed="${cal.sel === key}" aria-label="${key}, 마감 ${list.length}건"${key === t ? ' aria-current="date"' : ""}>
        <span class="cal-date" aria-hidden="true">${d}</span>
        ${list.length ? `<i aria-hidden="true" class="dot ${hasFav ? "fav" : ""}">${list.length}</i>` : ""}
      </button>`;
    }
    const focusedDay = document.activeElement?.dataset.day;
    $("#cal-grid").innerHTML = html;
    if (focusedDay) {
      Array.from($("#cal-grid").querySelectorAll("[data-day]"))
        .find(button => button.dataset.day === focusedDay)?.focus({ preventScroll: true });
    }

    const monthPrefix = `${cal.y}-${pad(cal.m + 1)}`;
    const items = P.filter((p) => p.applyEnd && p.applyEnd.startsWith(monthPrefix))
      .filter((p) => !cal.sel || p.applyEnd === cal.sel)
      .sort((a, b) => a.applyEnd.localeCompare(b.applyEnd));

    $("#cal-caption").textContent = cal.sel
      ? `${cal.sel} 마감 제도 ${items.length}건`
      : `${cal.m + 1}월 마감 제도 ${items.length}건 (날짜를 누르면 하루만 볼 수 있어요)`;

    const pageSize = 4;
    const lastPage = Math.max(1, Math.ceil(items.length / pageSize));
    cal.page = Math.max(1, Math.min(lastPage, cal.page));
    const pager = $("#cal-pages");
    pager.hidden = lastPage === 1;
    pager.innerHTML = pager.hidden ? "" : `
      <button type="button" class="btn small sf-nav-standalone" aria-label="이전 페이지" data-cal-page="-1" ${cal.page === 1 ? "disabled" : ""}>${navArrow(-1)}</button>
      <span role="status">${cal.page} / ${lastPage} 페이지 · 총 ${items.length}건</span>
      <button type="button" class="btn small sf-nav-standalone" aria-label="다음 페이지" data-cal-page="1" ${cal.page === lastPage ? "disabled" : ""}>${navArrow(1)}</button>`;
    const pageItems = items.slice((cal.page - 1) * pageSize, cal.page * pageSize);

    $("#cal-list").innerHTML = pageItems.length
      ? pageItems.map((p) => {
        const left = E.dayDiff(t, p.applyEnd);
        const label = left < 0 ? "마감됨" : dl(left);
        return `<li class="cal-item ${favMap[p.id] ? "fav" : ""}">
          <div class="cal-info">
            <small>${esc(p.org)} · ${esc(p.category)}</small>
            <h3>${renderProgramTitleHtml(p.name, true)}</h3>
            <div class="cal-item-meta"><span class="dd ${left >= 0 && left <= 3 ? "urgent" : ""}">${label}</span><time datetime="${esc(p.applyEnd)}">${esc(p.applyEnd)} 마감</time></div>
            <p class="cal-amount">${esc(p.amount)}</p>
          </div>
          <div class="cal-item-actions">
            <button type="button" class="btn small" data-opening-id="${esc(p.id)}" aria-haspopup="dialog">자세히 보기</button>
            ${left >= 0 ? `<button type="button" class="btn small sf-icon-action" data-alert="${esc(p.id)}">${actionIcon("bell")}${alertIds().includes(p.id) ? "알림 끄기" : "마감 알림"}</button>` : ""}
            <button type="button" class="btn small sf-icon-action" data-ics="${esc(p.id)}">${actionIcon("cal")}캘린더 저장</button>
          </div>
        </li>`;
      }).join("")
      : `<li class="cal-empty">마감 일정이 없어요.</li>`;
  }

  /* ---------- 알림 · 배너 ---------- */
  const ALERT_PAGE_SIZE = 3;
  let alertPage = 1;
  function renderAlerts(focusDelta = 0) {
    const t = today();
    const pr = getProfile();
    const items = [];

    alertIds().forEach((id) => {
      const p = findProgram(id);
      if (!p) return;
      const l = E.deadlineLeft(p, t);
      if (l != null && l >= 0 && l <= 7) {
        items.push({ urgent: l <= 1, icon: "⏰", text: `${dl(l)} 마감: ${p.name}`, sub: `마감일 ${p.applyEnd} · ${p.org}` });
        notifyOnce(p, l);
      }
    });

    if (pr) {
      P.filter((p) => pr.cats.includes(p.category) && E.isOpening(p, t)).forEach((p) => {
        items.push({ id: p.id, urgent: false, icon: "🆕", text: `${p.id.startsWith("lh-") ? "최근 게시 공고" : "신규 모집 시작"}: ${p.name}`, sub: p.id.startsWith("lh-") ? `공고 게시일 ${p.applyStart} · 공고 마감일 ${p.applyEnd || "미확인"} · 실제 접수 일정은 공고 원문 확인` : `신청 시작일 ${p.applyStart} · 마감일 ${p.applyEnd || (p.recurring ? "상시 모집" : "미확인")}` });
      });
    }

    const favMap = favs();
    Object.keys(favMap).forEach((id) => {
      const p = findProgram(id);
      if (p && E.changedSince(favMap[id], p)) {
        items.push({ urgent: false, icon: "🔄", text: `정보 변경: ${p.name}`, sub: "저장한 제도의 공고가 바뀌었어요" });
      }
    });

    const box = $("#alert-area");

    const total = Math.max(1, Math.ceil(items.length / ALERT_PAGE_SIZE));
    alertPage = Math.max(1, Math.min(total, alertPage));
    const start = (alertPage - 1) * ALERT_PAGE_SIZE;
    box.innerHTML = items.slice(start, start + ALERT_PAGE_SIZE).map((a) => `
      <div class="alert ${a.urgent ? "urgent" : ""}">
        <span class="icon">${a.icon === "🆕" ? motionMark("message") : a.icon}</span>
        <div class="alert-copy">${esc(a.text)}<small>${esc(a.sub)}</small></div>
        ${a.id ? `<button type="button" class="btn small alert-detail" data-opening-id="${esc(a.id)}">자세히 보기</button>` : ""}
      </div>`).join("") + (total > 1 ? `<nav class="sf-alert-pages" aria-label="상단 알림 페이지">
        <button type="button" class="btn small sf-nav-standalone" aria-label="이전 페이지" data-alert-page="-1" ${alertPage === 1 ? "disabled" : ""}>${navArrow(-1)}</button>
        <span role="status" tabindex="-1">${alertPage} / ${total} 페이지 · 총 ${items.length}건</span>
        <button type="button" class="btn small sf-nav-standalone" aria-label="다음 페이지" data-alert-page="1" ${alertPage === total ? "disabled" : ""}>${navArrow(1)}</button>
      </nav>` : "");
    if (!items.length) box.textContent = "표시할 공고 알림이 없어요.";
    if (focusDelta) (box.querySelector(`[data-alert-page="${focusDelta}"]:not(:disabled)`) || box.querySelector('.sf-alert-pages [role="status"]'))?.focus({preventScroll:true});
  }

  function notifyOnce(p, l) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const notified = load(K.notified, {});
    const key = `${p.id}:${l}:${today()}`;
    if (notified[key]) return;
    new Notification("지원 마감 알림", { body: `${p.name} · ${dl(l)} 마감` });
    notified[key] = true;
    store(K.notified, notified);
  }

  /* ---------- 액션 ---------- */
  function renderAll() {
    renderAlerts();
    renderReco();
    renderExplore();
    renderMine();
    renderCalendar();
    renderHelpSide();
  }

  function toggleFav(id) {
    const f = favs();
    const previous = f[id];
    const name = findProgram(id)?.name;
    const undo = () => {
      const current = favs();
      if (previous) current[id] = previous;
      else delete current[id];
      store(K.fav, current);
      renderAll();
      toast("즐겨찾기 변경을 취소했어요", name);
    };
    if (previous) {
      delete f[id];
      toast("즐겨찾기에서 뺐어요", name, undo);
    } else {
      const p = findProgram(id);
      f[id] = { stage: "관심등록", addedAt: today(), seenUpdatedAt: p.updatedAt };
      toast("즐겨찾기에 저장했어요", name, undo);
    }
    store(K.fav, f);
    renderAll();
    const btn = document.querySelector(`[data-fav="${id}"]`);
    if (btn && f[id]) btn.classList.add("pop");
  }

  function removeFav(id) {
    const f = favs();
    delete f[id];
    store(K.fav, f);
    cmp.delete(id);
    toast("목록에서 삭제했어요");
    renderAll();
  }

  function setStage(id, stage) {
    const f = favs();
    if (!f[id]) return;
    f[id].stage = stage;
    store(K.fav, f);
    toast(`진행 단계: ${stage}`);
    renderMine();
  }

  function ackChange(id) {
    const f = favs();
    if (!f[id]) return;
    f[id].seenUpdatedAt = findProgram(id).updatedAt;
    store(K.fav, f);
    renderAll();
  }

  function toggleDoc(id, idx, checked) {
    const c = checksStore();
    const p = findProgram(id);
    c[id] = c[id] || p.docs.map(() => false);
    c[id][idx] = checked;
    store(K.check, c);
    if (c[id].every(Boolean)) toast("🎉 모든 서류를 준비했어요!");
    lastToggledDoc = `${id}:${idx}`;
    renderMine();
  }

  function toggleCompare(id, checked) {
    if (checked) {
      if (cmp.size >= 3) {
        toast("비교는 최대 3개까지 가능해요");
        renderMine();
        return;
      }
      cmp.add(id);
    } else {
      cmp.delete(id);
    }
    renderMine();
  }

  function toggleAlert(id) {
    const a = alertIds();
    const i = a.indexOf(id);
    const name = findProgram(id)?.name;
    const undo = () => {
      const current = alertIds().filter(value => value !== id);
      if (i >= 0) current.push(id);
      store(K.alerts, current);
      renderAll();
      toast("마감 알림 변경을 취소했어요", name);
    };
    if (i >= 0) {
      a.splice(i, 1);
      toast("마감 알림을 껐어요", name, undo);
    } else {
      a.push(id);
      toast("마감 알림을 설정했어요", `${name || ""} · 브라우저 알림 권한이 필요해요.`, undo);
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
    store(K.alerts, a);
    renderAll();
  }

  function downloadIcs(id) {
    const p = findProgram(id);
    if (!p || !p.applyEnd) return;
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const day = p.applyEnd.replace(/-/g, "");
    const next = E.addDays(p.applyEnd, 1).replace(/-/g, "");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SupportFinder//KO",
      "BEGIN:VEVENT",
      `UID:${p.id}-${day}@support-finder`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day}`,
      `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:[마감] ${p.name}`,
      `DESCRIPTION:${p.url}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:마감 3일 전 알림", "TRIGGER:-P3D", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("캘린더 파일 다운로드를 요청했어요", `${p.name} · ${p.applyEnd} 마감`);
  }

  /* ---------- 도움말 ---------- */
  function answerHelp(kind, out) {
    const pr = getProfile();
    const t = today();
    if (kind === "next") {
      const r = E.answerNextSteps(pr, P, t);
      out.innerHTML = `<p>${esc(r.text)}</p>${r.steps.length
        ? `<ol class="steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}`;
    } else if (kind === "income") {
      const r = E.answerIncome(pr, P);
      out.innerHTML = `<p>${esc(r.text)}</p>${r.rows.length
        ? `<ul class="income-rows">${r.rows.map((x) => `
            <li class="${x.ok ? "ok" : "bad"}"><span class="mark">${x.ok ? "✓" : "✕"}</span>
            <div><b>${esc(x.name)}</b><small>${esc(x.detail)}</small></div></li>`).join("")}</ul>` : ""}`;
    } else if (kind === "leave") {
      const r = E.answerLeave(P);
      out.innerHTML = `<p>${esc(r.text)}</p>
        <details><summary>휴학생도 가능한 제도 보기</summary><ul>${r.withLeave.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></details>
        <details><summary>재학생만 가능한 제도 보기</summary><ul>${r.studentOnly.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></details>`;
    } else if (kind === "deadline") {
      const pool = P.map((p) => ({ p, l: E.deadlineLeft(p, t), r: pr ? E.evaluate(p, pr, t) : null }))
        .filter((x) => x.l != null && x.l >= 0 && (!pr || (pr.cats.includes(x.p.category) && x.r.verdict !== "mismatch")))
        .sort((a, b) => a.l - b.l).slice(0, 5);
      const f = favs();
      out.innerHTML = `<p>${pr ? "진단 조건에 맞는 공고 중 마감이 가까운 순서예요." : "아직 진단 전이라 전체 공고 기준으로 보여드려요. 진단을 마치면 내 조건에 맞춰 골라 드려요."}</p>${pool.length
        ? `<ul class="help-deadlines">${pool.map(({ p, l }) => `<li><span class="help-dday ${l <= 3 ? "is-soon" : ""}">${dl(l)}</span><span class="help-dname">${esc(p.name)}<small>마감일 ${esc(p.applyEnd)}</small></span><button type="button" class="btn small ${f[p.id] ? "on" : ""}" data-fav="${esc(p.id)}" aria-pressed="${f[p.id] ? "true" : "false"}">${f[p.id] ? "저장됨" : "저장"}</button></li>`).join("")}</ul>`
        : "<p>지금 마감일이 정해진 공고가 없어요.</p>"}`;
    } else if (kind === "check") {
      if (!pr) {
        out.innerHTML = `<p>먼저 '맞춤 진단'을 완료하면 어떤 조건을 확인해야 하는지 공고별로 알려드릴게요.</p>`;
      } else {
        const items = P.filter((p) => pr.cats.includes(p.category))
          .map((p) => ({ p, r: E.evaluate(p, pr, t) }))
          .filter((x) => x.r.verdict === "check" && x.r.phase !== "closed").slice(0, 3);
        out.innerHTML = `<p>‘확인 필요’는 떨어졌다는 뜻이 아니라, 아직 판단할 정보가 부족하다는 뜻이에요.</p>
          <ol class="steps"><li>진단에서 비워 둔 항목(나이, 소득, 가구원 수 등)을 채우면 결과가 바뀔 수 있어요.</li><li>공고 원문의 ‘지원 대상’과 ‘제출 서류’를 읽고 본인 상황과 비교하세요.</li><li>그래도 애매하면 운영기관에 전화로 물어보세요. ‘기관 문의처’ 칸에 연락처가 있어요.</li></ol>
          ${items.length ? `<p><b>지금 확인이 필요한 공고</b></p><ul class="help-checklist">${items.map(({ p, r }) => {
            const unknown = r.checks.filter((c) => c.ok === null).map((c) => c.label);
            return `<li><b>${esc(p.name)}</b><small>${unknown.length ? `확인할 항목: ${esc(unknown.join(", "))}` : "공고 원문의 서류·대상 조건 확인"}</small></li>`;
          }).join("")}</ul>` : ""}`;
      }
    } else if (kind === "after") {
      const f = favs();
      const sent = Object.keys(f).filter((id) => findProgram(id) && ["신청완료", "신청 완료", "결과대기"].includes(f[id].stage)).length;
      out.innerHTML = `<p>${sent ? `신청했거나 결과를 기다리는 공고가 ${sent}건 있어요.` : "신청을 마쳤다면 아래 순서로 정리해 두세요."}</p>
        <ol class="steps"><li>내 지원에서 해당 공고의 진행 단계를 ‘신청완료’로 바꿔요.</li><li>접수증이나 신청 번호를 캡처해 보관해요.</li><li>공고의 결과 발표일을 확인하고 단계를 ‘결과대기’로 바꿔요.</li><li>추가 서류 요청 문자나 메일을 놓치지 않도록 확인해요.</li><li>결과가 나오면 ‘선정’ 또는 ‘탈락’으로 기록해요. 탈락했다면 비교표의 ‘자주 탈락하는 이유’를 참고해 다음 공고를 준비해요.</li></ol>
        <p><a class="btn small" href="#view-mine">내 지원으로 이동 →</a></p>`;
    }
    out.innerHTML = `<div class="detail">${out.innerHTML}</div>`;
  }

  /* ---------- 도움말: 내 진단 상태 · 검색 · 용어 · 데이터 지우기 ---------- */
  function renderHelpSide() {
    const box = $("#help-status");
    if (!box) return;
    const raw = load(K.profile, null);
    const done = !!raw?.saved;
    const f = favs();
    const c = checksStore();
    const t = today();
    const saved = Object.keys(f).map(findProgram).filter(Boolean);
    const left = saved.reduce((n, p) => n + p.docs.filter((_, i) => !c[p.id]?.[i]).length, 0);
    const near = saved.map((p) => E.deadlineLeft(p, t)).filter((l) => l != null && l >= 0).sort((a, b) => a - b)[0];
    box.innerHTML = `<p class="help-status-line ${done ? "is-done" : ""}">${done ? "맞춤 진단 완료" : "아직 맞춤 진단을 하지 않았어요"}</p>
      <div class="help-progress" role="presentation"><span style="width:${done ? 100 : 0}%"></span></div>
      <ul class="help-stats"><li><b>${saved.length}</b>저장 공고</li><li><b>${left}</b>남은 서류</li><li><b>${near == null ? "-" : dl(near)}</b>다음 마감</li></ul>
      <a class="btn small primary" href="#diagnose">${done ? "진단 다시 보기" : "진단 시작하기"}</a>`;
    $$("#help .help-trigger[aria-expanded='true']").forEach((trigger) => {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      if (["deadline", "after"].includes(trigger.dataset.help)) answerHelp(trigger.dataset.help, panel.querySelector(".help-answer"));
    });
  }

  function initHelpTools() {
    const search = $("#help-search");
    if (!search) return;
    let cat = "all";
    const filter = () => {
      const q = search.value.trim().toLowerCase();
      let any = false;
      $$("#help .help-group").forEach((group) => {
        const catOk = cat === "all" || group.dataset.helpCat === cat || (cat === "me" && group.dataset.helpCat === "guide");
        let visible = 0;
        group.querySelectorAll(".help-find").forEach((item) => {
          const text = (item.textContent + " " + (item.dataset.def || "")).toLowerCase();
          const show = catOk && (!q || text.includes(q));
          item.hidden = !show;
          if (show) visible++;
        });
        group.hidden = !visible;
        if (visible) any = true;
      });
      $("#help-empty").hidden = any;
    };
    search.addEventListener("input", filter);
    $$("[data-help-filter]").forEach((chip) => chip.addEventListener("click", () => {
      cat = chip.dataset.helpFilter;
      $$("[data-help-filter]").forEach((b) => { const on = b === chip; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
      filter();
    }));
    const def = $("#help-term-def");
    $$("#help [data-term]").forEach((term) => term.addEventListener("click", () => {
      const opening = term.getAttribute("aria-expanded") !== "true";
      $$("#help [data-term]").forEach((b) => b.setAttribute("aria-expanded", String(b === term && opening)));
      def.hidden = !opening;
      def.innerHTML = opening ? `<strong>${esc(term.dataset.term)}</strong><p>${esc(term.dataset.def)}</p>` : "";
    }));
    $("#help-clear")?.addEventListener("click", (e) => openClearDataModal(e.currentTarget, () => {
      Object.values(K).forEach((key) => { try { localStorage.removeItem(key); } catch {} });
      location.hash = "#home";
      location.reload();
    }));
    renderHelpSide();
  }

  /* ---------- AI 맞춤 상담 ---------- */
  const AI = { memos: [], busy: false, mode: "live" };
  const aiModeLabel = () => AI.mode === "demo" ? "시연용 공고" : "실제 공고";
  const MEMO_MAX_COUNT = 10;
  const MEMO_MAX_CHARS = 2000;

  const memoChars = () => AI.memos.join("").length;

  function renderMemos() {
    $("#memo-list").innerHTML = AI.memos.map((m, i) => `
      <li class="memo-item">
        <span>${esc(m)}</span>
        <button type="button" class="memo-x" data-memo-del="${i}" aria-label="메모 삭제">✕</button>
      </li>`).join("");
    $("#memo-count").textContent = `메모 ${AI.memos.length}/${MEMO_MAX_COUNT}개 · ${memoChars()}/${MEMO_MAX_CHARS}자`;
  }

  function addMemo() {
    const text = $("#memo-input").value.trim();
    if (!text) return toast("내용을 입력해 주세요");
    if (AI.memos.length >= MEMO_MAX_COUNT) return toast(`메모는 최대 ${MEMO_MAX_COUNT}개까지예요`);
    if (memoChars() + text.length > MEMO_MAX_CHARS) return toast("메모 전체 분량이 너무 길어요");
    AI.memos.push(text);
    store(K.memos, AI.memos);
    $("#memo-input").value = "";
    renderMemos();
    toast("메모를 추가했어요");
  }

  function setBusy(on) {
    const btn = $("#ai-run");
    btn.disabled = on;
    $$("[data-ai-mode]").forEach(button => { button.disabled = on; });
    btn.textContent = on ? "잠시만 기다려 주세요…" : "AI에게 진단 받기";
  }

  function errorMessage(code) {
    if (code === "no_key") return "서버의 팩트챗 설정이 완료되지 않았습니다. 아래는 규칙 기반 안내입니다.";
    if (code === "rate_limited") return "요청이 많아요. 잠시 후 다시 시도해 주세요. 지금은 규칙 기반 안내를 보여드려요.";
    if (code === "model_error") return "AI 응답을 받지 못했어요. 규칙 기반 안내를 보여드려요.";
    return "AI 상담을 사용할 수 없어요. 규칙 기반 안내를 보여드려요.";
  }

  function renderFallback(pr, message) {
    const out = $("#ai-result");
    const t = today();
    const programs = P.filter(p => isDemo(p) === (AI.mode === "demo"));
    const steps = E.answerNextSteps(pr, programs, t);
    const top = E.rank(
      programs.filter((p) => pr.cats.includes(p.category) && E.matchesDiscoveryLocation(p, pr)).map((p) => ({ p, r: E.evaluate(p, pr, t) }))
    ).filter((x) => x.r.phase !== "closed" && x.r.verdict !== "mismatch").slice(0, 3);

    out.hidden = false;
    out.innerHTML = `
      <div class="ai-card fallback">
        <p class="ai-note">${esc(message)}</p>
        <h3>${aiModeLabel()} · 규칙 기반 안내</h3>
        <p>${esc(steps.text)}</p>
        ${steps.steps.length ? `<ol class="steps">${steps.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
        ${top.length ? `<h4>우선 볼 제도</h4><ul class="plain">${top.map((x) =>
          `<li><b>${esc(x.p.name)}</b> · ${esc(x.r.label)}</li>`).join("")}</ul>` : ""}
      </div>`;
  }

  function showAiResult(summary, listHTML, detailFor, heading = "AI 맞춤 상담 결과", reopenLabel = "결과 다시 보기") {
    const out = $("#ai-result");
    const dialog = $("#sf-ai-dialog");
    const title = $("#sf-ai-title");
    const body = $("#sf-ai-body");
    const back = $("#sf-ai-back");
    body.onsubmit = null;
    let returnId;
    let returnScroll = 0;
    function showList(restore = false) {
      title.textContent = heading;
      back.hidden = true;
      body.innerHTML = listHTML;
      if (restore) {
        const previous = Array.from(body.querySelectorAll("[data-ai-detail]")).find(b => b.dataset.aiDetail === returnId);
        (previous || title).focus({preventScroll:true});
      } else title.focus({preventScroll:true});
      body.scrollTop = restore ? returnScroll : 0;
    }
    body.onclick = e => {
      const button = e.target.closest("[data-ai-detail]");
      if (!button || !detailFor) return;
      const details = detailFor(button.dataset.aiDetail);
      if (!details) return;
      returnId = button.dataset.aiDetail;
      returnScroll = body.scrollTop;
      title.textContent = details.title;
      body.innerHTML = details.html;
      back.hidden = false;
      title.focus({preventScroll:true});
      body.scrollTop = 0;
    };
    back.onclick = () => showList(true);
    out.hidden = false;
    out.innerHTML = `<div class="ai-card sf-ai-reopen-card"><span class="ai-badge">${aiModeLabel()}</span>
      <p>${esc(summary)}</p><button type="button" class="btn primary" id="sf-ai-open" aria-haspopup="dialog">${reopenLabel}</button></div>`;
    const open = () => {
      if (!dialog.open) dialog.showModal();
      showList();
    };
    $("#sf-ai-open").onclick = open;
    dialog.onclose = () => $("#sf-ai-open")?.focus({preventScroll:true});
    open();
  }

  function renderAi(data) {
    const byId = new Map((data.candidates || []).map(c => [c.id, c]));
    const a = data.advice;
    const tips = new Map((a.tips || []).map(x => [x.programId, x.text]));
    const nameOf = id => byId.get(id)?.name || findProgram(id)?.name || "지원 공고";
    const notes = (title, values) => values?.length ? `<h4>${title}</h4><ul>${values.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const icon = (d) => `<svg class="sfr-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
    const ICON = {
      ok: icon('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16.5 9"/>'),
      hold: icon('<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 10v4.5M12 17.4v.1"/>'),
      none: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
      cal: icon('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
      doc: icon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
      next: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
      spark: icon('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>')
    };
    const reviewKind = s => !s ? "" : /보류|다름/.test(s) ? "hold" : /미완료/.test(s) ? "none" : /일치/.test(s) ? "ok" : "none";
    const splitName = name => { const m = /^\s*\[([^\]]+)\]\s*(.*)$/.exec(name || ""); return m ? { src: m[1], title: m[2] } : { src: "", title: name || "지원 공고" }; };
    const docItems = text => {
      const parts = String(text || "").split(/(?:^|\s)[○ㅇ◦●•]\s+/).map(s => s.replace(/[,\s]+$/, "").trim()).filter(Boolean);
      return parts.length ? parts : [];
    };
    const docsHTML = text => {
      const items = docItems(text);
      if (!items.length) return `<dd>미확인</dd>`;
      if (items.length === 1) return `<dd>${esc(items[0])}</dd>`;
      const li = s => `<li>${esc(s)}</li>`;
      return `<dd><ul class="sfr-docs">${items.slice(0, 3).map(li).join("")}</ul>${items.length > 3 ? `<details class="sfr-more"><summary>나머지 ${items.length - 3}개 보기</summary><ul class="sfr-docs">${items.slice(3).map(li).join("")}</ul></details>` : ""}</dd>`;
    };
    const detailFor = id => {
      const x = a.priority.find(item => item.programId === id);
      if (!x) return null;
      const rawUrl = byId.get(id)?.url || findProgram(id)?.url;
      let url;
      try { const u = new URL(rawUrl); if (["https:", "http:"].includes(u.protocol)) url = u.href; } catch {}
      const kind = reviewKind(x.reviewStatus);
      const next = x.firstAction || x.nextAction;
      return {title: nameOf(id), kind, html: `
        ${x.reviewStatus ? `<p class="sfr-review is-${kind}">${ICON[kind] || ""}<span><span class="sfr-sr">교차 검토: </span>${esc(x.reviewStatus)}</span></p>` : ""}
        <div class="sfr-next">${ICON.next}<div><span class="sfr-label">먼저 할 일</span><strong>${esc(next || "공식 공고 원문 확인")}</strong></div></div>
        <dl class="sfr-facts">
          <div><dt>${ICON.cal}마감일</dt><dd>${esc(x.deadline || "미확인")}</dd></div>
          <div><dt>${ICON.doc}준비 서류</dt>${docsHTML(x.documents)}</div>
        </dl>
        ${x.pending?.length ? `<div class="sfr-pending"><span class="sfr-label">확인할 조건</span><ul class="sfr-tags">${x.pending.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
        ${tips.has(id) ? `<div class="sfr-tip"><span class="sfr-label">${ICON.spark}AI 조언</span><p>${esc(tips.get(id))}</p><small>AI 조언은 참고용이며 별도로 교차 검증한 문장이 아닙니다.</small></div>` : ''}
        ${AI.mode === "demo" ? '<p class="sfr-note">시연용 공고는 실제로 신청할 수 없어요.</p>' : url ? `<div class="sf-ai-card-footer"><a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">공고 원문 보기 ↗</a></div>` : '<p class="sfr-note">연결할 공식 원문 링크가 제공되지 않았어요.</p>'}
        `};
    };
    const kinds = a.priority.map(x => reviewKind(x.reviewStatus));
    const count = k => kinds.filter(v => v === k).length;
    const stats = a.priority.length ? `<ul class="sfr-stats" aria-label="결과 요약">
        <li><b>${a.priority.length}</b><span>추천 후보</span></li>
        <li class="is-ok"><b>${count("ok")}</b><span>검토 일치</span></li>
        <li class="is-hold"><b>${count("hold")}</b><span>추천 보류</span></li>
        ${count("none") ? `<li class="is-none"><b>${count("none")}</b><span>검토 미완료</span></li>` : ""}
      </ul>` : "";
    const list = `<div class="sfr-head"><span class="sfr-mode">${aiModeLabel()}</span><span class="sfr-model">${esc(data.model || "AI 상담")}</span></div>
      ${AI.mode === "demo" ? '<p class="sfr-note">실제로 신청할 수 없는 가상 공고입니다.</p>' : ''}
      <p class="sfr-summary">${esc(a.summary)}</p>
      ${stats}
      ${a.priority.length ? `<h3 class="sfr-section">추천 후보 및 검토 결과</h3><ol class="sf-ai-cards">${a.priority.map((x, i) => {
        const d = detailFor(x.programId), n = splitName(nameOf(x.programId));
        return `<li class="sfr-card is-${d?.kind || "none"}">
          <div class="sfr-top"><span class="sfr-rank" aria-label="${i + 1}순위">${i + 1}</span>${n.src ? `<span class="sfr-src">${esc(n.src)}</span>` : ""}${x.status || x.reason ? `<span class="sfr-phase">${esc(x.status || x.reason)}</span>` : ""}</div>
          <h4 class="sfr-title">${esc(n.title)}</h4>${d?.html || ""}</li>`;
      }).join("")}</ol>` : ''}
      ${notes("마감 임박", a.urgentDeadlines?.map(x => `${nameOf(x.programId)} — ${x.message}`))}
      ${notes("더 알려주면 좋은 정보", a.missingInfo)}${notes("주의", a.cautions)}
      <p class="sfr-disclaimer">${esc(data.disclaimer || "")}</p>`;
    showAiResult(a.priority.length ? `먼저 확인할 공고 ${a.priority.length}건을 정리했어요.` : "상담 결과를 확인해 주세요.", list);
  }

  $("#ai-example").addEventListener("click", () => {
    const field=$("#memo-input");
    if (!field.value.trim()) field.value="부산에 사는 대학생인데 이번 달 월세가 밀렸어요. 먼저 확인할 지원과 준비할 서류를 알려주세요.";
    field.focus();
  });

  function showAiFollowUp(data, request) {
    const profile = { ...request.profile, ...data.consultationLocation };
    request = { ...request, profile };
    const missingNeed = !profile.need;
    const missingRegion = !profile.region;
    const question = data.advice.missingInfo[0];
    const needs = NEED_CHIPS.map(([value]) => value);
    showAiResult("추가 질문에 답하면 상담을 이어갈 수 있어요.", `
      ${profile.region ? `<p class="sf-follow-location">거주지 반영: <strong>${esc([profile.region, profile.district].filter(Boolean).join(" "))}</strong></p>` : ""}
      <p>${esc(question)}</p>
      <form id="sf-ai-follow" class="sf-ai-follow">
        ${missingNeed ? `<label class="field"><span>필요한 지원 (선택)</span>${selectHTML("sf-follow-need", needs, "", "지원 종류 선택")}</label>` : ""}
        ${missingRegion ? `<label class="field"><span>거주 시·도 (선택)</span>${selectHTML("sf-follow-region", REGION_OPTIONS, "", "시·도 선택")}</label>` : ""}
        <label class="field"><span>추가 답변</span><textarea id="sf-follow-answer" rows="4" maxlength="500" aria-describedby="sf-follow-hint" placeholder="예: 인천 부평구에 살고 있고, 졸업 후 취업 준비 비용이 필요해요."></textarea></label>
        <small id="sf-follow-hint">원래 질문은 유지돼요. 물어본 내용만 추가로 적어 주세요.</small>
        <p id="sf-follow-error" role="status"></p>
        <div class="sf-ai-follow-actions"><button class="btn primary" type="submit">상담 이어가기</button>
        <button class="btn" type="button" id="sf-follow-diagnose">맞춤 자격 진단으로 이동</button></div>
      </form>`, null, "상담을 이어가려면", "추가 질문 다시 보기");
    // Event delegation also works after closing and reopening the dialog.
    const target = $("#sf-ai-body");
    target.onsubmit = event => {
      if (event.target.id !== "sf-ai-follow") return;
      event.preventDefault();
      if (AI.busy) return;
      const need = $("#sf-follow-need")?.value;
      const region = $("#sf-follow-region")?.value;
      const answer = $("#sf-follow-answer").value.trim();
      if (!need && !region && !answer) {
        $("#sf-follow-error").textContent = "항목을 선택하거나 추가 답변을 입력해 주세요.";
        $("#sf-follow-answer").focus();
        return;
      }
      const next = { ...request, profile: { ...profile,
        need: need || profile.need, region: region || profile.region },
        follow: answer ? [...(request.follow || []), answer] : request.follow };
      $("#sf-ai-dialog").close();
      runAi(next);
    };
    target.onclick = event => {
      if (!event.target.closest("#sf-follow-diagnose")) return;
      $("#sf-ai-dialog").close();
      requestAnimationFrame(() => {
        $('.sf-sidebar a[href="#diagnose"]').click();
        $("#wiz-next").focus({preventScroll:true});
        $("#diagnose").scrollIntoView({behavior:"smooth",block:"start"});
      });
    };
  }

  async function runAi(continued) {
    const raw = load(K.profile, null);
    const typed = $("#memo-input").value.trim();
    if (!continued && !raw?.saved && !typed && !AI.memos.length) return toast("상황을 입력하거나 맞춤 진단을 완료해 주세요");
    if (AI.busy) return;

    const pr = buildProfile(continued?.profile || (raw?.saved ? raw : {}));
    const body = continued || {
      dataMode: AI.mode,
      profile: {
        need: raw?.saved ? raw.need : null, status: pr.status, grade: pr.grade, region: pr.region, district: pr.district, age: pr.age,
        household: pr.household, size: raw?.saved ? raw.size : null, income: pr.income, gpa: pr.gpa, employed: pr.employed
      },
      memos: [typed, ...AI.memos].filter(Boolean)
    };

    AI.busy = true;
    setBusy(true);
    const loading = $("#sf-ai-loading");
    $("#ai-result").hidden = true;
    $("#ai-result").replaceChildren();
    loading.showModal();
    try {
      const res = await fetch("/api/advise", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dataMode: body.dataMode, profile: body.profile,
          memos: [body.memos[0], ...(body.follow || []).slice(-2), ...body.memos.slice(1)].filter(Boolean) })
      });
      const data = await res.json().catch(() => ({}));
      loading.close();
      if (res.ok && data.dataMode === AI.mode && data.noPrograms) {
        $("#ai-result").innerHTML = `<p class="ai-note">현재 조회된 ${aiModeLabel()}가 없어요. 다른 종류의 공고를 대신 추천하지 않습니다.</p>`;
      } else if (res.ok && data.dataMode === AI.mode && data.adviceState === "question" && data.advice?.missingInfo?.[0]) {
        showAiFollowUp(data, body);
      } else if (res.ok && data.dataMode === AI.mode) renderAi(data);
      else if (res.ok) renderFallback(pr, "서버의 상담 모드를 확인하지 못해 규칙 기반 안내를 보여드려요.");
      else renderFallback(pr, errorMessage(data.error));
    } catch (e) {
      renderFallback(pr, "AI 서버에 연결하지 못했어요. 터미널에서 npm start로 서버를 실행해 주세요. 지금은 규칙 기반 안내를 보여드려요.");
    } finally {
      if (loading.open) loading.close();
      AI.busy = false;
      setBusy(false);
    }
  }

  async function checkAiStatus() {
    const line = $("#ai-status");
    if (location.protocol === "file:") {
      line.textContent = "로컬 미리보기 · AI 서버 미연결 (규칙 기반 안내)";
      return;
    }
    try {
      const res = await fetch("/api/status");
      const s = await res.json();
      line.textContent = s.aiEnabled
        ? `AI 서버 설정됨 · ${s.model}`
        : "서버는 실행 중이지만 AI 키가 없어요. 규칙 기반 안내만 제공됩니다.";
      line.classList.toggle("ok", !!s.aiEnabled);
    } catch {
      line.textContent = "AI 서버가 꺼져 있어요(파일을 직접 열었거나 서버 미실행). 규칙 기반 안내만 제공됩니다.";
    }
  }

  function initAi() {
    document.body.insertAdjacentHTML("beforeend", `<dialog id="sf-ai-loading" aria-labelledby="sf-ai-loading-title" aria-describedby="sf-ai-loading-note">
      <div class="sf-ai-spinner" aria-hidden="true">${Array.from({length: 8}, (_, i) => `<i style="--step:${i}"></i>`).join("")}</div>
      <h2 id="sf-ai-loading-title">잠시만 기다려 주세요</h2><p id="sf-ai-loading-note">선택한 공고를 바탕으로 상담 결과를 정리하고 있어요.</p>
    </dialog><dialog id="sf-ai-dialog" aria-labelledby="sf-ai-title">
      <header><button type="button" class="btn small" id="sf-ai-back" hidden>‹ 목록으로</button>
      <form method="dialog"><button class="btn small">닫기</button></form></header>
      <h2 id="sf-ai-title" tabindex="-1">AI 맞춤 상담 결과</h2><div id="sf-ai-body"></div>
    </dialog>`);
    $("#sf-ai-loading").addEventListener("cancel", e => e.preventDefault());
    const style = document.createElement("style");
    style.textContent = `#sf-ai-dialog{width:min(1120px,calc(100vw - 32px));max-height:90vh;max-height:90dvh;box-sizing:border-box;padding:18px;border:1px solid #dce5f2;border-radius:20px;color:#17263b;background:#fff;overflow:hidden} #sf-ai-dialog[open]{display:flex;flex-direction:column} #sf-ai-dialog::backdrop{background:#10244388} #sf-ai-dialog header{display:flex;align-items:center;justify-content:space-between;gap:8px} #sf-ai-dialog form{margin:0 0 0 auto} #sf-ai-title{margin:10px 0 8px;font-size:1.3rem;overflow-wrap:anywhere} #sf-ai-body{overflow:auto;min-height:0;overflow-wrap:anywhere} #sf-ai-body p{margin:6px 0 10px} .sf-ai-cards{padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px} .sf-ai-cards > li{min-width:0;display:flex;flex-direction:column;padding:14px;border:1px solid #dce5f2;border-radius:12px;background:#f6f9fd} .sf-ai-facts{display:grid;gap:8px;margin:12px 0} .sf-ai-facts div{display:grid;grid-template-columns:5.2em minmax(0,1fr);gap:8px} .sf-ai-facts dt{font-weight:700} .sf-ai-facts dd{margin:0} .sf-ai-card-footer{margin-top:auto;padding-top:10px;align-self:flex-start} #ai .sf-ai-reopen-card p{margin:6px 0 0} #ai #sf-ai-open{margin-top:12px} #ai #ai-result:not([hidden]){margin-top:14px} #sf-ai-back[hidden]{display:none}`;
    style.textContent += `#sf-ai-loading{width:min(340px,calc(100vw - 32px));box-sizing:border-box;padding:24px 18px;text-align:center;border:1px solid #dce5f2;border-radius:20px;background:#fff;color:#17263b} #sf-ai-loading::backdrop{background:#10244388} #sf-ai-loading h2{font-size:1.25rem;margin:0 0 6px} #sf-ai-loading p{margin:0;color:#465a72;font-size:.9rem} .sf-ai-spinner{width:76px;height:76px;position:relative;margin:0 auto 14px} .sf-ai-spinner i{position:absolute;top:32px;left:32px;width:12px;height:12px;border-radius:50%;background:#1767ad;transform:rotate(calc(var(--step)*45deg)) translateY(-27px);animation:sf-ai-dot 1s linear infinite;animation-delay:calc(var(--step)*-125ms)} @keyframes sf-ai-dot{0%{opacity:1}100%{opacity:.18}} @media(prefers-reduced-motion:reduce){.sf-ai-spinner i{animation:none;opacity:.5}}`;
    style.textContent += `#alert-area .sf-alert-pages{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:4px 0 0;font-size:.875rem} #alert-area .sf-alert-pages .btn{min-height:32px} @media(min-width:721px){.sf-workspace #diagnose,.sf-workspace #ai{align-self:stretch;min-width:0;padding-block:22px} .sf-workspace #diagnose>.panel-head,.sf-workspace #ai>.panel-head{align-items:flex-start;min-height:72px} .sf-workspace #diagnose>.actions{margin-top:16px;padding-top:0}}`;
    style.textContent += `#sf-ai-body .sf-ai-follow{display:grid;gap:12px;margin:12px 0 0} #sf-ai-body .sf-ai-follow :is(select,textarea){width:100%;min-width:0;color:inherit;background:#f6f9fd} .sf-ai-follow-actions{display:flex;gap:8px;flex-wrap:wrap} #reco-wrap .sf-ai-follow-actions{margin-bottom:12px} #sf-follow-error:empty{display:none}`;
    style.textContent += `
@supports (appearance: base-select) and selector(::picker(select)) {
  html:root body select:is(#sf-follow-need,#sf-follow-region):not([multiple]) {
    appearance: base-select;
    background-image: none !important;
    padding-inline-end: 17px !important;
  }
  select:is(#sf-follow-need,#sf-follow-region)::picker-icon {
    content: "";
    inline-size: .42rem;
    block-size: .42rem;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    align-self: center;
    margin-inline-start: auto;
    flex: 0 0 auto;
    rotate: 45deg;
    opacity: .65;
  }
  select:is(#sf-follow-need,#sf-follow-region):open::picker-icon { rotate: 225deg; }
  select:is(#sf-follow-need,#sf-follow-region)::picker(select) {
    appearance: base-select;
    margin-block: 5px;
    padding: 4px;
    max-block-size: min(300px, 55dvh);
    max-inline-size: calc(100vw - 20px);
    overflow: auto;
    border: 1px solid #41444c;
    border-radius: 10px;
    background: #1d1e23;
    color: #f4f4f5;
    box-shadow: 0 10px 26px #0005;
    font: inherit;
  }
  select:is(#sf-follow-need,#sf-follow-region) option {
    gap: 10px;
    padding: 7px 9px;
    border-radius: 6px;
    line-height: 1.4;
  }
  select:is(#sf-follow-need,#sf-follow-region) option:not(:disabled):is(:hover,:focus-visible) { background: #373941; }
  select:is(#sf-follow-need,#sf-follow-region) option:focus-visible { outline: 2px solid #c4b5fd; outline-offset: -2px; }
  select:is(#sf-follow-need,#sf-follow-region) option:disabled { opacity: .55; }
  select:is(#sf-follow-need,#sf-follow-region) option::checkmark { content: "✓"; order: 1; margin-inline-start: auto; }
  @media (prefers-reduced-motion: no-preference) {
    select:is(#sf-follow-need,#sf-follow-region)::picker-icon { transition: rotate 140ms ease; }
    select:is(#sf-follow-need,#sf-follow-region)::picker(select):popover-open { animation: sf-follow-select-in 130ms ease-out; }
    @keyframes sf-follow-select-in { from { opacity: 0; translate: 0 -3px; } to { opacity: 1; translate: 0 0; } }
  }
}
#sf-ai-body .sf-ai-follow textarea{box-sizing:border-box;display:block;min-height:112px;border:1px solid #d3def0;border-radius:12px;padding:12px 14px;font:inherit;line-height:1.55;resize:vertical;background:#f4f7fc}
#sf-ai-body .sf-ai-follow textarea:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
#sf-ai-body .sf-ai-follow textarea::placeholder,#sf-follow-hint{color:#526581}
#sf-ai-body .sf-follow-location{color:#2b5279}
`;
    document.head.append(style);
    $("#ai-status").insertAdjacentHTML("afterend", `<div role="group" aria-label="AI 상담 공고 종류">
      <button type="button" class="btn small on" data-ai-mode="live" aria-pressed="true">실제 공고</button>
      <button type="button" class="btn small" data-ai-mode="demo" aria-pressed="false">시연용 공고</button>
      <p id="ai-mode-note" role="status">실제 공고만 상담에 사용합니다.</p>
    </div>`);
    $("#ai-mode-note").parentElement.addEventListener("click", e => {
      const button = e.target.closest("[data-ai-mode]");
      if (!button || AI.busy || button.dataset.aiMode === AI.mode) return;
      AI.mode = button.dataset.aiMode;
      $$("[data-ai-mode]").forEach(b => {
        const selected = b.dataset.aiMode === AI.mode;
        b.classList.toggle("on", selected);
        b.setAttribute("aria-pressed", String(selected));
      });
      $("#ai-mode-note").textContent = AI.mode === "demo"
        ? "가상 공고만 상담에 사용합니다. 실제로 신청할 수 없어요. 다시 진단을 눌러 주세요."
        : "실제 공고만 상담에 사용합니다. 다시 진단을 눌러 주세요.";
      $("#ai-result").hidden = true;
      $("#ai-result").replaceChildren();
      if ($("#sf-ai-dialog")?.open) $("#sf-ai-dialog").close();
      $("#sf-ai-body").replaceChildren();
    });
    AI.memos = load(K.memos, []);
    renderMemos();
    $("#memo-add").addEventListener("click", addMemo);
    $("#memo-input").addEventListener("input", (e) => {
      const n = e.target.value.length;
      e.target.classList.toggle("over", n > 500);
    });
    $("#memo-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) addMemo();
    });
    $("#memo-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-memo-del]");
      if (!btn) return;
      AI.memos.splice(Number(btn.dataset.memoDel), 1);
      store(K.memos, AI.memos);
      renderMemos();
    });
    $("#ai-run").addEventListener("click", () => runAi());
    $("#reco-ai").addEventListener("click", () => {
      $('.sf-sidebar a[href="#ai"]').click();
      $("#memo-input").focus({preventScroll:true});
      $("#ai").scrollIntoView({behavior:"smooth",block:"start"});
    });
    checkAiStatus();
  }

  /* ---------- 초기화 ---------- */
  function init() {
    for (const selector of ["#reco-list", "#ex-list"]) {
      $(selector).insertAdjacentHTML("beforebegin", '<p><button type="button" class="btn small" data-list-mode></button> <span role="status"></span></p>');
    }
    renderListModes();
    $("#ex-cat").innerHTML = `<option value="all">전체 분야</option>` +
      E.ALL_CATS.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    $("#ex-prov").innerHTML = `<option value="all">전체 기관</option>` +
      PROVIDERS.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");

    const saved = load(K.profile, null);
    if (saved) Object.assign(wiz, saved);
    wiz.step = 0;

    $("#wiz-next").closest(".actions").insertAdjacentHTML("afterend", '<aside id="sf-live-preview" aria-label="예상 지원사업"></aside>');
    const previewStyle = document.createElement("style");
    previewStyle.textContent = `#live[hidden]{display:none} #sf-live-preview{margin-top:16px;padding:14px;border:1px solid #dce8f8;border-radius:14px;background:#f5f9ff;color:#172b46} .sf-preview-head,.sf-preview-counts{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px} .sf-preview-head span,#sf-live-preview p{font-size:.82rem;color:#475c76} #sf-live-preview p{margin:8px 0 0} .sf-preview-counts{margin-top:9px} .sf-preview-counts span{padding:4px 8px;border-radius:8px;background:#e4efff;font-size:.85rem} .sf-preview-counts span+span{background:#fff0d3} #sf-live-preview ol{list-style:none;padding:0;margin:8px 0 0} #sf-live-preview li{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:5px 0;border-top:1px solid #dde8f6;font-size:.85rem;overflow-wrap:anywhere} #sf-live-preview small{white-space:nowrap;color:#475c76}`;
    previewStyle.textContent += `.sf-preview-notice{min-width:0;flex:1}.sf-preview-notice .sf-preview-line{display:block;overflow:hidden;text-overflow:ellipsis;line-height:1.5}.sf-preview-notice .sf-preview-line:empty{display:none} #sf-live-preview .sf-preview-status{flex:0 0 auto} @media(max-width:480px){#sf-live-preview li{flex-wrap:wrap;gap:2px 8px}.sf-preview-notice{flex-basis:100%}}`;
    document.head.append(previewStyle);
    renderWizard();
    if (saved && saved.saved) renderReco();

    const body = $("#wiz-body");
    const onField = (e) => {
      if (e.target.matches('input[type="radio"]')) wiz[e.target.name] = e.target.value;
      else readStepInputs();
      if (e.target.id === "w-region") $("#district-slot").innerHTML = districtHTML();
      updateLive();
    };
    body.addEventListener("input", onField);
    body.addEventListener("change", onField);

    $("#wiz-prev").addEventListener("click", () => {
      readStepInputs();
      wiz.step = Math.max(0, wiz.step - 1);
      renderWizard();
    });

    $("#wiz-next").addEventListener("click", () => {
      readStepInputs();
      if (wiz.step === 0 && !wiz.need) return toast("필요한 지원을 선택해 주세요");
      if (wiz.step === 1 && !wiz.status) return toast("재학 상태를 선택해 주세요");
      if (wiz.step === 2 && !wiz.region) return toast("거주 지역을 선택해 주세요");
      if (wiz.step < STEP_TITLES.length - 1) {
        wiz.step++;
        return renderWizard();
      }
      const { step: _step, ...answers } = wiz;
      pages.reco = pages.ex = 1;
      store(K.profile, { ...answers, saved: true });
      renderAll();
      $("#reco-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
      toast("맞춤 결과를 만들었어요");
    });

    $("#wiz-reset").addEventListener("click", (e) => {
      openResetConfirmModal(e.currentTarget, () => {
        store(K.profile, null);
        Object.assign(wiz, initialWizard());
        pages.reco = 1;
        $("#reco-list").replaceChildren();
        renderWizard();
        renderAll();
        $("#wiz-body input")?.focus();
        toast("진단 입력을 초기화했어요");
      });
    });

    $("#restart").addEventListener("click", () => {
      wiz.step = 0;
      renderWizard();
      $("#diagnose").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#ex-q").addEventListener("input", (e) => { exp.q = e.target.value; pages.ex = 1; renderExplore(); });
    $("#ex-cat").addEventListener("change", (e) => { exp.cat = e.target.value; pages.ex = 1; renderExplore(); });
    $("#ex-prov").addEventListener("change", (e) => { exp.prov = e.target.value; pages.ex = 1; renderExplore(); });
    $("#ex-fit").addEventListener("change", (e) => { exp.fit = e.target.checked; pages.ex = 1; renderExplore(); });

    $("#cal-pages").addEventListener("click", (e) => {
      const button = e.target.closest("[data-cal-page]");
      if (!button || button.disabled) return;
      const delta = button.dataset.calPage;
      cal.page += Number(delta);
      renderCalendar();
      ($(`#cal-pages [data-cal-page="${delta}"]:not(:disabled)`) || $("#cal-pages button:not(:disabled)") || $("#cal-list"))?.focus({preventScroll:true});
    });
    $("#cal-prev").addEventListener("click", () => {
      cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; }
      cal.sel = null; cal.page = 1; renderCalendar(); animateCalendar(-1);
    });
    $("#cal-next").addEventListener("click", () => {
      cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; }
      cal.sel = null; cal.page = 1; renderCalendar(); animateCalendar(1);
    });

    const helpButtons = $$("[data-help]");
    helpButtons.forEach((button) => button.addEventListener("click", () => {
      const opening = button.getAttribute("aria-expanded") !== "true";
      helpButtons.forEach((trigger) => {
        const panel = document.getElementById(trigger.getAttribute("aria-controls"));
        const open = trigger === button && opening;
        if (open) answerHelp(trigger.dataset.help, panel.querySelector(".help-answer"));
        trigger.setAttribute("aria-expanded", String(open));
        panel.inert = !open;
        panel.classList.toggle("is-open", open);
      });
    }));

    $("#reco-list").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); stepRecoCarousel(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepRecoCarousel(1); }
    });

    let dragStartX = null;
    $("#reco-list").addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, summary, input, select")) return;
      dragStartX = e.clientX;
    });
    $("#reco-list").addEventListener("pointerup", (e) => {
      if (dragStartX === null) return;
      const diff = e.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(diff) > 40) stepRecoCarousel(diff < 0 ? 1 : -1);
    });

    window.addEventListener("resize", () => updateRecoCarousel(false), { passive: true });

    document.addEventListener("click", (e) => {
      const t = e.target;
      const hit = (sel) => t.closest(sel);
      let el;
      if (hit("[data-list-mode]")) {
        demoLists = !demoLists;
        pages.reco = pages.ex = 1;
        renderListModes();
        renderReco();
        renderExplore();
        updateLive();
        return;
      }
      if ((el = hit("[data-carousel-dir]"))) {
        stepRecoCarousel(Number(el.dataset.carouselDir));
        return;
      }
      if ((el = hit("[data-carousel-dot]"))) {
        recoCarousel.index = Number(el.dataset.carouselDot);
        updateRecoCarousel(true);
        return;
      }
      if ((el = hit("[data-opening-id]"))) {
        const p = findProgram(el.dataset.openingId);
        if (!p) return;
        const tpl = document.createElement("template");
        const pr = getProfile();
        tpl.innerHTML = cardHTML(p, pr ? E.evaluate(p, pr, today()) : null, 0);
        document.dispatchEvent(new CustomEvent("sf:open-program", {detail: {card: tpl.content.firstElementChild, trigger: el}}));
        return;
      }
      if ((el = hit("[data-alert-page]"))) {
        const delta = Number(el.dataset.alertPage);
        alertPage += delta;
        renderAlerts(delta);
        return;
      }
      if ((el = hit("[data-page-list]"))) {
        const {pageList: key, pageDelta: delta} = el.dataset;
        pages[key] += Number(delta);
        (key === "reco" ? renderReco : renderExplore)();
        const list = $(`#${key}-list`);
        list.focus({preventScroll:true});
        list.scrollIntoView({block:"start",behavior:"instant"});
        return;
      }
      if ((el = hit("[data-fav]"))) return toggleFav(el.dataset.fav);
      if ((el = hit("[data-alert]"))) return toggleAlert(el.dataset.alert);
      if ((el = hit("[data-ics]"))) return downloadIcs(el.dataset.ics);
      if ((el = hit("[data-remove]"))) return removeFav(el.dataset.remove);
      if ((el = hit("[data-ack]"))) return ackChange(el.dataset.ack);
      if ((el = hit("[data-day]"))) {
        cal.sel = cal.sel === el.dataset.day ? null : el.dataset.day;
        cal.page = 1;
        return renderCalendar();
      }
      if ((el = hit("[data-reset]"))) {
        pages.ex = 1; exp.q = ""; exp.cat = "all"; exp.prov = "all"; exp.fit = false;
        $("#ex-q").value = ""; $("#ex-cat").value = "all"; $("#ex-prov").value = "all"; $("#ex-fit").checked = false;
        return renderExplore();
      }
    });

    document.addEventListener("change", (e) => {
      const t = e.target;
      if (t.matches("[data-stage]")) return setStage(t.dataset.stage, t.value);
      if (t.matches("[data-doc]")) return toggleDoc(t.dataset.doc, Number(t.dataset.idx), t.checked);
      if (t.matches("[data-cmp]")) return toggleCompare(t.dataset.cmp, t.checked);
    });

    document.querySelector("#survey-counts")?.closest("section.survey")?.remove();
    renderAll();
    initHelpTools();
    window.addEventListener("hashchange", renderHelpSide);
    initAi();
  }

  document.addEventListener("DOMContentLoaded", init);
})();


(() => {
  const sideToggle = document.getElementById('sf-side-toggle');
  const sideShade = document.getElementById('sf-side-shade');
  const narrow = matchMedia('(max-width:849px)');
  function setSidebar(open) {
    document.body.dataset.sfSidebar = open ? 'open' : 'closed';
    sideToggle.setAttribute('aria-expanded', String(open));
    const label = open ? '사이드바 접기' : '사이드바 펼치기';
    sideToggle.setAttribute('aria-label', label);
    sideToggle.title = label;
    sideShade.hidden = !open;
  }
  sideToggle.addEventListener('click', () => setSidebar(sideToggle.getAttribute('aria-expanded') !== 'true'));
  sideShade.addEventListener('click', () => { setSidebar(false); sideToggle.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && sideToggle.getAttribute('aria-expanded') === 'true') {
      setSidebar(false); sideToggle.focus();
    }
  });
  const views = new Set(['diagnose', 'ai', 'calendar', 'explore', 'mine', 'help']);
  const titles = {diagnose:'맞춤 자격 진단', ai:'AI 맞춤 상담', calendar:'마감 일정', explore:'지원사업 탐색', mine:'내 지원 관리', help:'질문형 도움말'};
  const title = document.title;
  const positions = new Map();
  const entry = () => history.state?.sfEntry;
  let serial = Date.now();
  if (entry() == null) history.replaceState({...history.state, sfEntry: ++serial}, '');
  history.scrollRestoration = 'manual';
  let current = entry(), previous;
  const top = y => window.scrollTo({top:y, behavior:'instant'});
  function route(restore = false, focus = true) {
    const hash = location.hash.slice(1);
    const key = hash.replace(/^view-/, '');
    const view = views.has(key) ? key : 'home';
    document.body.dataset.sfView = view;
    document.title = view === 'home' ? title : `${titles[view]} | Find Support`;
    document.querySelectorAll('[data-view-link]').forEach(link => {
      if (link.dataset.viewLink === view) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if (focus && previous !== view) {
      const target = view === 'home' ? document.querySelector('.hero h1') : document.getElementById(view);
      target?.setAttribute('tabindex','-1');
      target?.focus({preventScroll:true});
    }
    if (restore && positions.has(entry())) top(positions.get(entry()));
    else top(0);
    previous = view;
    current = entry();
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!['#home','#diagnose','#ai','#calendar','#view-explore','#view-mine','#view-help'].includes(link.hash)) return;
    e.preventDefault();
    if (narrow.matches) setSidebar(false);
    positions.set(current, window.scrollY);
    if (location.hash !== link.hash) history.pushState({sfEntry:++serial}, '', link.hash);
    route();
  });
  window.addEventListener('popstate', () => {
    if (entry() === current) return;
    positions.set(current, window.scrollY);
    if (entry() == null) history.replaceState({...history.state, sfEntry:++serial}, '');
    route(true);
  });
  route(false, false);
})();

(() => {
  const notice = document.querySelector('.sf-notice');
  const trigger = notice?.querySelector('summary');
  if (!trigger) return;
  document.addEventListener('pointerdown', e => {
    if (!notice.contains(e.target)) notice.open = false;
  });
  notice.addEventListener('keydown', e => {
    if (e.key === 'Escape' && notice.open) { notice.open = false; trigger.focus(); }
  });
})();

document.getElementById("mine-priority")?.addEventListener("click", event => {
  const button = event.target.closest("[data-mine-focus]");
  if (!button) return;
  const card = [...document.querySelectorAll("[data-mine-card]")].find(el => el.dataset.mineCard === button.dataset.mineFocus);
  if (card?.hidden) { document.getElementById("mine-filter").value = "prepare"; document.getElementById("mine-filter").dispatchEvent(new Event("change")); }
  card?.focus({preventScroll:true});
  card?.scrollIntoView({block:"start"});
});
