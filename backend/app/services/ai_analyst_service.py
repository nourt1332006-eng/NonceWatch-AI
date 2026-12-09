
import json
import os
from urllib.error import URLError, HTTPError
from urllib.request import Request, urlopen


OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://127.0.0.1:11434"
).rstrip("/")

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "qwen2.5:3b"
)


def _safe_payload(monitoring_data: dict) -> dict:
    """
    Allowlist safe monitoring metadata only.
    Never forward keys, nonces, ciphertext, tags, or plaintext.
    """
    raw_summary = monitoring_data.get("summary", {})

    allowed_fields = (
        "total_operations",
        "normal_operations",
        "simulation_operations",
        "normal_nonce_reuse_alerts",
        "simulation_nonce_reuse_alerts",
        "total_nonce_reuse_alerts",
    )

    summary = {}

    for field in allowed_fields:
        value = raw_summary.get(field, 0)
        summary[field] = (
            max(0, int(value))
            if isinstance(value, (int, float))
            else 0
        )

    safe_activity = []

    for item in monitoring_data.get("recent_activity", [])[:10]:
        if not isinstance(item, dict):
            continue

        safe_activity.append({
            "algorithm": str(item.get("algorithm", ""))[:32],
            "operation_type": str(item.get("operation_type", ""))[:20],
            "status": str(item.get("status", ""))[:20],
            "is_simulation": bool(item.get("is_simulation", False)),
            "created_at": str(item.get("created_at", ""))[:40],
        })

    return {
        "summary": summary,
        "recent_activity": safe_activity,
    }


def _rule_based_analysis(safe_data: dict) -> dict:
    """Deterministic security analysis."""
    summary = safe_data["summary"]

    normal_alerts = summary["normal_nonce_reuse_alerts"]
    simulation_alerts = summary["simulation_nonce_reuse_alerts"]

    if normal_alerts > 0:
        risk_level = "CRITICAL"

        findings = [
            "Repeated key and nonce combinations were found in normal operations."
        ]

        recommendations = [
            "Stop using the affected encryption key.",
            "Generate a new cryptographic key.",
            "Investigate the affected operations.",
        ]

    elif simulation_alerts > 0:
        risk_level = "INFO"

        findings = [
            "Nonce reuse was detected in the isolated simulation environment."
        ]

        recommendations = [
            "Keep simulation records isolated from normal operations.",
            "Continue enforcing unique nonces for every encryption.",
        ]

    else:
        risk_level = "LOW"

        findings = [
            "No repeated key and nonce combinations were reported."
        ]

        recommendations = [
            "Continue monitoring cryptographic operations.",
            "Maintain unique nonces for every encryption under the same key.",
        ]

    return {
        "risk_level": risk_level,
        "findings": findings,
        "recommendations": recommendations,
    }


def analyze_monitoring_data(monitoring_data: dict) -> dict:
    """
    Hybrid security analysis:
    1. Run deterministic rules.
    2. Send sanitized metadata and rule results to local Ollama.
    3. Keep rule-based risk classification authoritative.
    4. Fall back to rules if Ollama is unavailable.
    """

    safe_data = _safe_payload(monitoring_data)
    rule_result = _rule_based_analysis(safe_data)

    prompt = (
        "You are the AI Security Analyst of NonceWatch AI.\n\n"

        "Your task is to explain the supplied security monitoring results.\n\n"

        "IMPORTANT SECURITY AND ACCURACY RULES:\n"
        "1. The deterministic Rule Engine result is authoritative.\n"
        "2. You MUST preserve its exact risk level: "
        + rule_result["risk_level"] + ".\n"
        "3. Never upgrade or downgrade the supplied risk level.\n"
        "4. Simulation findings are controlled test results, "
        "not evidence of a real-world attack or compromise.\n"
        "5. If nonce reuse appears only in simulation operations, "
        "explain that it was detected in the isolated simulation environment. "
        "Do not describe it as an attack.\n"
        "6. Only describe normal-operation nonce reuse as a production "
        "security finding when the rule results explicitly support it.\n"
        "7. Never invent attacks, breaches, suspicious behavior, "
        "percentages, or unsupported conclusions.\n"
        "8. Distinguish observed facts from recommendations.\n"
        "9. Never request or assume access to keys, plaintext, nonces, "
        "ciphertext, or authentication tags.\n"
        "10. Keep the explanation concise and under 150 words.\n\n"

        "AUTHORITATIVE RULE ENGINE RESULT:\n"
        + json.dumps(rule_result, ensure_ascii=False)
        + "\n\nSANITIZED MONITORING DATA:\n"
        + json.dumps(safe_data, ensure_ascii=False)
        + "\n\n"
        "Write a short explanation containing:\n"
        "- The exact risk level supplied by the Rule Engine.\n"
        "- What the monitoring data actually shows.\n"
        "- Whether findings belong to simulation or normal operations.\n"
        "- Practical defensive recommendations supported by the evidence.\n"
    )

    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt,
            }
        ],
        "stream": False,
        "keep_alive": "5m",
        "options": {
            "num_predict": 220,
            "num_ctx": 2048,
            "temperature": 0.1,
        },
    }

    try:
        request = Request(
            f"{OLLAMA_URL}/api/chat",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
            },
            method="POST",
        )

        with urlopen(request, timeout=120) as response:
            result = json.loads(
                response.read().decode("utf-8")
            )

        ai_text = (
            result.get("message", {})
            .get("content", "")
            .strip()
        )

        if not ai_text:
            raise ValueError("Ollama returned an empty analysis.")

        return {
            "success": True,
            "provider": "ollama",
            "mode": "hybrid",
            "status": "completed",
            "model": OLLAMA_MODEL,
            "rule_analysis": rule_result,
            "ai_analysis": ai_text,
            "message": "Local hybrid security analysis completed.",
        }

    except (URLError, HTTPError, TimeoutError, ValueError, OSError) as exc:
        print(
            f"[AI Analyst] Ollama unavailable: "
            f"{type(exc).__name__}: {exc}"
        )

        return {
            "success": True,
            "provider": "rules",
            "mode": "hybrid",
            "status": "fallback",
            "model": None,
            "analysis": rule_result,
            "message": (
                "Local AI is unavailable. "
                "Rule-based security analysis was used."
            ),
        }
