// Server Component — no "use client" directive.
// Renders the per-tool SEO content block: summary paragraph,
// "How it works" steps, and an FAQ section.
// Placed below the interactive tool UI on each tool page.

import { toolSeoContent } from "@/src/config/toolSeoContent";

interface ToolSeoContentProps {
  slug: string;
}

export default function ToolSeoContent({ slug }: ToolSeoContentProps) {
  const content = toolSeoContent[slug];

  if (!content) return null;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-14 sm:px-6">
      {/* ── About this tool ── */}
      <section
        className="mt-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-xs sm:p-8"
        aria-labelledby={`${slug}-about-heading`}
      >
        <h2
          id={`${slug}-about-heading`}
          className="mb-3 text-base font-semibold text-slate-800"
        >
          About this tool
        </h2>
        <p className="text-sm leading-relaxed text-slate-500">{content.summary}</p>
      </section>

      {/* ── How it works ── */}
      <section
        className="mt-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-xs sm:p-8"
        aria-labelledby={`${slug}-how-heading`}
      >
        <h2
          id={`${slug}-how-heading`}
          className="mb-4 text-base font-semibold text-slate-800"
        >
          How it works
        </h2>
        <ol className="space-y-3">
          {content.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed text-slate-500">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ── FAQ ── */}
      <section
        className="mt-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-xs sm:p-8"
        aria-labelledby={`${slug}-faq-heading`}
      >
        <h2
          id={`${slug}-faq-heading`}
          className="mb-4 text-base font-semibold text-slate-800"
        >
          Frequently asked questions
        </h2>
        <dl className="space-y-4">
          {content.faqs.map((faq, i) => (
            <div key={i} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-sm font-semibold text-slate-700">{faq.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-500">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
