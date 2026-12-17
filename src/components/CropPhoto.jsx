
import { useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  Image as ImageIcon,
  AlertTriangle,
} from "lucide-react";

import "../styles/CropPhoto.css";

// Enable temporarily to test the upload failure screen.
// Change back to false after testing.
const SIMULATE_UPLOAD_FAILURE = false;

async function getCroppedImage(imageSrc, pixelCrop) {
  const image = new window.Image();

  image.src = imageSrc;
  await image.decode();

  const canvas = document.createElement("canvas");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Unable to crop image");
  }

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  const result = canvas.toDataURL("image/png");

  if (result === "data:,") {
    throw new Error("Unable to generate image");
  }

  return result;
}

export default function CropPhoto({
  image,
  onCancel,
  onSave,
}) {
  const [crop, setCrop] = useState({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const simulatedFailureRef = useRef(false);

  const handleCropComplete = (_, pixels) => {
    setCroppedAreaPixels(pixels);
  };

  // ========================================
  // SAVE PROFILE PHOTO
  // ========================================

  const handleSavePhoto = async () => {
    if (!croppedAreaPixels || saving) return;

    try {
      setSaving(true);
      setError("");

      // Simulate a failure only on the first attempt.
      // Try Again can then succeed.

      if (
        SIMULATE_UPLOAD_FAILURE &&
        !simulatedFailureRef.current
      ) {
        simulatedFailureRef.current = true;

        throw new Error("Simulated upload failure");
      }

      const croppedImage = await getCroppedImage(
        image,
        croppedAreaPixels
      );

      await onSave(croppedImage);
    } catch (err) {
      console.error("Image saving failed:", err);

      setError("Upload failed");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // RETRY FAILED OPERATION
  // ========================================

  const handleRetry = () => {
    if (!croppedAreaPixels) {
      setError("");
      return;
    }

    handleSavePhoto();
  };

  // ========================================
  // FALLBACK STATE - UPLOAD FAILED
  // ========================================

  if (error) {
    return (
      <section className="crop-photo-card crop-photo-failed-card">
        <h2 className="crop-photo-title">
          Upload failed
        </h2>

        <p className="crop-photo-subtitle">
          Check your connection and try again.
        </p>

        <div
          className="crop-failed-preview"
          role="alert"
        >
          <div className="crop-failed-icon">
            <AlertTriangle
              size={24}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <p className="crop-failed-message">
            Upload failed
          </p>
        </div>

        <div className="crop-photo-actions">
          <button
            type="button"
            className="crop-cancel-button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="crop-save-button"
            onClick={handleRetry}
            disabled={saving}
          >
            {saving ? "Retrying..." : "Try Again"}
          </button>
        </div>
      </section>
    );
  }

  // ========================================
  // NORMAL CROP PHOTO SCREEN
  // ========================================

  return (
    <section className="crop-photo-card">
      <h2 className="crop-photo-title">
        Crop your photo
      </h2>

      <p className="crop-photo-subtitle">
        For best results, use a PNG or JPG image
        at least 300 × 300px.
      </p>

      <div className="crop-photo-preview">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          minZoom={1}
          maxZoom={3}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
          style={{
            cropAreaStyle: {
              border: "2px solid #ffffff",
              color: "rgba(0, 0, 0, 0.25)",
            },
          }}
        />
      </div>

      <div className="crop-zoom-slider">
        <ImageIcon size={16} />

        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={zoom}
          aria-label="Zoom photo"
          onChange={(e) =>
            setZoom(Number(e.target.value))
          }
        />

        <ImageIcon size={20} />
      </div>

      <div className="crop-photo-actions">
        <button
          type="button"
          className="crop-cancel-button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="button"
          className="crop-save-button"
          onClick={handleSavePhoto}
          disabled={saving || !croppedAreaPixels}
        >
          {saving ? "Saving..." : "Save Photo"}
        </button>
      </div>
    </section>
  );
}
