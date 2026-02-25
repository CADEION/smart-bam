# Smart BAM – Brand Asset Authenticity Monitor

![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Version](https://img.shields.io/badge/Version-2.0.0-blue)
![API](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)
![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react)

**Smart BAM** is an AI-powered end-to-end system designed to protect, track, and verify digital brand assets. Using a combination of reversible watermarking, deepfake detection, and cryptographic signatures, Smart BAM guarantees the authenticity of images and detects malicious tampering.

---

## 🎨 System Architecture & Workflow

```mermaid
graph TD
    A[Upload Original Image] --> B(Watermark Embedding Engine)
    B --> C[Generate Invisible Signature]
    B --> D[Output Signed Image]
    
    E[Upload Suspect Image] --> F{Auto-Verification}
    C -.-> F
    
    F -->|Match Found| G(Compute PSNR & SSIM)
    G --> H[Deepfake & Anomaly Detection]
    H --> I{Decision Engine}
    
    I -->|Untouched| J((AUTHENTIC))
    I -->|High PSNR, Low Anomaly| K((TAMPERED))
    I -->|AI Manipulation| L((DEEPFAKE))
```

---

## 🚀 Features

- **Sign & Protect**: Embed a cryptographically secure, invisible reversible watermark into digital assets.
- **Auto-Verification**: Automatically verify an uploaded image by matching it against all stored signatures.
- **Deepfake Detection**: AI models to detect sophisticated deepfake manipulations and calculate anomaly scores.
- **Compare Differences**: View detailed structural differences (PSNR, SSIM) and heatmaps between an original and suspect image.
- **Audit Logging**: Comprehensive decision and confidence tracking for all uploaded assets.
- **Dashboard Interface**: A modern, sleek, dark-themed React dashboard to interact seamlessly with the engine.

## 🛠️ Technology Stack

- **Backend**: FastAPI, PyTorch (AI Models), SQLite (Audit Database)
- **Frontend**: React (Vite/CRA), Modern UI with CSS animations
- **AI / Computer Vision**: Reversible Watermarking algorithms, Structural Similarity Index (SSIM), Peak Signal-to-Noise Ratio (PSNR), and deep learning anomaly detection models.

## 📁 Project Structure

```text
smart-bam/
├── backend/                  # FastAPI Application, PyTorch Models, API Routes
│   ├── database/             # SQLite DB and Audit logs operations
│   ├── services/             # Core AI, Watermark, Verification Services
│   ├── utils/                # Image processing and metric utilities
│   ├── config.py             # System configuration
│   └── main.py               # Main application entry point
└── frontend/                 # React UI Dashboard
```

## ⚙️ Getting Started

### Prerequisites

- Python 3.9+
- Node.js & npm

### Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd smart_bam/backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the FastAPI server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd smart_bam/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   # OR
   npm start
   ```

## 🛡️ Core Verification Workflow

1. **Sign**: Upload an image. The system embeds a watermark and returns a "signed" image and a unique `signature_id`.
2. **Distribute**: Use the signed image publicly.
3. **Verify**: Upload a suspect image. The system assesses it using SSIM, PSNR, watermark integrity, and deepfake detection algorithms to determine if it's `AUTHENTIC`, `TAMPERED`, `SUSPICIOUS`, or a `DEEPFAKE`.

---

## 👨‍💻 Created By

**SHAIK TAHIR**  
*Creator & Developer*

## 📜 License

This project is proprietary. All rights reserved.
