import tensorflow as tf
import numpy as np
import cv2
import matplotlib.pyplot as plt
from tensorflow.keras.preprocessing import image

# Load your trained VGG16 model
model = tf.keras.models.load_model("vgg16_pneumonia_model.h5")

# Load and preprocess image
img_path = "test_xray.jpeg"   # use any pneumonia X-ray
img = image.load_img(img_path, target_size=(224, 224))
img_array = image.img_to_array(img)
img_array = np.expand_dims(img_array, axis=0)
img_array = img_array / 255.0

# Identify last convolutional layer
last_conv_layer = model.get_layer("block5_conv3")

# Create Grad-CAM model
grad_model = tf.keras.models.Model(
    [model.inputs],
    [last_conv_layer.output, model.output]
)

# Compute gradients
with tf.GradientTape() as tape:
    conv_outputs, predictions = grad_model(img_array)

    # Handle list output safely
    if isinstance(predictions, list):
        predictions = predictions[0]

    loss = predictions[0]

grads = tape.gradient(loss, conv_outputs)

# Compute mean intensity of gradients
pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

# Weight feature maps
conv_outputs = conv_outputs[0]
heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
heatmap = tf.squeeze(heatmap)

# Normalize heatmap
heatmap = np.maximum(heatmap, 0) / np.max(heatmap)

# Load original image
original_img = cv2.imread(img_path)
original_img = cv2.resize(original_img, (224, 224))

# Apply heatmap
heatmap = cv2.resize(heatmap, (224, 224))
heatmap = np.uint8(255 * heatmap)
heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)

# Superimpose heatmap on original image
superimposed_img = cv2.addWeighted(original_img, 0.6, heatmap, 0.4, 0)

# Display result
plt.figure(figsize=(6, 6))
plt.imshow(cv2.cvtColor(superimposed_img, cv2.COLOR_BGR2RGB))
plt.axis("off")
plt.title("Grad-CAM Visualization")
plt.show()
