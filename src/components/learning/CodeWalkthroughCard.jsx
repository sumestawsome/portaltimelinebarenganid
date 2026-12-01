import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileCode2,
  Link2,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, CardFooter, CardHeader } from '@/components/ui';
import { ROLES_META } from '@/data/daysMeta';
import { cn } from '@/lib/cn';

/**
 * Widget Inline Split-View Spotlight Code Walkthrough untuk disematkan langsung
 * di dalam alur artikel pembelajaran teknis.
 */
export default function CodeWalkthroughCard({ file }) {
  const [activeBlockIdx, setActiveBlockIdx] = useState(0);
  const [copiedWhole, setCopiedWhole] = useState(false);
  const blockRefs = useRef([]);

  const blockStartLines = useMemo(() => {
    if (!file?.blocks) return [];
    let currentLine = 1;
    return file.blocks.map((block) => {
      const start = currentLine;
      currentLine += block.code.split('\n').length;
      return start;
    });
  }, [file]);

  if (!file || !file.blocks?.length) return null;

  const totalBlocks = file.blocks.length;
  const safeIdx = Math.min(activeBlockIdx, totalBlocks - 1);
  const activeBlock = file.blocks[safeIdx];
  const roleMeta = ROLES_META[file.role] || ROLES_META.LEADER;

  const navigateToBlock = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= totalBlocks) return;
    setActiveBlockIdx(nextIdx);
    const target = blockRefs.current[nextIdx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCopyWholeFile = async () => {
    const fullText = file.blocks.map((b) => b.code).join('\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedWhole(true);
      setTimeout(() => setCopiedWhole(false), 1800);
    } catch {
      // Abaikan bila browser memblokir clipboard
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Kartu Informasi File */}
      <Card className="border-slate-200">
        <CardHeader className="bg-[#F4F6F9]/60 space-y-2.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={roleMeta.badgeVariant}>
                  {roleMeta.label} • {file.taskId}
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-900 break-all">
                  <FileCode2 className="w-4 h-4 text-[#023E8A] shrink-0" />
                  {file.path}
                </span>
              </div>

              <div className="flex items-start gap-1.5 text-xs text-slate-600">
                <Link2 className="w-3.5 h-3.5 text-[#023E8A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Terhubung dengan: </strong>
                  {file.connectedWith}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyWholeFile}
              leftIcon={
                copiedWhole ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )
              }
              className="shrink-0 self-start bg-white"
            >
              {copiedWhole ? 'Tersalin!' : 'Salin Kode Utuh'}
            </Button>
          </div>
        </CardHeader>

        <CardBody className="py-3.5">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900">Fungsi File Secara Umum: </strong>
            {file.summary}
          </p>
        </CardBody>
      </Card>

      {/* Split-View 2 Kolom (Kiri 7 Kolom Kode Utuh, Kanan 5 Kolom Penjelasan Sticky) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* KIRI: Kode Asli 100% Utuh dalam Blok-Blok Klik Spotlight */}
        <div className="lg:col-span-7 space-y-2.5">
          {file.blocks.map((block, idx) => {
            const isActive = idx === safeIdx;
            const lines = block.code.split('\n');
            const startLine = blockStartLines[idx] ?? 1;

            return (
              <div
                key={block.id}
                ref={(el) => {
                  blockRefs.current[idx] = el;
                }}
                onClick={() => setActiveBlockIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveBlockIdx(idx);
                  }
                }}
                className={cn(
                  'rounded-xl overflow-hidden transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#023E8A]/30',
                  isActive
                    ? 'border-2 border-[#023E8A] bg-[#EBF3FE]/35 opacity-100'
                    : 'border border-slate-200 bg-white opacity-35 hover:opacity-75'
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-between gap-2 px-3.5 py-2 border-b text-xs',
                    isActive
                      ? 'bg-[#EBF3FE] border-[#023E8A]/20 text-[#023E8A]'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0',
                        isActive
                          ? 'bg-[#023E8A] text-white'
                          : 'bg-slate-200 text-slate-700'
                      )}
                    >
                      Blok {idx + 1}
                    </span>
                    <span className="font-semibold truncate">{block.title}</span>
                  </div>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#023E8A] shrink-0">
                      <Sparkles className="w-3 h-3" />
                      Fokus
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 shrink-0">
                      Klik blok
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto bg-white">
                  <table className="w-full border-collapse text-xs font-mono leading-relaxed">
                    <tbody>
                      {lines.map((lineText, lineOffset) => (
                        <tr
                          key={lineOffset}
                          className={isActive ? 'bg-[#EBF3FE]/20' : 'bg-white'}
                        >
                          <td className="select-none text-right pr-3 pl-3 py-0.5 text-slate-400 border-r border-slate-100 w-10 align-top tabular-nums">
                            {startLine + lineOffset}
                          </td>
                          <td className="pl-3 pr-4 py-0.5 whitespace-pre text-slate-800 align-top">
                            {lineText === '' ? ' ' : lineText}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        {/* KANAN: Panel Penjelasan Sticky + Prev/Next */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <Card className="border-slate-200">
            <CardHeader className="bg-[#F4F6F9]/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="primary">
                  Blok {safeIdx + 1} dari {totalBlocks}
                </Badge>

                <div className="flex items-center gap-1.5">
                  {file.blocks.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Fokus ke Blok ${i + 1}`}
                      onClick={() => navigateToBlock(i)}
                      className={cn(
                        'h-2 rounded-full transition-all cursor-pointer',
                        i === safeIdx
                          ? 'w-5 bg-[#023E8A]'
                          : 'w-2 bg-slate-300 hover:bg-slate-400'
                      )}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  {activeBlock.title}
                </h4>
                <div className="mt-1.5 inline-flex items-center rounded-md bg-[#EBF3FE] px-2.5 py-1 text-xs font-mono font-semibold text-[#023E8A]">
                  {activeBlock.functionName}
                </div>
              </div>
            </CardHeader>

            <CardBody className="space-y-4 max-h-[65vh] overflow-y-auto">
              <div className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-3.5 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#023E8A]">
                  Gambaran Besar Blok Ini
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {activeBlock.overview}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Penjelasan Baris &amp; Percabangan Logika
                </p>

                {activeBlock.annotations.map((ann, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-3 space-y-1"
                  >
                    <p className="text-xs font-mono font-bold text-[#023E8A] break-words">
                      {ann.label}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {ann.text}
                    </p>
                  </div>
                ))}
              </div>
            </CardBody>

            <CardFooter className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safeIdx === 0}
                onClick={() => navigateToBlock(safeIdx - 1)}
                leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Sebelumnya
              </Button>

              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {safeIdx + 1} / {totalBlocks}
              </span>

              <Button
                variant="primary"
                size="sm"
                disabled={safeIdx >= totalBlocks - 1}
                onClick={() => navigateToBlock(safeIdx + 1)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Selanjutnya
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
