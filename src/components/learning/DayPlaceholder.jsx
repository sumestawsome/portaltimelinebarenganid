import { CalendarClock, ArrowLeft } from 'lucide-react';
import { Alert, Badge, Button, Card, CardBody, CardHeader } from '@/components/ui';

export default function DayPlaceholder({ day, onBackToDay1 }) {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning">Terjadwal • Konten Bertahap</Badge>
          <Badge variant="neutral">{day.dateLabel}</Badge>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {day.title} — {day.headline}
        </h2>
      </CardHeader>

      <CardBody className="space-y-5">
        <Alert variant="info" title="Modul Hari Ini Siap Ditambahkan di src/data/">
          Struktur data modular telah disiapkan agar materi dan bedah kode {day.title} dapat ditambahkan sebagai file terpisah (misal <code className="font-mono font-bold">src/data/day{day.dayNumber}.js</code>) tanpa mengubah komponen UI.
        </Alert>

        <div className="rounded-xl border border-slate-200 bg-[#F4F6F9]/70 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CalendarClock className="w-4 h-4 text-[#023E8A]" />
            <span>Rencana Cakupan Materi {day.title}</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{day.summary}</p>
        </div>

        <div>
          <Button
            variant="primary"
            onClick={onBackToDay1}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Kembali ke Materi Aktif Hari 1
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
