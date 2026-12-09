from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.database import Base
from app.models.operation import CryptographicOperation
from app.services.monitoring_service import get_monitoring_dashboard


def test_monitoring_dashboard_separates_normal_and_simulations():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSession = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )

    Base.metadata.create_all(bind=engine)
    db = TestingSession()

    try:
        records = [
            CryptographicOperation(
                key_fingerprint="normal-key",
                nonce_hex="a" * 24,
                algorithm="AES-256-GCM",
                operation_type="encrypt",
                status="success",
                is_simulation=False,
            ),
            CryptographicOperation(
                key_fingerprint="normal-key",
                nonce_hex="a" * 24,
                algorithm="AES-256-GCM",
                operation_type="encrypt",
                status="success",
                is_simulation=False,
            ),
            CryptographicOperation(
                key_fingerprint="simulation-key",
                nonce_hex="b" * 24,
                algorithm="AES-256-GCM",
                operation_type="encrypt",
                status="success",
                is_simulation=True,
            ),
            CryptographicOperation(
                key_fingerprint="simulation-key",
                nonce_hex="b" * 24,
                algorithm="AES-256-GCM",
                operation_type="encrypt",
                status="success",
                is_simulation=True,
            ),
        ]

        db.add_all(records)
        db.commit()

        result = get_monitoring_dashboard(db)
        summary = result["summary"]

        assert summary["total_operations"] == 4
        assert summary["normal_operations"] == 2
        assert summary["simulation_operations"] == 2

        assert summary["normal_nonce_reuse_alerts"] == 1
        assert summary["simulation_nonce_reuse_alerts"] == 1
        assert summary["total_nonce_reuse_alerts"] == 2

        assert len(result["recent_activity"]) == 4

    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()