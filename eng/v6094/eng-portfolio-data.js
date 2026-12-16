// WEB 프로젝트 3개와 MOBILE 프로젝트 4개를 각각 관리합니다.
// webImage/mobileImage/icon에 실제 이미지 경로를 넣으면 텍스트 미리보기가 대체됩니다.
// WEB 이미지 권장 크기: 475.5 x 297.19px (16:10). MOBILE 이미지는 9:16 비율.

window.PORTFOLIO_WEB_SERVICES = [
  {
    id: "law-project",
    name: "Law Map",
    initials: "LAW",
    href: "/eng/law-project.html",
    type: "AI 법률 안내",
    description: "법적 절차와 예상 기간을 한눈에",
    previewLabel: "내 상황에 맞는 법적 절차와 예상 기간",
    webImage: "./eng/v6094/assets/law-showcase-fit-20261029.jpg",
    icon: ""
  },
  {
    id: "kol-scout",
    name: "KOL Scout",
    initials: "TK",
    href: "/eng/kol-scout.html",
    type: "AI KOL 스카우터",
    description: "일본·대만 KOL 발굴과 협업 운영",
    previewLabel: "KOL 발굴부터 협업 운영까지",
    webImage: "/eng/v6094/case-assets/kol-scout-v3-eng-screen.png",
    previewDemo: "./eng/v6094/assets/scout-demo.html",
    icon: "./eng/v6094/assets/home-kol-icon.webp"
  },
  {
    id: "instagram-card-agent",
    name: "Instagram Card Agent",
    initials: "IG",
    href: "/eng/instagram-card-agent.html",
    type: "AI 콘텐츠 자동화",
    description: "일본어 맛집 카드뉴스 제작",
    previewLabel: "인스타그램 카드뉴스 자동 제작",
    webImage: "./eng/v6094/assets/instagram-card-agent-1.webp",
    demoSlides: [
      "./eng/v6094/assets/instagram-card-agent-slide-1.webp",
      "./eng/v6094/assets/instagram-card-agent-slide-2.webp",
      "./eng/v6094/assets/instagram-card-agent-slide-3.webp"
    ],
    icon: "./eng/v6094/assets/home-instagram-icon.webp"
  }
];

// 모바일 중심 프로젝트. 상세 페이지의 하단 탐색도 이 순서를 따릅니다.
window.PORTFOLIO_MOBILE_SERVICES = [
  {
    id: "kokochizu",
    name: "Kokochizu",
    initials: "K",
    href: "/eng/kokochizu",
    type: "외국인 여행 서비스",
    description: "맛집 지도와 예약 대행",
    previewLabel: "맛집 지도와 예약 대행",
    mobileImage: "./eng/v6094/assets/home-kokochizu-motion.webp",
    icon: "./eng/v6094/assets/kokochizu-logo.png"
  },
  {
    id: "tonament",
    name: "Tonament",
    initials: "T",
    href: "/eng/tonament.html",
    type: "텔레그램 미니앱",
    description: "투표하고 보상받는 게임",
    previewLabel: "투표하고 보상받는 게임",
    mobileImage: "./eng/v6094/assets/home-tonament-preview.webp",
    previewTemplate: "tonament-tap-preview",
    icon: "./eng/v6094/assets/chiklink-logo.webp"
  },
  {
    id: "chiklink",
    name: "ChikLink",
    initials: "C",
    href: "/eng/chiklink.html",
    type: "텔레그램 미니앱",
    description: "친구 초대와 링크 홍보",
    previewLabel: "친구 초대와 링크 홍보",
    mobileImage: "./eng/v6094/assets/home-chiklink-draw-reference.png",
    previewTemplate: "chiklink-draw-preview",
    previewTitle: "ChikLink 알이 흔들리는 DRAW 화면 미리보기",
    icon: "./eng/v6094/assets/tonament-logo.webp"
  },
  {
    id: "ownerbe",
    name: "OwnerBe",
    initials: "O",
    href: "/eng/ownerbe.html",
    type: "콘텐츠 커뮤니티",
    description: "광고 수익을 나누는 곳",
    previewLabel: "광고 수익을 나누는 곳",
    mobileImage: "./eng/v6094/assets/home-ownerbe-preview.webp",
    icon: "./eng/v6094/assets/home-ownerbe-logo.png"
  }
];

// 상세 페이지 공통 하단 탐색. 메인에 표시된 WEB → MOBILE 순서를 따릅니다.
(() => {
  const mounts = document.querySelectorAll('nav[data-project-navigation]');
  if (!mounts.length) return;
  const seen = new Set();
  const projects = [...window.PORTFOLIO_WEB_SERVICES, ...window.PORTFOLIO_MOBILE_SERVICES].filter(project => {
    const key = project.href || project.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const style = document.createElement('style');
  style.textContent = `
    nav[data-project-navigation] {max-width:860px;margin:45px auto 0;border-top:1px solid var(--line);padding-top:23px;position:relative;display:flex;justify-content:space-between;gap:20px;font-size:13px;font-weight:600;}
    nav[data-project-navigation] a {color:#77aaff;text-decoration:none;line-height:1.6;}
    html[data-theme="light"] nav[data-project-navigation] a {color:#145bc5;}
    nav[data-project-navigation] a:hover {text-decoration:underline;text-underline-offset:4px;}
    nav[data-project-navigation] a:focus-visible {outline:2px solid currentColor;outline-offset:5px;}
    nav[data-project-navigation] .project-list-link {margin-left:auto;white-space:nowrap;}
    @media(max-width:560px) {nav[data-project-navigation] {flex-wrap:wrap;font-size:12px;margin-top:34px;}}
  `;
  document.head.append(style);
  mounts.forEach(nav => {
    const index = projects.findIndex(project => project.id === nav.dataset.projectNavigation);
    if (index < 0) return;
    const next = projects[index + 1];
    nav.replaceChildren();
    nav.setAttribute('aria-label', 'Other projects');
    if (next) {
      const link = document.createElement('a');
      link.href = next.href || '/#project-' + next.id;
      link.textContent = next.name + ' ↗';
      if (!next.href) link.setAttribute('aria-label', '프로젝트 목록의 ' + next.name + '로 이동');
      nav.append(link);
    }
    const list = document.createElement('a');
    list.className = 'project-list-link';
    list.href = '/eng';
    list.textContent = 'All projects';
    nav.append(list);
    const copyright = document.createElement('span');
    copyright.className = 'portfolio-copyright';
    copyright.textContent = document.documentElement.lang === 'ko' ? '© 2026 박동호' : '© 2026 Dongho Park';
    nav.append(copyright);
  });
})();

// 활동 기록 비컨: 페이지가 스크립트를 다시 쓰더라도 추적이 유지되도록 함께 불러옵니다.
(() => {
  if (window.__portfolioActivityRequested) return;
  window.__portfolioActivityRequested = true;
  const script = document.createElement('script');
  script.src = '/portfolio-activity.js';
  script.defer = true;
  document.head.append(script);
})();
