import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Globe2,
  ShieldCheck
} from 'lucide-react';

export default function USNInputSection({
  error,
  onSwitchToManual,
  onOpenWebScraper
}) {
  const [inputVal, setInputVal] = useState('');

  const isValidFormat = /^[1-4][A-Z]{2}[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$/i.test(inputVal.trim());

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isValidFormat) onOpenWebScraper?.(inputVal.trim().toUpperCase());
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(340px,0.9fr)] md:gap-16">
        <div className="max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 border-b-2 border-blue-600 pb-2 text-xs font-bold uppercase text-blue-700 dark:text-blue-300">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Official VTU Examination Results
          </div>
          <h1 className="font-heading text-4xl font-bold leading-tight text-slate-950 dark:text-white sm:text-5xl">
            Your marks, straight from the portal.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 dark:text-slate-300">
            Retrieve available VTU marks cards and turn them into a semester-by-semester GPA record.
          </p>

          <ol className="mt-9 grid gap-4 border-t border-slate-300 pt-5 dark:border-slate-700 sm:grid-cols-3">
            <li className="flex gap-3 text-sm text-slate-700 dark:text-slate-200">
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">01</span>
              Enter your USN
            </li>
            <li className="flex gap-3 text-sm text-slate-700 dark:text-slate-200">
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">02</span>
              Verify each session
            </li>
            <li className="flex gap-3 text-sm text-slate-700 dark:text-slate-200">
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">03</span>
              Review your GPA
            </li>
          </ol>
        </div>

        <div className="border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
          <div className="mb-6">
            <p className="font-mono text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">01 / Student lookup</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-slate-950 dark:text-white">Start with your USN</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Select an exam cycle in the next step and enter the CAPTCHA shown by VTU.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="usn-input-field" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              University Seat Number
            </label>
            <div className="relative">
              <input
                type="text"
                id="usn-input-field"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value.toUpperCase())}
                placeholder="4MW21CS045"
                maxLength={11}
                autoComplete="off"
                spellCheck="false"
                aria-invalid={inputVal.length > 0 && !isValidFormat}
                className="w-full border border-slate-300 bg-slate-50 px-4 py-3.5 font-mono text-lg font-semibold uppercase text-slate-950 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                autoFocus
              />
              {inputVal.length > 0 && isValidFormat && (
                <CheckCircle2 className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-600" aria-label="Valid USN format" />
              )}
            </div>
            {inputVal.length > 0 && !isValidFormat && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">Enter a valid VTU USN (e.g., 4MW21CS045 or 4MW22AIM01).</p>
            )}
            <button
              type="submit"
              disabled={!isValidFormat || !onOpenWebScraper}
              className="mt-4 flex min-h-12 w-full items-center justify-between bg-emerald-700 px-5 text-left text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Fetch Results</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          {error && (
            <div className="mt-5 flex items-start gap-3 border border-rose-200 bg-rose-50 p-4 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">{error}</p>
                <button onClick={onSwitchToManual} className="mt-2 font-semibold underline underline-offset-2">
                  Enter results manually
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <p>
              The lookup is handled by this app's server. CAPTCHA verification is required for each exam session.{' '}
              <a href="https://results.vtu.ac.in" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-slate-700 underline underline-offset-2 dark:text-slate-200">
                <Globe2 className="h-3 w-3" aria-hidden="true" /> VTU results portal
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
