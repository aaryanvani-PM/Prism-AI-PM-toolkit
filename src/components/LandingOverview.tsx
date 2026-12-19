import React, { useMemo, useState } from 'react';
import {
  BarChart2, Calculator, Cpu, BookOpen, ShieldAlert, FileText,
  GitBranch, Bot, Shield, CheckCircle, ArrowRight, Play, Sparkles,
  Layers, CheckCircle2, ShieldCheck, HelpCircle
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts';
import { EconParams, EvalRunHistoryItem, ExperimentConfig, ModelSpec } from '../types';
import { EconEngine } from '../utils/econEngine';

interface LandingOverviewProps {
  onEnterStudio: () => void;
  onStartTour: () => void;
  onNavigateToTab: (tabId: string) => void;
  onOpenDocs: () => void;
  // Prefilled demo state, shown populated on first load (no CTA gate).
  econParams: EconParams;
  activeModel: ModelSpec;
  runHistory: EvalRunHistoryItem[];
  experiment: ExperimentConfig;
}

const fmtUsd = (v: number) =>
  `$${Math.round(v).toLocaleString('en-US')}`;

export const LandingOverview: React.FC<LandingOverviewProps> = ({
  onEnterStudio,
  onStartTour,
  onNavigateToTab,
  onOpenDocs,
  econParams,
  activeModel,
  runHistory,
  experiment
}) => {
  // One-click core action: stress-test the prefilled example by halving the
  // assumed cache-hit rate. Computed locally with the same EconEngine the
  // Unit Economics tab uses; the saved project is not mutated.
  const [isStressed, setIsStressed] = useState(false);
  const baseline = useMemo(
    () => EconEngine.compute(econParams, activeModel),
    [econParams, activeModel]
  );
  const stressed = useMemo(
    () => EconEngine.compute(
      { ...econParams, cacheHitPct: econParams.cacheHitPct / 2 },
      activeModel
    ),
    [econParams, activeModel]
  );
  const shown = isStressed ? stressed : baseline;
  const opexDelta = stressed.totalMonthlyAiOpEx - baseline.totalMonthlyAiOpEx;
  const opexDeltaPct = baseline.totalMonthlyAiOpEx > 0
    ? (opexDelta / baseline.totalMonthlyAiOpEx) * 100
    : 0;

  const latestRun = runHistory[runHistory.length - 1];
  const controlRate = experiment.obsControlN > 0
    ? (experiment.obsControlSucc / experiment.obsControlN) * 100
    : 0;
  const treatmentRate = experiment.obsTreatN > 0
    ? (experiment.obsTreatSucc / experiment.obsTreatN) * 100
    : 0;
  const experimentLiftPp = treatmentRate - controlRate;

  const chartData = runHistory.map(run => ({
    run: run.runId.replace('RUN-', 'R'),
    passRate: run.passRate,
    groundedness: Math.round(run.groundedness * 1000) / 10
  }));

  const costRows: Array<[string, number]> = [
    ['Inference (input + output tokens)', shown.monthlyBaseInference],
    ['Retrieval & reranking', shown.monthlyRetrievalCost],
    ['Agent tool calls & API fees', shown.monthlyAgentToolCost],
    ['Retries', shown.monthlyRetryCost],
    ['Fixed infra + training amortisation', shown.fixedInfraMonthly + shown.trainingAmortMonthly]
  ];
  const moduleCards = [
    {
      id: 'visualization',
      title: 'Evaluation Metrics & Performance Trends',
      icon: BarChart2,
      category: 'Evaluations',
      accentColor: '#38bdf8',
      summary: 'Side-by-side benchmarking and historical RAG retrieval health tracking.',
      problemItSolves: 'AI outputs drift silently across prompt or dataset versions, leading to unseen hallucinations in production.',
      howItHelps: [
        'Plots Faithfulness vs. Relevance across the last 10 evaluation runs via Recharts.',
        'Visualizes multi-vector radar comparisons (Reasoning, Speed, Cost, Context, Tools).',
        'Tracks golden pass rate progression against strict release gates (>= 90%).'
      ]
    },
    {
      id: 'models',
      title: 'Model Benchmark & Pareto Frontier',
      icon: Cpu,
      category: 'Evaluations',
      accentColor: '#34d399',
      summary: 'Data-driven model scoring with multi-factor Pareto frontier trade-offs.',
      problemItSolves: 'Choosing between frontier and fast models usually involves guesswork between price, latency, and reasoning depth.',
      howItHelps: [
        'Identifies non-dominated Pareto models where quality cannot be improved without increasing cost.',
        'Applies hard constraints (e.g. TTFT < 400ms, strict JSON, tool calling).',
        'Custom weight sliders allowing custom scoring tailored to your specific product requirements.'
      ]
    },
    {
      id: 'evals',
      title: 'Golden Dataset & Regression Studio',
      icon: BookOpen,
      category: 'Evaluations',
      accentColor: '#fbbf24',
      summary: 'Interactive test suite with human-in-the-loop review and deterministic assertions.',
      problemItSolves: 'Vague prompts break on edge cases (e.g., prompt injection, courier delays, ambiguous policies).',
      howItHelps: [
        'Run deterministic assertions on happy paths, policy disputes, and prompt injections.',
        'Human grading toggle (PASS, FAIL, REVIEW) to calibrate LLM-as-a-judge accuracy.',
        'Instant test runner with live pass-rate recalculation and pass/fail diffs.'
      ]
    },
    {
      id: 'economics',
      title: 'Unit Economics & ROI Simulator',
      icon: Calculator,
      category: 'Economics',
      accentColor: '#34d399',
      summary: 'Comprehensive financial forecasting modeled from query volumes to GPU node self-hosting.',
      problemItSolves: 'Hidden inference costs, context growth, and human escalation overheads can bankrupt AI features at scale.',
      howItHelps: [
        'Simulates prompt caching savings (up to 80% input token discount).',
        'Factors in human agent escalation costs ($/touch) and retry overheads.',
        'Computes net ROI %, monthly OpEx, and break-even daily query volumes for CFO approval memos.'
      ]
    },
    {
      id: 'agentic',
      title: 'Agentic Workflow & Deterministic HITL',
      icon: ShieldAlert,
      category: 'Economics',
      accentColor: '#f87171',
      summary: 'Policy gates, authorization caps, and Human-in-the-Loop decision simulations.',
      problemItSolves: 'Autonomous agents can leak unauthorized refunds or take irreversible destructive actions.',
      howItHelps: [
        'Enforces configurable confidence score thresholds (e.g., escalate if < 85%).',
        'Sets strict financial authorization caps (e.g., max $75 auto-refund) with signed token proofs.',
        'Simulates real incident scenarios (broken items, fraud attempts, courier delays) in real-time.'
      ]
    },
    {
      id: 'architect',
      title: 'Architecture Framework & PRD Builder',
      icon: FileText,
      category: 'Economics',
      accentColor: '#94a3b8',
      summary: '13-Factor diagnostic framework and automated, publication-ready PRD generator.',
      problemItSolves: 'Writing AI PRDs from scratch often overlooks latency SLAs, fallback trees, and compliance bounds.',
      howItHelps: [
        'Diagnoses system constraints (dynamic vs static context, cloud vs airgapped, tool calling).',
        'Ranks 8 architecture patterns (Simple Prompt, Routing, RAG, ReAct Agent, Guarded Hierarchy).',
        'Generates fully populated, copyable Markdown PRDs in real-time.'
      ]
    },
    {
      id: 'experiments',
      title: 'A/B Experiment Lab & Statistical Inference',
      icon: GitBranch,
      category: 'Safety',
      accentColor: '#a78bfa',
      summary: 'Rigorous sample size calculators, Fleiss two-proportion tests, and guardrail tracking.',
      problemItSolves: 'Shipping AI changes without statistically valid sample sizes leads to false wins or regression leakage.',
      howItHelps: [
        'Pre-configured templates for 10 common AI experiments (Prompt Tuning, Hybrid RAG, Tool Gates).',
        'Calculates required sample size based on baseline conversion, MDE %, alpha, and power.',
        'Runs continuous Welch t-tests and two-proportion z-tests on observed trial data.'
      ]
    },
    {
      id: 'security',
      title: 'Governance scenarios — simulated, not implemented',
      icon: Shield,
      category: 'Safety',
      accentColor: '#38bdf8',
      summary: 'Illustrative scenario screens for access roles, redaction, and audit logs. None of these run as a backend service in this prototype.',
      problemItSolves: 'Explores what governance questions a buyer might ask. This prototype provides no compliance certification and enforces nothing server-side.',
      howItHelps: [
        'Multi-role access switching (Chief AI Officer, Staff AI PM, Risk Engineer, Security Auditor).',
        'Simulates AES-256 encrypted API secret vaults with key rotation tracking.',
        'Real-time PII regex redaction engine for emails, credit cards, SSNs, and phone numbers.'
      ]
    }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* First-load showcase: prefilled synthetic example, populated before
          any click. What/why/how + one primary CTA on the left; live KPIs
          and the eval trend on the right. */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.15fr] gap-5">
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:p-7 space-y-4 border border-[#1f2328]">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#7d8590]">
            <span className="w-2 h-2 rounded-full bg-[#34d399] shrink-0" />
            <span>
              Synthetic demo data — a prefilled example, not measurements.
              No model connected, no API key needed.
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            Should this AI feature ship — and what will it cost?
          </h1>

          <dl className="space-y-2 text-sm leading-relaxed">
            <div className="flex gap-2.5">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#34d399] pt-1 w-12 shrink-0">What</dt>
              <dd className="text-[#a7aeb8]">
                Prism is a decision studio for AI PMs: unit economics, model
                choice, evals, guardrails and A/B gates in one place.
              </dd>
            </div>
            <div className="flex gap-2.5">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#38bdf8] pt-1 w-12 shrink-0">Why</dt>
              <dd className="text-[#a7aeb8]">
                Token price is rarely the lever that decides ROI — resolution
                and human-escalation rates usually are. Prism makes that
                visible before you build.
              </dd>
            </div>
            <div className="flex gap-2.5">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#fbbf24] pt-1 w-12 shrink-0">How</dt>
              <dd className="text-[#a7aeb8]">
                Start from the prefilled order-dispute copilot example on this
                page, stress-test one assumption, then open any module below
                to change the inputs.
              </dd>
            </div>
          </dl>

          <div className="pt-1 space-y-2.5">
            <button
              onClick={() => setIsStressed(prev => !prev)}
              aria-pressed={isStressed}
              className="flex w-full sm:w-auto items-center justify-center sm:justify-start gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0b0c0e] font-semibold text-sm hover:bg-[#f1f2f4] transition shadow-sm cursor-pointer"
            >
              <span>
                {isStressed
                  ? 'Restore baseline assumptions'
                  : `Stress-test it: halve cache hits (${econParams.cacheHitPct}% → ${econParams.cacheHitPct / 2}%)`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#7d8590]">
              <button onClick={onEnterStudio} className="underline underline-offset-2 hover:text-white transition cursor-pointer">
                Open metrics dashboard
              </button>
              <button onClick={onStartTour} className="underline underline-offset-2 hover:text-white transition cursor-pointer">
                Start interactive tour
              </button>
              <button onClick={onOpenDocs} className="underline underline-offset-2 hover:text-white transition cursor-pointer">
                Read PM playbooks &amp; docs
              </button>
            </div>
          </div>

          <div aria-live="polite" className="surface-sub rounded-lg p-3.5 text-xs leading-relaxed text-[#a7aeb8]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-white">
              Takeaway{isStressed ? ' — stress test' : ' — baseline'}:{' '}
            </span>
            {isStressed ? (
              <>
                Halving the assumed cache-hit rate raises AI OpEx by{' '}
                <strong className="text-white">{fmtUsd(opexDelta)}/mo (+{opexDeltaPct.toFixed(1)}%)</strong>{' '}
                to {fmtUsd(stressed.totalMonthlyAiOpEx)}/mo ({`$${stressed.costPerSuccessfulTask.toFixed(4)}`}/successful
                task). The verdict is unchanged: at these assumed prices cache
                tuning is second-order — protect the resolution rate and keep
                human escalation ({fmtUsd(shown.monthlyHumanEscalationCost)}/mo assumed) down first.
              </>
            ) : (
              <>
                At an assumed {econParams.dailyQueries.toLocaleString('en-US')} disputes/day on{' '}
                {activeModel.name}, AI OpEx is{' '}
                <strong className="text-white">{fmtUsd(baseline.totalMonthlyAiOpEx)}/mo</strong>{' '}
                ({`$${baseline.costPerSuccessfulTask.toFixed(4)}`}/successful task), while assumed human
                escalation costs {fmtUsd(baseline.monthlyHumanEscalationCost)}/mo.
                Escalation rate, not token price, is the decision lever — click
                the stress test to check.
              </>
            )}
          </div>
        </section>

        <div className="space-y-5">
          {/* KPI row — computed from the prefilled example, never empty */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="surface-card rounded-xl p-4 space-y-1">
              <div className="text-xs text-[#7d8590]">Cost / successful task</div>
              <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums">
                ${shown.costPerSuccessfulTask.toFixed(4)}
              </div>
              <div className="text-[11px] text-[#8c949f]">
                {activeModel.name} · {econParams.verifiedSuccessPct}% assumed verified success
              </div>
            </div>
            <div className="surface-card rounded-xl p-4 space-y-1">
              <div className="text-xs text-[#7d8590]">Monthly AI OpEx</div>
              <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums">
                {fmtUsd(shown.totalMonthlyAiOpEx)}
                <span className="text-xs text-[#7d8590] font-normal"> /mo</span>
              </div>
              <div className="text-[11px] text-[#8c949f]">
                {econParams.dailyQueries.toLocaleString('en-US')} assumed queries/day
                {isStressed ? ` · +${fmtUsd(opexDelta)} vs baseline` : ''}
              </div>
            </div>
            <div className="surface-card rounded-xl p-4 space-y-1">
              <div className="text-xs text-[#7d8590]">Eval pass rate (latest synthetic run)</div>
              <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums">
                {latestRun ? latestRun.passRate.toFixed(1) : '—'}
                <span className="text-xs text-[#7d8590] font-normal">%</span>
              </div>
              <div className="text-[11px] text-[#8c949f]">
                {latestRun ? `${latestRun.runId} · ${latestRun.mode}` : 'No runs yet'} · release gate ≥ 90%
              </div>
            </div>
            <div className="surface-card rounded-xl p-4 space-y-1">
              <div className="text-xs text-[#7d8590]">Experiment lift (synthetic observed)</div>
              <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums">
                {experimentLiftPp >= 0 ? '+' : ''}{experimentLiftPp.toFixed(1)}
                <span className="text-xs text-[#7d8590] font-normal"> pp</span>
              </div>
              <div className="text-[11px] text-[#8c949f]">
                {controlRate.toFixed(1)}% control → {treatmentRate.toFixed(1)}% treatment ·{' '}
                {(experiment.obsControlN + experiment.obsTreatN).toLocaleString('en-US')} users
              </div>
            </div>
          </div>

          {/* Eval trend chart — the same synthetic run history as the
              Evaluation Metrics tab */}
          <div className="surface-card rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Synthetic eval trend — pass rate by run</h2>
                <p className="text-[11px] text-[#7d8590]">
                  Illustrative run history for the dispute-copilot example, not measured model performance.
                </p>
              </div>
              <span className="text-[11px] text-[#7d8590] font-mono shrink-0">
                {runHistory.length} runs
              </span>
            </div>
            <div className="w-full h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="prismPassRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1f2328" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="run" tick={{ fill: '#8c949f', fontSize: 10 }} />
                  <YAxis domain={[60, 100]} tick={{ fill: '#8c949f', fontSize: 10 }} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#16181d', borderColor: '#2d3139', borderRadius: '8px', fontSize: '11px', color: '#e6edf3' }}
                    formatter={(val: any, name: any) => [`${val}%`, name]}
                  />
                  <Area
                    type="monotone"
                    dataKey="passRate"
                    name="Pass rate"
                    stroke="#34d399"
                    strokeWidth={2}
                    fill="url(#prismPassRate)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Populated tables: where the money goes (updates with the stress
          test) and the prefilled inputs behind every number above */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="surface-card rounded-xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Where monthly AI OpEx goes{isStressed ? ' — stress test' : ''}
            </h2>
            <p className="text-[11px] text-[#7d8590]">
              Computed locally from the assumptions at right. Human escalation
              ({fmtUsd(shown.monthlyHumanEscalationCost)}/mo assumed) sits outside AI OpEx.
            </p>
          </div>
          <table className="w-full text-xs">
            <tbody>
              {costRows.map(([label, value]) => (
                <tr key={label} className="border-b border-[#1f2328] last:border-0">
                  <td className="py-2 text-[#a7aeb8]">{label}</td>
                  <td className="py-2 text-right text-white tabular-nums">{fmtUsd(value)}</td>
                  <td className="py-2 pl-3 text-right text-[#7d8590] tabular-nums w-14">
                    {shown.totalMonthlyAiOpEx > 0
                      ? `${((value / shown.totalMonthlyAiOpEx) * 100).toFixed(0)}%`
                      : '—'}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="pt-2.5 font-semibold text-white">Total AI OpEx</td>
                <td className="pt-2.5 text-right font-semibold text-white tabular-nums">
                  {fmtUsd(shown.totalMonthlyAiOpEx)}/mo
                </td>
                <td className="pt-2.5 pl-3 text-right text-[#7d8590] tabular-nums">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="surface-card rounded-xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Prefilled example inputs</h2>
            <p className="text-[11px] text-[#7d8590]">
              Synthetic assumptions for the order-dispute copilot — edit them in
              Unit Economics; every figure on this page recomputes.
            </p>
          </div>
          <table className="w-full text-xs">
            <tbody>
              {([
                ['Model', `${activeModel.name} (${activeModel.provider})`],
                ['Volume', `${econParams.dailyQueries.toLocaleString('en-US')} queries/day`],
                ['Tokens per query', `${econParams.inputTokens.toLocaleString('en-US')} in + ${econParams.ragChunks} RAG chunks · ${econParams.outputTokens} out`],
                ['Cache', `${econParams.cacheEligiblePct}% eligible · ${isStressed ? econParams.cacheHitPct / 2 : econParams.cacheHitPct}% hit rate${isStressed ? ' (stress test)' : ''}`],
                ['Outcomes', `${econParams.verifiedSuccessPct}% verified success · ${econParams.humanEscalationPct}% human escalation`],
                ['Human touch cost', `$${econParams.humanCost.toFixed(2)} per escalated ticket`]
              ] as Array<[string, string]>).map(([label, value]) => (
                <tr key={label} className="border-b border-[#1f2328] last:border-0">
                  <td className="py-2 pr-2 text-[#7d8590] w-28 sm:w-36">{label}</td>
                  <td className="py-2 text-white">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section Guide Header */}
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-white">
          Studio Modules &amp; How They Help You
        </h2>
        <p className="text-xs text-[#8c949f]">
          Each section addresses a specific failure mode in the AI product management lifecycle. Click any module to jump directly to its workspace.
        </p>
      </div>

      {/* 8 Module Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {moduleCards.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.id}
              className="surface-card rounded-xl p-6 flex flex-col justify-between space-y-4 hover:border-[#363c48] transition cursor-pointer group"
              onClick={() => onNavigateToTab(mod.id)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${mod.accentColor}15`, color: mod.accentColor }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs text-[#7d8590] font-mono uppercase tracking-wider">{mod.category}</div>
                      <h3 className="text-base font-semibold text-white group-hover:text-white transition">
                        {mod.title}
                      </h3>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#484f58] group-hover:text-white transition" />
                </div>

                <p className="text-xs text-[#8c949f] leading-relaxed">
                  {mod.summary}
                </p>

                <div className="surface-sub rounded-lg p-3 space-y-1 text-xs">
                  <div className="text-[11px] font-medium text-amber-300/90 font-mono">
                    Problem It Solves:
                  </div>
                  <div className="text-[11px] text-[#7d8590]">
                    {mod.problemItSolves}
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 text-xs text-[#8c949f]">
                  <div className="text-[11px] font-medium text-white font-mono">Key Capabilities:</div>
                  <ul className="space-y-1">
                    {mod.howItHelps.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11px]">
                        <span className="text-[#34d399] font-bold">✓</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1f2328] flex items-center justify-between text-xs">
                <span className="text-[#656d76] font-mono">Launch Module</span>
                <span className="text-[#34d399] font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition">
                  Open Workspace &rarr;
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom strip: secondary routes only — the page's one primary
          action is the stress test at the top */}
      <div className="surface-sub rounded-xl p-6 border border-[#242830] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div>
          <h4 className="text-sm font-semibold text-white">Ready to evaluate your AI product?</h4>
          <p className="text-[#7d8590] mt-0.5">Start with evaluation metrics or dive into unit economics to model your monthly OpEx.</p>
        </div>
        <div className="flex items-center gap-4 shrink-0 text-[#8c949f]">
          <button onClick={onStartTour} className="underline underline-offset-2 hover:text-white transition cursor-pointer">
            Take the tour
          </button>
          <button onClick={onEnterStudio} className="underline underline-offset-2 hover:text-white transition cursor-pointer">
            Go to metrics dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
