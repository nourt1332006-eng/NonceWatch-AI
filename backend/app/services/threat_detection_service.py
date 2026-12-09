
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.operation import CryptographicOperation


def get_threat_detections(db: Session) -> dict:
    """
    Retrieve nonce reuse threats without exposing
    cryptographic keys, fingerprints, nonces or plaintext.
    """

    reuse_groups = (
        db.query(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
            CryptographicOperation.is_simulation,
            func.count(CryptographicOperation.id).label("operation_count"),
            func.min(CryptographicOperation.created_at).label("first_seen"),
            func.max(CryptographicOperation.created_at).label("last_seen"),
        )
        .filter(
            CryptographicOperation.status == "success",
            CryptographicOperation.operation_type == "encrypt",
        )
        .group_by(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
            CryptographicOperation.is_simulation,
        )
        .having(func.count(CryptographicOperation.id) > 1)
        .order_by(func.max(CryptographicOperation.created_at).desc())
        .all()
    )

    threats = []

    for group in reuse_groups:
        is_simulation = group.is_simulation

        threats.append({
            "severity": "INFO" if is_simulation else "CRITICAL",
            "title": (
                "Simulated Nonce Reuse"
                if is_simulation
                else "AES-GCM Nonce Reuse Detected"
            ),
            "environment": (
                "simulation" if is_simulation else "normal"
            ),
            "operation_count": group.operation_count,
            "first_seen": (
                group.first_seen.isoformat()
                if group.first_seen else None
            ),
            "last_seen": (
                group.last_seen.isoformat()
                if group.last_seen else None
            ),
            "description": (
                "Nonce reuse occurred in an isolated educational "
                "simulation."
                if is_simulation
                else "The same nonce was reused with the same "
                "cryptographic key in normal operations."
            ),
            "recommendation": (
                "This is a simulation result. Never reuse a nonce "
                "with the same AES-GCM key in real applications."
                if is_simulation
                else "Stop encryption with the affected key and "
                "rotate it immediately. Investigate affected operations."
            ),
        })

    critical_count = sum(
        1 for threat in threats
        if threat["severity"] == "CRITICAL"
    )

    simulation_count = sum(
        1 for threat in threats
        if threat["environment"] == "simulation"
    )

    return {
        "total_threats": len(threats),
        "critical_threats": critical_count,
        "simulation_detections": simulation_count,
        "threats": threats,
    }
