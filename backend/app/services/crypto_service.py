
import base64
import hashlib
import hmac
import os
import secrets
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from dotenv import load_dotenv


# Load environment variables from backend/.env
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_FILE)


def _get_fingerprint_secret() -> bytes:
    secret = os.getenv("NONCEWATCH_FINGERPRINT_SECRET")

    if not secret:
        raise RuntimeError(
            "NONCEWATCH_FINGERPRINT_SECRET is missing from backend/.env"
        )

    try:
        secret_bytes = bytes.fromhex(secret)
    except ValueError as exc:
        raise RuntimeError(
            "Fingerprint secret must be a valid hexadecimal string"
        ) from exc

    if len(secret_bytes) < 32:
        raise RuntimeError(
            "Fingerprint secret must contain at least 32 bytes"
        )

    return secret_bytes


def generate_key() -> bytes:
    """Generate a secure 256-bit AES key."""
    return AESGCM.generate_key(bit_length=256)


def generate_nonce() -> bytes:
    """Generate a fresh 96-bit nonce."""
    return secrets.token_bytes(12)


def create_key_fingerprint(key: bytes) -> str:
    """
    Create a keyed SHA-256 fingerprint.
    The raw encryption key is never stored in the database.
    """
    secret = _get_fingerprint_secret()

    return hmac.new(
        secret,
        key,
        hashlib.sha256,
    ).hexdigest()


def encrypt_data(plaintext: str) -> dict:
    """
    Encrypt text using AES-256-GCM.
    A fresh key and nonce are generated for this operation.
    """

    if not isinstance(plaintext, str):
        raise TypeError("Plaintext must be a string")

    key = generate_key()
    nonce = generate_nonce()

    aesgcm = AESGCM(key)

    encrypted = aesgcm.encrypt(
        nonce,
        plaintext.encode("utf-8"),
        None,
    )

    # AES-GCM appends a 16-byte authentication tag.
    ciphertext = encrypted[:-16]
    tag = encrypted[-16:]

    return {
        "algorithm": "AES-256-GCM",
        "key_base64": base64.b64encode(key).decode("ascii"),
        "key_fingerprint": create_key_fingerprint(key),
        "nonce_hex": nonce.hex(),
        "ciphertext_hex": ciphertext.hex(),
        "tag_hex": tag.hex(),
    }


def decrypt_data(
    key_base64: str,
    nonce_hex: str,
    ciphertext_hex: str,
    tag_hex: str,
) -> str:
    """Decrypt and authenticate AES-256-GCM encrypted text."""

    try:
        key = base64.b64decode(key_base64, validate=True)
        nonce = bytes.fromhex(nonce_hex)
        ciphertext = bytes.fromhex(ciphertext_hex)
        tag = bytes.fromhex(tag_hex)
    except (ValueError, TypeError) as exc:
        raise ValueError("Invalid key or encrypted data format") from exc

    if len(key) != 32:
        raise ValueError("AES-256 requires a 32-byte key")

    if len(nonce) != 12:
        raise ValueError("AES-GCM requires a 12-byte nonce")

    if len(tag) != 16:
        raise ValueError("AES-GCM requires a 16-byte authentication tag")

    aesgcm = AESGCM(key)

    try:
        plaintext = aesgcm.decrypt(
            nonce,
            ciphertext + tag,
            None,
        )
    except Exception as exc:
        raise ValueError(
            "Decryption failed: authentication verification failed"
        ) from exc

    return plaintext.decode("utf-8")
