import { Clock, FileCode2, GitBranch, GitPullRequest, Layers } from 'lucide-react';
import { Alert, Badge, Card, CardBody, CardHeader, Divider } from '@/components/ui';
import CodeTerminalBlock from '@/components/learning/CodeTerminalBlock';
import CodeWalkthroughCard from '@/components/learning/CodeWalkthroughCard';
import { ROLES_META } from '@/data/daysMeta';

export default function Day1BlogArticle({ data }) {
  const { articleSubtitle, readingMeta, chapters, closingChapter } = data;

  return (
    <article className="space-y-10">
      {/* Intro Artikel Singkat */}
      <Card>
        <CardBody className="space-y-4">
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {articleSubtitle}
          </p>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
              <Clock className="w-3.5 h-3.5 text-[#023E8A]" />
              {readingMeta.timeRange}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
              <FileCode2 className="w-3.5 h-3.5 text-[#023E8A]" />
              {readingMeta.fileCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
              <Layers className="w-3.5 h-3.5 text-[#023E8A]" />
              {readingMeta.stack}
            </span>
          </div>

          <Alert variant="info" title="Cara Membaca Artikel Bedah Kode Ini">
            Baca cerita secara kronologis dari <strong>Bab 0 sampai Penutup</strong>. Pada setiap langkah yang membahas file kode, langsung klik blok-blok kode di sebelah kiri atau gunakan tombol <strong>Sebelumnya / Selanjutnya</strong> di panel kanan yang terus mengikuti layar.
          </Alert>
        </CardBody>
      </Card>

      {/* Bab 0 s/d Bab 4 Kronologis */}
      {chapters.map((chapter) => {
        const roleMeta = ROLES_META[chapter.role] || ROLES_META.LEADER;

        return (
          <section
            key={chapter.id}
            id={chapter.id}
            className="scroll-mt-6 space-y-6"
          >
            {/* Pembuka Bab */}
            <Card>
              <CardHeader className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={roleMeta.badgeVariant}>{chapter.badge}</Badge>
                  <Badge variant="neutral">{chapter.taskId}</Badge>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug pt-0.5">
                  {chapter.title}
                </h2>
              </CardHeader>

              <CardBody className="space-y-4">
                {chapter.introParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm text-slate-700 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {/* Terminal Setup khusus Bab (jika ada, seperti L-02 & L-03) */}
                {chapter.terminalBlocks && chapter.terminalBlocks.length > 0 ? (
                  <div className="space-y-4 pt-2">
                    {chapter.terminalBlocks.map((term, tIdx) => (
                      <CodeTerminalBlock
                        key={tIdx}
                        label={term.label}
                        description={term.description}
                        commands={term.commands}
                      />
                    ))}
                  </div>
                ) : null}

                {chapter.transitionText ? (
                  <div className="rounded-xl bg-[#EBF3FE]/60 border border-[#023E8A]/15 px-4 py-3 text-xs sm:text-sm text-[#023E8A] font-medium leading-relaxed">
                    {chapter.transitionText}
                  </div>
                ) : null}
              </CardBody>
            </Card>

            {/* Langkah-Langkah Inline dalam Bab + CodeWalkthroughCard */}
            {chapter.steps && chapter.steps.length > 0 ? (
              <div className="space-y-8 pl-0 sm:pl-4 sm:border-l-2 sm:border-slate-200">
                {chapter.steps.map((step) => (
                  <div key={step.file.id} className="space-y-4">
                    <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#023E8A] text-white px-2.5 py-0.5 text-xs font-bold">
                          {step.stepLabel}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {step.stepTitle}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {step.narrative}
                      </p>
                    </div>

                    {/* Widget Split-View Spotlight Inline */}
                    <CodeWalkthroughCard key={step.file.id} file={step.file} />
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        );
      })}

      {/* Penutup Hari: Ringkasan Sinkronisasi GitHub */}
      <section id={closingChapter.id} className="scroll-mt-6">
        <Card>
          <CardHeader className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">{closingChapter.badge}</Badge>
              <Badge variant="primary">Sync dev</Badge>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {closingChapter.title}
            </h2>
          </CardHeader>

          <CardBody className="space-y-5">
            <p className="text-sm text-slate-700 leading-relaxed">
              {closingChapter.narrative}
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              {closingChapter.branchesSummary.map((item) => {
                const meta = ROLES_META[item.role] || ROLES_META.LEADER;
                return (
                  <div
                    key={item.role}
                    className="rounded-xl border border-slate-200 bg-[#F4F6F9]/60 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                        <span className="text-sm font-bold text-slate-900">
                          {meta.person}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-mono font-semibold text-[#023E8A]">
                        <GitPullRequest className="w-3 h-3" />
                        {item.prTarget}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600">
                      <GitBranch className="w-3.5 h-3.5 text-slate-400" />
                      <span>branch: {item.branch}</span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      {item.deliverable}
                    </p>
                  </div>
                );
              })}
            </div>

            <Divider label="Perintah Sinkronisasi GitHub Akhir Hari 1" />

            <CodeTerminalBlock
              label="Push Branch Anggota & Buka Pull Request ke dev"
              description="Setiap anggota memastikan migrasi / build lokal sukses, lalu push ke branch masing-masing dan membuka PR menuju branch dev."
              commands={closingChapter.syncCommand}
            />
          </CardBody>
        </Card>
      </section>
    </article>
  );
}
