import { ArrowLeft, BookOpen, Calendar, Compass, Layers } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';

export default function BlogHeader({
  days,
  activeDayKey,
  onSelectDay,
  tableOfContents = [],
}) {
  const activeDay = days.find((d) => d.key === activeDayKey) || days[0];

  const handleJumpTo = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Identitas Blog & Navigasi Hari */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#023E8A] text-white px-2.5 py-1 text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                Barengan.id Engineering Log
              </span>
              <Badge variant="info">{activeDay.dateLabel}</Badge>
              <Badge variant="neutral">Clean Flat • Sora</Badge>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
              {activeDay.blogTitle}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {activeDay.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 shrink-0">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 text-slate-700 px-3 py-2 font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Portal Timeline</span>
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200 px-3 py-2 font-medium">
              <Layers className="w-3.5 h-3.5 text-[#023E8A]" />
              Laravel 12 + React 19
            </span>
          </div>
        </div>

        {/* Pemilih Hari 1 s/d Hari 5 */}
        <div className="space-y-3">
          <nav aria-label="Navigasi Hari Pembelajaran" className="flex flex-wrap gap-2">
            {days.map((day) => {
              const isActive = day.key === activeDayKey;
              const isReady = day.status === 'active';
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onSelectDay(day.key)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold border transition-colors duration-150 cursor-pointer',
                    isActive
                      ? 'bg-[#023E8A] text-white border-[#023E8A]'
                      : isReady
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        : 'bg-[#F4F6F9] text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-700'
                  )}
                >
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{day.shortLabel}</span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                      isActive
                        ? 'bg-white/20 text-white'
                        : isReady
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-200/80 text-slate-600'
                    )}
                  >
                    {isReady ? 'Aktif' : 'Terjadwal'}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Table of Contents Mini (Daftar Lompat Cepat) */}
          {tableOfContents.length > 0 ? (
            <div className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#023E8A] mr-1">
                <Compass className="w-3.5 h-3.5" />
                Lompat Cepat:
              </span>
              {tableOfContents.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJumpTo(item.id)}
                  className="rounded-lg bg-white border border-slate-200 hover:border-[#023E8A] hover:text-[#023E8A] px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  {item.short}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
