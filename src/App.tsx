import { useEffect, useMemo, useRef, useState } from 'react';
import profile from './data/profile.json';
import reelsData from './data/reels.json';

type Pkg = (typeof profile.packages)[number];
type Goal = (typeof profile.goals)[number];
type Reel = (typeof reelsData.items)[number];

const idr = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
const waReady = profile.whatsappConfigured && /^628\d{7,12}$/.test(profile.whatsappNumber) && !/^6280+$/.test(profile.whatsappNumber);
const waUrl = (message: string) => (waReady ? `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(message)}` : null);
const weeksFor = (sessions: number, freq: number) => Math.ceil(sessions / freq);

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}

function useDialog(onClose: () => void) {
  const ref = useRef<any>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const node = ref.current as HTMLElement | null;
    const focusables = () => Array.from(node?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])') ?? []).filter((el) => el.offsetParent !== null);
    (focusables()[0] ?? node)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) { e.preventDefault(); node?.focus(); return; }
      const first = items[0]; const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); document.body.style.overflow = prevOverflow; trigger?.focus?.(); };
  }, []);
  return ref;
}

function SectionHead({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (<div className="max-w-3xl">
    <p className="eyebrow text-xs font-bold text-ember">{eyebrow}</p>
    <h2 className="display mt-3 text-4xl font-black uppercase leading-[0.95] sm:text-6xl">{title}</h2>
    {copy && <p className="mt-4 leading-relaxed text-smoke">{copy}</p>}
  </div>);
}

const btnPrimary = 'inline-flex min-h-12 items-center justify-center gap-2 bg-ember px-6 py-3 font-bold uppercase tracking-wide text-white transition hover:bg-ember-bright disabled:cursor-not-allowed disabled:opacity-50';
const btnGhost = 'inline-flex min-h-12 items-center justify-center gap-2 border border-line px-6 py-3 font-bold uppercase tracking-wide text-bone transition hover:border-ember hover:text-ember-bright';
const inputCls = 'min-h-12 w-full border border-line bg-ink px-4 py-3 text-bone placeholder:text-smoke/60';
const labelCls = 'mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-smoke';

function Choice<T extends string | number>({ options, value, onChange, ariaLabel }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; ariaLabel: string }) {
  return (<div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button key={String(o.value)} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
        className={`min-h-11 border px-4 py-2 font-semibold transition ${value === o.value ? 'border-ember bg-ember text-white' : 'border-line bg-coal text-bone hover:border-ember'}`}>{o.label}</button>
    ))}
  </div>);
}

export default function App() {
  const [pkgId, setPkgId] = useState(profile.packages[1]?.id ?? profile.packages[0].id);
  const [goalId, setGoalId] = useState(profile.goals[0].id);
  const [freq, setFreq] = useState(3);
  const [level, setLevel] = useState(profile.levels[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeReel, setActiveReel] = useState<Reel | null>(null);
  const [toast, setToast] = useState('');

  const pkg: Pkg = profile.packages.find((p) => p.id === pkgId) ?? profile.packages[0];
  const goal: Goal = profile.goals.find((g) => g.id === goalId) ?? profile.goals[0];
  const other = profile.packages.find((p) => p.id !== pkg.id) ?? pkg;
  const perSession = pkg.priceIdr / pkg.sessions;
  const otherPerSession = other.priceIdr / other.sessions;
  const savingPerSession = otherPerSession - perSession;
  const weeks = weeksFor(pkg.sessions, freq);

  const bookingMessage = useMemo(() => [
    `Halo Coach, saya ingin booking ${profile.brand} (${profile.collaboration}).`,
    `Paket: ${pkg.name} (${idr(pkg.priceIdr)})`,
    `Tujuan: ${goal.label}`,
    `Frekuensi: ${freq}x per minggu (estimasi ${weeks} minggu)`,
    `Level: ${level}`,
    'Mohon info jadwal & langkah berikutnya. Terima kasih!',
  ].join('\n'), [pkg, goal, freq, weeks, level]);

  const notifyCopy = async (text: string) => setToast(await copyText(text) ? 'Pesan tersalin. Tempel di WhatsApp untuk mengirim.' : 'Gagal menyalin otomatis — salin teks pesan secara manual.');

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const closeDrawer = () => { setDrawerOpen(false); setToast(''); };
  const closeReel = () => { setActiveReel(null); setToast(''); };

  return (<div className="min-h-screen bg-ink text-bone">
    <a href="#pricing" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ember focus:px-4 focus:py-2">Lewati ke harga paket</a>
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <a href="#top" className="font-black uppercase tracking-tight">{profile.brand}<span className="text-ember">.</span></a>
        <nav onClick={() => setToast('')} aria-label="Navigasi utama" className="hidden gap-7 text-sm font-semibold uppercase tracking-wide text-smoke md:flex">
          <a className="hover:text-bone" href="#pricing">Paket</a><a className="hover:text-bone" href="#matcher">Program</a>
          <a className="hover:text-bone" href="#reels">Konten</a><a className="hover:text-bone" href="#contact">Kontak</a>
        </nav>
        <button type="button" onClick={() => setDrawerOpen(true)} className="bg-ember px-4 py-2 text-sm font-bold uppercase text-white hover:bg-ember-bright">Booking</button>
      </div>
    </header>

    <main id="top">
      {/* HERO */}
      <section className="grain relative overflow-hidden border-b border-line">
        <div aria-hidden className="absolute -right-24 top-0 h-full w-1/2 rotate-6 bg-gradient-to-b from-ember/25 via-ember/5 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="rise">
            <p className="eyebrow text-xs font-bold text-ember">{profile.city} · {profile.role} · {profile.credentials.join(' · ')}</p>
            <h1 className="display mt-5 text-[clamp(3.2rem,10vw,7.5rem)] font-black uppercase leading-[0.88]">Train<br />with<br /><span className="text-ember">intent.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-smoke">{profile.heroCopy}</p>
            <p className="mt-4 font-bold uppercase tracking-wide">{profile.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#pricing" className={btnPrimary}>Lihat paket</a>
              <a href={profile.instagramUrl} target="_blank" rel="noreferrer" className={btnGhost}>Instagram {profile.instagramHandle}</a>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-line border-y border-line py-5">
              {profile.packages.map((p) => (<div key={p.id} className="px-4 first:pl-0"><dt className="text-xs uppercase tracking-widest text-smoke">{p.name}</dt><dd className="mt-1 font-black sm:text-xl">{idr(p.priceIdr)}</dd></div>))}
              <div className="px-4"><dt className="text-xs uppercase tracking-widest text-smoke">Kolaborasi</dt><dd className="mt-1 font-black sm:text-xl">{profile.collaboration}</dd></div>
            </dl>
          </div>
          <figure className="relative mx-auto w-full max-w-[440px] shadow-2xl shadow-black/60 xl:max-w-[480px]">
            <div className="relative aspect-[653/881] overflow-hidden border border-line bg-black bg-gradient-to-br from-panel via-coal to-ember/30">
              <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <p className="eyebrow text-xs font-bold text-ember">{profile.brand} × {profile.collaboration}</p>
                <p className="display mt-3 text-3xl font-black uppercase">Strong is a skill.<br />We coach it.</p>
              </div>
              <img src={asset(profile.assets.heroPoster)} width={653} height={881} loading="eager" decoding="async" alt={`Poster ${profile.collaboration} × ${profile.brand}: Personal Trainer pricelist 12 sessions Rp 2.000.000 dan 20 sessions Rp 3.000.000, dengan personalized training program, nutrition and meal planning, serta progress tracking`} className="absolute inset-0 h-full w-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <figcaption className="border border-t-0 border-line bg-coal p-5 sm:p-6">
              <p className="eyebrow text-xs font-bold text-ember">{profile.brand} × {profile.collaboration}</p>
              <p className="display mt-2 text-2xl font-black uppercase sm:text-3xl">Strong is a skill. We coach it.</p>
              <p className="mt-3 text-sm text-smoke">{profile.gymLocationConfigured ? profile.gymLocation : `Lokasi gym: ${profile.gymLocation}`}</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
        <SectionHead eyebrow="Interactive pricing" title="Pilih ritme latihanmu" copy="Bandingkan paket, ubah frekuensi, dan lihat harga per sesi serta estimasi durasi secara langsung. Semua angka dihitung dari data paket yang sama." />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {profile.packages.map((p) => {
            const selected = p.id === pkg.id;
            return (<article key={p.id} className={`border p-6 transition sm:p-8 ${selected ? 'border-ember bg-panel' : 'border-line bg-coal hover:border-smoke'}`}>
              <div className="flex items-start justify-between gap-4">
                <h3 className="display text-3xl font-black uppercase">{p.name}</h3>
                {p.priceIdr / p.sessions === Math.min(...profile.packages.map((x) => x.priceIdr / x.sessions)) && <span className="bg-ember px-3 py-1 text-xs font-black uppercase text-white">Per sesi termurah</span>}
              </div>
              <p className="display mt-5 text-5xl font-black">{idr(p.priceIdr)}</p>
              <p className="mt-2 text-smoke">{idr(Math.round(p.priceIdr / p.sessions))} / sesi · estimasi {weeksFor(p.sessions, freq)} minggu pada {freq}x/minggu</p>
              <ul className="mt-6 space-y-3">{p.benefits.map((b) => <li key={b} className="flex gap-3"><span aria-hidden className="font-black text-ember">✓</span>{b}</li>)}</ul>
              <button type="button" aria-pressed={selected} onClick={() => setPkgId(p.id)} className={`${selected ? btnPrimary : btnGhost} mt-8 w-full`}>{selected ? 'Paket terpilih' : `Pilih ${p.name}`}</button>
            </article>);
          })}
        </div>

        <div className="mt-6 grid gap-8 border border-line bg-coal p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-7">
            <div><span className={labelCls}>Frekuensi latihan</span><Choice ariaLabel="Frekuensi per minggu" value={freq} onChange={setFreq} options={[{ value: 2, label: '2x / minggu' }, { value: 3, label: '3x / minggu' }]} /></div>
            <div><label htmlFor="pricing-goal" className={labelCls}>Tujuanmu</label>
              <select id="pricing-goal" value={goalId} onChange={(e) => setGoalId(e.target.value)} className={inputCls}>{profile.goals.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></div>
            <div><span className={labelCls}>Level</span><Choice ariaLabel="Level latihan" value={level} onChange={setLevel} options={profile.levels.map((l) => ({ value: l, label: l }))} /></div>
          </div>
          <div aria-live="polite" className="border border-line bg-ink p-6">
            <p className="eyebrow text-xs font-bold text-ember">Simulasi {pkg.name}</p>
            <dl className="mt-5 space-y-4">
              <div className="flex justify-between gap-4"><dt className="text-smoke">Harga per sesi</dt><dd className="font-black">{idr(Math.round(perSession))}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-smoke">Estimasi durasi ({freq}x/minggu)</dt><dd className="font-black">± {weeks} minggu</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-smoke">{savingPerSession >= 0 ? `Hemat per sesi vs ${other.name}` : `Selisih per sesi vs ${other.name}`}</dt><dd className="font-black text-ember-bright">{idr(Math.round(Math.abs(savingPerSession)))}</dd></div>
              <div className="flex justify-between gap-4 border-t border-line pt-4"><dt className="text-smoke">{savingPerSession >= 0 ? `Total hemat untuk ${pkg.sessions} sesi dibanding tarif per sesi ${other.name}` : `Total selisih untuk ${pkg.sessions} sesi dibanding tarif per sesi ${other.name}`}</dt><dd className="shrink-0 font-black text-ember-bright">{idr(Math.round(Math.abs(savingPerSession * pkg.sessions)))}</dd></div>
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-smoke">Catatan: perbandingan di atas memakai tarif per sesi paket lain sebagai acuan, bukan potongan harga dari total paket ini.</p>
            {waUrl(bookingMessage) ? (
              <a href={waUrl(bookingMessage)!} target="_blank" rel="noreferrer" className={`${btnPrimary} mt-6 w-full`}>Book via WhatsApp</a>
            ) : (<>
              <button type="button" onClick={() => { void notifyCopy(bookingMessage); setDrawerOpen(true); }} className={`${btnPrimary} mt-6 w-full`}>Book via WhatsApp</button>
              <p className="mt-3 text-sm text-smoke">Nomor WhatsApp belum dikonfigurasi, jadi tombol ini menyalin template pesan dan membuka form booking — bukan membuka tautan wa.me yang rusak.</p>
            </>)}
          </div>
        </div>
      </section>

      <Matcher goal={goal} goalId={goalId} setGoalId={setGoalId} level={level} setLevel={setLevel} freq={freq} setFreq={setFreq} onPickPackage={(id) => { setPkgId(id); document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }); }} />
      <Reels onOpen={setActiveReel} onAsk={(r) => { void notifyCopy(`Halo Coach, saya mau tanya soal konten "${r.title}" (${r.category}). Boleh dijelaskan lebih lanjut?`); setDrawerOpen(true); }} />

      {/* CONTACT */}
      <section id="contact" className="border-t border-line bg-coal">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Quick contact" title="Mulai dari satu pesan" copy="Tidak perlu backend atau akun. Rakit pesan booking, salin, lalu kirim lewat WhatsApp atau DM Instagram." />
            <div className="mt-8 space-y-3 text-smoke">
              <p><strong className="text-bone">Instagram:</strong> <a className="underline decoration-ember underline-offset-4" href={profile.instagramUrl} target="_blank" rel="noreferrer">{profile.instagramHandle}</a></p>
              <p><strong className="text-bone">Lokasi:</strong> {profile.gymLocation}</p>
              <p><strong className="text-bone">WhatsApp:</strong> {waReady && waUrl(bookingMessage) ? <a className="underline decoration-ember underline-offset-4" href={waUrl(bookingMessage)!} target="_blank" rel="noreferrer">+{profile.whatsappNumber}</a> : 'Belum dikonfigurasi (placeholder di data profil)'}</p>
            </div>
          </div>
          <div className="border border-line bg-ink p-6">
            <label htmlFor="template" className={labelCls}>Template pesan booking</label>
            <textarea id="template" readOnly rows={7} value={bookingMessage} className={`${inputCls} resize-y leading-relaxed`} />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void notifyCopy(bookingMessage)} className={btnPrimary}>Salin template</button>
              <button type="button" onClick={() => setDrawerOpen(true)} className={btnGhost}>Buka form booking</button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer className="border-t border-line px-5 py-10 text-center text-sm text-smoke">
      <p className="font-black uppercase text-bone">{profile.brand} × {profile.collaboration}</p>
      <p className="mt-2">{profile.role} · {profile.city} · {profile.credentials.join(' · ')}</p>
    </footer>

    <button type="button" onClick={() => setDrawerOpen(true)} className="fixed bottom-5 right-5 z-40 hidden bg-ember xl:inline-flex px-5 py-3 font-black uppercase text-white shadow-2xl shadow-black/60 hover:bg-ember-bright">Booking</button>
    <div aria-live="polite" className="pointer-events-none fixed bottom-24 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
      {toast && <p className="border border-ember bg-ink px-5 py-4 text-center font-semibold shadow-2xl">{toast}</p>}
    </div>

    {drawerOpen && <BookingDrawer pkg={pkg} goal={goal} freq={freq} weeks={weeks} level={level} setPkgId={setPkgId} setGoalId={setGoalId} setFreq={setFreq} setLevel={setLevel} onClose={closeDrawer} onCopy={notifyCopy} />}
    {activeReel && <ReelModal reel={activeReel} onClose={closeReel} onAsk={() => { void notifyCopy(`Halo Coach, saya mau tanya soal konten "${activeReel.title}" (${activeReel.category}). Boleh dijelaskan lebih lanjut?`); setActiveReel(null); setDrawerOpen(true); }} />}
  </div>);
}

function Matcher({ goal, goalId, setGoalId, level, setLevel, freq, setFreq, onPickPackage }: {
  goal: Goal; goalId: string; setGoalId: (v: string) => void; level: string; setLevel: (v: string) => void;
  freq: number; setFreq: (v: number) => void; onPickPackage: (id: string) => void;
}) {
  const [sex, setSex] = useState<'Perempuan' | 'Laki-laki'>('Perempuan');
  const [age, setAge] = useState(28); const [weight, setWeight] = useState(65); const [height, setHeight] = useState(165);
  const valid = age >= 14 && age <= 90 && weight >= 35 && weight <= 250 && height >= 120 && height <= 230;
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'Laki-laki' ? 5 : -161);
  const activity = freq >= 4 ? 1.725 : freq === 3 ? 1.55 : 1.375;
  const target = Math.round((bmr * activity + goal.calorieAdjustment) / 10) * 10;
  const protein: [number, number] = [Math.round(weight * goal.proteinPerKg[0]), Math.round(weight * goal.proteinPerKg[1])];
  const recommended = (freq >= 3 || level !== profile.levels[0]) ? profile.packages[profile.packages.length - 1] : profile.packages[0];
  const num = (label: string, id: string, value: number, set: (n: number) => void, min: number, max: number, unit: string) => (
    <div><label htmlFor={id} className={labelCls}>{label} ({unit})</label>
      <input id={id} type="number" inputMode="numeric" min={min} max={max} value={Number.isNaN(value) ? '' : value} onChange={(e) => set(e.target.valueAsNumber)} className={inputCls} /></div>
  );
  return (<section id="matcher" className="border-y border-line bg-coal">
    <div className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
      <SectionHead eyebrow="Goal & program matcher" title="Program yang cocok untukmu" copy="Pilih tujuan, level, dan frekuensi. Kami sarankan paket dan fokus program, plus estimasi kasar kalori & protein harian." />
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-7 border border-line bg-ink p-6 sm:p-8">
          <div><span className={labelCls}>Tujuan</span><Choice ariaLabel="Tujuan program" value={goalId} onChange={setGoalId} options={profile.goals.map((g) => ({ value: g.id, label: g.label }))} /></div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div><span className={labelCls}>Level</span><Choice ariaLabel="Level program" value={level} onChange={setLevel} options={profile.levels.map((l) => ({ value: l, label: l }))} /></div>
            <div><span className={labelCls}>Target latihan / minggu</span><Choice ariaLabel="Target latihan per minggu" value={freq} onChange={setFreq} options={[2, 3].map((n) => ({ value: n, label: `${n}x` }))} /></div>
          </div>
          <div><span className={labelCls}>Jenis kelamin (untuk rumus estimasi)</span><Choice ariaLabel="Jenis kelamin" value={sex} onChange={setSex} options={[{ value: 'Perempuan' as const, label: 'Perempuan' }, { value: 'Laki-laki' as const, label: 'Laki-laki' }]} /></div>
          <div className="grid grid-cols-3 gap-4">{num('Usia', 'age', age, setAge, 14, 90, 'tahun')}{num('Berat', 'weight', weight, setWeight, 35, 250, 'kg')}{num('Tinggi', 'height', height, setHeight, 120, 230, 'cm')}</div>
        </div>
        <div aria-live="polite" className="border border-ember/60 bg-panel p-6 sm:p-8">
          <p className="eyebrow text-xs font-bold text-ember">Rekomendasi untuk {goal.label} · {level} · {freq}x/minggu</p>
          <h3 className="display mt-3 text-4xl font-black uppercase">{recommended.name}</h3>
          <p className="mt-2 text-smoke">{idr(recommended.priceIdr)} · ± {weeksFor(recommended.sessions, freq)} minggu · {idr(Math.round(recommended.priceIdr / recommended.sessions))}/sesi</p>
          <p className="mt-5 leading-relaxed"><strong>Fokus program:</strong> {goal.focus}</p>
          {valid ? (<dl className="mt-6 grid grid-cols-2 gap-4">
            <div className="border border-line bg-ink p-4"><dt className="text-xs uppercase tracking-widest text-smoke">Estimasi kalori / hari</dt><dd className="mt-2 text-2xl font-black">{target.toLocaleString('id-ID')} <span className="text-sm text-smoke">kkal</span></dd><dd className="mt-1 text-sm text-smoke">rentang kasar {(target - 150).toLocaleString('id-ID')}–{(target + 150).toLocaleString('id-ID')}</dd></div>
            <div className="border border-line bg-ink p-4"><dt className="text-xs uppercase tracking-widest text-smoke">Estimasi protein / hari</dt><dd className="mt-2 text-2xl font-black">{protein[0]}–{protein[1]} <span className="text-sm text-smoke">gram</span></dd><dd className="mt-1 text-sm text-smoke">{goal.proteinPerKg[0]}–{goal.proteinPerKg[1]} g/kg berat badan</dd></div>
          </dl>) : <p className="mt-6 border border-ember bg-ink p-4">Isi usia, berat, dan tinggi dalam rentang wajar untuk melihat estimasi.</p>}
          <p className="mt-5 text-sm leading-relaxed text-smoke"><strong className="text-bone">Disclaimer:</strong> Estimasi kasar memakai rumus Mifflin-St Jeor, faktor aktivitas dari frekuensi latihan, dan penyesuaian tujuan ({goal.calorieAdjustment > 0 ? '+' : ''}{goal.calorieAdjustment} kkal). Ini bukan nasihat medis, diagnosis, atau janji hasil. Konsultasikan kondisi kesehatan, kehamilan, cedera, atau obat-obatan ke tenaga medis sebelum memulai program.</p>
          <button type="button" onClick={() => onPickPackage(recommended.id)} className={`${btnPrimary} mt-6 w-full`}>Pakai rekomendasi ini</button>
        </div>
      </div>
    </div>
  </section>);
}

function Reels({ onOpen, onAsk }: { onOpen: (r: Reel) => void; onAsk: (r: Reel) => void }) {
  const categories = useMemo(() => ['Semua', ...Array.from(new Set(reelsData.items.map((r) => r.category)))], []);
  const [category, setCategory] = useState('Semua'); const [query, setQuery] = useState('');
  const items = reelsData.items.filter((r) => (category === 'Semua' || r.category === category) && `${r.title} ${r.category} ${r.summary}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (<section id="reels" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
    <SectionHead eyebrow="Content hub" title="Belajar sebelum latihan" copy="Video asli dari Instagram @viry.coaching, diputar langsung di sini. Tombol Instagram membuka reel sumbernya." />
    <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <Choice ariaLabel="Filter kategori konten" value={category} onChange={setCategory} options={categories.map((c) => ({ value: c, label: c }))} />
      <div className="w-full max-w-sm"><label htmlFor="reel-search" className={labelCls}>Cari judul / topik</label>
        <input id="reel-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="mis. progres, vertical pull, ATLAS PRO" className={inputCls} /></div>
    </div>
    {items.length === 0 ? <p className="mt-10 border border-line bg-coal p-8 text-smoke">Tidak ada konten yang cocok. Coba kata kunci atau kategori lain.</p> : (
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (<article key={r.id} className="group overflow-hidden border border-line bg-coal transition hover:border-ember">
          <button type="button" onClick={() => onOpen(r)} className="block w-full text-left" aria-label={`Buka ringkasan: ${r.title}`}>
            <span className="relative block aspect-[4/5] overflow-hidden bg-gradient-to-br from-panel to-ember/40">
              <img src={asset(r.poster)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="absolute left-4 top-4 bg-ember px-3 py-1 text-xs font-black uppercase text-white">{r.category}</span>
              <span className="absolute bottom-4 right-4 bg-black/80 px-2 py-1 text-xs font-bold">{r.duration}</span>
            </span>
            <span className="block p-5"><span className="display block text-2xl font-black leading-tight">{r.title}</span>
              <span className="mt-3 block leading-relaxed text-smoke">{r.summary}</span></span>
          </button>
          <div className="flex gap-2 px-5 pb-5">
            <button type="button" onClick={() => onAsk(r)} className="min-h-11 flex-1 border border-line px-3 py-2 text-sm font-bold uppercase hover:border-ember">Tanya coach</button>
            <a href={r.instagramUrl ?? profile.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center border border-line px-3 py-2 text-sm font-bold uppercase hover:border-ember">Instagram</a>
          </div>
        </article>))}
      </div>)}
  </section>);
}

function ReelModal({ reel, onClose, onAsk }: { reel: Reel; onClose: () => void; onAsk: () => void }) {
  const [videoError, setVideoError] = useState(false);
  const dialogRef = useDialog(onClose);
  return (<div className="fixed inset-0 z-50 flex items-end bg-black/80 p-0 sm:items-center sm:justify-center sm:p-6" role="presentation" onClick={onClose}>
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="reel-title" className="max-h-[92vh] outline-none w-full max-w-2xl overflow-y-auto border border-line bg-coal p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-4">
        <div><p className="eyebrow text-xs font-bold text-ember">{reel.category} · {reel.duration}</p>
          <h3 id="reel-title" className="display mt-2 text-3xl font-black leading-tight">{reel.title}</h3></div>
        <button type="button" onClick={onClose} aria-label="Tutup ringkasan" className="min-h-11 min-w-11 border border-line text-xl hover:border-ember">×</button>
      </div>
      <div className="mx-auto mt-6 w-full max-w-sm overflow-hidden border border-line bg-black">
        {videoError ? <p className="p-6 text-sm leading-relaxed text-smoke">Video lokal gagal dimuat. Buka reel aslinya lewat tombol Instagram di bawah.</p> : <video key={reel.id} src={asset(reel.video)} poster={asset(reel.poster)} controls playsInline preload="metadata" className="aspect-[9/16] w-full object-cover" onError={() => setVideoError(true)} />}
      </div>
      <p className="mt-5 leading-relaxed text-smoke">{reel.summary}</p>
      <p className="mt-2 text-sm text-smoke">Dipublikasikan {reel.publishedAt} · sumber: Instagram {profile.instagramHandle}</p>
      <h4 className="mt-6 font-black uppercase tracking-wide">Ringkasan konten</h4>
      <ul className="mt-3 space-y-3">{reel.points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden className="font-black text-ember">✓</span>{p}</li>)}</ul>
      {reel.isPlaceholderUrl && <p className="mt-5 text-sm text-smoke">URL reel spesifik belum diisi; tombol Instagram membuka profil {profile.instagramHandle}.</p>}
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={onAsk} className={btnPrimary}>Tanya coach</button>
        <a href={reel.instagramUrl ?? profile.instagramUrl} target="_blank" rel="noreferrer" className={btnGhost}>Buka Instagram</a>
      </div>
    </div>
  </div>);
}

function BookingDrawer(props: {
  pkg: Pkg; goal: Goal; freq: number; weeks: number; level: string;
  setPkgId: (v: string) => void; setGoalId: (v: string) => void; setFreq: (v: number) => void; setLevel: (v: string) => void;
  onClose: () => void; onCopy: (text: string) => Promise<void>;
}) {
  const dialogRef = useDialog(props.onClose);
  const [name, setName] = useState(''); const [time, setTime] = useState(''); const [note, setNote] = useState('');
  const message = [
    `Halo Coach, saya ${name.trim() || '(nama)'} ingin booking ${profile.brand} (${profile.collaboration}).`,
    `Paket: ${props.pkg.name} (${idr(props.pkg.priceIdr)})`,
    `Tujuan: ${props.goal.label} · Level: ${props.level}`,
    `Frekuensi: ${props.freq}x per minggu (estimasi ${props.weeks} minggu)`,
    time.trim() ? `Waktu yang diinginkan: ${time.trim()}` : '',
    note.trim() ? `Catatan: ${note.trim()}` : '',
    'Mohon info jadwal & langkah berikutnya. Terima kasih!',
  ].filter(Boolean).join('\n');
  const url = waUrl(message);
  return (<div className="fixed inset-0 z-50 bg-black/80" role="presentation" onClick={props.onClose}>
    <aside ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="booking-title" className="absolute outline-none right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-line bg-coal p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-4">
        <div><p className="eyebrow text-xs font-bold text-ember">Quick contact</p><h3 id="booking-title" className="display mt-2 text-3xl font-black uppercase">Booking drawer</h3></div>
        <button type="button" onClick={props.onClose} aria-label="Tutup form booking" className="min-h-11 min-w-11 border border-line text-xl hover:border-ember">×</button>
      </div>
      <form className="mt-7 space-y-5" onSubmit={(e) => e.preventDefault()}>
        <div><label htmlFor="bk-name" className={labelCls}>Nama</label><input id="bk-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" className={inputCls} /></div>
        <div><label htmlFor="bk-pkg" className={labelCls}>Paket</label><select id="bk-pkg" value={props.pkg.id} onChange={(e) => props.setPkgId(e.target.value)} className={inputCls}>{profile.packages.map((p) => <option key={p.id} value={p.id}>{p.name} — {idr(p.priceIdr)}</option>)}</select></div>
        <div><label htmlFor="bk-goal" className={labelCls}>Tujuan</label><select id="bk-goal" value={props.goal.id} onChange={(e) => props.setGoalId(e.target.value)} className={inputCls}>{profile.goals.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><span className={labelCls}>Frekuensi</span><Choice ariaLabel="Frekuensi booking" value={props.freq} onChange={props.setFreq} options={[{ value: 2, label: '2x' }, { value: 3, label: '3x' }]} /></div>
          <div><label htmlFor="bk-level" className={labelCls}>Level</label><select id="bk-level" value={props.level} onChange={(e) => props.setLevel(e.target.value)} className={inputCls}>{profile.levels.map((l) => <option key={l}>{l}</option>)}</select></div>
        </div>
        <div><label htmlFor="bk-time" className={labelCls}>Waktu yang diinginkan (opsional)</label><input id="bk-time" value={time} onChange={(e) => setTime(e.target.value)} placeholder="mis. Senin/Rabu sore" className={inputCls} /></div>
        <div><label htmlFor="bk-note" className={labelCls}>Catatan (opsional)</label><textarea id="bk-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Kondisi, pertanyaan, atau preferensi" className={`${inputCls} resize-y`} /></div>
        <div><label htmlFor="bk-message" className={labelCls}>Pesan otomatis</label><textarea id="bk-message" readOnly rows={8} value={message} className={`${inputCls} resize-y leading-relaxed`} /></div>
        <button type="button" onClick={() => void props.onCopy(message)} className={`${btnGhost} w-full`}>Salin pesan WhatsApp</button>
        {url ? <a href={url} target="_blank" rel="noreferrer" className={`${btnPrimary} w-full`}>Kirim via WhatsApp</a>
          : <p className="border border-line bg-ink p-4 text-sm leading-relaxed text-smoke">Nomor WhatsApp belum dikonfigurasi. Salin pesan di atas lalu kirim lewat DM <a className="underline decoration-ember underline-offset-4" href={profile.instagramUrl} target="_blank" rel="noreferrer">Instagram {profile.instagramHandle}</a>, atau isi nomor asli di data profil untuk mengaktifkan tautan wa.me.</p>}
      </form>
    </aside>
  </div>);
}
