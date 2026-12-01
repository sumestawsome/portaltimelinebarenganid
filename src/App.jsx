import { useState } from 'react';
import BlogHeader from '@/components/learning/BlogHeader';
import Day1BlogArticle from '@/components/learning/Day1BlogArticle';
import DayPlaceholder from '@/components/learning/DayPlaceholder';
import { day1Data } from '@/data/day1';
import { day2Data } from '@/data/day2';
import { DAYS_META } from '@/data/daysMeta';

const DAYS_CONTENT = {
  day1: day1Data,
  day2: day2Data,
};

export default function App() {
  const [activeDayKey, setActiveDayKey] = useState('day1');
  const activeDayMeta =
    DAYS_META.find((d) => d.key === activeDayKey) || DAYS_META[0];
  const activeDayData = DAYS_CONTENT[activeDayKey] || null;

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col">
      <BlogHeader
        days={DAYS_META}
        activeDayKey={activeDayKey}
        onSelectDay={setActiveDayKey}
        tableOfContents={activeDayData?.tableOfContents || []}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
        {activeDayData ? (
          <Day1BlogArticle key={activeDayKey} data={activeDayData} />
        ) : (
          <DayPlaceholder
            day={activeDayMeta}
            onBackToDay1={() => setActiveDayKey('day1')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
          <span>
            Barengan.id Engineering Learning Blog — Clean Flat &amp; Friendly Rounded (#023E8A • Sora)
          </span>
          <span>
            Kode sumber utuh diambil dari barengan-repo-review/backend/ &amp; barenganrepo/frontend/
          </span>
        </div>
      </footer>
    </div>
  );
}
