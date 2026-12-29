import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Code2, Database, BrainCircuit, Trophy } from 'lucide-react';
import { DATA } from '../../data';

type Difficulty = { name: string; value: number; color: string };
type ProfileStats = { total: number; difficulties: Difficulty[]; updatedAt: number };
type LiveStats = { leetcode: ProfileStats | null; gfg: ProfileStats | null };

const LEETCODE_CACHE = 'portfolio-coding-stats-v3';
const DAY_MS = 24 * 60 * 60 * 1000;

function asCount(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function makeStats(entries: Array<{ name: string; value: number; color: string }>): ProfileStats {
  return { total: entries.reduce((sum, entry) => sum + entry.value, 0), difficulties: entries, updatedAt: Date.now() };
}

async function fetchLeetCode(): Promise<ProfileStats> {
  const query = 'query ($username: String!) { matchedUser(username: $username) { submitStats { acSubmissionNum { difficulty count } } } }';
  const params = new URLSearchParams({ query, variables: JSON.stringify({ username: 'Sarthak_Tanpure_01' }) });
  let counts: Array<{ difficulty: string; count: number }> | undefined;
  let lastError = 'LeetCode profile stats are unavailable';

  try {
    const response = await fetch('/api/leetcode-stats', { headers: { Accept: 'application/json' } });
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result?.counts)) counts = result.counts;
      else lastError = result?.error || lastError;
    } else {
      lastError = `Portfolio API returned ${response.status}`;
    }
  } catch (error) {
    lastError = error instanceof Error ? error.message : lastError;
  }

  // Vite has no serverless /api route; this public-only fallback keeps local previews usable.
  if (!counts) {
    const graphQlUrl = `https://leetcode.com/graphql?${params}`;
    const proxyUrls = [
      `https://proxy.cors.dev/${graphQlUrl}`,
      `https://corsproxy.io/?url=${encodeURIComponent(graphQlUrl)}`,
    ];
    for (const proxyUrl of proxyUrls) {
      try {
        const response = await fetch(proxyUrl, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`CORS proxy returned ${response.status}`);
        const result = await response.json();
        const returnedCounts = result?.data?.matchedUser?.submitStats?.acSubmissionNum;
        if (!Array.isArray(returnedCounts) || !returnedCounts.some((entry: { difficulty: string }) => ['Easy', 'Medium', 'Hard'].includes(entry.difficulty))) {
          throw new Error(result?.errors?.[0]?.message || 'Profile returned no difficulty counts');
        }
        counts = returnedCounts;
        break;
      } catch (error) {
        lastError = error instanceof Error ? error.message : lastError;
      }
    }
  }

  if (!counts) throw new Error(lastError);
  const byDifficulty = new Map<string, number>(counts.map((entry: { difficulty: string; count: number }) => [entry.difficulty, asCount(entry.count)]));
  return makeStats([
    { name: 'Easy', value: byDifficulty.get('Easy') || 0, color: '#9cc98c' },
    { name: 'Medium', value: byDifficulty.get('Medium') || 0, color: 'var(--accent-2)' },
    { name: 'Hard', value: byDifficulty.get('Hard') || 0, color: 'var(--accent-1)' },
  ]);
}

async function fetchGfg(): Promise<ProfileStats> {
  const response = await fetch('https://gfg-stats.tashif.codes/sarthaktanpure/stats', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`GeeksforGeeks stats request failed (${response.status})`);
  const result = await response.json();
  const data = result?.data ?? result;
  const raw = data?.byDifficulty ?? data?.problemsByDifficulty;
  if (!raw || typeof raw !== 'object') throw new Error('GeeksforGeeks difficulty stats are unavailable');
  return makeStats([
    { name: 'School', value: asCount(raw.school ?? result.School), color: '#9cc98c' },
    { name: 'Basic', value: asCount(raw.basic ?? result.Basic), color: 'var(--accent-2)' },
    { name: 'Easy', value: asCount(raw.easy ?? result.Easy), color: '#84b8a2' },
    { name: 'Medium', value: asCount(raw.medium ?? result.Medium), color: 'var(--accent-1)' },
    { name: 'Hard', value: asCount(raw.hard ?? result.Hard), color: '#bd5363' },
  ]);
}

function readCache(): LiveStats {
  try {
    const saved = localStorage.getItem(LEETCODE_CACHE);
    if (!saved) return { leetcode: null, gfg: null };
    const parsed = JSON.parse(saved) as LiveStats;
    return {
      leetcode: null,
      gfg: parsed.gfg && Date.now() - parsed.gfg.updatedAt < DAY_MS ? parsed.gfg : null,
    };
  } catch { return { leetcode: null, gfg: null }; }
}

function PieChart({ platform, stats, accent }: { platform: string; stats: ProfileStats | null; accent: string }) {
  const total = stats?.total ?? 0;
  let offset = 0;
  const gradient = stats && total > 0
    ? stats.difficulties.map((item) => {
        const start = offset;
        offset += (item.value / total) * 100;
        return `${item.color} ${start}% ${offset}%`;
      }).join(', ')
    : 'color-mix(in srgb, var(--ink) 12%, transparent) 0% 100%';
  return (
    <div className="about-focus-card" style={{ '--chart-accent': accent } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="caption-mono text-[9px] text-paper/55">LIVE SOLVED COUNTS</span>
          <h3 className="poster-headline mt-2 text-xl text-paper sm:text-2xl">{platform}</h3>
        </div>
        <Code2 className="text-accent-2" size={21} />
      </div>
      <div className="mt-6 flex items-center gap-5 sm:gap-7">
        <div className="about-donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label={`${platform}: ${total} accepted problems, distributed by difficulty`}>
          <div className="about-donut-hole"><span className="poster-headline text-2xl text-paper">{stats ? total : '—'}</span><span className="caption-mono text-[7px] text-paper/50">SOLVED</span></div>
        </div>
        <ul className="min-w-0 flex-1 space-y-2.5">
          {stats ? stats.difficulties.map((item) => <li key={item.name} className="flex items-center gap-2 caption-mono text-[8px] text-paper/75 sm:text-[9px]"><i className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} /><span className="flex-1">{item.name}</span><b className="text-paper">{item.value}</b></li>) : <li className="caption-mono text-[9px] leading-relaxed text-paper/60">Fetching current profile stats…</li>}
        </ul>
      </div>
      <p className="caption-mono mt-4 text-[8px] leading-relaxed text-paper/40">{stats ? `UPDATED ${new Date(stats.updatedAt).toLocaleString()}` : 'PROFILE DATA WILL APPEAR WHEN THE PLATFORM API IS AVAILABLE.'}</p>
    </div>
  );
}

function ProfileCard({ platform, handle, href, accent, description }: { platform: string; handle: string; href: string; accent: string; description: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="about-profile-card group" style={{ '--profile-accent': accent } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-3">
        <div><span className="caption-mono text-[9px] text-ink/50">CODING PROFILE</span><h3 className="poster-headline mt-2 text-2xl sm:text-3xl">{platform}</h3></div>
        <ArrowUpRight className="mt-1 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" size={20} />
      </div>
      <p className="caption-mono mt-3 text-[10px] text-ink/65">@{handle}</p>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/70">{description}</p>
      <span className="caption-mono mt-6 inline-flex items-center gap-2 text-[9px] font-bold">OPEN PROFILE <ArrowUpRight size={13} /></span>
    </a>
  );
}

export default function About() {
  const [liveStats, setLiveStats] = useState<LiveStats>(readCache);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    let active = true;
    const cached = readCache();
    setLiveStats(cached);
    Promise.allSettled([
      fetchLeetCode(),
      cached.gfg ? Promise.resolve(cached.gfg) : fetchGfg(),
    ]).then((results) => {
      if (!active) return;
      const next = {
        leetcode: results[0].status === 'fulfilled' ? results[0].value : cached.leetcode,
        gfg: results[1].status === 'fulfilled' ? results[1].value : cached.gfg,
      };
      setLiveStats(next);
      const failures = results.flatMap((result, index) => {
        if (result.status === 'fulfilled') return [];
        const platform = index === 0 ? 'LeetCode' : 'GeeksforGeeks';
        const detail = result.reason instanceof Error ? result.reason.message : 'request failed';
        return [`${platform}: ${detail}`];
      });
      setStatsError(failures.length ? `${failures.join(' · ')}. Reload later to retry.` : '');
      try { localStorage.setItem(LEETCODE_CACHE, JSON.stringify(next)); } catch { /* Storage can be disabled. */ }
    });
    return () => { active = false; };
  }, []);

  return (
    <section id="about" className="relative z-20 overflow-hidden border-t-2 border-ink/20 bg-paper px-6 pb-20 pt-24 text-ink shadow-[0_-28px_56px_color-mix(in_srgb,var(--ink)_20%,transparent)] sheet-rounded sm:px-12 sm:pb-28 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-11 flex flex-col justify-between gap-4 border-b-2 border-ink pb-5 sm:mb-14 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3"><span className="h-4 w-4 rounded-full bg-accent-1" /><h2 className="caption-mono text-xs font-black sm:text-sm">01 // ABOUT ME</h2></div>
          <span className="caption-mono text-[10px] text-ink/55">ENGINEERING · CURIOSITY · CONSISTENCY</span>
        </div>

        <div className="grid gap-9 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-14">
          <div>
            <p className="poster-body max-w-2xl text-base leading-relaxed text-ink/80 sm:text-lg">{DATA.summary}</p>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="about-stat"><Trophy size={17} className="text-accent-1" /><b>300+</b><span>DSA PROBLEMS REPORTED</span></div>
              <div className="about-stat"><Code2 size={17} className="text-accent-1" /><b>JAVA</b><span>PRIMARY DSA LANGUAGE</span></div>
              <div className="about-stat col-span-2 sm:col-span-1"><BrainCircuit size={17} className="text-accent-1" /><b>6.67 CGPA</b><span>ACADEMIC COHORT</span></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">{['Arrays & strings', 'Trees & graphs', 'Dynamic programming', 'Hash maps'].map((item) => <span key={item} className="border border-ink/15 bg-white/45 px-3 py-2 caption-mono text-[8px] text-ink/65">{item}</span>)}</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <PieChart platform="LeetCode" stats={liveStats.leetcode} accent="var(--accent-1)" />
            <PieChart platform="GeeksforGeeks" stats={liveStats.gfg} accent="var(--primary)" />
          </div>
        </div>

        <div className="mt-14 border-t-2 border-ink/15 pt-7 sm:mt-16 sm:pt-9">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><span className="caption-mono text-[9px] text-ink/50">WHERE I PRACTICE</span><h3 className="poster-headline mt-2 text-2xl sm:text-3xl">Coding profiles</h3></div><span className="caption-mono text-[9px] text-ink/50">JAVA · DSA · ALGORITHMIC THINKING</span></div>
          <div className="grid gap-4 md:grid-cols-2">
            <ProfileCard platform="LeetCode" handle="Sarthak_Tanpure_01" href="https://leetcode.com/u/Sarthak_Tanpure_01/" accent="var(--accent-1)" description="Accepted-problem totals by difficulty are fetched from the live public profile whenever this page loads." />
            <ProfileCard platform="GeeksforGeeks" handle="sarthaktanpure" href={DATA.links.geeksforgeeks} accent="var(--primary)" description="Solved counts across School, Basic, Easy, Medium, and Hard refresh daily from public profile stats." />
          </div>
          {statsError && <p className="caption-mono mt-3 text-[9px] leading-relaxed text-ink/50">{statsError}</p>}
        </div>
      </div>
    </section>
  );
}
