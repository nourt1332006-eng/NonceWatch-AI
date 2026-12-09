
import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Info,
} from 'lucide-react'

import {
  getThreatDetections,
  type ThreatDetection,
} from './services/api'

export default function ThreatDetectionPage() {
  const [threats, setThreats] = useState<ThreatDetection[]>([])
  const [total, setTotal] = useState(0)
  const [critical, setCritical] = useState(0)
  const [simulations, setSimulations] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')

  async function loadThreats() {
    setLoading(true)
    setError('')

    try {
      const response = await getThreatDetections()

      if (!response.success) {
        throw new Error('Threat detection request failed')
      }

      setThreats(response.data.threats)
      setTotal(response.data.total_threats)
      setCritical(response.data.critical_threats)
      setSimulations(response.data.simulation_detections)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch {
      setError(
        'Unable to load threat detections. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadThreats()
  }, [])

  const metrics = [
    {
      label: 'Total Detections',
      value: total,
      icon: ShieldAlert,
      color: 'text-cyan-300',
    },
    {
      label: 'Critical Threats',
      value: critical,
      icon: AlertTriangle,
      color: 'text-red-400',
    },
    {
      label: 'Simulation Detections',
      value: simulations,
      icon: Info,
      color: 'text-violet-300',
    },
  ]

  return (
    <div className="min-h-screen bg-[#080d16] text-white">
      <header className="flex min-h-[82px] flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 sm:px-8">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-cyan-400">Threat Detection</span>
          </div>
          <h2 className="mt-1 text-xl font-semibold">
            Security Threat Detection
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void loadThreats()}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </header>

      <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">
            Detected AES-GCM nonce reuse events
          </p>
          <p className="text-xs text-slate-500">
            Last updated: {lastUpdated || 'Waiting for data'}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = metric.icon

            return (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">{metric.label}</p>
                  <Icon size={19} className={metric.color} />
                </div>
                <p className={`mt-4 text-3xl font-bold ${metric.color}`}>
                  {loading ? '—' : metric.value.toLocaleString()}
                </p>
              </div>
            )
          })}
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1625]">
          <div className="border-b border-white/[0.07] p-5">
            <h3 className="font-semibold">Detected Security Events</h3>
            <p className="mt-1 text-xs text-slate-500">
              Details and recommendations for detected events
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading threat detections...
            </div>
          ) : threats.length === 0 ? (
            <div className="p-12 text-center">
              <ShieldCheck className="mx-auto mb-3 text-emerald-400" size={32} />
              <p className="font-medium text-white">No threats detected</p>
              <p className="mt-2 text-xs text-slate-500">
                No nonce reuse events were found in the recorded operations.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {threats.map((threat, index) => {
                const isCritical = threat.severity === 'CRITICAL'

                return (
                  <article key={`${threat.environment}-${index}`} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {isCritical ? (
                          <AlertTriangle className="text-red-400" size={21} />
                        ) : (
                          <Info className="text-violet-300" size={21} />
                        )}
                        <h4 className="font-semibold text-white">
                          {threat.title}
                        </h4>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                          isCritical
                            ? 'bg-red-400/10 text-red-300'
                            : 'bg-violet-400/10 text-violet-300'
                        }`}>
                          {threat.severity}
                        </span>
                        <span className="rounded-md bg-white/[0.05] px-2.5 py-1 text-[10px] text-slate-400">
                          {threat.environment.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-slate-400">
                      {threat.description}
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-600">
                          Affected Operations
                        </p>
                        <p className="mt-1 text-lg font-semibold text-white">
                          {threat.operation_count}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-600">
                          First Seen
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {threat.first_seen
                            ? new Date(threat.first_seen).toLocaleString()
                            : '—'}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-600">
                          Last Seen
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {threat.last_seen
                            ? new Date(threat.last_seen).toLocaleString()
                            : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">
                      <div className="mb-2 flex items-center gap-2 text-cyan-300">
                        <CheckCircle2 size={15} />
                        <span className="text-xs font-semibold">
                          Security Recommendation
                        </span>
                      </div>
                      <p className="text-xs leading-6 text-slate-300">
                        {threat.recommendation}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <div className="mt-5 flex items-center gap-2 text-xs text-slate-600">
          <Clock size={13} />
          Data retrieved from the NonceWatch AI backend
        </div>
      </div>
    </div>
  )
}
