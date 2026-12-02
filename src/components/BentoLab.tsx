import { useState, type MouseEvent, type ReactNode } from 'react';
import {
  MapPin,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Compass,
  Heart,
  Shuffle,
  LayoutGrid,
} from 'lucide-react';
import { SITE_PROFILE, KNOWLEDGE_CAPSULES } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { LIFE_SLIDES, LIFE_ESSAYS } from '../data/life';

interface BentoLabProps {
  baseUrl?: string;
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  restRotate?: number;
  restOffsetY?: number;
  scattered?: boolean;
  glowColor?: string;
  prism?: boolean;
}

function FancyTiltCard({
  children,
  className = '',
  restRotate = 0,
  restOffsetY = 0,
  scattered = true,
  glowColor = 'rgba(56, 189, 248, 0.28)',
  prism = false,
}: TiltCardProps) {
  const [hover, setHover] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const activeRotate = scattered ? restRotate : 0;
  const activeY = scattered ? restOffsetY : 0;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setHover(false);
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
      }}
      style={{
        transform: hover
          ? `perspective(1000px) translate3d(0, ${activeY - 8}px, 18px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) rotate(0deg) scale(1.022)`
          : `perspective(1000px) translate3d(0, ${activeY}px, 0) rotate(${activeRotate}deg)`,
        zIndex: hover ? 30 : 1,
        transition: hover
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease'
          : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease',
      }}
      className={`relative will-change-transform ${prism ? 'fancy-prism-ring' : ''} ${className}`}
    >
      {/* Dynamic cursor-following holographic spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-[1]"
        style={{
          opacity: hover ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-[2] h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}

const SCATTER_PRESETS = [
  {
    map: { rot: -1.8, y: -6 },
    identity: { rot: 2.6, y: 18 },
    apps: { rot: -0.9, y: 6 },
    photos: { rot: -2.7, y: 14 },
    essay: { rot: 2.9, y: -12 },
    knowledge: { rot: 1.3, y: 20 },
  },
  {
    map: { rot: 2.1, y: 12 },
    identity: { rot: -2.8, y: -8 },
    apps: { rot: 1.2, y: -4 },
    photos: { rot: 2.4, y: -10 },
    essay: { rot: -2.5, y: 16 },
    knowledge: { rot: -1.6, y: 8 },
  },
  {
    map: { rot: -2.4, y: 8 },
    identity: { rot: 1.9, y: -12 },
    apps: { rot: -1.3, y: 12 },
    photos: { rot: -1.9, y: -8 },
    essay: { rot: 3.2, y: 10 },
    knowledge: { rot: 1.8, y: -10 },
  },
];

export default function BentoLab({ baseUrl = '/' }: BentoLabProps) {
  const resolveUrl = (path: string) => {
    if (/^https?:\/\//i.test(path)) return path;
    const normBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const normPath = path.startsWith('/') ? path.slice(1) : path;
    return `${normBase}${normPath}`;
  };

  // Playful scattered layout toggle & shuffle preset
  const [scattered, setScattered] = useState(true);
  const [presetIdx, setPresetIdx] = useState(0);
  const layout = SCATTER_PRESETS[presetIdx];

  // Interactive App Showcase Cabinet
  const showcaseApps = PROJECTS.slice(0, 6);
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const activeApp = showcaseApps[activeAppIdx];

  // Interactive Persona Flip Card
  const [personaFlipped, setPersonaFlipped] = useState(false);

  // Interactive Photo Slice Mini-Deck
  const [photoIdx, setPhotoIdx] = useState(0);
  const currentPhoto = LIFE_SLIDES[photoIdx];

  // Interactive iOS & C Knowledge Lab
  const [activeCapIdx, setActiveCapIdx] = useState(0);
  const [capSearch, setCapSearch] = useState('');
  const filteredCaps = KNOWLEDGE_CAPSULES.filter(
    (c) =>
      !capSearch.trim() ||
      c.topic.toLowerCase().includes(capSearch.toLowerCase()) ||
      c.question.toLowerCase().includes(capSearch.toLowerCase()) ||
      c.summary.toLowerCase().includes(capSearch.toLowerCase()) ||
      c.tag.toLowerCase().includes(capSearch.toLowerCase())
  );
  const activeCap = filteredCaps[activeCapIdx] || filteredCaps[0] || KNOWLEDGE_CAPSULES[0];

  // Real Geolocation distance to Xi'an
  const [geoState, setGeoState] = useState<'idle' | 'locating' | 'ready' | 'denied'>('idle');
  const [distanceKm, setDistanceKm] = useState<number | null>(null);

  const handleLocate = () => {
    if (geoState === 'locating') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoState('denied');
      return;
    }
    setGeoState('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const toRad = (deg: number) => (deg * Math.PI) / 180;
        const lat1 = 34.1536;
        const lon1 = 108.9016;
        const lat2 = pos.coords.latitude;
        const lon2 = pos.coords.longitude;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        const km = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
        setDistanceKm(km);
        setGeoState('ready');
      },
      () => {
        setGeoState('denied');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <section id="home-lab" className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      {/* Section Header + Playful Scatter Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 reveal">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.22em] text-[var(--accent)]">
            01 · CREATIVE PLAYGROUND
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1.5 text-[var(--text-primary)]">
            悬浮拼贴实验室 · 鼠标滑过触发 3D 流光
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setScattered(true);
              setPresetIdx((i) => (i + 1) % SCATTER_PRESETS.length);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono liquid-glass border border-[var(--accent)]/40 text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>随机换摆法</span>
          </button>
          <button
            type="button"
            onClick={() => setScattered((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-all cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{scattered ? '整齐对齐' : '恢复花哨错落'}</span>
          </button>
        </div>
      </div>

      {/* Asymmetrical Staggered Creative Collage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        {/* LEFT + MIDDLE 8 COLUMNS */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-8 gap-6 sm:gap-7">
          {/* Card 1: Location Map Card (Tilted Radar Deck) */}
          <FancyTiltCard
            restRotate={layout.map.rot}
            restOffsetY={layout.map.y}
            scattered={scattered}
            glowColor="rgba(56, 189, 248, 0.34)"
            className="md:col-span-5 bento-card p-5 overflow-hidden min-h-[235px] group specular-edge"
          >
            {/* Floating Corner Sticker */}
            <span className="absolute -top-0.5 right-4 px-2.5 py-0.5 rounded-b-xl text-[10px] font-mono bg-sky-500/20 text-sky-300 border-x border-b border-sky-400/30">
              LIVE RADAR ✦
            </span>

            {/* Stylized Dark Street Map SVG Background */}
            <svg
              className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
              viewBox="0 0 420 240"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <path d="M0 52 H420 M0 118 H420 M0 186 H420" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
              <path d="M72 0 V240 M176 0 V240 M288 0 V240 M368 0 V240" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
              <path
                d="M-20 198 C95 162, 175 112, 265 92 C325 78, 378 46, 440 24"
                stroke="#38bdf8"
                strokeOpacity="0.55"
                strokeWidth="2.5"
              />
              <path
                d="M112 0 L198 118 L242 240"
                stroke="#f59e0b"
                strokeOpacity="0.4"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <text x="18" y="138" fill="currentColor" fillOpacity="0.32" fontSize="9" fontFamily="monospace">
                CHANG&apos;AN · XI&apos;AN
              </text>
              <text x="275" y="176" fill="currentColor" fillOpacity="0.32" fontSize="9" fontFamily="monospace">
                3G MOBILE LAB
              </text>
            </svg>

            <div className="relative z-10 flex items-center justify-between gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <MapPin className="w-3 h-3 text-sky-400" />
                {SITE_PROFILE.location.coords}
              </span>
              <button
                type="button"
                onClick={handleLocate}
                disabled={geoState === 'locating'}
                title="调用浏览器定位，测算你与西安的直线距离"
                className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {geoState === 'locating'
                  ? '定位中...'
                  : geoState === 'ready'
                    ? '重新测距'
                    : geoState === 'denied'
                      ? '重试定位'
                      : '测算距离'}
              </button>
            </div>

            {/* Center Pulsing Avatar Beacon */}
            <div className="relative z-10 my-4 flex items-center justify-center">
              <div className="relative">
                <span className="absolute -inset-3 rounded-full bg-sky-400/25 animate-pulse-ring"></span>
                <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-sky-400/75 shadow-lg">
                  <img
                    src={resolveUrl(SITE_PROFILE.avatarUrl)}
                    alt={SITE_PROFILE.displayName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  坐标 <span className="text-sky-400 font-semibold">{SITE_PROFILE.location.cityCn}</span>
                  {geoState === 'ready' && distanceKm !== null && (
                    <span className="ml-2 text-xs font-mono text-emerald-400">
                      {distanceKm <= 2 ? '· 与你同城 (<2 km)' : `· 距你约 ${distanceKm.toLocaleString()} km`}
                    </span>
                  )}
                  {geoState === 'denied' && (
                    <span className="ml-2 text-[11px] font-mono text-[var(--text-muted)]">
                      · 未授权位置权限
                    </span>
                  )}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {SITE_PROFILE.identity.grade} · {SITE_PROFILE.identity.lab}
                </p>
              </div>
              <a
                href={resolveUrl('/roadmap')}
                className="shrink-0 text-xs font-mono text-[var(--accent)] hover:underline inline-flex items-center gap-0.5"
              >
                路线 <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </FancyTiltCard>

          {/* Card 2: Playful Tilted Persona Identity Pass */}
          <FancyTiltCard
            restRotate={layout.identity.rot}
            restOffsetY={layout.identity.y}
            scattered={scattered}
            glowColor="rgba(244, 114, 182, 0.34)"
            prism={true}
            className="md:col-span-3 bento-card p-5 min-h-[235px] bg-gradient-to-br from-fuchsia-500/18 via-violet-500/12 to-amber-500/12 specular-edge"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-pink-300">
                {personaFlipped ? 'DEV STATS ✦' : 'PASS · ID 25'}
              </span>
              <button
                type="button"
                onClick={() => setPersonaFlipped((f) => !f)}
                title="翻转名片"
                className="p-1.5 rounded-full bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-transform active:rotate-180 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {!personaFlipped ? (
              <div className="my-3 space-y-2.5">
                <div className="font-serif text-xl font-bold text-[var(--text-primary)] leading-snug">
                  iOS 探索者
                  <span className="block text-xs font-mono font-normal text-amber-300 mt-1">
                    C → OC → UIKit → Swift
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  “{SITE_PROFILE.tagline}”
                </p>
              </div>
            ) : (
              <div className="my-3 grid grid-cols-2 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-[var(--bg-pill)] border border-[var(--border-subtle)]">
                  <div className="font-mono text-lg font-bold text-amber-400">{PROJECTS.length}+</div>
                  <div className="text-[11px] text-[var(--text-muted)]">实战项目</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--bg-pill)] border border-[var(--border-subtle)]">
                  <div className="font-mono text-lg font-bold text-sky-400">40+</div>
                  <div className="text-[11px] text-[var(--text-muted)]">实验室周报</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--bg-pill)] border border-[var(--border-subtle)] col-span-2">
                  <div className="font-mono text-xs font-semibold text-emerald-400">2025.09 起步编程</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">持续输出 C / OC / Python 笔记</div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {SITE_PROFILE.identity.focus.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </FancyTiltCard>

          {/* Card 3: Prism-Rimmed iOS App Showcase Stage */}
          <FancyTiltCard
            restRotate={layout.apps.rot}
            restOffsetY={layout.apps.y}
            scattered={scattered}
            glowColor="rgba(251, 191, 36, 0.28)"
            prism={true}
            className="md:col-span-8 bento-card p-5 sm:p-6 specular-edge"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">完成的 iOS APP 展柜</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  {showcaseApps.length} 款作品
                </span>
              </div>
              <a
                href={resolveUrl('/projects')}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
              >
                全部项目 <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Squircle App Icons Row with staggered bouncy hover */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-5">
              {showcaseApps.map((app, idx) => {
                const isSelected = idx === activeAppIdx;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setActiveAppIdx(idx)}
                    className={`group flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/60 -translate-y-1.5 scale-105 shadow-lg'
                        : 'hover:bg-[var(--bg-pill)] hover:-translate-y-1'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-[15px] bg-gradient-to-br ${app.iconGradient} flex items-center justify-center text-white text-xl font-bold shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
                    >
                      {app.iconSymbol}
                    </div>
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate w-full text-center">
                      {app.shortName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Selected App Preview Strip */}
            <div className="p-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{activeApp.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                    {activeApp.period}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {activeApp.tagline} — {activeApp.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeApp.techStack.slice(0, 5).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/20 dark:bg-white/5 text-[var(--text-muted)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolveUrl(`/projects#${activeApp.id}`)}
                  className="px-4 py-2 rounded-full text-xs font-medium bg-[var(--accent)] text-white hover:brightness-110 transition-all inline-flex items-center gap-1 shadow-md"
                >
                  查看详情 <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </FancyTiltCard>

          {/* Card 4: Polaroid-Style Taped Photo Slice Deck */}
          <FancyTiltCard
            restRotate={layout.photos.rot}
            restOffsetY={layout.photos.y}
            scattered={scattered}
            glowColor="rgba(52, 211, 153, 0.3)"
            className="md:col-span-5 bento-card p-4 pb-5 specular-edge"
          >
            {/* Washi Tape Decoration */}
            <span className="fancy-tape" aria-hidden="true" />

            <div className="flex items-center justify-between mb-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">📷 拍立得切片</span>
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  0{photoIdx + 1} / 0{LIFE_SLIDES.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i - 1 + LIFE_SLIDES.length) % LIFE_SLIDES.length)}
                  className="w-7 h-7 rounded-full bg-[var(--bg-pill)] border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent)] cursor-pointer"
                  aria-label="上一张"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i + 1) % LIFE_SLIDES.length)}
                  className="w-7 h-7 rounded-full bg-[var(--bg-pill)] border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent)] cursor-pointer"
                  aria-label="下一张"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative h-44 rounded-2xl overflow-hidden group border-2 border-white/20 shadow-inner">
              <img
                src={resolveUrl(currentPhoto.image)}
                alt={currentPhoto.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{currentPhoto.title}</div>
                  <div className="text-[11px] text-white/75 truncate">{currentPhoto.subtitle}</div>
                </div>
                <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md">
                  {currentPhoto.date}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 text-xs">
              <span className="font-[var(--font-script)] text-base text-[var(--accent)]">
                Mood · {currentPhoto.mood}
              </span>
              <a
                href={resolveUrl('/life')}
                className="text-[var(--accent)] hover:underline inline-flex items-center gap-0.5"
              >
                浏览生活志 <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </FancyTiltCard>

          {/* Card 5: Tilted Sticky-Note Essay Snippet Card */}
          <FancyTiltCard
            restRotate={layout.essay.rot}
            restOffsetY={layout.essay.y}
            scattered={scattered}
            glowColor="rgba(251, 113, 133, 0.34)"
            className="md:col-span-3 bento-card p-5 bg-gradient-to-br from-rose-500/18 via-amber-500/10 to-violet-500/18 specular-edge"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)]">
                <Heart className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
                随笔便签
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">{LIFE_ESSAYS[0].date}</span>
            </div>

            <blockquote className="my-4 font-serif text-[15px] leading-relaxed text-[var(--text-primary)]">
              “{LIFE_ESSAYS[0].highlight}”
              <span className="block text-xs font-sans text-[var(--text-secondary)] mt-2 line-clamp-3">
                {LIFE_ESSAYS[0].content}
              </span>
            </blockquote>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border-subtle)]">
              <a
                href={resolveUrl('/life/photos')}
                className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              >
                照片墙 →
              </a>
              <a
                href={resolveUrl('/life#essays')}
                className="text-[var(--accent)] hover:underline inline-flex items-center gap-0.5"
              >
                全部随笔 <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </FancyTiltCard>
        </div>

        {/* RIGHT 4 COLUMNS: Prism-Bordered Interactive Knowledge Capsule Pod */}
        <FancyTiltCard
          restRotate={layout.knowledge.rot}
          restOffsetY={layout.knowledge.y}
          scattered={scattered}
          glowColor="rgba(167, 139, 250, 0.34)"
          prism={true}
          className="lg:col-span-4 bento-card p-5 sm:p-6 specular-edge"
        >
          <div>
            {/* Status Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                </span>
                <span className="text-xs font-mono text-emerald-400">iOS &amp; C 知识胶囊舱</span>
              </div>
              <Terminal className="w-4 h-4 text-[var(--accent)]" />
            </div>

            <h3 className="font-serif text-xl font-bold text-[var(--text-primary)] leading-snug">
              拆解 iOS 与底层的每个为什么。
              <span className="block text-sm font-sans font-normal text-[var(--text-secondary)] mt-1">
                沉淀自我的真实源码笔记与踩坑记录。
              </span>
            </h3>

            {/* Quick filter input */}
            <div className="mt-4">
              <input
                type="text"
                value={capSearch}
                onChange={(e) => {
                  setCapSearch(e.target.value);
                  setActiveCapIdx(0);
                }}
                placeholder="筛选知识点：Runtime / 抽屉 / WCDB / 大小端..."
                className="w-full px-3.5 py-2 rounded-xl text-xs bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Topic Chips */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {filteredCaps.map((cap, idx) => {
                const selected = cap.id === activeCap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setActiveCapIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent)] text-white shadow-sm scale-105'
                        : 'bg-[var(--bg-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {cap.topic}
                  </button>
                );
              })}
            </div>

            {/* Active Knowledge Card Body */}
            <div className="mt-4 p-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">{activeCap.question}</span>
                <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                  {activeCap.tag}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeCap.summary}</p>

              <ul className="space-y-1.5">
                {activeCap.keyPoints.map((pt, i) => (
                  <li key={i} className="text-[11.5px] text-[var(--text-secondary)] flex items-start gap-2">
                    <span className="text-[var(--accent)] mt-0.5">▹</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <pre className="p-3 rounded-xl bg-black/55 text-[11px] font-mono text-sky-200 overflow-x-auto leading-relaxed border border-white/10">
                <code>{activeCap.codeSnippet}</code>
              </pre>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <a
              href={resolveUrl(activeCap.noteUrl)}
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" />
              阅读站内详解 →
            </a>
            <a
              href={resolveUrl('/notes')}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-0.5"
            >
              <Compass className="w-3.5 h-3.5" />
              全部笔记
            </a>
          </div>
        </FancyTiltCard>
      </div>
    </section>
  );
}
