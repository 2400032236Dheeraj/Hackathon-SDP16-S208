import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    aadhaar: "",
    address: "",
    school: "",
    college: "",
    jobRole: "",
    skills: "",
    portfolioSummary: "",
    hourlyRate: "",
    availability: "",
    degreeProof: null,
    validProof: null,
    profilePic: null,
    previewUrl: "",
  });

  // Allowed file types for proofs
  const allowedProofTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  // Update text fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // VALIDATION RULES
    if (name === "name" || name === "jobRole") {
      if (!/^[A-Za-z\s]*$/.test(value)) return; // only alphabets
    }

    if (name === "phone") {
      if (!/^\d{0,10}$/.test(value)) return; // max 10 digits
    }

    if (name === "aadhaar") {
      if (!/^\d{0,12}$/.test(value)) return; // max 12 digits
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // File uploads
  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!allowedProofTypes.includes(file.type)) {
      alert("Invalid file type. Upload PDF, JPG, PNG, or DOC only.");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [field]: file,
    }));
  };

  // Convert image to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Profile picture upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setFormData((prev) => ({
        ...prev,
        profilePic: file,
        previewUrl: URL.createObjectURL(file),
      }));
    }
  };

  // FINAL SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Email validation (Gmail only)
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(formData.email)) {
      alert("Please enter a valid Gmail address.");
      return;
    }

    // Phone number check
    if (formData.phone.length !== 10) {
      alert("Phone number must be 10 digits.");
      return;
    }

    // Aadhaar check
    if (formData.aadhaar.length !== 12) {
      alert("Aadhaar number must be 12 digits.");
      return;
    }

    let profilePicData = formData.previewUrl || null;

    if (formData.profilePic) {
      try {
        profilePicData = await fileToBase64(formData.profilePic);
      } catch (err) {
        console.error("Image conversion failed", err);
      }
    }

    const newUser = {
      id: Date.now(),
      ...formData,
      skills: formData.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      profilePic: profilePicData,
    };

    try {
      const existing =
        JSON.parse(localStorage.getItem("registeredJobSearchers")) || [];
      existing.push(newUser);

      localStorage.setItem(
        "registeredJobSearchers",
        JSON.stringify(existing)
      );

      alert("Registration Successful!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Save failed", error);
      alert("Error saving registration. Try again.");
    }
  };

  return (
    <div className="register-container">
      <h1>Register as Job Seeker</h1>

      <form onSubmit={handleSubmit} className="register-form">
        {/* Profile Picture */}
        <div className="profile-pic-section">
          <div className="profile-pic-container">
            {formData.previewUrl ? (
              <img
                src={formData.previewUrl}
                alt="Profile preview"
                className="profile-preview"
              />
            ) : (
              <div className="profile-pic-placeholder">Add Photo</div>
            )}
          </div>

          <input type="file" accept="image/*" onChange={handleImageChange} />

        </div>

        {/* Text Fields */}
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Only alphabets allowed"
          />
        </div>

        <div className="form-group">
          <label>Gmail</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            placeholder="example@gmail.com"
          />
        </div>

        <div className="form-group">
          <label>Phone Number (10 digits)</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Aadhaar Number (12 digits)</label>
          <input
            type="text"
            name="aadhaar"
            value={formData.aadhaar}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Home Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            required
          ></textarea>
        </div>

        <div className="form-group">
          <label>School Name</label>
          <input
            type="text"
            name="school"
            value={formData.school}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>College Name</label>
          <input
            type="text"
            name="college"
            value={formData.college}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Main Job Role</label>
          <input
            type="text"
            name="jobRole"
            value={formData.jobRole}
            onChange={handleInputChange}
            placeholder="Developer, Designer, Tester..."
            required
          />
        </div>

        {/* Proof Uploads */}
        <div className="form-group">
          <label>Upload Degree Certificate (PDF / JPG / PNG / DOC)</label>
          <input
            type="file"
            onChange={(e) => handleFileChange(e, "degreeProof")}
            required
          />
        </div>

        <div className="form-group">
          <label>Upload Additional Valid Proof</label>
          <input
            type="file"
            onChange={(e) => handleFileChange(e, "validProof")}
          />
        </div>

        {/* Existing Fields */}
        <div className="form-group">
          <label>Skills (comma separated)</label>
          <input
            type="text"
            name="skills"
            value={formData.skills}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Hourly Rate (₹)</label>
          <input
            type="number"
            name="hourlyRate"
            value={formData.hourlyRate}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Weekly Availability (hours)</label>
          <input
            type="number"
            name="availability"
            value={formData.availability}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Portfolio Summary</label>
          <textarea
            name="portfolioSummary"
            value={formData.portfolioSummary}
            onChange={handleInputChange}
            required
          ></textarea>
        </div>

        <button type="submit" className="submit-button">
          Register
        </button>

        <p className="register-footer">
          Already have an account?{" "}
          <span className="link" onClick={() => navigate("/login")}>
            Login
          </span>
        </p>
      </form>
    </div>
  );
};

export default Register;
