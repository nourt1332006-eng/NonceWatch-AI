
import pytest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.database import Base
from app.models.operation import CryptographicOperation
from app.services.operation_service import encrypt_and_monitor


@pytest.fixture
def db():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    Base.metadata.create_all(bind=engine)

    TestingSession = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )

    session = TestingSession()

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def test_encryption_operation_is_saved(db):
    plaintext = "NonceWatch database integration test"

    result = encrypt_and_monitor(db, plaintext)

    saved_operation = (
        db.query(CryptographicOperation)
        .filter_by(id=result["operation_id"])
        .first()
    )

    assert saved_operation is not None
    assert saved_operation.algorithm == "AES-256-GCM"
    assert saved_operation.operation_type == "encrypt"
    assert saved_operation.status == "success"

    assert saved_operation.nonce_hex == result["nonce_hex"]
    assert (
        saved_operation.key_fingerprint
        == result["key_fingerprint"]
    )

    # Sensitive values must not be stored in database columns.
    assert plaintext not in str(saved_operation.__dict__)
    assert result["key_base64"] not in str(saved_operation.__dict__)


def test_each_normal_encryption_uses_new_nonce(db):
    first = encrypt_and_monitor(db, "First message")
    second = encrypt_and_monitor(db, "Second message")

    assert first["nonce_hex"] != second["nonce_hex"]
    assert (
        first["key_fingerprint"]
        != second["key_fingerprint"]
    )

    assert db.query(CryptographicOperation).count() == 2
