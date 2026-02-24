"""
Spatial CNN for deepfake detection.
Binary classifier: real image (0) vs deepfake (1).
"""
import torch
import torch.nn as nn


class ConvBlock(nn.Module):
    """Convolutional block: Conv2d → BatchNorm → LeakyReLU → MaxPool."""

    def __init__(self, in_channels: int, out_channels: int):
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_channels, out_channels, 3, padding=1),
            nn.BatchNorm2d(out_channels),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(out_channels, out_channels, 3, padding=1),
            nn.BatchNorm2d(out_channels),
            nn.LeakyReLU(0.2, inplace=True),
            nn.MaxPool2d(2, 2),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.block(x)


class SpatialCNN(nn.Module):
    """
    CNN for deepfake detection.
    Input: (B, 3, 256, 256)
    Output: (B, 1) probability of being a deepfake
    """

    def __init__(self, features=None):
        super().__init__()
        if features is None:
            features = [16, 32, 64, 128]

        # Build conv layers
        layers = []
        in_ch = 3
        for f in features:
            layers.append(ConvBlock(in_ch, f))
            in_ch = f
        self.conv_layers = nn.Sequential(*layers)

        # After 4 poolings: 256 → 128 → 64 → 32 → 16
        # Feature map: 128 * 16 * 16 = 32768
        self.fc = nn.Sequential(
            nn.AdaptiveAvgPool2d(4),
            nn.Flatten(),
            nn.Linear(features[-1] * 4 * 4, 256),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Dropout(0.3),
            nn.Linear(256, 64),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Dropout(0.3),
            nn.Linear(64, 1),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.

        Args:
            x: (B, 3, H, W) image tensor

        Returns:
            prob: (B, 1) deepfake probability
        """
        features = self.conv_layers(x)
        prob = self.fc(features)
        return prob
