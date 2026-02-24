"""
Convolutional Autoencoder for anomaly detection.
High reconstruction error = anomalous image.
"""
import torch
import torch.nn as nn


class AnomalyAutoencoder(nn.Module):
    """
    Convolutional autoencoder for image anomaly detection.
    Input: (B, 3, 256, 256)
    Output: reconstructed image (B, 3, 256, 256)
    Anomaly score = MSE between input and reconstruction.
    """

    def __init__(self, latent_dim: int = 128):
        super().__init__()

        # Encoder
        self.encoder = nn.Sequential(
            # 256 → 128
            nn.Conv2d(3, 32, 4, stride=2, padding=1),
            nn.BatchNorm2d(32),
            nn.LeakyReLU(0.2, inplace=True),

            # 128 → 64
            nn.Conv2d(32, 64, 4, stride=2, padding=1),
            nn.BatchNorm2d(64),
            nn.LeakyReLU(0.2, inplace=True),

            # 64 → 32
            nn.Conv2d(64, 128, 4, stride=2, padding=1),
            nn.BatchNorm2d(128),
            nn.LeakyReLU(0.2, inplace=True),

            # 32 → 16
            nn.Conv2d(128, 256, 4, stride=2, padding=1),
            nn.BatchNorm2d(256),
            nn.LeakyReLU(0.2, inplace=True),

            # 16 → 8
            nn.Conv2d(256, 512, 4, stride=2, padding=1),
            nn.BatchNorm2d(512),
            nn.LeakyReLU(0.2, inplace=True),
        )

        # Bottleneck
        self.fc_encode = nn.Linear(512 * 8 * 8, latent_dim)
        self.fc_decode = nn.Linear(latent_dim, 512 * 8 * 8)

        # Decoder
        self.decoder = nn.Sequential(
            # 8 → 16
            nn.ConvTranspose2d(512, 256, 4, stride=2, padding=1),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),

            # 16 → 32
            nn.ConvTranspose2d(256, 128, 4, stride=2, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),

            # 32 → 64
            nn.ConvTranspose2d(128, 64, 4, stride=2, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),

            # 64 → 128
            nn.ConvTranspose2d(64, 32, 4, stride=2, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),

            # 128 → 256
            nn.ConvTranspose2d(32, 3, 4, stride=2, padding=1),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor):
        """
        Forward pass.

        Args:
            x: (B, 3, H, W) input image tensor [0, 1]

        Returns:
            reconstructed: (B, 3, H, W) reconstructed image
            latent: (B, latent_dim) latent representation
        """
        # Encode
        features = self.encoder(x)
        flat = features.view(features.size(0), -1)
        latent = self.fc_encode(flat)

        # Decode
        decoded_flat = self.fc_decode(latent)
        decoded_features = decoded_flat.view(-1, 512, 8, 8)
        reconstructed = self.decoder(decoded_features)

        return reconstructed, latent

    def compute_anomaly_score(self, x: torch.Tensor) -> float:
        """
        Compute anomaly score as MSE between input and reconstruction.

        Args:
            x: (B, 3, H, W) input image tensor [0, 1]

        Returns:
            anomaly_score: float, higher = more anomalous
        """
        with torch.no_grad():
            reconstructed, _ = self.forward(x)
            mse = nn.functional.mse_loss(reconstructed, x)
            return float(mse.item())
