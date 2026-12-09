
import { useState } from 'react'
import {
  LockKeyhole,
  UnlockKeyhole,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Sparkles,
  FileKey,
  Fingerprint,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react'

import {
  encryptText,
  decryptText,
  type EncryptionResponse,
  type DecryptionResponse,
} from './services/api'

type Mode = 'encrypt' | 'decrypt'

export default function EncryptionLab() {
  const [mode, setMode] = useState<Mode>('encrypt')

  const [plaintext, setPlaintext] = useState('')
  const [key, setKey] = useState('')
  const [nonce, setNonce] = useState('')
  const [ciphertext, setCiphertext] = useState('')
  const [tag, setTag] = useState('')

  const [encryptionResult, setEncryptionResult] =
    useState<EncryptionResponse['data'] | null>(null)

  const [decryptionResult, setDecryptionResult] =
    useState<DecryptionResponse['data'] | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [copied, setCopied] = useState('')

  async function handleEncrypt() {
    if (!plaintext.trim()) {
      setError('Please enter text to encrypt.')
      return
    }

    setLoading(true)
    setError('')
    setEncryptionResult(null)
    setDecryptionResult(null)

    try {
      const response = await encryptText(plaintext)

      if (!response.success) {
        throw new Error(response.message || 'Encryption failed.')
      }

      const data = response.data

      setEncryptionResult(data)
      setKey(data.key_base64)
      setNonce(data.nonce_hex)
      setCiphertext(data.ciphertext_hex)
      setTag(data.tag_hex)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete encryption. Check the backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleDecrypt() {
    if (!key.trim() || !nonce.trim() || !ciphertext.trim() || !tag.trim()) {
      setError('Please provide the Key, Nonce, Ciphertext and Authentication Tag.')
      return
    }

    setLoading(true)
    setError('')
    setDecryptionResult(null)

    try {
      const response = await decryptText({
        key_base64: key.trim(),
        nonce_hex: nonce.trim(),
        ciphertext_hex: ciphertext.trim(),
        tag_hex: tag.trim(),
      })

      if (!response.success) {
        throw new Error(response.message || 'Decryption failed.')
      }

      setDecryptionResult(response.data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Decryption failed. Verify your cryptographic inputs.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function copyValue(name: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(name)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      setError('Unable to copy. Please copy the value manually.')
    }
  }

  function resetLab() {
    setPlaintext('')
    setKey('')
    setNonce('')
    setCiphertext('')
    setTag('')
    setEncryptionResult(null)
    setDecryptionResult(null)
    setError('')
    setShowKey(false)
    setCopied('')
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode)
    setError('')
    setEncryptionResult(null)
    setDecryptionResult(null)
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">

      {/* Page Introduction */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-cyan-400">
              Cryptographic Security Module
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Encryption <span className="text-cyan-400">Lab</span>
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Securely encrypt and decrypt messages using AES-256-GCM.
            Inspect cryptographic parameters and verify message authenticity.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2 text-xs text-emerald-400 sm:self-auto">
          <ShieldCheck size={15} />
          AES-256-GCM Enabled
        </div>
      </section>

      {/* Mode Selector */}
      <section className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => switchMode('encrypt')}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
            mode === 'encrypt'
              ? 'border-cyan-400/30 bg-cyan-400/[0.07]'
              : 'border-white/[0.07] bg-[#0d1625] hover:border-white/20'
          }`}
        >
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            mode === 'encrypt'
              ? 'bg-cyan-400/15 text-cyan-400'
              : 'bg-white/[0.05] text-slate-500'
          }`}>
            <LockKeyhole size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-white">Encryption</h3>
            <p className="mt-1 text-xs text-slate-500">
              Convert plaintext into secure ciphertext
            </p>
          </div>

          {mode === 'encrypt' && (
            <CheckCircle2 className="ml-auto text-cyan-400" size={19} />
          )}
        </button>

        <button
          type="button"
          onClick={() => switchMode('decrypt')}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
            mode === 'decrypt'
              ? 'border-violet-400/30 bg-violet-400/[0.07]'
              : 'border-white/[0.07] bg-[#0d1625] hover:border-white/20'
          }`}
        >
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            mode === 'decrypt'
              ? 'bg-violet-400/15 text-violet-400'
              : 'bg-white/[0.05] text-slate-500'
          }`}>
            <UnlockKeyhole size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-white">Decryption</h3>
            <p className="mt-1 text-xs text-slate-500">
              Recover plaintext and verify authenticity
            </p>
          </div>

          {mode === 'decrypt' && (
            <CheckCircle2 className="ml-auto text-violet-400" size={19} />
          )}
        </button>
      </section>

      {/* Main Workspace */}
      <section className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">

        {/* Input Panel */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">
                {mode === 'encrypt' ? 'Encryption Input' : 'Decryption Input'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {mode === 'encrypt'
                  ? 'Enter the message you want to protect.'
                  : 'Provide the original cryptographic parameters.'}
              </p>
            </div>

            <div className="rounded-lg bg-white/[0.04] p-2 text-slate-400">
              <FileKey size={18} />
            </div>
          </div>

          {mode === 'encrypt' ? (
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Plaintext Message
              </label>

              <textarea
                value={plaintext}
                onChange={(e) => setPlaintext(e.target.value)}
                placeholder="Enter your message here..."
                rows={8}
                className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#080d16] p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40"
              />

              <div className="mt-2 flex justify-between text-[11px] text-slate-600">
                <span>Input is sent to your local backend for encryption.</span>
                <span>{plaintext.length} characters</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <InputField
                label="AES-256 Key (Base64)"
                value={key}
                onChange={setKey}
                placeholder="Enter Base64 key..."
                secret
                showSecret={showKey}
                onToggleSecret={() => setShowKey(!showKey)}
              />

              <InputField
                label="Nonce (Hex)"
                value={nonce}
                onChange={setNonce}
                placeholder="Enter 12-byte nonce in hexadecimal..."
              />

              <InputField
                label="Ciphertext (Hex)"
                value={ciphertext}
                onChange={setCiphertext}
                placeholder="Enter ciphertext..."
                multiline
              />

              <InputField
                label="Authentication Tag (Hex)"
                value={tag}
                onChange={setTag}
                placeholder="Enter authentication tag..."
              />

              <p className="text-[11px] leading-5 text-slate-600">
                Decryption requires the exact key, nonce, ciphertext and
                authentication tag returned by the encryption operation.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4">
              <AlertTriangle className="mt-0.5 shrink-0 text-red-400" size={17} />
              <p className="text-xs leading-5 text-red-300">{error}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void (mode === 'encrypt' ? handleEncrypt() : handleDecrypt())}
              disabled={loading}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-[#07111c] transition disabled:cursor-not-allowed disabled:opacity-50 ${
                mode === 'encrypt'
                  ? 'bg-cyan-400 hover:bg-cyan-300'
                  : 'bg-violet-400 hover:bg-violet-300'
              }`}
            >
              {loading ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : mode === 'encrypt' ? (
                <LockKeyhole size={17} />
              ) : (
                <UnlockKeyhole size={17} />
              )}

              {loading
                ? 'Processing...'
                : mode === 'encrypt'
                  ? 'Encrypt Message'
                  : 'Decrypt Message'}
            </button>

            <button
              type="button"
              onClick={resetLab}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>

        {/* Result Panel */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1625] p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">Operation Result</h2>
              <p className="mt-1 text-xs text-slate-500">
                Cryptographic output and verification
              </p>
            </div>

            <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-400">
              <Fingerprint size={18} />
            </div>
          </div>

          {!encryptionResult && !decryptionResult ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-600">
                <Sparkles size={25} />
              </div>

              <h3 className="mt-5 text-sm font-semibold text-slate-300">
                Awaiting Operation
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-slate-600">
                Your cryptographic results will appear here after you run an
                encryption or decryption operation.
              </p>
            </div>
          ) : encryptionResult ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
                <CheckCircle2 className="shrink-0 text-emerald-400" size={20} />
                <div>
                  <p className="text-sm font-semibold text-emerald-300">
                    Encryption Successful
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Operation #{encryptionResult.operation_id} completed
                  </p>
                </div>
              </div>

              <ResultField
                label="Algorithm"
                value={encryptionResult.algorithm}
              />

              <ResultField
                label="Key (Base64)"
                value={encryptionResult.key_base64}
                secret={!showKey}
                onToggleSecret={() => setShowKey(!showKey)}
                showSecret={showKey}
                onCopy={() => void copyValue('key', encryptionResult.key_base64)}
                copied={copied === 'key'}
              />

              <ResultField
                label="Key Fingerprint"
                value={encryptionResult.key_fingerprint}
                onCopy={() => void copyValue('fingerprint', encryptionResult.key_fingerprint)}
                copied={copied === 'fingerprint'}
              />

              <ResultField
                label="Nonce (Hex)"
                value={encryptionResult.nonce_hex}
                onCopy={() => void copyValue('nonce', encryptionResult.nonce_hex)}
                copied={copied === 'nonce'}
              />

              <ResultField
                label="Ciphertext (Hex)"
                value={encryptionResult.ciphertext_hex}
                onCopy={() => void copyValue('ciphertext', encryptionResult.ciphertext_hex)}
                copied={copied === 'ciphertext'}
              />

              <ResultField
                label="Authentication Tag"
                value={encryptionResult.tag_hex}
                onCopy={() => void copyValue('tag', encryptionResult.tag_hex)}
                copied={copied === 'tag'}
              />

              <div className={`rounded-xl border p-4 ${
                encryptionResult.nonce_reuse_detection.detected
                  ? 'border-orange-400/20 bg-orange-400/[0.06]'
                  : 'border-emerald-400/20 bg-emerald-400/[0.05]'
              }`}>
                <div className="flex items-center gap-2">
                  {encryptionResult.nonce_reuse_detection.detected ? (
                    <ShieldAlert size={18} className="text-orange-400" />
                  ) : (
                    <ShieldCheck size={18} className="text-emerald-400" />
                  )}

                  <p className={`text-sm font-semibold ${
                    encryptionResult.nonce_reuse_detection.detected
                      ? 'text-orange-300'
                      : 'text-emerald-300'
                  }`}>
                    {encryptionResult.nonce_reuse_detection.detected
                      ? encryptionResult.nonce_reuse_detection.title
                      : 'No Nonce Reuse Detected'}
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {encryptionResult.nonce_reuse_detection.description}
                </p>

                {encryptionResult.nonce_reuse_detection.detected && (
                  <p className="mt-3 text-xs leading-5 text-orange-200/80">
                    Recommendation: {encryptionResult.nonce_reuse_detection.recommendation}
                  </p>
                )}
              </div>

              <p className="text-[10px] leading-5 text-slate-600">
                Keep the key private. This demonstration displays the generated
                key so you can test decryption; it is not stored in the database.
              </p>
            </div>
          ) : decryptionResult ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
                <ShieldCheck className="shrink-0 text-emerald-400" size={21} />
                <div>
                  <p className="text-sm font-semibold text-emerald-300">
                    Authentication Verified
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Decryption completed successfully
                  </p>
                </div>
              </div>

              <ResultField
                label="Algorithm"
                value={decryptionResult.algorithm}
              />

              <div>
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Recovered Plaintext
                </label>

                <div className="rounded-xl border border-emerald-400/15 bg-[#080d16] p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-white">
                    {decryptionResult.plaintext}
                  </p>

                  <button
                    type="button"
                    onClick={() => void copyValue('plaintext', decryptionResult.plaintext)}
                    className="mt-3 flex items-center gap-2 text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    {copied === 'plaintext' ? <Check size={13} /> : <Copy size={13} />}
                    {copied === 'plaintext' ? 'Copied' : 'Copy plaintext'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-emerald-400/[0.06] p-3 text-xs text-emerald-300">
                <CheckCircle2 size={15} />
                Authentication verified: {String(decryptionResult.authentication_verified)}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Security Information */}
      <section className="grid gap-4 md:grid-cols-3">
        <InfoCard
          icon={<ShieldCheck size={18} />}
          title="Authenticated Encryption"
          description="AES-GCM provides confidentiality and integrity verification."
        />

        <InfoCard
          icon={<Fingerprint size={18} />}
          title="Nonce Monitoring"
          description="NonceWatch monitors key and nonce combinations for reuse."
        />

        <InfoCard
          icon={<AlertTriangle size={18} />}
          title="Key Protection"
          description="Never share your cryptographic keys or use demo keys for sensitive data."
        />
      </section>
    </div>
  )
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  secret = false,
  showSecret = false,
  onToggleSecret,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  secret?: boolean
  showSecret?: boolean
  onToggleSecret?: () => void
  multiline?: boolean
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-xs font-medium text-slate-400">{label}</label>
        {secret && (
          <button
            type="button"
            onClick={onToggleSecret}
            className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-400"
          >
            {showSecret ? <EyeOff size={13} /> : <Eye size={13} />}
            {showSecret ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#080d16] p-3 text-xs leading-5 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40"
        />
      ) : (
        <input
          type={secret && !showSecret ? 'password' : 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-white/[0.08] bg-[#080d16] px-3 py-3 text-xs text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40"
        />
      )}
    </div>
  )
}

function ResultField({
  label,
  value,
  secret = false,
  showSecret = false,
  onToggleSecret,
  onCopy,
  copied = false,
}: {
  label: string
  value: string
  secret?: boolean
  showSecret?: boolean
  onToggleSecret?: () => void
  onCopy?: () => void
  copied?: boolean
}) {
  const displayValue = secret && !showSecret
    ? '••••••••••••••••••••••••'
    : value

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </label>

        <div className="flex items-center gap-3">
          {secret && (
            <button
              type="button"
              onClick={onToggleSecret}
              className="text-slate-500 transition hover:text-cyan-400"
              aria-label={showSecret ? 'Hide value' : 'Show value'}
            >
              {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          )}

          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              className="flex items-center gap-1 text-[10px] text-slate-500 transition hover:text-cyan-400"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>

      <div className="break-all rounded-lg border border-white/[0.06] bg-[#080d16] p-3 font-mono text-[11px] leading-5 text-slate-300">
        {displayValue || '—'}
      </div>
    </div>
  )
}

function InfoCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0d1625] p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400">
        {icon}
      </div>

      <h3 className="text-sm font-semibold text-white">{title}</h3>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  )
}
