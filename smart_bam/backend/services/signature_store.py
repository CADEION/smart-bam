"""
Signature store – persists watermark signatures for later verification.
Each signature stores the signed image hash, reference image, and latent tensor.
"""
import os
import json
import hashlib
import uuid
import torch
import numpy as np
import cv2
from config import OUTPUT_DIR


SIGNATURES_DIR = os.path.join(OUTPUT_DIR, "signatures")
os.makedirs(SIGNATURES_DIR, exist_ok=True)


def _image_hash(img: np.ndarray) -> str:
    """Compute SHA-256 hash of an image's raw bytes."""
    return hashlib.sha256(img.tobytes()).hexdigest()


def store_signature(
    original_image: np.ndarray,
    watermarked_image: np.ndarray,
    latent: torch.Tensor,
    psnr: float,
    ssim: float,
) -> str:
    """
    Store a signature for later verification.

    Returns:
        signature_id: unique ID to look up this signature
    """
    sig_id = str(uuid.uuid4())[:8].upper()
    sig_dir = os.path.join(SIGNATURES_DIR, sig_id)
    os.makedirs(sig_dir, exist_ok=True)

    # Save original and watermarked reference images
    cv2.imwrite(os.path.join(sig_dir, "original.png"), original_image)
    cv2.imwrite(os.path.join(sig_dir, "watermarked.png"), watermarked_image)

    # Save latent tensor
    torch.save(latent, os.path.join(sig_dir, "latent.pt"))

    # Save metadata
    metadata = {
        "signature_id": sig_id,
        "original_hash": _image_hash(original_image),
        "watermarked_hash": _image_hash(watermarked_image),
        "psnr_baseline": psnr,
        "ssim_baseline": ssim,
    }
    with open(os.path.join(sig_dir, "metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    return sig_id


def load_signature(sig_id: str) -> dict:
    """
    Load a stored signature.

    Returns:
        dict with original_image, watermarked_image, latent, metadata
    """
    sig_dir = os.path.join(SIGNATURES_DIR, sig_id)
    if not os.path.exists(sig_dir):
        return None

    original = cv2.imread(os.path.join(sig_dir, "original.png"))
    watermarked = cv2.imread(os.path.join(sig_dir, "watermarked.png"))
    latent = torch.load(os.path.join(sig_dir, "latent.pt"), weights_only=True)

    with open(os.path.join(sig_dir, "metadata.json"), "r") as f:
        metadata = json.load(f)

    return {
        "original_image": original,
        "watermarked_image": watermarked,
        "latent": latent,
        "metadata": metadata,
    }


def verify_against_signature(sig_id: str, uploaded_image: np.ndarray) -> dict:
    """
    Verify an uploaded image against a stored signature.

    Compares the uploaded image to the stored watermarked reference.
    If the image was manipulated, hashes won't match and metrics will degrade.

    Returns:
        dict with match status, metrics, and comparison data
    """
    sig_data = load_signature(sig_id)
    if sig_data is None:
        return {"error": f"Signature '{sig_id}' not found"}

    metadata = sig_data["metadata"]
    watermarked_ref = sig_data["watermarked_image"]
    original_ref = sig_data["original_image"]

    # Check hash match (exact pixel match)
    uploaded_hash = _image_hash(uploaded_image)
    watermarked_hash = metadata["watermarked_hash"]
    hash_match = uploaded_hash == watermarked_hash

    return {
        "hash_match": hash_match,
        "original_image": original_ref,
        "watermarked_image": watermarked_ref,
        "metadata": metadata,
    }


def get_signed_image_path(sig_id: str) -> str:
    """Get the file path to the signed/watermarked image for download."""
    path = os.path.join(SIGNATURES_DIR, sig_id, "watermarked.png")
    if os.path.exists(path):
        return path
    return None


def list_signatures() -> list:
    """List all stored signature IDs."""
    if not os.path.exists(SIGNATURES_DIR):
        return []
    sigs = []
    for name in sorted(os.listdir(SIGNATURES_DIR)):
        meta_path = os.path.join(SIGNATURES_DIR, name, "metadata.json")
        if os.path.exists(meta_path):
            sigs.append(name)
    return sigs
