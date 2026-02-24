"""
Smart BAM – Brand Asset Authenticity Monitor
Main FastAPI application with Sign → Download → Verify workflow.
"""
import os
import sys
import traceback
import math

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse

# Ensure backend directory is in path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import UPLOAD_DIR, OUTPUT_DIR, DEEPFAKE_THRESHOLD, ANOMALY_THRESHOLD
from database.db import init_db, insert_audit_log, get_audit_logs
from services.watermark_service import watermark_service
from services.verification_service import verification_service
from services.detection_service import detection_service
from services.signature_store import (
    store_signature, load_signature, verify_against_signature,
    get_signed_image_path, list_signatures, SIGNATURES_DIR,
)
from utils.image_utils import (
    load_image_from_bytes, image_to_base64, resize_image,
    generate_difference_heatmap,
)
from utils.metrics import compute_psnr, compute_ssim
from config import IMAGE_SIZE

# Initialize FastAPI app
app = FastAPI(
    title="Smart BAM – Brand Asset Authenticity Monitor",
    description="AI-powered brand asset watermarking, verification, and deepfake detection",
    version="2.0.0",
)

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _safe(val):
    """Make a float JSON-safe."""
    if val is None:
        return 0.0
    f = float(val)
    if math.isinf(f) or math.isnan(f):
        return 100.0 if f > 0 else 0.0
    return round(f, 4)


@app.on_event("startup")
async def startup():
    init_db()
    print("✅ Smart BAM backend started")
    print("✅ Database initialized")
    print("✅ Models loaded")


@app.get("/")
async def root():
    return {"message": "Smart BAM – Brand Asset Authenticity Monitor API", "status": "running"}


# ─── STEP 1: SIGN & PROTECT ───────────────────────────────────────────────────

@app.post("/sign")
async def sign_image(file: UploadFile = File(...)):
    """
    Sign an image with a watermark signature.

    1. Embeds reversible watermark into the image
    2. Stores signature data (hash, reference image, latent)
    3. Returns signed image (base64) + signature ID for verification

    The signed image can be downloaded via /download/{signature_id}
    """
    try:
        contents = await file.read()
        image = load_image_from_bytes(contents)

        # Embed watermark
        embed_result = watermark_service.embed_watermark(image)

        # Store signature for later verification
        sig_id = store_signature(
            original_image=embed_result["original_resized"],
            watermarked_image=embed_result["watermarked_image"],
            latent=embed_result["latent"],
            psnr=embed_result["psnr"],
            ssim=embed_result["ssim"],
        )

        return JSONResponse(content={
            "status": "success",
            "signature_id": sig_id,
            "message": f"Image signed successfully. Use signature ID '{sig_id}' to verify later.",
            "original_image": embed_result["original_b64"],
            "signed_image": embed_result["watermarked_b64"],
            "heatmap": embed_result["heatmap_b64"],
            "psnr": _safe(embed_result["psnr"]),
            "ssim": _safe(embed_result["ssim"]),
        })
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/download/{signature_id}")
async def download_signed_image(signature_id: str):
    """
    Download the signed/watermarked image as a PNG file.
    """
    path = get_signed_image_path(signature_id)
    if path is None:
        raise HTTPException(status_code=404, detail=f"Signature '{signature_id}' not found")

    return FileResponse(
        path,
        media_type="image/png",
        filename=f"signed_{signature_id}.png",
    )


# ─── AUTO-VERIFY (NO SIGNATURE ID NEEDED) ─────────────────────────────────────

@app.post("/verify-auto")
async def verify_auto(file: UploadFile = File(...)):
    """
    Verify an uploaded image by automatically trying ALL stored signatures.
    Finds the best matching signature based on SSIM, then runs the full pipeline.
    No signature ID input required from the user.
    """
    try:
        contents = await file.read()
        uploaded_image = load_image_from_bytes(contents)
        uploaded_resized = resize_image(uploaded_image, IMAGE_SIZE)

        # Get all available signatures from the correct store
        sigs_dir = SIGNATURES_DIR
        if not os.path.exists(sigs_dir):
            os.makedirs(sigs_dir, exist_ok=True)

        sig_ids = [d for d in os.listdir(sigs_dir)
                   if os.path.isdir(os.path.join(sigs_dir, d))]

        if not sig_ids:
            # No signatures stored — just run detection
            detection_result = detection_service.full_detection(uploaded_resized)
            return JSONResponse(content={
                "status": "success",
                "matched_signature": None,
                "message": "No stored signatures found. Ran AI analysis only.",
                "final_decision": "UNKNOWN",
                "confidence": 0.5,
                "deepfake_probability": _safe(detection_result["deepfake_probability"]),
                "anomaly_score": _safe(detection_result["anomaly_score"]),
                "uploaded_image": image_to_base64(uploaded_resized),
            })

        # Try each signature, find best SSIM match
        best_sig_id = None
        best_ssim = -1.0
        best_hash_match = False

        for sid in sig_ids:
            sig_result = verify_against_signature(sid, uploaded_resized)
            if "error" in sig_result:
                continue

            watermarked_ref = sig_result["watermarked_image"]
            ssim_val = compute_ssim(watermarked_ref, uploaded_resized)

            # Exact hash match = immediate winner
            if sig_result["hash_match"]:
                best_sig_id = sid
                best_ssim = 1.0
                best_hash_match = True
                break

            if ssim_val > best_ssim:
                best_ssim = ssim_val
                best_sig_id = sid

        if best_sig_id is None:
            return JSONResponse(content={
                "status": "error",
                "message": "Could not match against any stored signature.",
            }, status_code=404)

        # Run full verification on best match
        sig_result = verify_against_signature(best_sig_id, uploaded_resized)
        hash_match = sig_result["hash_match"]
        watermarked_ref = sig_result["watermarked_image"]
        original_ref = sig_result["original_image"]
        metadata = sig_result["metadata"]

        psnr_val = compute_psnr(watermarked_ref, uploaded_resized)
        ssim_val = compute_ssim(watermarked_ref, uploaded_resized)
        heatmap = generate_difference_heatmap(watermarked_ref, uploaded_resized)

        detection_result = detection_service.full_detection(uploaded_resized)
        deepfake_prob = detection_result["deepfake_probability"]
        anomaly_score = detection_result["anomaly_score"]

        # Decision fusion (same logic as /verify)
        if hash_match:
            final_decision = "AUTHENTIC"
            confidence = 0.99
        elif psnr_val < 20:
            if deepfake_prob > DEEPFAKE_THRESHOLD:
                final_decision = "DEEPFAKE"
                confidence = deepfake_prob
            else:
                final_decision = "TAMPERED"
                confidence = max(0.7, 1.0 - (ssim_val * 0.5))
        elif ssim_val < 0.85:
            final_decision = "TAMPERED"
            confidence = max(0.6, 1.0 - ssim_val)
        elif deepfake_prob > DEEPFAKE_THRESHOLD:
            final_decision = "DEEPFAKE"
            confidence = deepfake_prob
        elif anomaly_score > ANOMALY_THRESHOLD:
            final_decision = "SUSPICIOUS"
            confidence = min(0.9, 0.5 + anomaly_score)
        else:
            final_decision = "AUTHENTIC"
            wm_conf = ssim_val
            df_conf = 1.0 - deepfake_prob
            an_conf = 1.0 - min(anomaly_score, 1.0)
            confidence = (wm_conf * 0.4 + df_conf * 0.3 + an_conf * 0.3)

        confidence = min(max(confidence, 0.0), 1.0)

        insert_audit_log(
            asset_id=best_sig_id,
            decision=final_decision,
            deepfake_score=deepfake_prob,
            anomaly_score=anomaly_score,
            watermark_status="INTACT" if hash_match else "BROKEN",
            confidence=confidence,
            psnr=psnr_val,
            ssim=ssim_val,
            filename=file.filename or "unknown",
        )

        return JSONResponse(content={
            "status": "success",
            "matched_signature": best_sig_id,
            "signature_id": best_sig_id,
            "final_decision": final_decision,
            "confidence": _safe(confidence),
            "hash_match": hash_match,
            "watermark_status": "INTACT" if hash_match else "BROKEN",
            "psnr": _safe(psnr_val),
            "ssim": _safe(ssim_val),
            "deepfake_probability": _safe(deepfake_prob),
            "anomaly_score": _safe(anomaly_score),
            "original_image": image_to_base64(original_ref),
            "signed_image": image_to_base64(watermarked_ref),
            "uploaded_image": image_to_base64(uploaded_resized),
            "heatmap": image_to_base64(heatmap),
        })
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─── STEP 2: VERIFY ───────────────────────────────────────────────────────────

@app.post("/verify")
async def verify_image(
    file: UploadFile = File(...),
    signature_id: str = Form(...),
):
    """
    Verify an uploaded image against a stored signature.

    Accepts:
    - file: the image to verify (possibly manipulated)
    - signature_id: the signature ID from the /sign step

    If the image was manipulated after signing:
    - Hash won't match → TAMPERED
    - Deepfake model may flag it → DEEPFAKE
    - Metrics (PSNR/SSIM) will degrade

    If the image is unmodified:
    - Hash matches → AUTHENTIC
    """
    try:
        contents = await file.read()
        uploaded_image = load_image_from_bytes(contents)
        uploaded_resized = resize_image(uploaded_image, IMAGE_SIZE)

        # Look up stored signature
        sig_result = verify_against_signature(signature_id, uploaded_resized)
        if "error" in sig_result:
            raise HTTPException(status_code=404, detail=sig_result["error"])

        hash_match = sig_result["hash_match"]
        watermarked_ref = sig_result["watermarked_image"]
        original_ref = sig_result["original_image"]
        metadata = sig_result["metadata"]

        # Compute metrics between uploaded and stored watermarked reference
        psnr_val = compute_psnr(watermarked_ref, uploaded_resized)
        ssim_val = compute_ssim(watermarked_ref, uploaded_resized)

        # Generate difference heatmap
        heatmap = generate_difference_heatmap(watermarked_ref, uploaded_resized)

        # Run deepfake detection
        detection_result = detection_service.full_detection(uploaded_resized)
        deepfake_prob = detection_result["deepfake_probability"]
        anomaly_score = detection_result["anomaly_score"]

        # ─── DECISION FUSION ──────────────────────────────────────────
        if hash_match:
            # Exact match — image is untouched
            final_decision = "AUTHENTIC"
            confidence = 0.99
        elif psnr_val < 20:
            # Heavy manipulation
            if deepfake_prob > DEEPFAKE_THRESHOLD:
                final_decision = "DEEPFAKE"
                confidence = deepfake_prob
            else:
                final_decision = "TAMPERED"
                confidence = max(0.7, 1.0 - (ssim_val * 0.5))
        elif ssim_val < 0.85:
            # Moderate manipulation
            final_decision = "TAMPERED"
            confidence = max(0.6, 1.0 - ssim_val)
        elif deepfake_prob > DEEPFAKE_THRESHOLD:
            final_decision = "DEEPFAKE"
            confidence = deepfake_prob
        elif anomaly_score > ANOMALY_THRESHOLD:
            final_decision = "SUSPICIOUS"
            confidence = min(0.9, 0.5 + anomaly_score)
        else:
            # Minor differences (compression, etc.) but essentially authentic
            final_decision = "AUTHENTIC"
            wm_conf = ssim_val
            df_conf = 1.0 - deepfake_prob
            an_conf = 1.0 - min(anomaly_score, 1.0)
            confidence = (wm_conf * 0.4 + df_conf * 0.3 + an_conf * 0.3)

        confidence = min(max(confidence, 0.0), 1.0)

        # Log to database
        insert_audit_log(
            asset_id=signature_id,
            decision=final_decision,
            deepfake_score=deepfake_prob,
            anomaly_score=anomaly_score,
            watermark_status="INTACT" if hash_match else "BROKEN",
            confidence=confidence,
            psnr=psnr_val,
            ssim=ssim_val,
            filename=file.filename or "unknown",
        )

        return JSONResponse(content={
            "status": "success",
            "signature_id": signature_id,
            "final_decision": final_decision,
            "confidence": _safe(confidence),
            "hash_match": hash_match,
            "watermark_status": "INTACT" if hash_match else "BROKEN",
            "deepfake_probability": _safe(deepfake_prob),
            "anomaly_score": _safe(anomaly_score),
            "psnr": _safe(psnr_val),
            "ssim": _safe(ssim_val),
            "original_image": image_to_base64(original_ref),
            "signed_image": image_to_base64(watermarked_ref),
            "uploaded_image": image_to_base64(uploaded_resized),
            "heatmap": image_to_base64(heatmap),
        })
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─── COMPARE TWO IMAGES ───────────────────────────────────────────────────────

@app.post("/compare")
async def compare_images(
    original: UploadFile = File(...),
    suspect: UploadFile = File(...),
):
    """
    Compare two images directly (original vs suspect).
    Useful for side-by-side deepfake/tampering analysis without a stored signature.
    """
    try:
        orig_bytes = await original.read()
        susp_bytes = await suspect.read()

        orig_img = resize_image(load_image_from_bytes(orig_bytes), IMAGE_SIZE)
        susp_img = resize_image(load_image_from_bytes(susp_bytes), IMAGE_SIZE)

        psnr_val = compute_psnr(orig_img, susp_img)
        ssim_val = compute_ssim(orig_img, susp_img)
        heatmap = generate_difference_heatmap(orig_img, susp_img)

        detection_result = detection_service.full_detection(susp_img)

        return JSONResponse(content={
            "status": "success",
            "psnr": _safe(psnr_val),
            "ssim": _safe(ssim_val),
            "deepfake_probability": _safe(detection_result["deepfake_probability"]),
            "anomaly_score": _safe(detection_result["anomaly_score"]),
            "original_image": image_to_base64(orig_img),
            "suspect_image": image_to_base64(susp_img),
            "heatmap": image_to_base64(heatmap),
        })
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─── ANALYZE (SINGLE IMAGE) ───────────────────────────────────────────────────

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    """
    Run full AI analysis on a single image.
    Returns deepfake probability, anomaly score, and visual data.
    """
    try:
        contents = await file.read()
        image = load_image_from_bytes(contents)
        resized = resize_image(image, IMAGE_SIZE)

        detection_result = detection_service.full_detection(resized)
        deepfake_prob = detection_result["deepfake_probability"]
        anomaly_score = detection_result["anomaly_score"]

        # Decision based on detection only (no signature)
        if deepfake_prob > DEEPFAKE_THRESHOLD:
            decision = "DEEPFAKE"
            confidence = deepfake_prob
        elif anomaly_score > ANOMALY_THRESHOLD:
            decision = "SUSPICIOUS"
            confidence = min(0.9, 0.5 + anomaly_score)
        else:
            decision = "LIKELY AUTHENTIC"
            confidence = max(0.6, (1.0 - deepfake_prob) * 0.6 + (1.0 - min(anomaly_score, 1.0)) * 0.4)

        confidence = min(max(confidence, 0.0), 1.0)

        insert_audit_log(
            asset_id="ANALYZE",
            decision=decision,
            deepfake_score=deepfake_prob,
            anomaly_score=anomaly_score,
            watermark_status="N/A",
            confidence=confidence,
            psnr=0,
            ssim=0,
            filename=file.filename or "unknown",
        )

        return JSONResponse(content={
            "status": "success",
            "decision": decision,
            "confidence": _safe(confidence),
            "deepfake_probability": _safe(deepfake_prob),
            "anomaly_score": _safe(anomaly_score),
            "image": image_to_base64(resized),
        })
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─── SIGNATURES LIST ──────────────────────────────────────────────────────────

@app.get("/signatures")
async def get_signatures():
    """List all stored signature IDs."""
    return JSONResponse(content={
        "status": "success",
        "signatures": list_signatures(),
    })


# ─── AUDIT LOGS ───────────────────────────────────────────────────────────────

@app.get("/logs")
async def get_logs(limit: int = 50):
    """Retrieve audit log entries."""
    try:
        logs = get_audit_logs(limit)
        return JSONResponse(content={
            "status": "success",
            "logs": logs,
            "total": len(logs),
        })
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
