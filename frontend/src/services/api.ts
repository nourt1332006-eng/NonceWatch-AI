
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface DashboardSummary {
  total_operations: number
  normal_operations: number
  simulation_operations: number
  normal_nonce_reuse_alerts: number
  simulation_nonce_reuse_alerts: number
  total_nonce_reuse_alerts: number
}

export interface RecentActivity {
  operation_id: number
  algorithm: string
  operation_type: string
  status: string
  is_simulation: boolean
  created_at: string | null
}

export interface DashboardResponse {
  success: boolean
  message: string
  data: {
    summary: DashboardSummary
    recent_activity: RecentActivity[]
  }
}

export async function getDashboardData(): Promise<DashboardResponse> {
  const response = await api.get<DashboardResponse>(
    '/api/operations/monitoring/dashboard'
  )

  return response.data
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await api.get('/health')
    return response.data.status === 'healthy'
  } catch {
    return false
  }
}

export interface SimulationResponse {
  success: boolean
  message: string
  data: {
    simulation: string
    success: boolean
    algorithm: string
    same_key_used: boolean
    same_nonce_used: boolean
    first_attempt: {
      operation_id: number
      detected: boolean
      severity: string
    }
    second_attempt: {
      operation_id: number
      detected: boolean
      severity: string
      title: string
      description: string
      recommendation: string
      previous_operation_id: number | null
    }
    security_note: string
  }
}

export async function runNonceReuseSimulation(): Promise<SimulationResponse> {
  const response = await api.post<SimulationResponse>(
    '/api/operations/simulate/nonce-reuse'
  )

  return response.data
}

export interface EncryptionResponse {
  success: boolean
  message: string
  data: {
    operation_id: number
    algorithm: string
    key_base64: string
    key_fingerprint: string
    nonce_hex: string
    ciphertext_hex: string
    tag_hex: string
    nonce_reuse_detection: {
      detected: boolean
      severity: string
      title: string
      description: string
      recommendation: string
    }
  }
}

export interface DecryptionResponse {
  success: boolean
  message: string
  data: {
    algorithm: string
    plaintext: string
    authentication_verified: boolean
  }
}

export interface EncryptionRequest {
  plaintext: string
}

export interface DecryptionRequest {
  key_base64: string
  nonce_hex: string
  ciphertext_hex: string
  tag_hex: string
}

export async function encryptText(
  plaintext: string
): Promise<EncryptionResponse> {
  const response = await api.post<EncryptionResponse>(
    '/api/operations/encrypt',
    { plaintext }
  )

  return response.data
}

export async function decryptText(
  data: DecryptionRequest
): Promise<DecryptionResponse> {
  const response = await api.post<DecryptionResponse>(
    '/api/operations/decrypt',
    data
  )

  return response.data
}

export interface AIAnalysisResult {
  success: boolean
  provider: string
  mode: string
  status: string
  model: string | null
  rule_analysis?: {
    risk_level: string
    findings: string[]
    recommendations: string[]
  }
  ai_analysis?: string
  analysis?: {
    risk_level: string
    findings: string[]
    recommendations: string[]
  }
  message: string
}

export interface AIAnalysisResponse {
  success: boolean
  message: string
  data: AIAnalysisResult
}

export async function runAIAnalysis(): Promise<AIAnalysisResponse> {
  const response = await api.get<AIAnalysisResponse>(
    '/api/operations/ai-analyst/analyze',
    {
      timeout: 150000,
    }
  )

  return response.data
}

export interface ThreatDetection {
  severity: string
  title: string
  environment: string
  operation_count: number
  first_seen: string | null
  last_seen: string | null
  description: string
  recommendation: string
}

export interface ThreatDetectionResponse {
  success: boolean
  message: string
  data: {
    total_threats: number
    critical_threats: number
    simulation_detections: number
    threats: ThreatDetection[]
  }
}

export async function getThreatDetections(): Promise<ThreatDetectionResponse> {
  const response = await api.get<ThreatDetectionResponse>(
    '/api/operations/threat-detection'
  )

  return response.data
}

export default api
