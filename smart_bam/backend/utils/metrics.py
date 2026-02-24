import numpy as np
from skimage.metrics import peak_signal_noise_ratio, structural_similarity


def compute_psnr(original: np.ndarray, modified: np.ndarray) -> float:
    """Compute Peak Signal-to-Noise Ratio between two images."""
    if original.shape != modified.shape:
        import cv2
        modified = cv2.resize(modified, (original.shape[1], original.shape[0]))
    val = float(peak_signal_noise_ratio(original, modified))
    # Cap to avoid infinity (identical images)
    return min(val, 100.0)


def compute_ssim(original: np.ndarray, modified: np.ndarray) -> float:
    """Compute Structural Similarity Index between two images."""
    if original.shape != modified.shape:
        import cv2
        modified = cv2.resize(modified, (original.shape[1], original.shape[0]))

    # Determine appropriate win_size based on image dimensions
    min_dim = min(original.shape[0], original.shape[1])
    win_size = min(7, min_dim)
    if win_size % 2 == 0:
        win_size -= 1
    if win_size < 3:
        win_size = 3

    return float(structural_similarity(
        original, modified, multichannel=True,
        channel_axis=2, win_size=win_size
    ))
