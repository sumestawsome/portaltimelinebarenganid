import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

export default function CodeTerminalBlock({ label, description, commands }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(commands);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan bila browser memblokir clipboard
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {(label || description) && (
        <div className="px-4 py-3 border-b border-slate-200 bg-[#F4F6F9]/70 space-y-1">
          {label ? (
            <h4 className="text-xs sm:text-sm font-bold text-slate-900">{label}</h4>
          ) : null}
          {description ? (
            <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
          ) : null}
        </div>
      )}

      <div className="bg-slate-900 text-slate-100">
        <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-slate-950/60">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Terminal className="w-3.5 h-3.5 text-sky-400" />
            Terminal / Git CLI
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Salin Perintah</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-slate-100">
          <code>{commands}</code>
        </pre>
      </div>
    </div>
  );
}
