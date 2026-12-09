
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Index,
    Integer,
    String,
)

from app.database.database import Base


class CryptographicOperation(Base):
    __tablename__ = "cryptographic_operations"

    id = Column(Integer, primary_key=True, index=True)

    key_fingerprint = Column(String(64), nullable=False)

    nonce_hex = Column(String(24), nullable=False)

    algorithm = Column(
        String(32),
        nullable=False,
        default="AES-256-GCM"
    )

    operation_type = Column(
        String(20),
        nullable=False
    )

    status = Column(
        String(20),
        nullable=False,
        default="success"
    )

    is_simulation = Column(
        Boolean,
        nullable=False,
        default=False
    )

    created_at = Column(
    DateTime(timezone=True),
    nullable=False,
    default=lambda: datetime.now(timezone.utc)
)

    __table_args__ = (
        Index(
            "ix_key_nonce",
            "key_fingerprint",
            "nonce_hex"
        ),
    )
