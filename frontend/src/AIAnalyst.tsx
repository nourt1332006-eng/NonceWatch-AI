
import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  BrainCircuit,
  Clock,
  Server,
  Info,
} from 'lucide-react'

import {
  runAIAnalysis,
  type AIAnalysisResult,
} from './services/api'

function AIAnalyst() {
  const [result, setResult] = useState<AIAnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')

  async function handleAnalysis() {
    setLoading(true)
    setError('')

    try {
      const response = await runAIAnalysis()

      if (!response.success || !response.data) {
        throw new Error('AI analysis request failed')
      }

      setResult(response.data)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch {
      setError(
        'Unable to complete AI analysis. Check the backend and Ollama server.'
      )
    } finally {
      setLoading(false)
    }
  }

  const ruleAnalysis = result?.rule_analysis ?? result?.analysis

  const riskLevel = ruleAnalysis?.risk_level ?? 'UNKNOWN'

  const riskStyles: Record<string, string> = {
    LOW: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-400',
    INFO: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-400',
    MEDIUM: 'border-yellow-400/20 bg-yellow-400/10 text-yellow-400',
    HIGH: 'border-orange-400/20 bg-orange-400/10 text-orange-400',
    CRITICAL: 'border-red-400/20 bg-red-400/10 text-red-400',
    UNKNOWN: 'border-slate-400/20 bg-slate-400/10 text-slate-400',
  }

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-cyan-400">
            <BrainCircuit size={20} />
            <span className="text-xs font-semibold uppercase tracking-[2px]">
              Artificial Intelligence
            </span>
          </div>

          <h2 className="text-3xl font-bold text-white">
            AI Security Analyst
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Intelligent cryptographic security analysis powered by
            local Qwen AI and deterministic security rules.
          </p>
        </div>

        <button
          onClick={handleAnalysis}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          {loading ? 'Analyzing...' : 'Run AI Analysis'}
        </button>
      </div>

      {/* AI Status */}
      <div className="grid gap-4 md:grid-cols-3">

        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
              <Cpu size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500">AI Provider</p>
              <p className="mt-1 font-semibold text-white">Ollama</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-400/10 p-3 text-violet-400">
              <BrainCircuit size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500">AI Model</p>
              <p className="mt-1 font-semibold text-white">
                {result?.model ?? 'Qwen 2.5 3B'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
              <Server size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Analysis Mode</p>
              <p className="mt-1 font-semibold text-white">Hybrid</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertTriangle size={20} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Initial State */}
      {!result && !loading && (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0d1726] px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
            <Sparkles size={30} />
          </div>

          <h3 className="text-xl font-bold text-white">
            Ready to Analyze
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
            Run an AI security analysis to inspect monitoring
            statistics, identify findings, and receive defensive
            recommendations.
          </p>

          <p className="mt-5 text-xs text-slate-500">
            Your cryptographic keys and plaintext are not sent to the AI.
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-cyan-400/20 bg-[#0d1726] px-6 py-16 text-center">
          <RefreshCw
            size={35}
            className="mx-auto animate-spin text-cyan-400"
          />

          <h3 className="mt-5 text-lg font-bold text-white">
            Analyzing Security Data
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Qwen AI is processing sanitized monitoring metadata.
          </p>
        </div>
      )}

      {/* Analysis Results */}
      {result && !loading && (
        <div className="space-y-5">

          {/* Risk Level */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[2px] text-slate-500">
                  Deterministic Risk Assessment
                </p>

                <div className="mt-3 flex items-center gap-3">
                  {riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? (
                    <ShieldAlert size={30} className="text-red-400" />
                  ) : (
                    <ShieldCheck size={30} className="text-emerald-400" />
                  )}

                  <h3 className="text-2xl font-bold text-white">
                    {riskLevel} Risk
                  </h3>
                </div>
              </div>

              <span
                className={`w-fit rounded-xl border px-4 py-2 text-sm font-bold ${riskStyles[riskLevel] ?? riskStyles.UNKNOWN}`}
              >
                {riskLevel}
              </span>
            </div>
          </div>

          {/* AI Analysis */}
          <div className="rounded-2xl border border-cyan-400/20 bg-[#0d1726] p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
                <Sparkles size={22} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  AI Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Generated by {result.model ?? 'Rule Engine'}
                </p>
              </div>
            </div>

            {result.ai_analysis ? (
              <div className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                {result.ai_analysis}
              </div>
            ) : (
              <div className="text-sm leading-7 text-slate-400">
                {result.message}
                <p className="mt-2 text-xs text-yellow-400">
                  AI fallback is active. Rule-based analysis is displayed.
                </p>
              </div>
            )}
          </div>

          {/* Findings */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-6">
            <div className="mb-5 flex items-center gap-3">
              <Activity className="text-cyan-400" size={21} />
              <h3 className="font-bold text-white">
                Security Findings
              </h3>
            </div>

            {ruleAnalysis?.findings?.length ? (
              <div className="space-y-3">
                {ruleAnalysis.findings.map((finding, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-4"
                  >
                    <Info
                      size={18}
                      className="mt-0.5 shrink-0 text-cyan-400"
                    />
                    <p className="text-sm leading-6 text-slate-300">
                      {finding}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No findings available.
              </p>
            )}
          </div>

          {/* Recommendations */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-6">
            <div className="mb-5 flex items-center gap-3">
              <CheckCircle2 className="text-emerald-400" size={21} />
              <h3 className="font-bold text-white">
                Security Recommendations
              </h3>
            </div>

            {ruleAnalysis?.recommendations?.length ? (
              <div className="space-y-3">
                {ruleAnalysis.recommendations.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-4"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-xs font-bold text-emerald-400">
                      {index + 1}
                    </span>

                    <p className="text-sm leading-6 text-slate-300">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No recommendations available.
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0d1726] p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock size={15} />
              Last analysis: {lastUpdated}
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 size={15} />
              {result.provider === 'ollama'
                ? 'Local AI Analysis Completed'
                : 'Rule-Based Fallback'}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AIAnalyst
