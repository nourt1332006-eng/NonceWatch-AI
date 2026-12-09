from sqlalchemy.orm import Session

from app.models.operation import CryptographicOperation


def detect_nonce_reuse(
    db: Session,
    key_fingerprint: str,
    nonce_hex: str,
    is_simulation: bool = False,
):
    """
    Detect nonce reuse within the same operation environment.

    Normal operations are checked against normal operations.
    Simulation operations are checked against simulation operations.
    """

    query = db.query(CryptographicOperation).filter(
        CryptographicOperation.key_fingerprint == key_fingerprint,
        CryptographicOperation.nonce_hex == nonce_hex,
        CryptographicOperation.is_simulation == is_simulation,
    )

    previous_operation = query.first()

    if previous_operation:
        return {
            "detected": True,
            "severity": "CRITICAL",
            "title": "AES-GCM Nonce Reuse Detected",
            "description": (
                "The same nonce was previously used with the same "
                "cryptographic key."
            ),
            "previous_operation_id": previous_operation.id,
            "recommendation": (
                "Stop using this key for encryption and generate "
                "a new cryptographic key."
            ),
        }

    return {
        "detected": False,
        "severity": "INFO",
        "title": "No Nonce Reuse Detected",
        "description": "No previous matching key and nonce were found.",
        "recommendation": (
            "Continue using a unique nonce for every encryption."
        ),
    }