"""
Detection service – deepfake detection and anomaly detection.
"""
import torch
import numpy as np
from models.spatial_cnn import SpatialCNN
from models.anomaly_autoencoder import AnomalyAutoencoder
from utils.image_utils import image_to_tensor, resize_image
from config import IMAGE_SIZE, SPATIAL_CNN_FEATURES, AUTOENCODER_LATENT_DIM


class DetectionService:
    """Service for deepfake detection and anomaly detection."""

    def __init__(self):
        self.deepfake_model = SpatialCNN(features=SPATIAL_CNN_FEATURES)
        self.deepfake_model.eval()

        self.anomaly_model = AnomalyAutoencoder(latent_dim=AUTOENCODER_LATENT_DIM)
        self.anomaly_model.eval()

    def detect_deepfake(self, image: np.ndarray) -> float:
        """
        Run deepfake detection on an image.

        Args:
            image: BGR numpy image (H, W, C)

        Returns:
            float: deepfake probability [0, 1]
        """
        resized = resize_image(image, IMAGE_SIZE)
        tensor = image_to_tensor(resized)

        with torch.no_grad():
            prob = self.deepfake_model(tensor)

        return float(prob.item())

    def detect_anomaly(self, image: np.ndarray) -> float:
        """
        Run anomaly detection on an image.

        Args:
            image: BGR numpy image (H, W, C)

        Returns:
            float: anomaly score (MSE). Higher = more anomalous.
        """
        resized = resize_image(image, IMAGE_SIZE)
        tensor = image_to_tensor(resized)

        with torch.no_grad():
            score = self.anomaly_model.compute_anomaly_score(tensor)

        return float(score)

    def full_detection(self, image: np.ndarray) -> dict:
        """
        Run both deepfake and anomaly detection.

        Args:
            image: BGR numpy image (H, W, C)

        Returns:
            dict with deepfake_probability and anomaly_score
        """
        deepfake_prob = self.detect_deepfake(image)
        anomaly_score = self.detect_anomaly(image)

        return {
            "deepfake_probability": round(deepfake_prob, 4),
            "anomaly_score": round(anomaly_score, 4),
        }


# Singleton service instance
detection_service = DetectionService()
