"""
Invertible Neural Network (INN) for reversible watermarking.
Uses additive coupling layers to embed watermarks in a reversible manner.
"""
import torch
import torch.nn as nn


class CouplingBlock(nn.Module):
    """Additive coupling layer for the INN."""

    def __init__(self, channels: int, hidden_dim: int = 64):
        super().__init__()
        half_channels = channels // 2

        # Network s: transforms one half to produce shift for the other half
        self.net_s = nn.Sequential(
            nn.Conv2d(half_channels, hidden_dim, 3, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(hidden_dim, hidden_dim, 3, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(hidden_dim, half_channels, 3, padding=1),
        )

        # Network t: transforms one half to produce shift for the other half
        self.net_t = nn.Sequential(
            nn.Conv2d(half_channels, hidden_dim, 3, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(hidden_dim, hidden_dim, 3, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(hidden_dim, half_channels, 3, padding=1),
        )

        # Initialize last conv layer weights near zero for stable training
        nn.init.zeros_(self.net_s[-1].weight)
        nn.init.zeros_(self.net_s[-1].bias)
        nn.init.zeros_(self.net_t[-1].weight)
        nn.init.zeros_(self.net_t[-1].bias)

    def forward(self, x1: torch.Tensor, x2: torch.Tensor):
        """Forward pass: additive coupling."""
        s = self.net_s(x1)
        t = self.net_t(x1)
        y1 = x1
        y2 = x2 + s * t  # Additive coupling
        return y1, y2

    def inverse(self, y1: torch.Tensor, y2: torch.Tensor):
        """Inverse pass: reverse the additive coupling."""
        s = self.net_s(y1)
        t = self.net_t(y1)
        x1 = y1
        x2 = y2 - s * t  # Reverse the addition
        return x1, x2


class INNModel(nn.Module):
    """
    Invertible Neural Network for reversible watermark embedding.

    Forward: Takes image and watermark → produces watermarked image + latent
    Inverse: Takes watermarked image and latent → reconstructs original + watermark
    """

    def __init__(self, channels: int = 3, num_blocks: int = 4, hidden_dim: int = 64):
        super().__init__()
        self.channels = channels
        self.num_blocks = num_blocks

        # Ensure even number of channels for splitting
        # We concatenate image (C) + watermark (C) = 2C channels, then split into two halves of C each
        self.total_channels = channels * 2

        # Pre-processing: merge image and watermark into joint representation
        self.pre_conv = nn.Conv2d(self.total_channels, self.total_channels, 1)

        # Coupling blocks
        self.blocks = nn.ModuleList([
            CouplingBlock(self.total_channels, hidden_dim)
            for _ in range(num_blocks)
        ])

        # Post-processing: split output into watermarked image and latent
        self.post_conv = nn.Conv2d(self.total_channels, self.total_channels, 1)

    def forward(self, image: torch.Tensor, watermark: torch.Tensor):
        """
        Embed watermark into image.

        Args:
            image: (B, C, H, W) float tensor [0, 1]
            watermark: (B, C, H, W) float tensor

        Returns:
            watermarked_image: (B, C, H, W) float tensor
            latent: (B, C, H, W) auxiliary latent for inverse
        """
        # Concatenate image and watermark
        x = torch.cat([image, watermark], dim=1)  # (B, 2C, H, W)

        # Pre-process
        x = self.pre_conv(x)

        # Split into two halves
        x1, x2 = x.chunk(2, dim=1)

        # Forward through coupling blocks
        for block in self.blocks:
            x1, x2 = block.forward(x1, x2)

        # Recombine and post-process
        out = torch.cat([x1, x2], dim=1)
        out = self.post_conv(out)

        # Split into watermarked image and latent
        watermarked_image, latent = out.chunk(2, dim=1)

        # Add residual connection to keep image close to original
        watermarked_image = image + watermarked_image * 0.05

        return watermarked_image, latent

    def inverse(self, watermarked_image: torch.Tensor, latent: torch.Tensor):
        """
        Recover original image and watermark from watermarked image + latent.

        Args:
            watermarked_image: (B, C, H, W) float tensor
            latent: (B, C, H, W) latent from forward pass

        Returns:
            recovered_image: (B, C, H, W) reconstructed original
            recovered_watermark: (B, C, H, W) extracted watermark
        """
        # Combine watermarked image and latent
        x = torch.cat([watermarked_image, latent], dim=1)

        # Inverse post-processing
        x = self.post_conv(x)

        # Split
        y1, y2 = x.chunk(2, dim=1)

        # Inverse through coupling blocks (reverse order)
        for block in reversed(self.blocks):
            y1, y2 = block.inverse(y1, y2)

        # Inverse pre-processing
        out = torch.cat([y1, y2], dim=1)
        out = self.pre_conv(out)

        # Split back into recovered image and watermark
        recovered_image, recovered_watermark = out.chunk(2, dim=1)

        return recovered_image, recovered_watermark
