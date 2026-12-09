import React, { useState } from "react";
import "./App.css";

/* ================= INTRO PAGE ================= */
function IntroPage({ goToLogin }) {
  return (
    <div className="hero">
      <div className="hero-overlay">
        <div className="hero-card animate-fade">
          <h1 className="hero-title">
            AI-Powered Chest X-Ray Imaging Analytics
          </h1>

          <p className="hero-subtitle">
            <b>An Explainable Deep Learning System for Pneumonia Detection</b>
          </p>

          <div className="hero-features">
            <span>• CNN-based pneumonia detection</span>
            <span>• Grad-CAM explainable visualizations</span>
            <span>• Clinical decision-support prototype</span>
          </div>

          <button className="analyze-btn hero-btn" onClick={goToLogin}>
            Start X-Ray Analysis
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= DOCTOR LOGIN ================= */
function DoctorLogin({ onLogin, onSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(localStorage.getItem("doctorUser"));

    if (
      savedUser &&
      email === savedUser.email &&
      password === savedUser.password
    ) {
      localStorage.setItem("isLoggedIn", "true");
      onLogin();
    } else {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade">
        <h1>Login</h1>


        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Doctor Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="invalid-msg">{error}</p>}

          <button className="analyze-btn login-btn">Login</button>
        </form>

        <p className="signup-text">
          Don’t have an account?{" "}
          <span onClick={onSignup}>Sign up</span>
        </p>
      </div>
    </div>
  );
}

/* ================= DOCTOR SIGNUP ================= */
function DoctorSignup({ onBack }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = () => {
    if (!name || !email || !password) {
      setMessage("All fields are required");
      return;
    }

    const user = { name, email, password };
    localStorage.setItem("doctorUser", JSON.stringify(user));
    setMessage("Account created successfully. You can login now.");
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade">
        <h1>Sign Up</h1>

        <input
          type="text"
          placeholder="Doctor Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Please enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Create Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {message && <p className="success-msg">{message}</p>}

        <button className="analyze-btn login-btn" onClick={handleSignup}>
          Create Account
        </button>

        <p className="signup-text">
          Already have an account?{" "}
          <span onClick={onBack}>Login</span>
        </p>
      </div>
    </div>
  );
}


/* ================= MAIN APP ================= */
function App() {
  const [page, setPage] = useState("home"); // home | login | signup | analysis

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [heatmap, setHeatmap] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
    setHeatmap(null);
    setShowExplanation(false);
  };

  const analyzeImage = async () => {
    if (!file) {
      alert("Please upload a chest X-ray image");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch {
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const explainPrediction = async () => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:5000/gradcam", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setHeatmap(`data:image/png;base64,${data.heatmap}`);
      setShowExplanation(true);
    } catch {
      alert("Unable to generate explanation");
    }
  };

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="logo">🩺 <span>MedAI</span></div>

        <nav className="nav-links">
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("login")}>Doctor Login</button>


        </nav>
      </header>

      {/* HOME */}
      {page === "home" && (
        <IntroPage goToLogin={() => setPage("login")} />
      )}

      {/* LOGIN */}
      {page === "login" && (
        <DoctorLogin
          onLogin={() => setPage("analysis")}
          onSignup={() => setPage("signup")}
        />
      )}

      {/* SIGNUP */}
      {page === "signup" && (
        <DoctorSignup onBack={() => setPage("login")} />
      )}

      {/* ANALYSIS */}
      {page === "analysis" && (
        <>
          <div className={`card ${showExplanation ? "split" : "centered"}`}>
            {!showExplanation && (
              <div className="single-panel">
                <h1>Pneumonia Detection</h1>
                <p className="subtitle">
                  Upload a chest X-ray to analyze pneumonia using deep learning.
                </p>

                <div className="how-it-works">
                  <strong>How it works:</strong>
                  <ol>
                    <li>Upload a chest X-ray image</li>
                    <li>AI analyzes lung patterns</li>
                    <li>View prediction and explanation</li>
                  </ol>
                </div>

                <label className="upload-box">
                  <input type="file" hidden onChange={handleFileChange} />
                  Upload Chest X-ray
                </label>

                {!preview && (
                  <div className="placeholder">
                    <div className="placeholder-icon">🫁</div>
                    <p>No X-ray uploaded yet</p>
                    <span>Please upload a chest X-ray image to begin analysis</span>
                  </div>
                )}

                {preview && (
                  <img src={preview} className="preview" alt="preview" />
                )}

                <button className="analyze-btn" onClick={analyzeImage}>
                  {loading ? "Analyzing..." : "Run AI Analysis"}
                </button>

                {result && (
                  <div className="result">
                   <p>
                     <strong>Prediction:</strong>{" "}
                     <span className={result.prediction.toLowerCase()}>
                       {result.prediction}
                     </span>
                   </p>

                   {/* Show confidence ONLY for valid images */}
                   {result.prediction !== "INVALID IMAGE" ? (
                     <p>
                       <strong>Confidence:</strong>{" "}
                       {(result.confidence * 100).toFixed(2)}%
                     </p>
                   ) : (
                     <p className="invalid-msg">
                       Please upload a valid chest X-ray image.
                     </p>
                   )}


                    {result.prediction !== "INVALID IMAGE" && (
                      <button
                        className="analyze-btn"
                        onClick={explainPrediction}
                      >
                        Explain Prediction
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {showExplanation && (
              <div className="card-layout">
                <div className="left-panel">
                  <h2>Pneumonia Detection</h2>
                  <img src={preview} className="preview" alt="preview" />

                  <div className="result">
                    <p>
                      <strong>Prediction:</strong>{" "}
                      <span className={result.prediction.toLowerCase()}>
                        {result.prediction}
                      </span>
                    </p>
                    <p>
                      <strong>Confidence:</strong>{" "}
                      {(result.confidence * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>

                <div className="right-panel">
                  <h3>Grad-CAM Explanation</h3>
                  <img src={heatmap} className="preview" alt="GradCAM" />

                  <div className="gradcam-legend">
                    <ul>
                      <li>
                        <span className="dot dot-red"></span> Red / Yellow – High attention
                      </li>
                      <li>
                        <span className="dot dot-blue"></span> Green / Blue – Low attention
                      </li>
                      <li>
                        <span className="dot dot-gray"></span> No color – Ignored
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <footer className="footer">
            For research and educational purposes only. Not a medical diagnosis.
          </footer>
        </>
      )}
    </div>
  );
}

export default App;