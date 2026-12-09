
import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock3,
  Database,
  FlaskConical,
  LayoutDashboard,
  LockKeyhole,
  Play,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Wifi,
  WifiOff,
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

import {
  getDashboardData,
  checkBackendHealth,
  runNonceReuseSimulation,
  type DashboardSummary,
  type RecentActivity,
  type SimulationResponse,
} from './services/api'
import EncryptionLab from './EncryptionLab'
import AIAnalyst from './AIAnalyst'
import ThreatDetectionPage from './ThreatDetection'
import AttackSimulation from './AttackSimulation'

const EMPTY_SUMMARY: DashboardSummary = {
  total_operations: 0,
  normal_operations: 0,
  simulation_operations: 0,
  normal_nonce_reuse_alerts: 0,
  simulation_nonce_reuse_alerts: 0,
  total_nonce_reuse_alerts: 0,
}

function App() {
const [activePage, setActivePage] = useState<
  'dashboard' | 'encryption' | 'ai-analyst' | 'threat-detection' | 'monitoring' | 'attack-simulation'
>('dashboard')
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY)
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [backendOnline, setBackendOnline] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')

  const [simulationLoading, setSimulationLoading] = useState(false)
  const [simulationResult, setSimulationResult] =
    useState<SimulationResponse['data'] | null>(null)
  const [simulationError, setSimulationError] = useState('')

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [dashboard, health] = await Promise.all([
        getDashboardData(),
        checkBackendHealth(),
      ])

      setBackendOnline(health)

      if (!dashboard.success) {
        throw new Error('Dashboard request failed')
      }

      setSummary(dashboard.data.summary)
      setActivities(dashboard.data.recent_activity)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch {
      setBackendOnline(false)
      setError(
        'Unable to load dashboard data. Make sure the backend server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleRunSimulation() {
    setSimulationLoading(true)
    setSimulationError('')
    setSimulationResult(null)

    try {
      const response = await runNonceReuseSimulation()

      if (!response.success || !response.data.success) {
        throw new Error('Simulation failed')
      }

      setSimulationResult(response.data)
      await loadDashboard()
    } catch {
      setSimulationError(
        'Could not run simulation. Check that the backend is running.'
      )
    } finally {
      setSimulationLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  const chartData = [
    { name: 'Normal', value: summary.normal_operations },
    { name: 'Simulation', value: summary.simulation_operations },
  ]

  const stats = [
    {
      title: 'Total Operations',
      value: summary.total_operations,
      detail: 'All recorded operations',
      icon: Activity,
      color: 'text-cyan-400',
      background: 'bg-cyan-400/10',
    },
    {
      title: 'Normal Operations',
      value: summary.normal_operations,
      detail: 'Production activity',
      icon: LockKeyhole,
      color: 'text-emerald-400',
      background: 'bg-emerald-400/10',
    },
    {
      title: 'Simulation Runs',
      value: summary.simulation_operations,
      detail: 'Isolated security tests',
      icon: FlaskConical,
      color: 'text-violet-400',
      background: 'bg-violet-400/10',
    },
    {
      title: 'Nonce Reuse Alerts',
      value: summary.total_nonce_reuse_alerts,
      detail: 'Detected key/nonce conflicts',
      icon: ShieldAlert,
      color: 'text-orange-400',
      background: 'bg-orange-400/10',
    },
  ]

  return (
    <div className="min-h-screen bg-[#080d16] text-slate-200">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-[250px] shrink-0 border-r border-white/[0.07] bg-[#0b1220] lg:flex lg:flex-col">
          <div className="flex h-[82px] items-center gap-3 border-b border-white/[0.07] px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-wide text-white">
                NonceWatch<span className="text-cyan-400"> AI</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
                Security Intelligence
              </p>
            </div>
          </div>

          <div className="px-4 pt-8">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-600">
              Workspace
            </p>

            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                activePage === 'dashboard'
                  ? 'border-cyan-400/10 bg-cyan-400/[0.08] text-cyan-300'
                  : 'border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <LayoutDashboard size={18} />
              <span className="text-sm font-medium">Dashboard</span>
              {activePage === 'dashboard' && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400" />
              )}
            </button>
          </div>

          <div className="mt-8 px-4">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-600">
              Security Modules
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActivePage('encryption')}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  activePage === 'encryption'
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <LockKeyhole size={18} />
                <span className="text-sm">Encryption Lab</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePage('ai-analyst')}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  activePage === 'ai-analyst'
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <Activity size={18} />
                <span className="text-sm">AI Analyst</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('threat-detection')}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  activePage === 'threat-detection'
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <ShieldAlert size={18} />
                <span className="text-sm">Threat Detection</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('attack-simulation')}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  activePage === 'attack-simulation'
                    ? 'bg-violet-400/10 text-violet-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <FlaskConical size={18} />
                <span className="text-sm">Attack Simulation</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePage('monitoring')
                  void loadDashboard()
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  activePage === 'monitoring'
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <Activity size={18} />
                <span className="text-sm">Monitoring</span>
              </button>
            </div>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="mb-2 flex items-center gap-2 text-cyan-400">
                <Database size={15} />
                <span className="text-xs font-semibold">System Status</span>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                Cryptographic monitoring platform
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendOnline ? 'bg-emerald-400' : 'bg-red-400'
                  }`}
                />

                <span className="text-xs text-slate-400">
                  {backendOnline
                    ? 'Services operational'
                    : 'Backend disconnected'}
                </span>
              </div>
            </div>

            <p className="mt-4 text-center text-[10px] text-slate-700">
              NONCEWATCH AI Â· VERSION 1.0
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          {activePage === 'encryption' ? (
            <div className="min-h-screen bg-[#080d16]">
              <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-cyan-400">Encryption Lab</span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Encryption & Decryption
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                >
                  Back to Dashboard
                </button>
              </header>
              <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                <EncryptionLab />
              </div>
            </div>
          ) : activePage === 'ai-analyst' ? (
            <div className="min-h-screen bg-[#080d16]">
              <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-cyan-400">AI Analyst</span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    AI Security Analysis
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                >
                  Back to Dashboard
                </button>
              </header>
              <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                <AIAnalyst />
              </div>
            </div>
          ) : activePage === 'threat-detection' ? (
            <div className="min-h-screen bg-[#080d16]">
              <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-cyan-400">Threat Detection</span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Security Threat Intelligence
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                >
                  Back to Dashboard
                </button>
              </header>
              <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                <ThreatDetectionPage />
              </div>
            </div>
          ) : activePage === 'attack-simulation' ? (
            <div className="min-h-screen bg-[#080d16]">
              <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-violet-400">Attack Simulation</span>
                  </div>
                  <h1 className="mt-2 text-lg font-semibold text-white">
                    Attack Simulation
                  </h1>
                </div>
              </header>
              <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                <AttackSimulation />
              </div>
            </div>
          ) : activePage === 'monitoring' ? (
            <div className="min-h-screen bg-[#080d16]">
              <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-cyan-400">Monitoring</span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Cryptographic Operations Monitoring
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('dashboard')}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </header>

              <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-400">
                    Live data from the existing monitoring dashboard API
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

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[
                    { label: 'Total Operations', value: summary.total_operations, color: 'text-cyan-300' },
                    { label: 'Normal Operations', value: summary.normal_operations, color: 'text-emerald-300' },
                    { label: 'Simulation Operations', value: summary.simulation_operations, color: 'text-violet-300' },
                    { label: 'Total Nonce Reuse Alerts', value: summary.total_nonce_reuse_alerts, color: 'text-orange-300' },
                    { label: 'Normal Alerts', value: summary.normal_nonce_reuse_alerts, color: 'text-emerald-300' },
                    { label: 'Simulation Alerts', value: summary.simulation_nonce_reuse_alerts, color: 'text-orange-300' },
                  ].map((metric) => (
                    <div key={metric.label} className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5">
                      <p className="text-xs text-slate-500">{metric.label}</p>
                      <p className={`mt-3 text-3xl font-bold ${metric.color}`}>
                        {loading ? 'â€”' : metric.value.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </section>

                <section className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1625]">
                  <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
                    <div>
                      <h3 className="font-semibold text-white">Recent Activity</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Latest recorded cryptographic operations
                      </p>
                    </div>
                    <span className="text-xs text-slate-500">Latest {activities.length}</span>
                  </div>

                  {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      Loading monitoring data...
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No activity has been recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.05] text-[10px] uppercase tracking-wider text-slate-600">
                            <th className="px-5 py-4 font-semibold">Operation</th>
                            <th className="px-5 py-4 font-semibold">Algorithm</th>
                            <th className="px-5 py-4 font-semibold">Environment</th>
                            <th className="px-5 py-4 font-semibold">Status</th>
                            <th className="px-5 py-4 font-semibold">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activities.map((item) => (
                            <tr key={item.operation_id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                              <td className="px-5 py-4 font-medium text-slate-300">
                                <span className="text-cyan-400">#</span>{item.operation_id}
                              </td>
                              <td className="px-5 py-4 text-xs text-slate-400">{item.algorithm}</td>
                              <td className="px-5 py-4">
                                <span className={`rounded-md px-2.5 py-1 text-[10px] font-medium ${
                                  item.is_simulation
                                    ? 'bg-violet-400/10 text-violet-300'
                                    : 'bg-cyan-400/10 text-cyan-300'
                                }`}>
                                  {item.is_simulation ? 'Simulation' : 'Normal'}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-xs text-emerald-400">
                                {item.status}
                              </td>
                              <td className="px-5 py-4 text-xs text-slate-500">
                                {item.created_at ? new Date(item.created_at).toLocaleString() : 'â€”'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            </div>
          ) : (
            <>


          {/* Top Bar */}
          <header className="flex min-h-[82px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Workspace</span>
                <span>/</span>
                <span className="text-cyan-400">Dashboard</span>
              </div>

              <h2 className="mt-1 text-xl font-semibold text-white">
                Security Overview
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-xs sm:flex ${
                  backendOnline
                    ? 'border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-400'
                    : 'border-red-400/20 bg-red-400/[0.06] text-red-400'
                }`}
              >
                {backendOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
                {backendOnline ? 'Backend Online' : 'Backend Offline'}
              </div>

              <button
                onClick={() => void loadDashboard()}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-lg border border-white/10 bg-white/[0.04] p-2.5 text-slate-400"
              >
                <Bell size={17} />
                {summary.total_nonce_reuse_alerts > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-orange-400" />
                )}
              </button>

              <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold text-cyan-300 sm:flex">
                NW
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] p-5 sm:p-8">

            {/* Welcome */}
            <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <p className="text-[11px] font-semibold uppercase tracking-[2px] text-cyan-400">
                    Cryptographic Intelligence Center
                  </p>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome to NonceWatch AI
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Monitor cryptographic operations, detect nonce reuse, and
                  investigate security events from one central workspace.
                </p>
              </div>

              <div className="text-xs text-slate-500">
                <span className="text-slate-600">Last updated: </span>
                {lastUpdated || 'Waiting for data'}
              </div>
            </section>

{/* Error */}
{error && (
  <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4">
    <AlertTriangle
      className="mt-0.5 shrink-0 text-red-400"
      size={18}
    />

    <div>
      <p className="text-sm font-semibold text-red-300">
        Connection Error
      </p>

      <p className="mt-1 text-xs leading-5 text-red-200/70">
        {error}
      </p>
    </div>
  </div>
)}


            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}
                      >
                        <Icon size={19} />
                      </div>

                      <ArrowUpRight size={16} className="text-slate-700" />
                    </div>

                    <p className="mt-5 text-sm text-slate-400">
                      {stat.title}
                    </p>

                    <div className="mt-1">
                      <span className="text-3xl font-bold tracking-tight text-white">
                        {loading ? 'â€”' : stat.value.toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-2 text-[11px] text-slate-600">
                      {stat.detail}
                    </p>
                  </div>
                )
              })}
            </section>

            {/* Charts and Security Status */}
            <section className="mt-6 grid gap-6 xl:grid-cols-3">

              {/* Operations Chart */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">
                      Operations Distribution
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Normal operations compared with isolated simulations
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/[0.07] p-2 text-slate-500">
                    <Activity size={17} />
                  </div>
                </div>

                <div className="mt-5 h-[250px]">
                  {loading ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-600">
                      Loading chart data...
                    </div>
                  ) : summary.total_operations === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">
                      No operation data available yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={68}
                          outerRadius={100}
                          paddingAngle={5}
                          stroke="none"
                        >
                          <Cell fill="#22d3ee" />
                          <Cell fill="#a78bfa" />
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            background: '#111c2d',
                            border: '1px solid #263548',
                            borderRadius: '10px',
                            color: '#e2e8f0',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap justify-center gap-8">
                  <ChartLegend
                    color="bg-cyan-400"
                    label="Normal Operations"
                    value={summary.normal_operations}
                  />

                  <ChartLegend
                    color="bg-violet-400"
                    label="Simulations"
                    value={summary.simulation_operations}
                  />
                </div>
              </div>

              {/* Security Status */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">
                      Security Status
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Current detection overview
                    </p>
                  </div>

                  <ShieldCheck size={19} className="text-cyan-400" />
                </div>

                <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
                  <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                      summary.total_nonce_reuse_alerts > 0
                        ? 'bg-orange-400/10 text-orange-400'
                        : 'bg-emerald-400/10 text-emerald-400'
                    }`}
                  >
                    {summary.total_nonce_reuse_alerts > 0 ? (
                      <AlertTriangle size={29} />
                    ) : (
                      <CheckCircle2 size={29} />
                    )}
                  </div>

                  <h4 className="mt-4 text-lg font-bold text-white">
                    {loading
                      ? 'Checking...'
                      : summary.total_nonce_reuse_alerts > 0
                        ? 'Alerts Detected'
                        : 'No Reuse Detected'}
                  </h4>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {summary.total_nonce_reuse_alerts > 0
                      ? 'One or more repeated key/nonce combinations have been recorded.'
                      : 'No repeated key/nonce combinations are currently recorded.'}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Normal alerts</span>
                    <span className="font-semibold text-white">
                      {summary.normal_nonce_reuse_alerts}
                    </span>
                  </div>

                  <div className="h-px bg-white/[0.06]" />

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Simulation alerts</span>
                    <span className="font-semibold text-orange-400">
                      {summary.simulation_nonce_reuse_alerts}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Attack Simulation Lab */}
            <section className="mt-6 rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <FlaskConical size={19} className="text-violet-400" />
                    <h3 className="font-semibold text-white">
                      Attack Simulation Lab
                    </h3>
                  </div>

                  <p className="mt-2 max-w-xl text-xs leading-6 text-slate-500">
                    Run an isolated AES-256-GCM nonce reuse experiment using
                    dummy messages and a temporary cryptographic key.
                  </p>
                </div>

                <button
                  onClick={() => void handleRunSimulation()}
                  disabled={simulationLoading || !backendOnline}
                  className="flex items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-400/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {simulationLoading ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Play size={16} />
                  )}

                  {simulationLoading
                    ? 'Running Simulation...'
                    : 'Run Simulation'}
                </button>
              </div>

              {simulationError && (
                <div className="mt-5 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-300">
                  {simulationError}
                </div>
              )}

              {simulationResult && (
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl border border-orange-400/20 bg-orange-400/[0.06] p-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={19} className="text-orange-400" />
                      <span className="font-semibold text-orange-300">
                        {simulationResult.second_attempt.title}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {simulationResult.second_attempt.description}
                    </p>

                    <p className="mt-3 text-xs leading-5 text-orange-200/80">
                      Recommendation:{' '}
                      {simulationResult.second_attempt.recommendation}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <p className="text-xs text-slate-500">
                        First Encryption
                      </p>

                      <p className="mt-2 text-lg font-bold text-white">
                        #{simulationResult.first_attempt.operation_id}
                      </p>

                      <p className="mt-1 text-xs text-emerald-400">
                        {simulationResult.first_attempt.detected
                          ? 'Reuse detected'
                          : 'No previous reuse detected'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-400/10 bg-orange-400/[0.03] p-4">
                      <p className="text-xs text-slate-500">
                        Second Encryption
                      </p>

                      <p className="mt-2 text-lg font-bold text-white">
                        #{simulationResult.second_attempt.operation_id}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-orange-400">
                        {simulationResult.second_attempt.severity}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                    <span className="rounded-lg bg-white/[0.04] px-3 py-2">
                      Same key:{' '}
                      {simulationResult.same_key_used ? 'Yes' : 'No'}
                    </span>

                    <span className="rounded-lg bg-white/[0.04] px-3 py-2">
                      Same nonce:{' '}
                      {simulationResult.same_nonce_used ? 'Yes' : 'No'}
                    </span>

                    <span className="rounded-lg bg-white/[0.04] px-3 py-2">
                      {simulationResult.algorithm}
                    </span>
                  </div>

                  <p className="text-[11px] leading-5 text-slate-600">
                    {simulationResult.security_note}
                  </p>
                </div>
              )}
            </section>

            {/* Recent Activity */}
            <section className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1625]">
              <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
                <div>
                  <h3 className="font-semibold text-white">
                    Recent Activity
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Latest recorded cryptographic operations
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock3 size={14} />
                  Latest 10
                </div>
              </div>

              {activities.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No activity has been recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.05] text-[10px] uppercase tracking-wider text-slate-600">
                        <th className="px-5 py-4 font-semibold">Operation</th>
                        <th className="px-5 py-4 font-semibold">Algorithm</th>
                        <th className="px-5 py-4 font-semibold">Environment</th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                        <th className="px-5 py-4 font-semibold">Timestamp</th>
                      </tr>
                    </thead>

                    <tbody>
                      {activities.map((item) => (
                        <tr
                          key={item.operation_id}
                          className="border-b border-white/[0.04] transition hover:bg-white/[0.02]"
                        >
                          <td className="px-5 py-4 font-medium text-slate-300">
                            <span className="text-cyan-400">#</span>
                            {item.operation_id}
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-400">
                            {item.algorithm}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-md px-2.5 py-1 text-[10px] font-medium ${
                                item.is_simulation
                                  ? 'bg-violet-400/10 text-violet-300'
                                  : 'bg-cyan-400/10 text-cyan-300'
                              }`}
                            >
                              {item.is_simulation ? 'Simulation' : 'Normal'}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                              <CheckCircle2 size={13} />
                              {item.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-500">
                            {item.created_at
                              ? new Date(item.created_at).toLocaleString()
                              : 'â€”'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-5 text-[10px] text-slate-600 sm:flex-row">
              <p>
                NonceWatch AI Â· Cryptographic Security Monitoring Platform
              </p>
              <p>
                Powered by AES-256-GCM Â· Intelligent Detection
              </p>
            </footer>
          </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function SidebarItem({
  icon,
  label,
}: {
  icon: React.ReactNode
  label: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-slate-500">
      {icon}
      <span className="text-sm">{label}</span>
      <span className="ml-auto rounded bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-slate-600">
        NEXT
      </span>
    </div>
  )
}

function ChartLegend({
  color,
  label,
  value,
}: {
  color: string
  label: string
  value: number
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xs font-semibold text-slate-300">{value}</span>
    </div>
  )
}

export default App
