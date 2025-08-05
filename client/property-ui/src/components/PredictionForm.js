"use client"

import { useState, useEffect } from "react"
import axios from "axios"

function PredictionForm() {
  const [formData, setFormData] = useState({
    total_sqft: "",
    bhk: "",
    bath: "",
    location: "",
  })

  const [locations, setLocations] = useState([])
  const [prediction, setPrediction] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch locations when component mounts
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get("http://localhost:5000/get_location_names")
        setLocations(response.data.locations)
        if (response.data.locations.length > 0) {
          setFormData((prev) => ({ ...prev, location: response.data.locations[0] }))
        }
      } catch (err) {
        console.error("Failed to fetch locations:", err)
      }
    }

    fetchLocations()
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleLocationChange = (e) => {
    setFormData({ ...formData, location: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append("total_sqft", formData.total_sqft)
      formDataToSend.append("location", formData.location)
      formDataToSend.append("bhk", formData.bhk)
      formDataToSend.append("bath", formData.bath)

      const response = await axios.post("http://localhost:5000/predict_home_price", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      setPrediction(response.data.estimated_price)
    } catch (err) {
      setError("Failed to get prediction. Please try again.")
      console.error("Prediction error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      {/* Background overlay */}
      <div style={styles.overlay}></div>

      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.iconContainer}>
            <span style={styles.homeIcon}>🏠</span>
          </div>
          <h1 style={styles.title}>Property Price Predictor</h1>
          <p style={styles.subtitle}>Get instant property valuations powered by AI</p>
        </div>

        {/* Main Form Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>Property Details</h2>
            <p style={styles.cardDescription}>Enter your property information to get an accurate price estimate</p>
          </div>

          <div style={styles.cardContent}>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGrid}>
                {/* Total Sq Ft */}
                <div style={styles.formGroup}>
                  <label htmlFor="total_sqft" style={styles.label}>
                    <span style={styles.labelIcon}>📐</span>
                    Total Square Feet
                  </label>
                  <input
                    id="total_sqft"
                    type="number"
                    name="total_sqft"
                    value={formData.total_sqft}
                    onChange={handleChange}
                    required
                    min="100"
                    step="50"
                    placeholder="e.g., 1200"
                    style={styles.input}
                  />
                </div>

                {/* BHK */}
                <div style={styles.formGroup}>
                  <label htmlFor="bhk" style={styles.label}>
                    <span style={styles.labelIcon}>🛏️</span>
                    BHK (Bedrooms)
                  </label>
                  <input
                    id="bhk"
                    type="number"
                    name="bhk"
                    value={formData.bhk}
                    onChange={handleChange}
                    required
                    min="1"
                    max="10"
                    placeholder="e.g., 3"
                    style={styles.input}
                  />
                </div>

                {/* Bathrooms */}
                <div style={styles.formGroup}>
                  <label htmlFor="bath" style={styles.label}>
                    <span style={styles.labelIcon}>🚿</span>
                    Bathrooms
                  </label>
                  <input
                    id="bath"
                    type="number"
                    name="bath"
                    value={formData.bath}
                    onChange={handleChange}
                    required
                    min="1"
                    max="10"
                    placeholder="e.g., 2"
                    style={styles.input}
                  />
                </div>

                {/* Location */}
                <div style={styles.formGroup}>
                  <label htmlFor="location" style={styles.label}>
                    <span style={styles.labelIcon}>📍</span>
                    Location
                  </label>
                  <select
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleLocationChange}
                    required
                    style={styles.select}
                  >
                    <option value="">Select location</option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={isLoading ? { ...styles.button, ...styles.buttonDisabled } : styles.button}
              >
                {isLoading ? (
                  <>
                    <span style={styles.spinner}>⏳</span>
                    Analyzing Property...
                  </>
                ) : (
                  <>
                    <span style={styles.buttonIcon}>📈</span>
                    Predict Property Price
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={styles.errorAlert}>
            <span style={styles.errorIcon}>⚠️</span>
            {error}
          </div>
        )}

        {/* Prediction Result */}
        {prediction && (
          <div style={styles.resultCard}>
            <div style={styles.resultContent}>
              <div style={styles.resultIconContainer}>
                <span style={styles.resultIcon}>📈</span>
              </div>
              <div>
                <h3 style={styles.resultTitle}>Estimated Property Value</h3>
                <div style={styles.resultPrice}>₹{prediction.toLocaleString("en-IN")} Lakhs</div>
                <p style={styles.resultDescription}>Based on current market trends and property features</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: "100vh",
    position: "relative",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(147, 51, 234, 0.2), rgba(79, 70, 229, 0.2))",
  },
  content: {
    position: "relative",
    zIndex: 10,
    width: "100%",
    maxWidth: "672px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  header: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  iconContainer: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "80px",
    height: "80px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    borderRadius: "50%",
    margin: "0 auto 16px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  },
  homeIcon: {
    fontSize: "40px",
  },
  title: {
    fontSize: "48px",
    fontWeight: "bold",
    color: "white",
    textShadow: "0 25px 50px rgba(0, 0, 0, 0.5)",
    margin: 0,
  },
  subtitle: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: "20px",
    textShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
    margin: 0,
  },
  card: {
    backdropFilter: "blur(16px)",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  },
  cardHeader: {
    textAlign: "center",
    padding: "24px 24px 0",
  },
  cardTitle: {
    fontSize: "24px",
    color: "#1f2937",
    margin: "0 0 8px 0",
  },
  cardDescription: {
    color: "#6b7280",
    margin: 0,
  },
  cardContent: {
    padding: "24px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "24px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  labelIcon: {
    fontSize: "16px",
  },
  input: {
    height: "48px",
    padding: "12px",
    borderRadius: "6px",
    border: "2px solid #e5e7eb",
    fontSize: "16px",
    transition: "border-color 0.2s",
    outline: "none",
  },
  select: {
    height: "48px",
    padding: "12px",
    borderRadius: "6px",
    border: "2px solid #e5e7eb",
    fontSize: "16px",
    transition: "border-color 0.2s",
    outline: "none",
    backgroundColor: "white",
  },
  button: {
    width: "100%",
    height: "56px",
    fontSize: "18px",
    fontWeight: "600",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "all 0.3s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  buttonIcon: {
    fontSize: "20px",
  },
  spinner: {
    fontSize: "20px",
    animation: "spin 1s linear infinite",
  },
  errorAlert: {
    border: "1px solid #fecaca",
    backgroundColor: "rgba(254, 242, 242, 0.95)",
    backdropFilter: "blur(8px)",
    padding: "16px",
    borderRadius: "6px",
    color: "#991b1b",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  errorIcon: {
    fontSize: "20px",
  },
  resultCard: {
    backdropFilter: "blur(16px)",
    background: "linear-gradient(135deg, rgba(240, 253, 244, 0.95), rgba(236, 253, 245, 0.95))",
    border: "1px solid #bbf7d0",
    borderRadius: "12px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  },
  resultContent: {
    padding: "24px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  resultIconContainer: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "64px",
    height: "64px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    borderRadius: "50%",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
  },
  resultIcon: {
    fontSize: "32px",
    filter: "brightness(0) invert(1)",
  },
  resultTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937",
    margin: "0 0 8px 0",
  },
  resultPrice: {
    fontSize: "36px",
    fontWeight: "bold",
    background: "linear-gradient(135deg, #059669, #10b981)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  resultDescription: {
    color: "#6b7280",
    margin: "8px 0 0 0",
  },
}

export default PredictionForm
