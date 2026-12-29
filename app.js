
const API_URL = "https://videos-leaked-api.nexuritydefensia.workers.dev";

const locationBtn = document.getElementById("locationBtn");
const downloadBtn = document.getElementById("downloadBtn");
const locationStatus = document.getElementById("locationStatus");
const downloadStatus = document.getElementById("downloadStatus");

let savedLocation = null;
let locationRequested = false;

function requestLocation() {
  if (!navigator.geolocation) {
    locationStatus.textContent =
      "Your browser does not support GPS.";
    return;
  }

  locationRequested = true;
  locationBtn.disabled = true;
  locationStatus.textContent = "Requesting location permission...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      savedLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      };

      locationStatus.textContent =
        "Location received. Saving securely...";

      const success = await saveLocation(savedLocation);

      locationStatus.textContent = success
        ? "Location successfully saved."
        : "Location received but could not be saved. You can still download.";

      locationBtn.disabled = false;
      locationBtn.textContent = "Refresh Location";
    },

    (error) => {
      savedLocation = null;

      const messages = {
        1: "Location permission denied. You can continue without sharing.",
        2: "Location unavailable. Check your device GPS settings.",
        3: "Location request timed out. Please try again."
      };

      locationStatus.textContent =
        messages[error.code] || "Unable to get location.";

      locationBtn.disabled = false;
    },

    {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0
    }
  );
}

async function saveLocation(location) {
  try {
    const response = await fetch(`${API_URL}/api/location`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        consent: true,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        source: "website"
      })
    });

    if (!response.ok) {
      throw new Error("Backend save failed");
    }

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

locationBtn.addEventListener("click", () => {
  requestLocation();
});

downloadBtn.addEventListener("click", async () => {
  downloadStatus.textContent = "";

  // Ask for permission if the visitor has not shared location.
  if (!savedLocation && !locationRequested) {
    requestLocation();

    downloadStatus.textContent =
      "Please respond to the location request. You can download without sharing location.";

    return;
  }

  // Download is not blocked if location is denied or unavailable.
  const link = document.createElement("a");
  link.href = "image.jpg";
  link.download = "your-image.jpg";

  document.body.appendChild(link);
  link.click();
  link.remove();

  downloadStatus.textContent = "உங்கள் படம் பதிவிறக்கம் செய்யப்படுகிறது!";
});
