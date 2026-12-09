# AI-Powered Chest X-Ray Image Analytics

### Deep Learning-Based Pneumonia Detection and Explainable AI

##  Project Overview

AI-Powered Chest X-Ray Image Analytics is a major academic project that uses Artificial Intelligence and Deep Learning techniques to analyze chest X-ray images.

The system follows a two-stage prediction approach. First, it verifies whether the uploaded image is a chest X-ray. Then, it uses a VGG16-based deep learning model to classify the image as Normal, Pneumonia, or Uncertain.

The project also integrates Grad-CAM (Gradient-weighted Class Activation Mapping) to generate visual heatmaps that help explain the regions influencing the model's prediction.

##  Objectives

- Develop an AI-based chest X-ray image analysis system.
- Identify invalid images before pneumonia classification.
- Classify chest X-ray images into Normal and Pneumonia categories.
- Implement a two-stage deep learning prediction pipeline.
- Integrate Grad-CAM for visual model explainability.
- Provide an interactive interface for image analysis.

## 🏗️ System Architecture

1. Image Upload
2. Image Preprocessing
3. Chest X-Ray Detection
4. Pneumonia Classification using VGG16
5. Prediction and Confidence Output
6. Grad-CAM Heatmap Generation

## 🧠 Deep Learning Models

### Stage 1: Chest X-Ray Detection
The first model checks whether the uploaded image is a valid chest X-ray image.

### Stage 2: Pneumonia Classification
The VGG16-based model classifies valid chest X-ray images into:
- Normal
- Pneumonia
- Uncertain

### Explainable AI: Grad-CAM
Grad-CAM generates a heatmap over the original X-ray image to visualize important regions influencing the model prediction.

## 🛠️ Technologies Used

**Frontend**
- React.js
- JavaScript
- CSS

**Backend**
- Python
- Flask
- Flask-CORS

**Deep Learning and Image Processing**
- TensorFlow
- Keras
- VGG16
- OpenCV
- NumPy
- Grad-CAM

## ✨ Key Features

- Chest X-ray image upload.
- Invalid image detection.
- Two-stage prediction pipeline.
- Pneumonia classification.
- Confidence score output.
- Grad-CAM visualization.
- React-based user interface.

## 📂 Project Structure

```text
AI-Powered-Chest-X-Ray-Image-Analytics/
│
├── backend/
├── App.js
├── App.css
├── Login.js
├── ProtectedRoute.js
├── app.py
├── gradcam_test.py
├── package.json
├── package-lock.json
├── requirements.txt
├── test_xray.jpeg
└── README.md
```

*The structure above is a simplified overview. Update it to match the final repository.*

## ⚙️ Installation and Execution

### Prerequisites
- Python
- Node.js and npm
- Required trained model files

### 1. Clone the Repository

```bash
git clone https://github.com/Aishwarya1665/AI-Powered-Chest-X-Ray-Imaging-Analytics.git
```

### 2. Start the Backend

```bash
pip install tensorflow flask flask-cors numpy opencv-python
python app.py
```

Ensure the trained model files are available at the paths expected by app.py.

### 3. Start the Frontend

Open another terminal in the React project directory.

```bash
npm install
npm start
```

The React application runs at:

http://localhost:3000

##  Future Enhancements

- Support for additional chest diseases.
- Improved model performance and evaluation.
- Enhanced visualization and reporting.
- Deployment as a web-based application.

##  Disclaimer

This project is developed for academic and research purposes only. It is not intended to replace professional medical advice, diagnosis, or treatment.

##  Project Information

**Project Title:** AI-Powered Chest X-Ray Image Analytics

**Project Type:** Major Academic Project

**Repository:** [GitHub Repository](https://github.com/Aishwarya1665/AI-Powered-Chest-X-Ray-Imaging-Analytics)
