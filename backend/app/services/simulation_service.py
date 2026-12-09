from sqlalchemy.orm import Session
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.models.operation import CryptographicOperation
from app.services.crypto_service import (
    generate_key,
    create_key_fingerprint,
)
from app.services.nonce_detector import detect_nonce_reuse


def run_nonce_reuse_simulation(db: Session) -> dict:
    """
    Run an isolated educational AES-GCM nonce reuse simulation.

    Uses dummy messages and a temporary key.
    Never stores or returns the raw key or plaintext.
    """

    # Generate a temporary key for this simulation run.
    simulation_key = generate_key()

    # Generate a fingerprint without storing the raw key.
    fingerprint = create_key_fingerprint(simulation_key)

    # Deliberately reuse the same 96-bit nonce.
    # This is for the isolated demonstration ONLY.
    simulation_nonce = b"\x00" * 12
    nonce_hex = simulation_nonce.hex()

    aesgcm = AESGCM(simulation_key)

    # First simulated encryption.
    aesgcm.encrypt(
        simulation_nonce,
        b"NonceWatch simulation message one",
        None,
    )

    first_detection = detect_nonce_reuse(
        db=db,
        key_fingerprint=fingerprint,
        nonce_hex=nonce_hex,
        is_simulation=True,
    )

    first_operation = CryptographicOperation(
        key_fingerprint=fingerprint,
        nonce_hex=nonce_hex,
        algorithm="AES-256-GCM",
        operation_type="encrypt",
        status="success",
        is_simulation=True,
    )

    db.add(first_operation)
    db.flush()

    # Second simulated encryption with the SAME key and nonce.
    aesgcm.encrypt(
        simulation_nonce,
        b"NonceWatch simulation message two",
        None,
    )

    second_detection = detect_nonce_reuse(
        db=db,
        key_fingerprint=fingerprint,
        nonce_hex=nonce_hex,
        is_simulation=True,
    )

    second_operation = CryptographicOperation(
        key_fingerprint=fingerprint,
        nonce_hex=nonce_hex,
        algorithm="AES-256-GCM",
        operation_type="encrypt",
        status="success",
        is_simulation=True,
    )

    db.add(second_operation)
    db.commit()

    db.refresh(first_operation)
    db.refresh(second_operation)

    return {
        "simulation": "AES-GCM Nonce Reuse",
        "success": True,
        "algorithm": "AES-256-GCM",
        "same_key_used": True,
        "same_nonce_used": True,
        "first_attempt": {
            "operation_id": first_operation.id,
            "detected": first_detection["detected"],
            "severity": first_detection["severity"],
        },
        "second_attempt": {
            "operation_id": second_operation.id,
            "detected": second_detection["detected"],
            "severity": second_detection["severity"],
            "title": second_detection["title"],
            "description": second_detection["description"],
            "recommendation": second_detection["recommendation"],
            "previous_operation_id": (
                second_detection.get("previous_operation_id")
            ),
        },
        "security_note": (
            "This was an isolated educational simulation using "
            "dummy messages. Never reuse a nonce with the same "
            "AES-GCM key in real applications."
        ),
    }