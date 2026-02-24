"""
Verification service – confirms whether an uploaded image is authentic
by comparing it against the watermarked version.
"""
import numpy as np
from utils.image_utils import resize_image, image_to_base64, generate_difference_heatmap
from utils.metrics import compute_psnr, compute_ssim
from config import IMAGE_SIZE, WATERMARK_PSNR_THRESHOLD, WATERMARK_SSIM_THRESHOLD


class VerificationService:
    """Service for verifying image authenticity through watermark analysis."""

    def verify(self, original_image: np.ndarray,
               uploaded_image: np.ndarray,
               watermarked_image: np.ndarray = None) -> dict:
        """
        Verify an uploaded image against the original / watermarked version.

        Args:
            original_image: The known-good original image
            uploaded_image: The uploaded image to verify
            watermarked_image: The watermarked version (optional)

        Returns:
            dict with verification status, metrics, and visual data
        """
        # Resize all images to consistent size
        original_resized = resize_image(original_image, IMAGE_SIZE)
        uploaded_resized = resize_image(uploaded_image, IMAGE_SIZE)

        # Compute similarity metrics between original and uploaded
        psnr_val = compute_psnr(original_resized, uploaded_resized)
        ssim_val = compute_ssim(original_resized, uploaded_resized)

        # Determine watermark status
        if psnr_val >= WATERMARK_PSNR_THRESHOLD and ssim_val >= WATERMARK_SSIM_THRESHOLD:
            watermark_status = "VERIFIED"
        elif psnr_val >= WATERMARK_PSNR_THRESHOLD * 0.7:
            watermark_status = "PARTIALLY_VERIFIED"
        else:
            watermark_status = "FAILED"

        # Generate difference heatmap
        heatmap = generate_difference_heatmap(original_resized, uploaded_resized)

        result = {
            "watermark_status": watermark_status,
            "psnr": round(psnr_val, 2),
            "ssim": round(ssim_val, 4),
            "uploaded_b64": image_to_base64(uploaded_resized),
            "heatmap_b64": image_to_base64(heatmap),
        }

        if watermarked_image is not None:
            watermarked_resized = resize_image(watermarked_image, IMAGE_SIZE)
            result["watermarked_b64"] = image_to_base64(watermarked_resized)

        return result


# Singleton service instance
verification_service = VerificationService()
