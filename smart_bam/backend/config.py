import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Upload / output directories
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Database
DB_PATH = os.path.join(BASE_DIR, "smart_bam.db")

# Image settings
IMAGE_SIZE = 256  # Resize images to this square dimension

# Watermark settings
WATERMARK_STRENGTH = 0.05
WATERMARK_CHANNELS = 3

# Model hyperparameters
INN_NUM_BLOCKS = 4
INN_HIDDEN_DIM = 64

SPATIAL_CNN_FEATURES = [16, 32, 64, 128]

AUTOENCODER_LATENT_DIM = 128

# Decision fusion thresholds
DEEPFAKE_THRESHOLD = 0.7
ANOMALY_THRESHOLD = 0.15
WATERMARK_PSNR_THRESHOLD = 25.0  # Below this = tampered
WATERMARK_SSIM_THRESHOLD = 0.80  # Below this = tampered

# API settings
API_HOST = "0.0.0.0"
API_PORT = 8000
