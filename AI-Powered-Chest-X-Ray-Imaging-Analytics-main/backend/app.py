from flask import Flask, request, jsonify
import tensorflow as tf
import numpy as np
from tensorflow.keras.preprocessing import image
import os
from flask_cors import CORS
import cv2
import base64

# =============================
# Initialize Flask app
# =============================
app = Flask(__name__)
CORS(app)

# =============================
# Load BOTH models
# =============================
# Stage 1: X-ray vs Non-X-ray
xray_detector = tf.keras.models.load_model("xray_detector_model.h5")

# Stage 2: Pneumonia classifier
pneumonia_model = tf.keras.models.load_model("vgg16_pneumonia_model.h5")

# =============================
# Helper: preprocess image
# =============================
def preprocess(img_path):
    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    img_array = img_array / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

# =============================
# Prediction pipeline (UNCHANGED)
# =============================
def predict_pipeline(img_path):

    # ---- Stage 1: Is this a chest X-ray? ----
    img_array = preprocess(img_path)
    xray_prob = float(xray_detector.predict(img_array)[0][0])

    if xray_prob < 0.5:
        return "INVALID IMAGE", 0.0

    # ---- Stage 2: Pneumonia detection ----
    pneumonia_prob = float(pneumonia_model.predict(img_array)[0][0])

    if pneumonia_prob >= 0.7:
        return "PNEUMONIA", pneumonia_prob
    elif pneumonia_prob <= 0.3:
        return "NORMAL", pneumonia_prob
    else:
        return "UNCERTAIN", pneumonia_prob

# =============================
# Grad-CAM Generator (NEW)
# =============================
def generate_gradcam(img_path):
    model = pneumonia_model
    last_conv_layer = model.get_layer("block5_conv3")

    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / 255.0

    grad_model = tf.keras.models.Model(
        [model.inputs],
        [last_conv_layer.output, model.output]
    )

    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        if isinstance(predictions, list):
            predictions = predictions[0]
        loss = predictions[0]

    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)

    heatmap = np.maximum(heatmap, 0) / np.max(heatmap)
    heatmap = cv2.resize(heatmap, (224, 224))
    heatmap = np.uint8(255 * heatmap)
    heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)

    original = cv2.imread(img_path)
    original = cv2.resize(original, (224, 224))

    superimposed = cv2.addWeighted(original, 0.6, heatmap, 0.4, 0)

    _, buffer = cv2.imencode(".png", superimposed)
    return base64.b64encode(buffer).decode("utf-8")

# =============================
# Prediction API (UNCHANGED)
# =============================
@app.route("/predict", methods=["POST"])
def predict():

    if "file" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    img_path = "temp.jpg"
    file.save(img_path)

    try:
        label, confidence = predict_pipeline(img_path)
    finally:
        if os.path.exists(img_path):
            os.remove(img_path)

    return jsonify({
        "prediction": label,
        "confidence": round(confidence, 4)
    })

# =============================
# Grad-CAM API (NEW & SAFE)
# =============================
@app.route("/gradcam", methods=["POST"])
def gradcam():

    if "file" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["file"]
    img_path = "temp_gradcam.jpg"
    file.save(img_path)

    try:
        heatmap_base64 = generate_gradcam(img_path)
    finally:
        if os.path.exists(img_path):
            os.remove(img_path)

    return jsonify({
        "heatmap": heatmap_base64
    })

# =============================
# Run server
# =============================
if __name__ == "__main__":
    app.run(debug=True)
























