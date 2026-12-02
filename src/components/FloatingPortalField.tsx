import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Zap, Pause, Play, Layers, Sparkles } from 'lucide-react';
import { FRIEND_LINKS, LINK_CATEGORIES, type FriendLink } from '../data/links';

type ViewMode = 'rings' | 'atlas';

interface FloatingPortalFieldProps {
  avatarUrl?: string;
}

interface RingTier {
  categoryId: string;
  tierName: string;
  ageLabel: string;
  coreColor: string;
  glowRgb: string;
  rxRatio: number; // ellipse horizontal radius ratio of stage half-width
  ryRatio: number; // ellipse vertical radius ratio of stage half-height
  yOffset: number; // subtle vertical stacking offset (px) like rising soul rings
  speed: number;   // radians per second (sign controls direction)
  tiltDeg: number; // subtle ring slant angle
}

// Douluo-inspired Soul Ring progression: Century Gold -> Millennium Purple -> 10k-Year Abyss Indigo -> 100k-Year Crimson
const SOUL_RINGS: RingTier[] = [
  {
    categoryId: 'my-spaces',
    tierName: '百年魂环',
    ageLabel: '100 YEAR · 金',
    coreColor: '#facc15',
    glowRgb: '250, 204, 21',
    rxRatio: 0.36,
    ryRatio: 0.27,
    yOffset: -28,
    speed: 0.24,
    tiltDeg: -6,
  },
  {
    categoryId: 'apple-ios',
    tierName: '千年魂环',
    ageLabel: '1,000 YEAR · 紫',
    coreColor: '#a855f7',
    glowRgb: '168, 85, 247',
    rxRatio: 0.54,
    ryRatio: 0.42,
    yOffset: -6,
    speed: -0.18,
    tiltDeg: 4,
  },
  {
    categoryId: 'dev-community',
    tierName: '万年魂环',
    ageLabel: '10,000 YEAR · 玄青',
    coreColor: '#38bdf8',
    glowRgb: '56, 189, 248',
    rxRatio: 0.72,
    ryRatio: 0.58,
    yOffset: 16,
    speed: 0.14,
    tiltDeg: -3.5,
  },
  {
    categoryId: 'learning-tools',
    tierName: '十万年神环',
    ageLabel: '100,000 YEAR · 猩红',
    coreColor: '#f43f5e',
    glowRgb: '244, 63, 94',
    rxRatio: 0.89,
    ryRatio: 0.74,
    yOffset: 34,
    speed: -0.11,
    tiltDeg: 2.5,
  },
];

export default function FloatingPortalField({
  avatarUrl = '/images/avatar.jpg',
}: FloatingPortalFieldProps) {
  const [mode, setMode] = useState<ViewMode>('rings');
  const [activeCat, setActiveCat] = useState<string>('all');
  const [paused, setPaused] = useState(false);
  const [boosted, setBoosted] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedLink, setSelectedLink] = useState<FriendLink>(FRIEND_LINKS[0]);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const shockwavesRef = useRef<{ ringIdx: number; radius: number; alpha: number; rgb: string }[]>([]);
  const pausedRef = useRef(paused);
  const boostedRef = useRef(boosted);
  const hoveredRef = useRef<string | null>(hoveredId);
  const activeCatRef = useRef(activeCat);

  pausedRef.current = paused;
  boostedRef.current = boosted;
  hoveredRef.current = hoveredId;
  activeCatRef.current = activeCat;

  const ringOf = (catId: string) =>
    SOUL_RINGS.find((r) => r.categoryId === catId) || SOUL_RINGS[0];

  const catOf = (catId: string) =>
    LINK_CATEGORIES.find((c) => c.id === catId) || LINK_CATEGORIES[0];

  // Assign each link an evenly spaced starting angle on its category's Soul Ring
  const nodeConfigs = useMemo(() => {
    const groups: Record<string, FriendLink[]> = {};
    for (const l of FRIEND_LINKS) {
      if (!groups[l.category]) groups[l.category] = [];
      groups[l.category].push(l);
    }
    return FRIEND_LINKS.map((link) => {
      const ringIdx = Math.max(
        0,
        SOUL_RINGS.findIndex((r) => r.categoryId === link.category)
      );
      const list = groups[link.category] || [link];
      const posIdx = list.findIndex((x) => x.id === link.id);
      const baseAngle = (posIdx / list.length) * Math.PI * 2 + ringIdx * 0.9;
      return {
        link,
        ringIdx,
        ring: SOUL_RINGS[ringIdx],
        baseAngle,
      };
    });
  }, []);

  // Trigger dramatic Douluo Soul Ring Resonance Pulse!
  const triggerResonance = (focusCategory = 'all') => {
    const targets =
      focusCategory === 'all'
        ? SOUL_RINGS.map((r, i) => ({ r, i }))
        : SOUL_RINGS.map((r, i) => ({ r, i })).filter((x) => x.r.categoryId === focusCategory);

    targets.forEach(({ r, i }, delayIdx) => {
      setTimeout(() => {
        shockwavesRef.current.push({
          ringIdx: i,
          radius: 0.72,
          alpha: 0.95,
          rgb: r.glowRgb,
        });
      }, delayIdx * 120);
    });
  };

  // 60fps Soul Ring Energy Canvas + 3D Orbital Portal Nodes
  useEffect(() => {
    if (mode !== 'rings') return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let simTime = 0;
    let lastTs = performance.now();
    let rafId = 0;

    // Ambient floating soul-power embers rising around the rings
    const sparks = Array.from({ length: 46 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      ringIdx: i % SOUL_RINGS.length,
      yDrift: Math.random() * 140,
      speed: 0.35 + Math.random() * 0.6,
      r: 1.1 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width);
      height = Math.max(460, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawRingEnergy = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      tiltRad: number,
      ring: RingTier,
      ringIdx: number,
      t: number,
      focused: boolean,
      dimmed: boolean
    ) => {
      const alphaScale = dimmed ? 0.22 : focused ? 1.15 : 0.88;
      const pulse = 0.85 + 0.15 * Math.sin(t * 2.2 + ringIdx * 1.3);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltRad);

      // 1. Wide Outer Soul Aura Band
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ring.glowRgb}, ${(0.14 * alphaScale * pulse).toFixed(3)})`;
      ctx.lineWidth = focused ? 18 : 13;
      ctx.stroke();

      // 2. Mid Luminous Halo
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ring.glowRgb}, ${(0.42 * alphaScale * pulse).toFixed(3)})`;
      ctx.lineWidth = focused ? 6 : 4.2;
      ctx.stroke();

      // 3. Razor-Sharp Bright Inner Soul Core (signature Douluo white-hot center ring)
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 * alphaScale).toFixed(3)})`;
      ctx.lineWidth = focused ? 1.9 : 1.35;
      ctx.stroke();

      // 4. Secondary Ancient Rune Dashed Ring just inside the main soul ring
      ctx.save();
      ctx.setLineDash([4, 10, 12, 8]);
      ctx.lineDashOffset = -t * ring.speed * 110;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.96, ry * 0.95, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ring.glowRgb}, ${(0.48 * alphaScale).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // 5. Flowing Blazing Energy Arcs chasing around the soul ring
      for (let arc = 0; arc < 2; arc++) {
        const startAng = t * ring.speed * 2.1 + arc * Math.PI + ringIdx;
        const endAng = startAng + 0.65;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, startAng, endAng);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * alphaScale).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 6. Extra twin-flame contour for the 100,000-Year Crimson God Ring!
      if (ringIdx === 3) {
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.028, ry * 1.032, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 146, 60, ${(0.34 * alphaScale * pulse).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!prefersReduced && !pausedRef.current) {
        const hoverSlow = hoveredRef.current ? 0.16 : 1.0;
        const boostMult = boostedRef.current ? 2.4 : 1.0;
        simTime += dt * hoverSlow * boostMult;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;
      const halfW = Math.min(width * 0.47, 500);
      const halfH = Math.min(height * 0.41, 215);

      // Subtle vertical spiritual pillar rising through the center core
      const pillarGrad = ctx.createLinearGradient(cx, cy - halfH * 1.25, cx, cy + halfH * 1.15);
      pillarGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      pillarGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.11)');
      pillarGrad.addColorStop(0.75, 'rgba(244, 63, 94, 0.08)');
      pillarGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = pillarGrad;
      ctx.fillRect(cx - 46, 0, 92, height);

      // Draw all 4 glowing Soul Rings (back-to-front outer-to-inner energy aura)
      SOUL_RINGS.forEach((ring, idx) => {
        const levitate = Math.sin(simTime * 1.35 + idx * 1.1) * 6;
        const rx = halfW * ring.rxRatio;
        const ry = halfH * ring.ryRatio;
        const rcy = cy + ring.yOffset + levitate;
        const tiltRad = (ring.tiltDeg * Math.PI) / 180;
        const focused = activeCatRef.current === ring.categoryId;
        const dimmed = activeCatRef.current !== 'all' && !focused;

        drawRingEnergy(cx, rcy, rx, ry, tiltRad, ring, idx, simTime, focused, dimmed);
      });

      // Draw Expanding Resonance Shockwaves
      for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
        const sw = shockwavesRef.current[i];
        const ring = SOUL_RINGS[sw.ringIdx];
        sw.radius += dt * 1.25;
        sw.alpha *= 0.93;
        if (sw.alpha < 0.02) {
          shockwavesRef.current.splice(i, 1);
          continue;
        }
        const rx = halfW * ring.rxRatio * sw.radius;
        const ry = halfH * ring.ryRatio * sw.radius;
        ctx.save();
        ctx.translate(cx, cy + ring.yOffset);
        ctx.rotate((ring.tiltDeg * Math.PI) / 180);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sw.rgb}, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 4 * sw.alpha + 1;
        ctx.stroke();
        ctx.restore();
      }

      // Draw Rising Soul Sparks orbiting the rings
      for (const sp of sparks) {
        const ring = SOUL_RINGS[sp.ringIdx];
        if (!prefersReduced && !pausedRef.current) {
          sp.angle += dt * ring.speed * 1.6;
          sp.yDrift += dt * 22 * sp.speed;
          if (sp.yDrift > 150) sp.yDrift = 0;
        }
        const rx = halfW * ring.rxRatio;
        const ry = halfH * ring.ryRatio;
        const tiltRad = (ring.tiltDeg * Math.PI) / 180;
        const lx = Math.cos(sp.angle) * rx;
        const ly = Math.sin(sp.angle) * ry;
        const px = cx + lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
        const py = cy + ring.yOffset + lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad) - sp.yDrift * 0.45;
        const fade = Math.sin((sp.yDrift / 150) * Math.PI) * 0.75;

        ctx.beginPath();
        ctx.arc(px, py, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ring.glowRgb}, ${fade.toFixed(3)})`;
        ctx.fill();
      }

      // Position all 14 Portal Nodes along their 3D inclined Soul Ring ellipses
      for (const cfg of nodeConfigs) {
        const el = nodeRefs.current[cfg.link.id];
        if (!el) continue;

        const { ring, ringIdx, baseAngle } = cfg;
        const levitate = Math.sin(simTime * 1.35 + ringIdx * 1.1) * 6;
        const rx = halfW * ring.rxRatio;
        const ry = halfH * ring.ryRatio;
        const rcy = cy + ring.yOffset + levitate;
        const tiltRad = (ring.tiltDeg * Math.PI) / 180;

        const angle = baseAngle + simTime * ring.speed;
        const lx = Math.cos(angle) * rx;
        const ly = Math.sin(angle) * ry;

        const x = cx + lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
        const y = rcy + lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad);

        // Depth factor: sin(angle) > 0 is front of center core, < 0 is behind center core
        const depth = (Math.sin(angle) + 1) * 0.5; // 0 (back) .. 1 (front)
        const isHovered = hoveredRef.current === cfg.link.id;
        const isDimmed = activeCatRef.current !== 'all' && activeCatRef.current !== cfg.link.category;

        const scale = isHovered ? 1.18 : 0.78 + depth * 0.3;
        const opacity = isDimmed ? 0.16 : isHovered ? 1 : 0.56 + depth * 0.44;
        const zIndex = isHovered ? 50 : Math.round(10 + depth * 28);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, nodeConfigs]);

  const activeRing = ringOf(selectedLink.category);
  const activeCategory = catOf(selectedLink.category);

  return (
    <div className="space-y-6">
      {/* Control Bar: Soul Ring Filter Pills + Resonance Trigger + Mode Switch */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
        {/* Soul Ring Tier Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveCat('all');
              triggerResonance('all');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              activeCat === 'all'
                ? 'bg-[var(--accent)] text-white shadow-md'
                : 'liquid-glass text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            全部四环 ({FRIEND_LINKS.length})
          </button>

          {SOUL_RINGS.map((ring) => {
            const cat = catOf(ring.categoryId);
            const active = activeCat === ring.categoryId;
            return (
              <button
                key={ring.categoryId}
                type="button"
                onClick={() => {
                  const next = active ? 'all' : ring.categoryId;
                  setActiveCat(next);
                  triggerResonance(next);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'text-white shadow-lg scale-105'
                    : 'liquid-glass text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: ring.coreColor,
                        boxShadow: `0 0 18px rgba(${ring.glowRgb}, 0.55)`,
                        color: ring.categoryId === 'my-spaces' ? '#090c13' : '#fff',
                      }
                    : undefined
                }
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: active ? 'currentColor' : ring.coreColor,
                    boxShadow: `0 0 8px ${ring.coreColor}`,
                  }}
                />
                <span>{ring.tierName}</span>
                <span className="hidden sm:inline opacity-75">· {cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Soul Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'rings' && (
            <>
              <button
                type="button"
                onClick={() => {
                  triggerResonance(activeCat);
                  setBoosted(true);
                  setTimeout(() => setBoosted(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r from-amber-500 via-fuchsia-500 to-rose-500 text-white shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>魂环震荡</span>
              </button>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono liquid-glass text-[var(--text-secondary)] hover:text-[var(--accent)] transition-all cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{paused ? '运转' : '静滞'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'rings' ? 'atlas' : 'rings'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium liquid-glass border border-[var(--accent)]/40 text-[var(--text-primary)] hover:border-[var(--accent)] transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{mode === 'rings' ? '切换图鉴视图' : '返回魂环阵'}</span>
          </button>
        </div>
      </div>

      {/* MODE 1: DOULUO 3D SOUL RING ORBITAL ARRAY */}
      {mode === 'rings' ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div
            ref={stageRef}
            className="relative w-full h-[520px] sm:h-[580px] rounded-[32px] overflow-hidden liquid-glass border border-white/15 shadow-2xl"
          >
            {/* Subtle Radial Energy Backdrop */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 68% 54% at 50% 52%, rgba(168, 85, 247, 0.14), rgba(244, 63, 94, 0.06) 45%, rgba(2, 6, 23, 0.42) 100%)',
              }}
            />

            {/* 60fps Glowing Soul Rings Canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

            {/* Central Spirit Core (Your Avatar suspended inside the 4 Soul Rings) */}
            <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-[24] flex flex-col items-center pointer-events-none select-none">
              <div className="relative p-1.5 rounded-full fancy-prism-ring shadow-[0_0_45px_rgba(168,85,247,0.45)]">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden ring-2 ring-white/50">
                  <img
                    src={avatarUrl}
                    alt="lose_sea"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="mt-2 px-3 py-0.5 rounded-full text-[10px] font-mono tracking-widest uppercase bg-black/55 text-amber-200 border border-amber-400/40 backdrop-blur-md">
                LOSE_SEA · 四环魂阵
              </span>
            </div>

            {/* 14 Orbiting Soul-Core Site Portals */}
            {nodeConfigs.map(({ link, ring }) => {
              const isSelected = selectedLink.id === link.id;
              return (
                <a
                  key={link.id}
                  ref={(el) => {
                    nodeRefs.current[link.id] = el;
                  }}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => {
                    setHoveredId(link.id);
                    setSelectedLink(link);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => {
                    setHoveredId(link.id);
                    setSelectedLink(link);
                  }}
                  onBlur={() => setHoveredId(null)}
                  className="group absolute left-0 top-0 will-change-transform inline-flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md transition-[box-shadow,border-color] duration-200"
                  style={{
                    backgroundColor: 'rgba(10, 14, 28, 0.76)',
                    border: `1.5px solid ${isSelected ? '#ffffff' : `${ring.coreColor}cc`}`,
                    boxShadow: isSelected
                      ? `0 0 24px rgba(${ring.glowRgb}, 0.85), inset 0 0 12px rgba(${ring.glowRgb}, 0.35)`
                      : `0 0 14px rgba(${ring.glowRgb}, 0.45)`,
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0"
                    style={{
                      backgroundColor: ring.coreColor,
                      color: ring.categoryId === 'my-spaces' ? '#090c13' : '#ffffff',
                      boxShadow: `0 0 10px rgba(${ring.glowRgb}, 0.8)`,
                    }}
                  >
                    {link.badge}
                  </span>
                  <span className="text-xs font-medium text-white whitespace-nowrap max-w-[125px] truncate">
                    {link.name}
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-white/70 group-hover:text-white shrink-0" />
                </a>
              );
            })}

            {/* Corner Ring Legend */}
            <div className="hidden sm:flex flex-col gap-1 absolute top-4 left-5 z-30 text-[10.5px] font-mono text-white/75 pointer-events-none select-none">
              {SOUL_RINGS.map((r) => (
                <div key={r.categoryId} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: r.coreColor, boxShadow: `0 0 8px ${r.coreColor}` }}
                  />
                  <span>{r.tierName}</span>
                  <span className="opacity-55">({r.ageLabel})</span>
                </div>
              ))}
            </div>

            <div className="absolute bottom-3.5 right-5 z-30 text-[10.5px] font-mono text-white/55 pointer-events-none select-none">
              悬停节点自动减速 · 点击直接空间传送
            </div>
          </div>

          {/* Focused Selected Portal Inscription Bar */}
          <div
            className="bento-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 specular-edge transition-all"
            style={{
              borderColor: `${activeRing.coreColor}55`,
              boxShadow: `0 12px 36px -18px rgba(${activeRing.glowRgb}, 0.45)`,
            }}
          >
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-mono font-bold shrink-0 shadow-lg"
                style={{
                  backgroundColor: activeRing.coreColor,
                  color: activeRing.categoryId === 'my-spaces' ? '#090c13' : '#ffffff',
                  boxShadow: `0 0 20px rgba(${activeRing.glowRgb}, 0.55)`,
                }}
              >
                {selectedLink.badge}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] truncate">
                    {selectedLink.name}
                  </h3>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
                    style={{
                      backgroundColor: `rgba(${activeRing.glowRgb}, 0.18)`,
                      color: activeRing.coreColor,
                    }}
                  >
                    {activeRing.tierName} · {activeCategory.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--bg-pill)] text-[var(--text-muted)]">
                    {selectedLink.tag}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedLink.desc}
                </p>
              </div>
            </div>

            <a
              href={selectedLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium shrink-0 transition-all hover:brightness-110 shadow-lg"
              style={{
                backgroundColor: activeRing.coreColor,
                color: activeRing.categoryId === 'my-spaces' ? '#090c13' : '#ffffff',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>立即传送</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      ) : (
        /* MODE 2: GROUPED SOUL RING ATLAS VIEW */
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          {SOUL_RINGS.filter((r) => activeCat === 'all' || r.categoryId === activeCat).map((ring) => {
            const cat = catOf(ring.categoryId);
            const links = FRIEND_LINKS.filter((l) => l.category === ring.categoryId);
            return (
              <div key={ring.categoryId} className="bento-card p-6 space-y-4 specular-edge">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: ring.coreColor,
                        boxShadow: `0 0 12px ${ring.coreColor}`,
                      }}
                    />
                    <h3 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                      {ring.tierName} · {cat.name}
                    </h3>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {ring.ageLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{cat.description}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-subtle)] hover:-translate-y-1 transition-all flex items-start gap-3"
                      style={{ borderColor: `rgba(${ring.glowRgb}, 0.28)` }}
                    >
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-mono font-bold shrink-0"
                        style={{
                          backgroundColor: ring.coreColor,
                          color: ring.categoryId === 'my-spaces' ? '#090c13' : '#ffffff',
                        }}
                      >
                        {link.badge}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                            {link.name}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0" />
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                          {link.desc}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
