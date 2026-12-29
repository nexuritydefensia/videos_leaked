
const API_URL =
  "https://videos-leaked-api.nexuritydefensia.workers.dev";

const downloadBtn = document.getElementById("downloadBtn");
const downloadStatus = document.getElementById("downloadStatus");

let processing = false;

function downloadImage() {
  const link = document.createElement("a");

  link.href = "image.jpeg";
  link.download = "your-image.jpeg";

  document.body.appendChild(link);
  link.click();
  link.remove();
}

function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("GPS_UNAVAILABLE"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      resolve,
      reject,
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  });
}

async function saveInformation(position) {
  const response = await fetch(`${API_URL}/api/location`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      consent: true,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      userAgent: navigator.userAgent,
      platform: navigator.platform || "Unknown"
    })
  });

  if (!response.ok) {
    throw new Error("DATABASE_SAVE_FAILED");
  }

  return response.json();
}

downloadBtn.addEventListener("click", async () => {

  if (processing) return;

  processing = true;
  downloadBtn.disabled = true;

  try {

    const approved = window.confirm(
      "Do you agree to share your GPS location and basic device information for this download? Your IP address and approximate network location will also be recorded if available."
    );

    if (approved) {

      downloadStatus.textContent =
        "Please respond to the browser location permission request.";

      const position = await getLocation();

      downloadStatus.textContent =
        "Saving approved information...";

      await saveInformation(position);

      downloadStatus.textContent =
        "Information saved successfully.";

    } else {

      downloadStatus.textContent =
        "Information not shared. Download will continue.";

    }

  } catch (error) {

    if (error.code === 1) {
      downloadStatus.textContent =
        "Location permission denied. Download will continue.";
    } else if (error.code === 2) {
      downloadStatus.textContent =
        "Location unavailable. Download will continue.";
    } else if (error.code === 3) {
      downloadStatus.textContent =
        "Location request timed out. Download will continue.";
    } else {
      downloadStatus.textContent =
        "Information could not be saved. Download will continue.";
    }

  } finally {

    downloadImage();

    processing = false;
    downloadBtn.disabled = false;

  }

});
