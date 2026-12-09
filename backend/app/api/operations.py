
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.database import get_db

from app.services.operation_service import encrypt_and_monitor
from app.services.crypto_service import decrypt_data
from app.services.simulation_service import run_nonce_reuse_simulation
from app.services.monitoring_service import get_monitoring_dashboard
from app.services.ai_analyst_service import analyze_monitoring_data
from app.services.threat_detection_service import get_threat_detections

router = APIRouter(
    prefix="/api/operations",
    tags=["Cryptographic Operations"],
)


class EncryptionRequest(BaseModel):
    plaintext: str = Field(
        min_length=1,
        max_length=10000,
        description="Text to encrypt using AES-256-GCM",
    )


class DecryptionRequest(BaseModel):
    key_base64: str = Field(
        min_length=1,
        max_length=100,
        description="Base64 encoded AES-256 key",
    )

    nonce_hex: str = Field(
        min_length=1,
        max_length=100,
        description="AES-GCM nonce in hexadecimal format",
    )

    ciphertext_hex: str = Field(
        min_length=0,
        max_length=20000,
        description="Encrypted data in hexadecimal format",
    )

    tag_hex: str = Field(
        min_length=1,
        max_length=100,
        description="AES-GCM authentication tag in hexadecimal format",
    )


@router.post("/encrypt")
def encrypt_operation(
    request: EncryptionRequest,
    db: Session = Depends(get_db),
):
    try:
        result = encrypt_and_monitor(
            db=db,
            plaintext=request.plaintext,
        )

        return {
            "success": True,
            "message": "Encryption completed successfully",
            "data": result,
        }

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Encryption operation failed",
        ) from exc


@router.post("/decrypt")
def decrypt_operation(
    request: DecryptionRequest,
):
    try:
        plaintext = decrypt_data(
            key_base64=request.key_base64,
            nonce_hex=request.nonce_hex,
            ciphertext_hex=request.ciphertext_hex,
            tag_hex=request.tag_hex,
        )

        return {
            "success": True,
            "message": "Decryption and authentication completed successfully",
            "data": {
                "algorithm": "AES-256-GCM",
                "plaintext": plaintext,
                "authentication_verified": True,
            },
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Decryption operation failed",
        ) from exc


@router.post("/simulate/nonce-reuse")
def simulate_nonce_reuse(
    db: Session = Depends(get_db),
):
    try:
        result = run_nonce_reuse_simulation(db)

        return {
            "success": True,
            "message": "Nonce reuse simulation completed",
            "data": result,
        }

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Nonce reuse simulation failed",
        ) from exc


@router.get("/monitoring/dashboard")
def monitoring_dashboard(
    db: Session = Depends(get_db),
):
    try:
        result = get_monitoring_dashboard(db)

        return {
            "success": True,
            "message": "Monitoring dashboard data retrieved",
            "data": result,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve monitoring data",
        ) from exc


@router.get("/ai-analyst/analyze")
def ai_analyst_analysis(
    db: Session = Depends(get_db),
):
    try:
        monitoring_data = get_monitoring_dashboard(db)

        result = analyze_monitoring_data(monitoring_data)

        return {
            "success": True,
            "message": "AI security analysis completed",
            "data": result,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="AI security analysis failed",
        ) from exc


@router.get("/threat-detection")
def threat_detection(
    db: Session = Depends(get_db),
):
    try:
        result = get_threat_detections(db)

        return {
            "success": True,
            "message": "Threat detection data retrieved successfully",
            "data": result,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve threat detection data",
        ) from exc
