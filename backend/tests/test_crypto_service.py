
import pytest

from app.services.crypto_service import (
    encrypt_data,
    decrypt_data,
)


def test_encrypt_and_decrypt_successfully():
    message = "NonceWatch AI Security Test"

    encrypted = encrypt_data(message)

    decrypted = decrypt_data(
        encrypted["key_base64"],
        encrypted["nonce_hex"],
        encrypted["ciphertext_hex"],
        encrypted["tag_hex"],
    )

    assert decrypted == message
    assert encrypted["algorithm"] == "AES-256-GCM"
    assert len(encrypted["nonce_hex"]) == 24
    assert len(encrypted["tag_hex"]) == 32


def test_tampered_ciphertext_is_rejected():
    encrypted = encrypt_data("Original secure message")

    modified_ciphertext = (
        "00" + encrypted["ciphertext_hex"][2:]
    )

    with pytest.raises(ValueError):
        decrypt_data(
            encrypted["key_base64"],
            encrypted["nonce_hex"],
            modified_ciphertext,
            encrypted["tag_hex"],
        )


def test_tampered_authentication_tag_is_rejected():
    encrypted = encrypt_data("Authentication test")

    modified_tag = (
        "00" + encrypted["tag_hex"][2:]
    )

    with pytest.raises(ValueError):
        decrypt_data(
            encrypted["key_base64"],
            encrypted["nonce_hex"],
            encrypted["ciphertext_hex"],
            modified_tag,
        )
