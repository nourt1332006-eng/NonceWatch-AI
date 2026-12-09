
from sqlalchemy.orm import Session

from app.models.operation import CryptographicOperation
from app.services.crypto_service import encrypt_data
from app.services.nonce_detector import detect_nonce_reuse


def encrypt_and_monitor(
    db: Session,
    plaintext: str,
) -> dict:
    """
    Encrypt data and record its cryptographic metadata.
    Raw keys and plaintext are never stored in the database.
    """

    encrypted = encrypt_data(plaintext)

    detection = detect_nonce_reuse(
        db=db,
        key_fingerprint=encrypted["key_fingerprint"],
        nonce_hex=encrypted["nonce_hex"],
    )

    operation = CryptographicOperation(
        key_fingerprint=encrypted["key_fingerprint"],
        nonce_hex=encrypted["nonce_hex"],
        algorithm=encrypted["algorithm"],
        operation_type="encrypt",
        status="success",
        is_simulation=False,
    )

    db.add(operation)
    db.commit()
    db.refresh(operation)

    return {
        "operation_id": operation.id,
        "algorithm": encrypted["algorithm"],
        "key_base64": encrypted["key_base64"],
        "key_fingerprint": encrypted["key_fingerprint"],
        "nonce_hex": encrypted["nonce_hex"],
        "ciphertext_hex": encrypted["ciphertext_hex"],
        "tag_hex": encrypted["tag_hex"],
        "nonce_reuse_detection": detection,
    }
