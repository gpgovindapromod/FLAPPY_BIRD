import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ACCESSORIES,
  ACHIEVEMENTS,
  BIRDS,
  BODY_COLORS,
  DEFAULT_CUSTOM,
  MISSIONS,
  SCARF_COLORS,
  WING_COLORS,
  WORLDS,
  calculateRunCoins,
  defaultProgress,
  getBirdCustom,
  getBirdDef,
  getLoadout,
  getWorldDef,
  loadProgress,
  readStorage,
  saveProgress,
  setBirdCustom,
  writeStorage,
  type BirdCustom,
  type BirdId,
  type PlayerProgress,
  type WorldId,
} from './catalog';
import {
  FLAP_VELOCITY,
  H,
  HIT_STOP_DURATION,
  OVER_COOLDOWN,
  SHAKE_DURATION,
  W,
  draw,
  drawBirdPreview,
  drawWorldPreview,
  fresh,
  spawnFlapFeathers,
  step,
  stepDying,
  type Mode,
} from './game';
import './style.css';

type HubTab = 'home' | 'birds' | 'worlds' | 'customise' | 'achievements' | 'settings';

function BirdPreview({
  birdId,
  custom,
  size = 68,
}: {
  birdId: BirdId;
  custom: BirdCustom;
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(size * dpr);
    el.height = Math.round(size * dpr);
    let frame = 0;
    const start = performance.now();
    const render = (now: number) => {
      const elapsed = (now - start) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBirdPreview(ctx, size, size, birdId, custom, elapsed);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [birdId, custom, size]);

  return (
    <canvas
      ref={ref}
      className="preview-bird"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

function WorldPreview({ worldId }: { worldId: WorldId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const w = 132, h = 76;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWorldPreview(ctx, w, h, worldId, 1.2);
  }, [worldId]);

  return <canvas ref={ref} className="preview-world" aria-hidden="true" />;
}

function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(fresh());
  const mode = useRef<Mode>('home');
  const [screen, setScreen] = useState<Mode>('home');
  const [tab, setTab] = useState<HubTab>('home');
  const [score, setScore] = useState(0);
  const [lastCoins, setLastCoins] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef(progress);
  const [draftCustom, setDraftCustom] = useState<BirdCustom>(() => progress.custom);
  const [confirmReset, setConfirmReset] = useState(false);
  const [muted, setMuted] = useState(() => readStorage('fv-muted') === 'true');
  const muteRef = useRef(muted);
  const audio = useRef<AudioContext | null>(null);
  const countdownRef = useRef(3);

  const updateProgress = useCallback((next: PlayerProgress) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const change = useCallback((m: Mode) => {
    if (mode.current === m) return;
    mode.current = m;
    setScreen(m);
  }, []);

  const sound = useCallback((kind: 'flap' | 'score' | 'hit' | 'over') => {
    if (muteRef.current) return;
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext());
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      const t = ctx.currentTime;

      const tone = (
        type: OscillatorType,
        startFreq: number,
        endFreq: number,
        startAt: number,
        duration: number,
        peak: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, startAt);
        osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + duration);
        gain.gain.setValueAtTime(0.001, startAt);
        gain.gain.linearRampToValueAtTime(peak, startAt + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + duration + 0.02);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      };

      if (kind === 'flap') {
        tone('triangle', 380, 560, t, 0.09, 0.06);
      } else if (kind === 'score') {
        tone('sine', 660, 660, t, 0.07, 0.06);
        tone('sine', 880, 920, t + 0.06, 0.12, 0.06);
      } else if (kind === 'hit') {
        tone('sawtooth', 170, 55, t, 0.16, 0.08);
      } else {
        tone('triangle', 330, 260, t, 0.14, 0.06);
        tone('triangle', 220, 150, t + 0.12, 0.22, 0.06);
      }
    } catch { /* audio is optional */ }
  }, []);

  const start = useCallback(() => {
    if (mode.current === 'ready' || mode.current === 'dying') return;
    if (mode.current === 'over' && game.current.overCooldown > 0) return;
    game.current = fresh();
    setScore(0);
    countdownRef.current = 3;
    setCountdown(3);
    change('ready');
  }, [change]);

  const flap = useCallback(() => {
    if (mode.current === 'playing') {
      game.current.velocity = FLAP_VELOCITY;
      spawnFlapFeathers(game.current);
      sound('flap');
    }
  }, [sound]);

  const pause = useCallback(() => {
    if (mode.current === 'playing') change('paused');
  }, [change]);

  const togglePause = useCallback(() => {
    if (mode.current === 'playing') change('paused');
    else if (mode.current === 'paused') change('playing');
  }, [change]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (e.repeat) return;
        togglePause();
        return;
      }
      if (e.code !== 'Space' || e.repeat || (e.target instanceof HTMLElement && e.target.closest('button'))) return;
      if (mode.current === 'home' && tab !== 'home') return;
      e.preventDefault();
      if (mode.current === 'playing') flap();
      else if (mode.current === 'home' || mode.current === 'over') start();
    };
    const visibility = () => { if (document.hidden) pause(); };
    window.addEventListener('keydown', key);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [flap, pause, start, tab, togglePause]);

  useEffect(() => {
    const el = canvas.current!;
    const c = el.getContext('2d')!;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const width = el.getBoundingClientRect().width;
      el.width = Math.round(width * dpr);
      el.height = Math.round((width * H) / W * dpr);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    let frame = 0, last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const g = game.current;

      if (mode.current === 'home') {
        g.elapsed += dt;
        g.groundOffset = (g.groundOffset + 35 * dt) % 24;
      } else if (mode.current === 'ready') {
        g.elapsed += dt;
        g.groundOffset = (g.groundOffset + 45 * dt) % 24;
        g.readyTime = Math.max(0, g.readyTime - dt);
        const nextCount = Math.max(1, Math.ceil(g.readyTime / 0.5));
        if (nextCount !== countdownRef.current) {
          countdownRef.current = nextCount;
          setCountdown(nextCount);
        }
        if (g.readyTime <= 0) {
          g.velocity = FLAP_VELOCITY * 0.78;
          change('playing');
          sound('flap');
        }
      } else if (mode.current === 'playing') {
        let remaining = dt;
        while (remaining > 0 && mode.current === 'playing') {
          const delta = Math.min(remaining, 1 / 120);
          remaining -= delta;
          const result = step(g, delta);
          if (result.hit) {
            sound('hit');
            g.hitStop = HIT_STOP_DURATION;
            g.shake = SHAKE_DURATION;
            g.deathTime = 0;
            g.velocity = Math.min(g.velocity, -140);
            change('dying');

            const prev = progressRef.current;
            const earned = calculateRunCoins(g.score);
            setLastCoins(earned);
            const next: PlayerProgress = {
              ...prev,
              bestScore: Math.max(prev.bestScore, g.score),
              gamesPlayed: prev.gamesPlayed + 1,
              totalScore: prev.totalScore + g.score,
              coins: prev.coins + earned,
              birdsPlayed: prev.birdsPlayed.includes(prev.equippedBird)
                ? prev.birdsPlayed
                : [...prev.birdsPlayed, prev.equippedBird],
              worldsPlayed: prev.worldsPlayed.includes(prev.selectedWorld)
                ? prev.worldsPlayed
                : [...prev.worldsPlayed, prev.selectedWorld],
            };
            updateProgress(next);
          } else if (result.scored) {
            setScore(g.score);
            sound('score');
          }
        }
      } else if (mode.current === 'dying') {
        const done = stepDying(g, dt);
        if (done) {
          g.overCooldown = OVER_COOLDOWN;
          change('over');
          sound('over');
        }
      } else if (mode.current === 'over') {
        if (g.overCooldown > 0) g.overCooldown = Math.max(0, g.overCooldown - dt);
      }

      c.setTransform(el.width / W, 0, 0, el.height / H, 0, 0);
      draw(c, g, mode.current, getLoadout(progressRef.current));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [change, sound, updateProgress]);

  const home = () => {
    game.current = fresh();
    setScore(0);
    setTab('home');
    setConfirmReset(false);
    change('home');
  };

  const toggleMute = () => {
    const v = !muteRef.current;
    muteRef.current = v;
    setMuted(v);
    writeStorage('fv-muted', String(v));
  };

  const equipBird = (birdId: BirdId) => {
    const def = getBirdDef(birdId);
    if (!def.isUnlocked(progress)) return;
    const nextCustom = getBirdCustom(progress, birdId);
    updateProgress({ ...progress, equippedBird: birdId, custom: nextCustom });
    setDraftCustom(nextCustom);
  };

  const selectWorld = (worldId: WorldId) => {
    const def = getWorldDef(worldId);
    if (!def.isUnlocked(progress)) return;
    updateProgress({ ...progress, selectedWorld: worldId });
  };

  const openCustomise = () => {
    setDraftCustom(getBirdCustom(progress, progress.equippedBird));
    setTab('customise');
  };

  const applyCustom = () => {
    updateProgress(setBirdCustom(progress, progress.equippedBird, draftCustom));
  };

  const resetCustom = () => {
    const cleared = { ...DEFAULT_CUSTOM };
    setDraftCustom(cleared);
    updateProgress(setBirdCustom(progress, progress.equippedBird, cleared));
  };

  const resetAllProgress = () => {
    const freshProg = defaultProgress(0);
    updateProgress(freshProg);
    setDraftCustom({ ...DEFAULT_CUSTOM });
    setLastCoins(0);
    setConfirmReset(false);
  };

  const claimMission = (id: string) => {
    const m = MISSIONS.find(item => item.id === id);
    if (!m || progress.claimedMissions.includes(id)) return;
    const pr = m.progress(progress);
    if (pr.current < pr.target) return;
    updateProgress({
      ...progress,
      coins: progress.coins + m.reward,
      claimedMissions: [...progress.claimedMissions, id],
    });
  };

  const claimAchievement = (id: string) => {
    const a = ACHIEVEMENTS.find(item => item.id === id);
    if (!a || progress.claimedAchievements.includes(id)) return;
    const pr = a.progress(progress);
    if (pr.current < pr.target) return;
    updateProgress({
      ...progress,
      coins: progress.coins + a.reward,
      claimedAchievements: [...progress.claimedAchievements, id],
    });
  };

  const equippedBird = getBirdDef(progress.equippedBird);
  const selectedWorld = getWorldDef(progress.selectedWorld);

  return (
    <main>
      <header>
        <strong>FLAPPYVERSE</strong>
        <div className="header-right">
          <span className="coin-pill" aria-label={`${progress.coins} coins`}>◈ {progress.coins}</span>
          <button className="small" onClick={toggleMute} aria-label={muted ? 'Enable sound' : 'Mute sound'}>
            {muted ? 'Sound off' : 'Sound on'}
          </button>
        </div>
      </header>

      <section className="stage" aria-label="Flappyverse game">
        <canvas
          ref={canvas}
          aria-label="Game area. Tap or press Space to flap."
          onPointerDown={e => {
            e.preventDefault();
            if (mode.current === 'playing') flap();
          }}
        />

        {screen === 'playing' && (
          <>
            <div className="score">{score}</div>
            <button className="pause" onClick={pause} aria-label="Pause">Ⅱ</button>
          </>
        )}

        {screen === 'ready' && (
          <div className="overlay">
            <div className="ready-badge">
              <h2>READY</h2>
              <div className="countdown">{countdown}</div>
              <p className="hint">Tap, click or press Space to flap</p>
            </div>
          </div>
        )}

        {screen === 'home' && tab === 'home' && (
          <div className="overlay hub-overlay">
            <div className="hub-hero">
              <div className="logo-mark" aria-label="Flappyverse">
                <span className="logo-flappy">FLAPPY</span>
                <span className="logo-verse">VERSE</span>
              </div>
              <p className="tagline">Fly. Explore. Conquer.</p>
            </div>

            <div className="hub-card">
              <div className="profile-row">
                <BirdPreview birdId={progress.equippedBird} custom={progress.custom} size={58} />
                <div className="profile-info">
                  <div className="profile-name">{equippedBird.name}</div>
                  <div className="profile-world">{selectedWorld.name}</div>
                </div>
                <div className="profile-best">
                  <span>Best</span>
                  <strong>{progress.bestScore}</strong>
                </div>
              </div>

              <div className="mini-stats">
                <div><span>Games</span><strong>{progress.gamesPlayed}</strong></div>
                <div><span>Total Score</span><strong>{progress.totalScore}</strong></div>
              </div>

              <button className="play-btn" onClick={start}>Play</button>

              <nav className="hub-nav" aria-label="Game Hub">
                <button className="nav-btn" onClick={() => setTab('birds')}>Birds</button>
                <button className="nav-btn" onClick={() => setTab('worlds')}>Worlds</button>
                <button className="nav-btn" onClick={openCustomise}>Customise</button>
                <button className="nav-btn" onClick={() => setTab('achievements')}>Badges</button>
                <button className="nav-btn" onClick={() => setTab('settings')}>Settings</button>
              </nav>
            </div>
          </div>
        )}

        {screen === 'home' && tab !== 'home' && (
          <div className="overlay hub-modal-overlay">
            <div className="hub-panel">
              <div className="hub-panel-head">
                <button className="small secondary back-btn" onClick={() => setTab('home')}>← Back</button>
                <h2>
                  {tab === 'birds' && 'Birds'}
                  {tab === 'worlds' && 'Worlds'}
                  {tab === 'customise' && 'Customise'}
                  {tab === 'achievements' && 'Achievements'}
                  {tab === 'settings' && 'Settings'}
                </h2>
              </div>

              <div className="hub-scroll">
                {tab === 'birds' && (
                  <div className="item-list">
                    <div className="showcase-box">
                      <BirdPreview
                        birdId={progress.equippedBird}
                        custom={getBirdCustom(progress, progress.equippedBird)}
                        size={86}
                      />
                      <div className="showcase-info">
                        <strong>{equippedBird.name}</strong>
                        <span className={`rarity rarity-${equippedBird.rarity.toLowerCase()}`}>{equippedBird.rarity}</span>
                        <p>{equippedBird.description}</p>
                      </div>
                    </div>
                    {BIRDS.map(b => {
                      const unlocked = b.isUnlocked(progress);
                      const equipped = progress.equippedBird === b.id;
                      return (
                        <div key={b.id} className={`item-card ${equipped ? 'active' : ''} ${unlocked ? '' : 'locked'}`}>
                          <BirdPreview
                            birdId={b.id}
                            custom={getBirdCustom(progress, b.id)}
                            size={52}
                          />
                          <div className="item-meta">
                            <div className="title-line">
                              <strong>{b.name}</strong>
                              <span className={`rarity rarity-${b.rarity.toLowerCase()}`}>{b.rarity}</span>
                            </div>
                            <p>{b.description}</p>
                            {!unlocked && <span className="lock-tag">{b.unlockLabel}</span>}
                          </div>
                          <button
                            className={`small ${equipped ? 'secondary' : ''}`}
                            disabled={!unlocked || equipped}
                            onClick={() => equipBird(b.id)}
                          >
                            {equipped ? 'Equipped' : unlocked ? 'Equip' : 'Locked'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {tab === 'worlds' && (
                  <div className="item-list">
                    {WORLDS.map(w => {
                      const unlocked = w.isUnlocked(progress);
                      const selected = progress.selectedWorld === w.id;
                      return (
                        <div key={w.id} className={`item-card world-card ${selected ? 'active' : ''} ${unlocked ? '' : 'locked'}`}>
                          <WorldPreview worldId={w.id} />
                          <div className="item-meta">
                            <div className="title-line">
                              <strong>{w.name}</strong>
                              <span className="theme-tag">{w.theme}</span>
                            </div>
                            <p>{w.description}</p>
                            {!unlocked && <span className="lock-tag">{w.unlockLabel}</span>}
                          </div>
                          <button
                            className={`small ${selected ? 'secondary' : ''}`}
                            disabled={!unlocked || selected}
                            onClick={() => selectWorld(w.id)}
                          >
                            {selected ? 'Selected' : unlocked ? 'Select' : 'Locked'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {tab === 'customise' && (
                  <div className="customise-view">
                    <div className="custom-preview-box">
                      <BirdPreview birdId={progress.equippedBird} custom={draftCustom} size={96} />
                      <span>{equippedBird.name}</span>
                    </div>

                    <div className="swatch-group">
                      <label>Body Color</label>
                      <div className="swatches">
                        {BODY_COLORS.map(c => (
                          <button
                            key={c.id}
                            className={`swatch ${draftCustom.bodyColor === c.hex ? 'selected' : ''}`}
                            style={{ background: c.hex ?? equippedBird.defaultBody }}
                            title={c.label}
                            aria-label={`Body color ${c.label}`}
                            onClick={() => setDraftCustom(d => ({ ...d, bodyColor: c.hex }))}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="swatch-group">
                      <label>Wing Color</label>
                      <div className="swatches">
                        {WING_COLORS.map(c => (
                          <button
                            key={c.id}
                            className={`swatch ${draftCustom.wingColor === c.hex ? 'selected' : ''}`}
                            style={{ background: c.hex ?? equippedBird.defaultWing }}
                            title={c.label}
                            aria-label={`Wing color ${c.label}`}
                            onClick={() => setDraftCustom(d => ({ ...d, wingColor: c.hex }))}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="swatch-group">
                      <label>Scarf Color</label>
                      <div className="swatches">
                        {SCARF_COLORS.map(c => (
                          <button
                            key={c.id}
                            className={`swatch ${draftCustom.scarfColor === c.hex ? 'selected' : ''}`}
                            style={{ background: c.hex ?? equippedBird.defaultScarf }}
                            title={c.label}
                            aria-label={`Scarf color ${c.label}`}
                            onClick={() => setDraftCustom(d => ({ ...d, scarfColor: c.hex }))}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="swatch-group">
                      <label>Accessory</label>
                      <div className="acc-row">
                        {ACCESSORIES.map(a => (
                          <button
                            key={a.id}
                            className={`small acc-btn ${draftCustom.accessory === a.id ? '' : 'secondary'}`}
                            onClick={() => setDraftCustom(d => ({ ...d, accessory: a.id }))}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="actions">
                      <button className="small" onClick={applyCustom}>Apply</button>
                      <button className="small secondary" onClick={resetCustom}>Reset Default</button>
                    </div>
                  </div>
                )}

                {tab === 'achievements' && (
                  <div className="item-list">
                    <div className="section-label">Missions</div>
                    {MISSIONS.map(m => {
                      const pr = m.progress(progress);
                      const done = pr.current >= pr.target;
                      const claimed = progress.claimedMissions.includes(m.id);
                      const pct = Math.round((pr.current / pr.target) * 100);
                      return (
                        <div key={m.id} className={`item-card badge-card ${done ? 'active' : ''}`}>
                          <div className="badge-icon">{claimed ? '✓' : done ? '◈' : '○'}</div>
                          <div className="item-meta">
                            <strong>{m.title}</strong>
                            <p>{m.description}</p>
                            <div className="bar"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                          </div>
                          {claimed ? (
                            <span className="claimed-tag">Claimed</span>
                          ) : done ? (
                            <button className="small claim-btn" onClick={() => claimMission(m.id)}>+{m.reward}</button>
                          ) : (
                            <span className="badge-count">{pr.current}/{pr.target}</span>
                          )}
                        </div>
                      );
                    })}

                    <div className="section-label">Achievements</div>
                    {ACHIEVEMENTS.map(a => {
                      const pr = a.progress(progress);
                      const done = pr.current >= pr.target;
                      const claimed = progress.claimedAchievements.includes(a.id);
                      const pct = Math.round((pr.current / pr.target) * 100);
                      return (
                        <div key={a.id} className={`item-card badge-card ${done ? 'active' : ''}`}>
                          <div className="badge-icon">{done ? '★' : '☆'}</div>
                          <div className="item-meta">
                            <strong>{a.title}</strong>
                            <p>{a.description}</p>
                            <div className="bar"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                          </div>
                          {claimed ? (
                            <span className="claimed-tag">Claimed</span>
                          ) : done ? (
                            <button className="small claim-btn" onClick={() => claimAchievement(a.id)}>+{a.reward}</button>
                          ) : (
                            <span className="badge-count">{pr.current}/{pr.target}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {tab === 'settings' && (
                  <div className="settings-view">
                    <div className="setting-row">
                      <span>Sound Effects</span>
                      <button className="small" onClick={toggleMute}>{muted ? 'Off' : 'On'}</button>
                    </div>
                    <div className="setting-row">
                      <span>Best Score</span>
                      <strong>{progress.bestScore}</strong>
                    </div>
                    <div className="setting-row">
                      <span>Total Games</span>
                      <strong>{progress.gamesPlayed}</strong>
                    </div>
                    <div className="setting-row">
                      <span>Total Score</span>
                      <strong>{progress.totalScore}</strong>
                    </div>
                    <div className="setting-reset">
                      {!confirmReset ? (
                        <button className="small secondary" onClick={() => setConfirmReset(true)}>Reset Local Progress</button>
                      ) : (
                        <div className="actions">
                          <button className="small danger" onClick={resetAllProgress}>Confirm Reset</button>
                          <button className="small secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {screen === 'paused' && (
          <div className="overlay">
            <div className="panel">
              <h2>Paused</h2>
              <div className="actions">
                <button onClick={() => change('playing')}>Resume</button>
                <button className="secondary" onClick={home}>Hub</button>
              </div>
            </div>
          </div>
        )}

        {screen === 'over' && (
          <div className="overlay">
            <div className="panel">
              <h2>Game Over</h2>
              <div className="stat-row">
                <div className="stat-box"><span>Score</span><strong>{score}</strong></div>
                <div className="stat-box"><span>Best</span><strong>{progress.bestScore}</strong></div>
              </div>
              <div className="reward-pill">◈ +{lastCoins} coins earned</div>
              <div className="actions">
                <button onClick={start}>Retry</button>
                <button className="secondary" onClick={home}>Hub</button>
              </div>
            </div>
          </div>
        )}
      </section>

      <footer>Tap, click or press Space to flap · Esc to pause/resume</footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
