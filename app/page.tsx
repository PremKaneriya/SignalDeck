"use client";

import { useState, useRef, type ReactNode } from "react";

// ─── Types ──────────────────────────────────────────────────────────

type VisualMatch = { title: string; source: string; link: string; thumbnail: string; image?: string };
type LensResult = { knowledge_graph?: { title: string; description?: string; website?: string; image?: string }; visual_matches?: VisualMatch[]; text_searches?: { title: string; link: string }[] };

type TikTokProfileData = { username?: string; name?: string; avatar?: string; avatar_hd?: string; posts?: number; followers?: number; following?: number; hearts?: number; bio?: string; language?: string; created_at?: string };
type TikTokResponse = { profile?: TikTokProfileData };

type ServiceId = "google_lens" | "tiktok" | "google_news" | "google_jobs";
type ServiceEntry = { id: ServiceId; name: string; tagline: string; gradient: string; icon: () => ReactNode };

// ─── Icons ────────────────────────────────────────────────────────────

const Icons = {
  lens: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M12 22a10 10 0 0 1-10-10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M22 12H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  ),
  tiktok: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M19.5 7.5A4.5 4.5 0 0 1 15 3h-3v13.5a3 3 0 1 1-2.25-2.925V10.5a6 6 0 1 0 6.75 5.925V7.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  arrowLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M19 12H5m7-7-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
  ),
  upload: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8"><path d="M12 16V4m0 0L8 8m4-4 4 4m-9 6v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  ),
  close: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
  ),
  external: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
  ),
  download: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
  ),
  news: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M10 7h6M10 11h6M10 15h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  ),
  jobs: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.5"/><path d="M8 2v4M16 2v4M2 10h20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>
  ),
};

// ─── Service Registry ────────────────────────────────────────────────

const services: ServiceEntry[] = [
  {
    id: "google_lens", name: "Google Lens", tagline: "Visual search powered by AI",
    gradient: "from-violet-500 to-fuchsia-500", icon: Icons.lens,
  },
  {
    id: "tiktok", name: "TikTok Profile", tagline: "Analyze any TikTok creator",
    gradient: "from-pink-500 to-rose-500", icon: Icons.tiktok,
  },
  {
    id: "google_news", name: "Google News", tagline: "Search latest news articles",
    gradient: "from-blue-500 to-cyan-500", icon: Icons.news,
  },
  {
    id: "google_jobs", name: "Google Jobs", tagline: "Find jobs and career opportunities",
    gradient: "from-emerald-500 to-teal-500", icon: Icons.jobs,
  },
];

// ─── Home ────────────────────────────────────────────────────────────

export default function Home() {
  const [active, setActive] = useState<ServiceId | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<VisualMatch | null>(null);

  const svc = services.find((s) => s.id === active);

  const handleTilt = (e: React.MouseEvent<HTMLButtonElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--rx", `${y * -12}deg`);
    card.style.setProperty("--ry", `${x * 12}deg`);
  };
  const resetTilt = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5ef] text-[#171713]">
      <div className="kinetic-field pointer-events-none fixed inset-0" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/30 to-transparent" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">

        {/* ── Back ── */}
        {active && (
          <button
            onClick={() => { setActive(null); setError(null); }}
            className="group mb-8 inline-flex w-fit items-center gap-2 rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-medium text-black/60 shadow-sm backdrop-blur transition-colors hover:border-black/20 hover:text-black"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"><path d="M19 12H5m7-7-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <span>Back</span>
          </button>
        )}

        {/* ── Homepage ── */}
        {!active && (
          <div className="grid flex-1 items-center gap-8 py-6 lg:grid-cols-[0.92fr_1.08fr] lg:py-10">
            <header className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-black/10 bg-white/75 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-black/55 shadow-sm backdrop-blur">
                <span className="h-2 w-2 rounded-sm bg-[#d8ff62] shadow-[0_0_0_4px_rgba(216,255,98,0.35)]" />
                SERP command deck
              </div>
              <h1 className="max-w-[10ch] text-6xl font-black leading-[0.9] tracking-tight text-[#161611] sm:text-7xl lg:text-8xl">
                SignalDeck
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-black/60 sm:text-lg">
                A calm workspace for visual search, social profiles, news, and jobs. Pick a signal and run the API without leaving the page.
              </p>
              <div className="mt-8 grid max-w-md grid-cols-3 gap-2 text-xs text-black/55 sm:text-sm">
                <div className="rounded-lg border border-black/10 bg-white/65 p-3 shadow-sm backdrop-blur">
                  <p className="font-semibold text-black">4</p>
                  <p>engines</p>
                </div>
                <div className="rounded-lg border border-black/10 bg-white/65 p-3 shadow-sm backdrop-blur">
                  <p className="font-semibold text-black">Live</p>
                  <p>results</p>
                </div>
                <div className="rounded-lg border border-black/10 bg-white/65 p-3 shadow-sm backdrop-blur">
                  <p className="font-semibold text-black">Fluid</p>
                  <p>mobile</p>
                </div>
              </div>
            </header>

            {/* Cards */}
            <div className="grid w-full gap-3 sm:grid-cols-2 lg:gap-4">
              {services.map((s, i) => {
                const blobShapes = [
                  "41% 59% 40% 60% / 55% 38% 62% 45%",
                  "35% 65% 32% 68% / 60% 32% 68% 40%",
                  "45% 55% 48% 52% / 50% 45% 55% 50%",
                  "38% 62% 45% 55% / 52% 35% 65% 48%",
                ];
                return (
                  <button
                    key={s.id}
                    onClick={() => setActive(s.id)}
                    style={{
                      animationDelay: `${i * 100}ms`,
                      transform: "perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
                      transition: "transform 0.15s ease-out",
                    }}
                    onMouseMove={handleTilt}
                    onMouseLeave={resetTilt}
                    className={`group relative min-h-44 overflow-hidden rounded-lg border border-black/10 bg-white/75 p-5 text-left shadow-[0_18px_60px_rgba(15,15,10,0.08)] backdrop-blur transition-all duration-300 hover:border-black/20 hover:bg-white/95 hover:shadow-[0_24px_80px_rgba(15,15,10,0.14)] active:scale-[0.98] sm:min-h-52 sm:p-6 animate-spring-in ${i % 2 === 1 ? "sm:mt-8" : ""}`}
                  >
                    {/* Shimmer sweep */}
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:animate-[shimmer-sweep_0.8s_ease-in-out] bg-gradient-to-r from-transparent via-black/[0.04] to-transparent" />
                    {/* Glow */}
                    <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${s.gradient}`} />
                    {/* Card content */}
                    <div className="relative z-10 flex h-full flex-col justify-between gap-8">
                      <div className="flex items-start justify-between gap-4">
                        {/* Icon blob */}
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center text-white shadow-lg shadow-black/20 transition-all duration-300 group-hover:scale-110"
                          style={{
                            borderRadius: blobShapes[i],
                            background: s.id === "google_lens" ? "linear-gradient(135deg, #8b5cf6, #d946ef)" :
                                        s.id === "tiktok" ? "linear-gradient(135deg, #ec4899, #f43f5e)" :
                                        s.id === "google_news" ? "linear-gradient(135deg, #3b82f6, #06b6d4)" :
                                        "linear-gradient(135deg, #10b981, #14b8a6)",
                          }}
                        >
                          {s.icon()}
                        </div>
                        <svg viewBox="0 0 24 24" fill="none" className="mt-1.5 h-5 w-5 shrink-0 text-black/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-black">
                          <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <div>
                        <span className="mb-3 inline-flex items-center rounded-md border border-black/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                          {s.id === "google_lens" ? "Vision" : s.id === "tiktok" ? "Social" : s.id === "google_news" ? "News" : "Career"}
                        </span>
                        <h3 className="text-xl font-bold tracking-tight text-black sm:text-2xl">{s.name}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-black/55">{s.tagline}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Active Service ── */}
        {active && (
          <div className="animate-fade-in-up pb-10">
            {/* Service header */}
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-lg ${svc?.gradient}`}>
                {svc?.icon()}
              </div>
              <h2 className="text-3xl font-black tracking-tight text-black sm:text-4xl">{svc?.name}</h2>
              <p className="mt-2 text-sm text-black/55 sm:text-base">{svc?.tagline}</p>
            </div>

            {/* Search UI */}
            {active === "google_lens" && <LensView loading={loading} setLoading={setLoading} setError={setError} onLightbox={setLightbox} />}
            {active === "tiktok" && <TikTokView loading={loading} setLoading={setLoading} setError={setError} />}
            {active === "google_news" && <NewsView loading={loading} setLoading={setLoading} setError={setError} />}
            {active === "google_jobs" && <JobsView loading={loading} setLoading={setLoading} setError={setError} />}

            {/* Error toast */}
            {error && (
              <div className="mx-auto mt-6 flex max-w-md items-center gap-2.5 rounded-lg border border-red-500/25 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm animate-scale-in">
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/><path d="M12 8v4M12 16h0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && <Lightbox item={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}

// ─── Google Lens ──────────────────────────────────────────────────────

function LensView({ loading, setLoading, setError, onLightbox }: {
  loading: boolean; setLoading: (v: boolean) => void;
  setError: (v: string | null) => void;
  onLightbox: (v: VisualMatch) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<LensResult | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { setError("Image must be under 10 MB"); return; }
    setFile(f); setResult(null); setError(null);
    const r = new FileReader();
    r.onload = (ev) => setPreview(ev.target?.result as string);
    r.readAsDataURL(f);
  };

  const search = async () => {
    if (!file) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const b64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve((r.result as string).split(",")[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      const res = await fetch("/api/lens", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image_base64: b64 }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Request failed"); return; }
      setResult(data);
    } catch { setError("Failed to process image"); }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Upload zone */}
      <div
        onClick={() => ref.current?.click()}
        className="group relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-black/15 bg-white/75 p-6 text-center shadow-sm backdrop-blur transition-all hover:border-violet-500/50 hover:bg-white sm:p-10"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="mx-auto max-h-64 rounded-lg object-cover shadow-sm" />
        ) : (
          <div className="py-6 text-black/50">
            <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-lg border border-black/10 bg-[#f6f5ef] text-black/45 transition-colors group-hover:text-violet-600">
              <Icons.upload />
            </div>
            <p className="text-sm font-semibold text-black">Click to upload an image</p>
            <p className="mt-1 text-xs text-black/45">JPG, PNG, WEBP &middot; Max 10 MB</p>
          </div>
        )}
        <input ref={ref} type="file" accept="image/*" onChange={pick} className="hidden" />
      </div>

      {/* Search button */}
      {preview && (
        <div className="mt-5 flex justify-center">
          <button
            onClick={search} disabled={loading}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:to-fuchsia-500 hover:shadow-violet-500/30 disabled:opacity-40"
          >
            {loading ? (
              <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Analyzing&hellip;</>
            ) : (
              <><Icons.lens /> Search with Google Lens</>
            )}
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && <Skeleton />}

      {/* Results */}
      {result && !loading && <LensResults data={result} onSelect={onLightbox} />}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mt-8 animate-pulse space-y-5">
      <div className="h-4 w-24 rounded-full bg-black/10" />
      <div className="h-20 rounded-lg bg-black/[0.06]" />
      <div className="h-4 w-28 rounded-full bg-black/10" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[1,2,3,4,5,6].map((i) => (
          <div key={i} className="relative overflow-hidden rounded-lg bg-black/[0.06]">
            <div className="aspect-square" />
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          </div>
        ))}
      </div>
    </div>
  );
}

function LensResults({ data, onSelect }: { data: LensResult; onSelect: (v: VisualMatch) => void }) {
  const kg = data.knowledge_graph;
  const vm = data.visual_matches;
  const ts = data.text_searches;

  return (
    <div className="mt-8 space-y-8">
      {/* Knowledge Graph */}
      {kg && (
        <section className="animate-fade-in">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/45">About</h3>
          <div className="flex gap-4 rounded-lg border border-black/10 bg-white/75 p-4 items-start shadow-sm backdrop-blur">
            {kg.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={kg.image} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
            )}
            <div className="min-w-0">
              <h4 className="font-semibold">{kg.title}</h4>
              {kg.description && <p className="mt-1 text-sm text-black/60">{kg.description}</p>}
              {kg.website && (
                <a href={kg.website} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300">
                  <Icons.external /> {new URL(kg.website).hostname}
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Visual Matches */}
      {vm && vm.length > 0 && (
        <section className="animate-fade-in">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/45">Visual Matches</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {vm.map((item, i) => (
              <button key={i} onClick={() => onSelect(item)} className="group text-left">
                <div className="overflow-hidden rounded-lg border border-black/10 bg-white/75 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.thumbnail} alt={item.title} className="aspect-square w-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:opacity-90" />
                </div>
                <p className="mt-1.5 truncate text-sm font-medium">{item.title}</p>
                <p className="truncate text-xs text-black/50">{item.source}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Text Searches */}
      {ts && ts.length > 0 && (
        <section className="animate-fade-in">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/45">Related Searches</h3>
          <div className="flex flex-wrap gap-2">
            {ts.map((item, i) => (
              <a key={i} href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-black/10 bg-white/75 px-4 py-2 text-sm font-medium text-black/65 shadow-sm transition-all hover:border-black/20 hover:bg-white hover:text-black">
                {item.title}
                <Icons.external />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── TikTok ───────────────────────────────────────────────────────────

function TikTokView({ loading, setLoading, setError }: {
  loading: boolean; setLoading: (v: boolean) => void;
  setError: (v: string | null) => void;
}) {
  const [username, setUsername] = useState("");
  const [result, setResult] = useState<TikTokResponse | null>(null);

  const search = async () => {
    if (!username.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch(`/api/tiktok?username=${encodeURIComponent(username.trim())}`);
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Request failed"); return; }
      setResult(data);
    } catch { setError("Failed to fetch profile"); }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Search input */}
      <div className="mx-auto flex max-w-sm gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-black/35">@</span>
          <input
            type="text" value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="username"
            className="h-11 w-full rounded-lg border border-black/10 bg-white/80 pl-8 pr-3.5 text-sm text-black shadow-sm placeholder-black/35 transition-all focus:border-pink-500/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/15"
          />
        </div>
        <button
          onClick={search} disabled={loading || !username.trim()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-pink-600 to-rose-600 px-5 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition-all hover:from-pink-500 hover:to-rose-500 hover:shadow-pink-500/30 disabled:opacity-40"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            "Search"
          )}
        </button>
      </div>

      {/* Loading skeleton */}
      {loading && <TikTokSkeleton />}

      {/* Result */}
      {result && !loading && <TikTokResult data={result.profile} />}
    </div>
  );
}

function TikTokSkeleton() {
  return (
    <div className="mt-8 animate-pulse space-y-4">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-black/[0.06]" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/3 rounded-full bg-black/10" />
          <div className="h-3 w-1/4 rounded-full bg-black/[0.06]" />
        </div>
      </div>
    </div>
  );
}

function TikTokResult({ data }: { data: TikTokProfileData | undefined }) {
  if (!data) return null;

  const stats = [
    { label: "Followers", value: data.followers },
    { label: "Following", value: data.following },
    { label: "Likes", value: data.hearts },
    { label: "Posts", value: data.posts },
  ];

  return (
    <div className="mt-8 animate-fade-in">
      <div className="rounded-lg border border-black/10 bg-white/75 p-5 shadow-sm backdrop-blur">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {data.avatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.avatar} alt={data.name || ""} className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-pink-500/20" />
          )}
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">{data.name || data.username}</h3>
            {data.username && <p className="text-sm text-black/50">@{data.username}</p>}
            {data.created_at && <p className="mt-1 text-xs text-black/40">Joined {new Date(data.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</p>}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-black/10 pt-4 sm:grid-cols-4">
          {stats.map((s) =>
            s.value !== undefined ? (
              <div key={s.label} className="rounded-md bg-black/[0.035] p-3">
                <p className="text-sm font-semibold">{s.value.toLocaleString()}</p>
                <p className="text-xs text-black/50">{s.label}</p>
              </div>
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Google Jobs ──────────────────────────────────────────────────────

type JobItem = { title: string; company_name: string; location: string; via?: string; description?: string; extensions?: string[]; detected_extensions?: { posted_at?: string; schedule?: string }; apply_link?: string };

function JobsView({ loading, setLoading, setError }: {
  loading: boolean; setLoading: (v: boolean) => void;
  setError: (v: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [result, setResult] = useState<{ jobs?: JobItem[]; search_information?: { query_displayed?: string; detected_location?: string } } | null>(null);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const params = new URLSearchParams({ q: query.trim() });
      if (location.trim()) params.set("location", location.trim());
      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Request failed"); return; }
      setResult(data);
    } catch { setError("Failed to fetch jobs"); }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mx-auto flex max-w-lg flex-col gap-2 sm:flex-row">
        <input
          type="text" value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()}
          placeholder="e.g. AI Engineer"
          className="h-11 flex-1 rounded-lg border border-black/10 bg-white/80 px-3.5 text-sm text-black shadow-sm placeholder-black/35 transition-all focus:border-emerald-500/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
        <input
          type="text" value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (optional)"
          className="h-11 w-full rounded-lg border border-black/10 bg-white/80 px-3.5 text-sm text-black shadow-sm placeholder-black/35 transition-all focus:border-emerald-500/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 sm:w-44"
        />
        <button
          onClick={search} disabled={loading || !query.trim()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-emerald-500/30 disabled:opacity-40"
        >
          {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Search"}
        </button>
      </div>

      {loading && (
        <div className="mt-8 animate-pulse space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-28 rounded-lg bg-black/[0.06]" />)}
        </div>
      )}

      {result && !loading && <JobsResults data={result} />}
    </div>
  );
}

function JobsResults({ data }: { data: { jobs?: JobItem[]; search_information?: { query_displayed?: string; detected_location?: string } } }) {
  const { jobs, search_information } = data;

  return (
    <div className="mt-8 space-y-5 animate-fade-in">
      {search_information?.query_displayed && (
        <p className="text-xs font-medium text-black/45">Jobs for &ldquo;{search_information.query_displayed}&rdquo;</p>
      )}

      {jobs && jobs.length > 0 ? (
        jobs.map((job, i) => (
          <div key={i} className="rounded-lg border border-black/10 bg-white/75 p-5 shadow-sm backdrop-blur transition-all hover:border-black/20 hover:bg-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h4 className="font-semibold">{job.title}</h4>
                <p className="mt-0.5 text-sm text-black/60">{job.company_name}</p>
                <p className="text-xs text-black/45">{job.location}</p>
              </div>
              {job.apply_link && (
                <a href={job.apply_link} target="_blank" rel="noopener noreferrer"
                  className="shrink-0 rounded-lg bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-400 transition-all hover:bg-emerald-500/20">
                  Apply
                </a>
              )}
            </div>

            {job.description && (
              <p className="mt-3 text-xs leading-relaxed text-black/55 line-clamp-3">{job.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-black/45">
              {job.detected_extensions?.posted_at && <span>{job.detected_extensions.posted_at}</span>}
              {job.detected_extensions?.schedule && <span>{job.detected_extensions.schedule}</span>}
              {job.via && <span className="text-black/35">via {job.via}</span>}
              {job.extensions?.slice(2).map((ext, j) => (
                <span key={j}>{ext}</span>
              ))}
            </div>
          </div>
        ))
      ) : (
        <p className="text-sm text-black/50">No jobs found.</p>
      )}
    </div>
  );
}

// ─── Google News ──────────────────────────────────────────────────────

type NewsArticle = { title: string; link: string; source: string; date: string; snippet?: string; thumbnail?: string; favicon?: string };

function NewsView({ loading, setLoading, setError }: {
  loading: boolean; setLoading: (v: boolean) => void;
  setError: (v: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [result, setResult] = useState<{ top_stories?: NewsArticle[]; organic_results?: NewsArticle[]; search_information?: { total_results: number } } | null>(null);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const params = new URLSearchParams({ q: query.trim() });
      if (location.trim()) params.set("location", location.trim());
      const res = await fetch(`/api/news?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Request failed"); return; }
      setResult(data);
    } catch { setError("Failed to fetch news"); }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mx-auto flex max-w-lg flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            type="text" value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Search news..."
            className="h-11 w-full rounded-lg border border-black/10 bg-white/80 px-3.5 text-sm text-black shadow-sm placeholder-black/35 transition-all focus:border-blue-500/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
        </div>
        <input
          type="text" value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (optional)"
          className="h-11 w-full rounded-lg border border-black/10 bg-white/80 px-3.5 text-sm text-black shadow-sm placeholder-black/35 transition-all focus:border-blue-500/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:w-44"
        />
        <button
          onClick={search} disabled={loading || !query.trim()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:from-blue-500 hover:to-cyan-500 hover:shadow-blue-500/30 disabled:opacity-40"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : "Search"}
        </button>
      </div>

      {loading && (
        <div className="mt-8 animate-pulse space-y-4">
          <div className="h-4 w-20 rounded-full bg-black/10" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1,2,3].map(i => <div key={i} className="aspect-[16/9] rounded-lg bg-black/[0.06]" />)}
          </div>
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-24 rounded-lg bg-black/[0.06]" />)}
          </div>
        </div>
      )}

      {result && !loading && <NewsResults data={result} />}
    </div>
  );
}

function NewsResults({ data }: { data: { top_stories?: NewsArticle[]; organic_results?: NewsArticle[]; search_information?: { total_results: number } } }) {
  const { top_stories, organic_results, search_information } = data;

  return (
    <div className="mt-8 space-y-8 animate-fade-in">
      {search_information && (
        <p className="text-xs font-medium text-black/45">{search_information.total_results.toLocaleString()} results</p>
      )}

      {top_stories && top_stories.length > 0 && (
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/45">Top Stories</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {top_stories.map((article, i) => (
              <a key={i} href={article.link} target="_blank" rel="noopener noreferrer" className="group block">
                <div className="aspect-[16/9] overflow-hidden rounded-lg border border-black/10 bg-white/75 shadow-sm">
                  {article.thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={article.thumbnail} alt={article.title} className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105" />
                  )}
                </div>
                <p className="mt-1.5 text-sm font-medium leading-snug">{article.title}</p>
                <p className="mt-0.5 text-xs text-black/50">{article.source} &middot; {article.date}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {organic_results && organic_results.length > 0 && (
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/45">Latest News</h3>
          <div className="space-y-3">
            {organic_results.map((article, i) => (
              <a key={i} href={article.link} target="_blank" rel="noopener noreferrer" className="group flex flex-col gap-4 rounded-lg border border-black/10 bg-white/75 p-4 shadow-sm backdrop-blur transition-all hover:border-black/20 hover:bg-white sm:flex-row">
                {article.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={article.thumbnail} alt="" className="aspect-[16/9] w-full shrink-0 rounded-lg object-cover sm:h-20 sm:w-32" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-black/50">
                    {article.favicon && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={article.favicon} alt="" className="h-3.5 w-3.5 rounded-sm" />
                    )}
                    <span>{article.source}</span>
                    <span>&middot;</span>
                    <span>{article.date}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium leading-snug group-hover:text-blue-400 transition-colors">{article.title}</p>
                  {article.snippet && <p className="mt-1 text-xs text-black/50 line-clamp-2">{article.snippet}</p>}
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── Lightbox ─────────────────────────────────────────────────────────

function Lightbox({ item, onClose }: { item: VisualMatch; onClose: () => void }) {
  const dl = (url: string, name: string) => {
    const a = document.createElement("a");
    a.href = `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(name)}`;
    a.download = name; a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="relative max-w-4xl overflow-hidden rounded-2xl bg-black shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image || item.thumbnail} alt={item.title} className="max-h-[85vh] w-full object-contain" />

        {/* Top-left close */}
        <button onClick={onClose} className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/70 transition-colors hover:bg-black/70 hover:text-white" title="Close">
          <Icons.close />
        </button>

        {/* Top-right actions */}
        <div className="absolute right-3 top-3 flex gap-2">
          <button onClick={() => dl(item.image || item.thumbnail, `${item.title}.jpg`)} className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/70 transition-colors hover:bg-black/70 hover:text-white" title="Download">
            <Icons.download />
          </button>
          <a href={item.link} target="_blank" rel="noopener noreferrer" className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/70 transition-colors hover:bg-black/70 hover:text-white" title="Open source">
            <Icons.external />
          </a>
        </div>
      </div>
    </div>
  );
}
