
import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { runNonceReuseSimulation } from './services/api'
import type { SimulationResponse } from './services/api'

export default function AttackSimulation() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] =
    useState<SimulationResponse['data'] | null>(null)
  const [error, setError] = useState('')

  async function handleRunSimulation() {
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await runNonceReuseSimulation()

      if (!response.success || !response.data.success) {
        throw new Error('Simulation failed')
      }

      setResult(response.data)
    } catch {
      setError(
        'Could not run simulation. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.10] to-[#0d1625] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-400/10 p-3">
                <FlaskConical className="text-violet-400" size={25} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Nonce Reuse Simulation
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Isolated cryptographic security experiment
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400">
              Simulate an AES-256-GCM nonce reuse scenario using
              dummy operations and a temporary cryptographic key.
              Observe how NonceWatch AI detects the repeated nonce
              and evaluates the security risk.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleRunSimulation()}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-violet-400/15 px-6 py-4 text-sm font-semibold text-violet-200 transition hover:bg-violet-400/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Play size={18} />
            )}
            {loading ? 'Running Simulation...' : 'Run Simulation'}
          </button>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <Zap size={18} className="text-cyan-400" />
            <p className="mt-3 text-sm font-semibold text-white">
              AES-256-GCM
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Encryption algorithm
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <ShieldCheck size={18} className="text-emerald-400" />
            <p className="mt-3 text-sm font-semibold text-white">
              Isolated Environment
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Temporary simulation data
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <AlertTriangle size={18} className="text-orange-400" />
            <p className="mt-3 text-sm font-semibold text-white">
              Nonce Reuse Detection
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Automated security detection
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-orange-400/20 bg-orange-400/[0.06] p-5">
            <div className="flex items-center gap-3">
              <AlertTriangle className="shrink-0 text-orange-400" size={22} />
              <h3 className="font-semibold text-orange-300">
                {result.second_attempt.title}
              </h3>
            </div>

            <p className="mt-3 text-sm leading-7 text-slate-300">
              {result.second_attempt.description}
            </p>

            <div className="mt-4 rounded-xl bg-black/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                Security Recommendation
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {result.second_attempt.recommendation}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5">
              <p className="text-xs text-slate-500">
                First Encryption
              </p>
              <p className="mt-3 text-2xl font-bold text-white">
                #{result.first_attempt.operation_id}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <CheckCircle2 size={15} className="text-emerald-400" />
                {result.first_attempt.detected
                  ? 'Reuse detected'
                  : 'No previous reuse detected'}
              </div>
            </div>

            <div className="rounded-2xl border border-orange-400/10 bg-[#0d1625] p-5">
              <p className="text-xs text-slate-500">
                Second Encryption
              </p>
              <p className="mt-3 text-2xl font-bold text-white">
                #{result.second_attempt.operation_id}
              </p>
              <p className="mt-3 text-xs font-semibold text-orange-400">
                Severity: {result.second_attempt.severity}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5">
            <h3 className="font-semibold text-white">
              Simulation Evidence
            </h3>

            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <span className="rounded-lg bg-white/[0.05] px-3 py-2 text-slate-300">
                Same key: {result.same_key_used ? 'Yes' : 'No'}
              </span>
              <span className="rounded-lg bg-white/[0.05] px-3 py-2 text-slate-300">
                Same nonce: {result.same_nonce_used ? 'Yes' : 'No'}
              </span>
              <span className="rounded-lg bg-white/[0.05] px-3 py-2 text-slate-300">
                {result.algorithm}
              </span>
            </div>

            <p className="mt-5 border-t border-white/[0.06] pt-4 text-xs leading-6 text-slate-500">
              {result.security_note}
            </p>
          </div>
        </section>
      )}

      {!result && !error && !loading && (
        <div className="rounded-2xl border border-dashed border-white/[0.10] bg-white/[0.01] p-10 text-center">
          <FlaskConical size={32} className="mx-auto text-slate-600" />
          <h3 className="mt-4 font-semibold text-slate-300">
            Ready to Run Simulation
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">
            Start the experiment to see how NonceWatch AI identifies
            cryptographic nonce reuse.
          </p>
        </div>
      )}
    </div>
  )
}
