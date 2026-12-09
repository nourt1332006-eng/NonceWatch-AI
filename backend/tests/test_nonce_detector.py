
from datetime import datetime, timezone

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.database import Base
from app.models.operation import CryptographicOperation
from app.services.nonce_detector import detect_nonce_reuse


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


def add_operation(db, fingerprint, nonce, simulation=False):
    operation = CryptographicOperation(
        key_fingerprint=fingerprint,
        nonce_hex=nonce,
        algorithm="AES-256-GCM",
        operation_type="encrypt",
        status="success",
        is_simulation=simulation,
      created_at=datetime.now(timezone.utc),
    )

    db.add(operation)
    db.commit()
    db.refresh(operation)

    return operation


def test_detects_same_key_and_nonce(db):
    add_operation(db, "key_A", "nonce_123")

    result = detect_nonce_reuse(
        db,
        "key_A",
        "nonce_123",
    )

    assert result["detected"] is True
    assert result["severity"] == "CRITICAL"


def test_allows_same_nonce_with_different_key(db):
    add_operation(db, "key_A", "nonce_123")

    result = detect_nonce_reuse(
        db,
        "key_B",
        "nonce_123",
    )

    assert result["detected"] is False


def test_allows_new_nonce_with_same_key(db):
    add_operation(db, "key_A", "nonce_123")

    result = detect_nonce_reuse(
        db,
        "key_A",
        "nonce_456",
    )

    assert result["detected"] is False


def test_simulations_are_excluded_by_default(db):
    add_operation(
        db,
        "key_A",
        "nonce_123",
        simulation=True,
    )

    result = detect_nonce_reuse(
        db,
        "key_A",
        "nonce_123",
    )

    assert result["detected"] is False
