import cv2
import numpy as np
import torch
import base64
import io
from PIL import Image
from config import IMAGE_SIZE


def load_image_from_bytes(file_bytes: bytes) -> np.ndarray:
    """Load an image from bytes into a numpy array (BGR).
    Supports HEIC/HEIF via pillow-heif fallback.
    """
    nparr = np.frombuffer(file_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is not None:
        return img

    # Fallback: try Pillow (with pillow-heif for HEIC/HEIF support)
    try:
        import pillow_heif
        pillow_heif.register_heif_opener()
    except ImportError:
        pass

    try:
        from PIL import Image
        import io
        pil_img = Image.open(io.BytesIO(file_bytes))
        pil_img = pil_img.convert("RGB")
        arr = np.array(pil_img)
        # Convert RGB -> BGR for OpenCV
        img = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
        return img
    except Exception:
        raise ValueError("Could not decode image. Supported formats: JPG, PNG, HEIC, WebP.")


def resize_image(img: np.ndarray, size: int = IMAGE_SIZE) -> np.ndarray:
    """Resize image to (size, size)."""
    return cv2.resize(img, (size, size), interpolation=cv2.INTER_LINEAR)


def image_to_tensor(img: np.ndarray) -> torch.Tensor:
    """Convert BGR numpy image (H, W, C) to tensor (1, C, H, W) float [0, 1]."""
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    tensor = torch.from_numpy(img_rgb).permute(2, 0, 1).unsqueeze(0).float() / 255.0
    return tensor


def tensor_to_image(tensor: torch.Tensor) -> np.ndarray:
    """Convert tensor (1, C, H, W) float [0, 1] to BGR numpy image (H, W, C)."""
    tensor = tensor.squeeze(0).clamp(0, 1)
    img_rgb = (tensor.permute(1, 2, 0).detach().cpu().numpy() * 255).astype(np.uint8)
    img_bgr = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)
    return img_bgr


def image_to_base64(img: np.ndarray) -> str:
    """Encode a BGR numpy image to base64 PNG string."""
    _, buffer = cv2.imencode('.png', img)
    return base64.b64encode(buffer).decode('utf-8')


def base64_to_image(b64_str: str) -> np.ndarray:
    """Decode a base64 string to BGR numpy image."""
    img_bytes = base64.b64decode(b64_str)
    return load_image_from_bytes(img_bytes)


def generate_difference_heatmap(img1: np.ndarray, img2: np.ndarray) -> np.ndarray:
    """Generate a colour heatmap of pixel differences between two images."""
    # Ensure same size
    if img1.shape != img2.shape:
        img2 = cv2.resize(img2, (img1.shape[1], img1.shape[0]))

    # Compute absolute difference
    diff = cv2.absdiff(img1, img2)
    gray_diff = cv2.cvtColor(diff, cv2.COLOR_BGR2GRAY)

    # Amplify differences for visibility
    gray_diff = cv2.normalize(gray_diff, None, 0, 255, cv2.NORM_MINMAX)

    # Apply colormap
    heatmap = cv2.applyColorMap(gray_diff, cv2.COLORMAP_JET)
    return heatmap


def generate_watermark_pattern(height: int, width: int, channels: int = 3) -> torch.Tensor:
    """Generate a deterministic watermark pattern as a tensor (1, C, H, W)."""
    # Use fixed seed for reproducible watermark
    rng = np.random.RandomState(42)
    pattern = rng.rand(1, channels, height, width).astype(np.float32) * 0.1
    return torch.from_numpy(pattern)
