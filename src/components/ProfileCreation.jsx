
import { useRef, useState } from "react";
import { User, Plus, AlertTriangle } from "lucide-react";
import CropPhoto from "./CropPhoto";
import "../styles/ProfileCreation.css";

export default function ProfileCreation({ onContinue }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showCropPhoto, setShowCropPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const fileInputRef = useRef(null);

  // Validate name and username
  const areFieldsValid =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    /^[a-zA-Z0-9_]+$/.test(username);

  // Show warning when fields are completed without a photo
  const isPhotoRequired =
    areFieldsValid && !profilePhoto;

  const displayPhotoError =
    photoError ||
    (isPhotoRequired ? "A profile photo is required" : "");

  // Profile photo is mandatory
  const isFormValid =
    areFieldsValid &&
    Boolean(profilePhoto) &&
    !photoError;

  // ========================================
  // SELECT PROFILE PHOTO
  // ========================================

 
const handleImageSelect = (event) => {
  const file = event.target.files?.[0];

  event.target.value = "";

  if (!file) return;

  setPhotoError("");

  // Validate file type
  if (!["image/jpeg", "image/png"].includes(file.type)) {
    setPhotoError("Please select a PNG or JPG image.");
    return;
  }

  // Validate maximum file size: 5 MB
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  if (file.size > MAX_FILE_SIZE) {
    setPhotoError(
      "This file is too large. Please use a PNG or JPG under 5MB."
    );
    return;
  }

  // Open crop screen only for valid images
  const reader = new FileReader();

  reader.onload = () => {
    setSelectedImage(reader.result);
    setShowCropPhoto(true);
  };

  reader.onerror = () => {
    setPhotoError("Unable to read the selected photo.");
  };

  reader.readAsDataURL(file);
};


  // ========================================
  // SAVE CROPPED PHOTO
  // ========================================

  const handleSavePhoto = (croppedImage) => {
    setProfilePhoto(croppedImage);
    setSelectedImage(null);
    setShowCropPhoto(false);
    setPhotoError("");
  };

  // ========================================
  // CANCEL CROPPING
  // ========================================

  const handleCancelCrop = () => {
    setSelectedImage(null);
    setShowCropPhoto(false);
  };

  // ========================================
  // SUBMIT PROFILE
  // ========================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!profilePhoto) {
      setPhotoError("A profile photo is required");
      return;
    }

    if (!isFormValid) return;

    onContinue?.({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username,
      profilePhoto,
    });
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        onChange={handleImageSelect}
        hidden
      />

      {showCropPhoto ? (
        <CropPhoto
          image={selectedImage}
          onCancel={handleCancelCrop}
          onSave={handleSavePhoto}
        />
      ) : (
        <form
          className="profile-creation-card"
          onSubmit={handleSubmit}
        >
          <h2 className="profile-title">
            Complete your profile
          </h2>

          <p className="profile-subtitle">
            This is how fans will see you.
          </p>

          {/* PROFILE PHOTO */}

          <div className="profile-avatar-section">
            <div
              className={`profile-avatar ${
                displayPhotoError
                  ? "profile-avatar-error"
                  : ""
              }`}
            >
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Profile photo"
                  className="profile-avatar-image"
                />
              ) : (
                <>
                  <User size={40} strokeWidth={2} />

                  <button
                    type="button"
                    className="profile-avatar-add"
                    aria-label="Upload profile photo"
                    aria-describedby={
                      displayPhotoError
                        ? "profile-photo-error"
                        : undefined
                    }
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                  >
                    <Plus size={14} />
                  </button>
                </>
              )}
            </div>

            {profilePhoto && (
              <button
                type="button"
                className="profile-replace-photo"
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                Replace Photo
              </button>
            )}

            {/* PHOTO VALIDATION ERROR */}

            {displayPhotoError && (
              <div
                id="profile-photo-error"
                className="profile-photo-error"
                role="alert"
              >
                <AlertTriangle
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

                <span>{displayPhotoError}</span>
              </div>
            )}
          </div>

          {/* FIRST NAME AND LAST NAME */}

          <div className="profile-name-row">
            <div className="profile-field">
              <label htmlFor="firstName">
                First Name
              </label>

              <input
                id="firstName"
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) =>
                  setFirstName(e.target.value)
                }
                autoComplete="given-name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="lastName">
                Last Name
              </label>

              <input
                id="lastName"
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) =>
                  setLastName(e.target.value)
                }
                autoComplete="family-name"
              />
            </div>
          </div>

          {/* USERNAME */}

          <div className="profile-field">
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, "")
                )
              }
              autoComplete="off"
            />
          </div>

          {/* CREATOR WEBSITE URL */}

          <p className="profile-url">
            creators.app/{username || "username"}
          </p>

          {/* CONTINUE BUTTON */}

          <button
            type="submit"
            disabled={!isFormValid}
            className={`profile-continue-button ${
              profilePhoto
                ? "profile-continue-purple"
                : ""
            } ${
              displayPhotoError
                ? "profile-continue-error"
                : ""
            }`}
          >
            Continue
          </button>
        </form>
      )}
    </>
  );
}
