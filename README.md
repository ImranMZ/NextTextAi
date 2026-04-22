# NextTextAi 🚀

NextTextAi is a premium, machine-learnt text predictor that provides real-time next-word suggestions. It features a high-performance **PyTorch LSTM backend** and a stunning, **iOS-inspired Glassy UI**.

## ✨ Features
- **Deep Learning Core**: Word-level LSTM model trained on the Penn Treebank (PTB) dataset (133k+ words).
- **FastAPI Service**: High-speed inference with debounced API calls for low latency.
- **Glassmorphism Interface**: A stunning "Glassy" UI with mesh gradients and smooth micro-animations.
- **Real-time Suggestions**: Interactive prediction chips that update instantly as you type.
- **Auto-complete**: Seamlessly insert suggestions with a single click or keyboard interaction.

## 🛠️ Tech Stack
- **Backend**: FastAPI, PyTorch, Uvicorn.
- **Frontend**: HTML5, CSS3 (Glassmorphism), JavaScript (ES6+).
- **Training**: LSTM sequence prediction with word embedding.

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js (Optional, for frontend serving)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/ImranMZ/NextTextAi.git
   cd NextTextAi
   ```
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

### Running the Project
1. **Start the Backend**:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
2. **Start the Frontend**:
   Open `frontend/index.html` in your browser, or serve it using an HTTP server:
   ```bash
   cd frontend
   python -m http.server 3000
   ```

## 📸 Demo
Check the `docs/` folder for screenshots and video demonstrations of the Glassy UI in action.

## 📄 License
This project is licensed under the MIT License.
