from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.operation import CryptographicOperation


def get_monitoring_dashboard(db: Session) -> dict:
    """
    Return monitoring statistics without exposing keys or plaintext.
    Simulation and normal operations are counted separately.
    """

    normal_query = db.query(CryptographicOperation).filter(
        CryptographicOperation.is_simulation.is_(False)
    )

    simulation_query = db.query(CryptographicOperation).filter(
        CryptographicOperation.is_simulation.is_(True)
    )

    total_normal = normal_query.count()
    total_simulations = simulation_query.count()

    # Count distinct key/nonce combinations reused in normal operations.
    normal_alerts = (
        db.query(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
        )
        .filter(CryptographicOperation.is_simulation.is_(False))
        .group_by(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
        )
        .having(func.count(CryptographicOperation.id) > 1)
        .count()
    )

    # Count distinct key/nonce combinations reused in simulations.
    simulation_alerts = (
        db.query(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
        )
        .filter(CryptographicOperation.is_simulation.is_(True))
        .group_by(
            CryptographicOperation.key_fingerprint,
            CryptographicOperation.nonce_hex,
        )
        .having(func.count(CryptographicOperation.id) > 1)
        .count()
    )

    recent_operations = (
        db.query(CryptographicOperation)
        .order_by(CryptographicOperation.created_at.desc())
        .limit(10)
        .all()
    )

    recent_activity = [
        {
            "operation_id": operation.id,
            "algorithm": operation.algorithm,
            "operation_type": operation.operation_type,
            "status": operation.status,
            "is_simulation": operation.is_simulation,
            "created_at": (
                operation.created_at.isoformat()
                if operation.created_at
                else None
            ),
        }
        for operation in recent_operations
    ]

    return {
        "summary": {
            "total_operations": total_normal + total_simulations,
            "normal_operations": total_normal,
            "simulation_operations": total_simulations,
            "normal_nonce_reuse_alerts": normal_alerts,
            "simulation_nonce_reuse_alerts": simulation_alerts,
            "total_nonce_reuse_alerts": (
                normal_alerts + simulation_alerts
            ),
        },
        "recent_activity": recent_activity,
    }