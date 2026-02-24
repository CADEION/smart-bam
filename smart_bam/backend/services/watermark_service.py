"""
Watermark embedding service using the INN model.
"""
import torch
import numpy as np
from models.inn_model import INNModel
from utils.image_utils import (
    image_to_tensor, tensor_to_image, generate_watermark_pattern,
    resize_image, image_to_base64, generate_difference_heatmap
)
from utils.metrics import compute_psnr, compute_ssim
from config import IMAGE_SIZE, INN_NUM_BLOCKS, INN_HIDDEN_DIM


class WatermarkService:
    """Service for embedding and extracting watermarks using the INN model."""

    def __init__(self):
        self.model = INNModel(
            channels=3,
            num_blocks=INN_NUM_BLOCKS,
            hidden_dim=INN_HIDDEN_DIM
        )
        self.model.eval()

    def embed_watermark(self, image: np.ndarray) -> dict:
        """
        Embed a watermark into an image.

        Args:
            image: BGR numpy image (H, W, C)

        Returns:
            dict with watermarked image, latent, metrics, and base64 images
        """
        # Resize and convert to tensor
        original_resized = resize_image(image, IMAGE_SIZE)
        img_tensor = image_to_tensor(original_resized)

        # Generate watermark pattern
        watermark = generate_watermark_pattern(IMAGE_SIZE, IMAGE_SIZE, 3)

        # Embed watermark
        with torch.no_grad():
            watermarked_tensor, latent = self.model.forward(img_tensor, watermark)

        # Convert back to image
        watermarked_img = tensor_to_image(watermarked_tensor)

        # Compute metrics
        psnr_val = compute_psnr(original_resized, watermarked_img)
        ssim_val = compute_ssim(original_resized, watermarked_img)

        # Generate heatmap
        heatmap = generate_difference_heatmap(original_resized, watermarked_img)

        return {
            "watermarked_image": watermarked_img,
            "latent": latent,
            "original_resized": original_resized,
            "heatmap": heatmap,
            "psnr": round(psnr_val, 2),
            "ssim": round(ssim_val, 4),
            "original_b64": image_to_base64(original_resized),
            "watermarked_b64": image_to_base64(watermarked_img),
            "heatmap_b64": image_to_base64(heatmap),
        }

    def extract_watermark(self, watermarked_image: np.ndarray,
                          latent: torch.Tensor) -> dict:
        """
        Extract watermark from a watermarked image using its latent.

        Args:
            watermarked_image: BGR numpy image (H, W, C)
            latent: latent tensor from embedding

        Returns:
            dict with recovered image, watermark, and metrics
        """
        watermarked_resized = resize_image(watermarked_image, IMAGE_SIZE)
        wm_tensor = image_to_tensor(watermarked_resized)

        with torch.no_grad():
            recovered_img_tensor, recovered_wm = self.model.inverse(
                wm_tensor, latent
            )

        recovered_img = tensor_to_image(recovered_img_tensor)

        return {
            "recovered_image": recovered_img,
            "recovered_b64": image_to_base64(recovered_img),
        }


# Singleton service instance
watermark_service = WatermarkService()
