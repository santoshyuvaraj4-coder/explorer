console.log("script.js loaded");

// DISTANCE CALCULATION (Haversine Formula)
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// SPEED BASED ON TRANSPORT
function getSpeed(transport) {
  if (transport === "walk") return 5;
  if (transport === "bike") return 18;
  return 30;
}

// TIME-BASED TRAFFIC SIMULATION
function timeFactor(hour) {
  if (hour >= 8 && hour <= 10) return 1.5;
  if (hour >= 17 && hour <= 20) return 1.7;
  if (hour >= 22 || hour <= 6) return 0.8;
  return 1.1;
}

// MAIN FUNCTION
function explore() {
  const availableTime = Number(document.getElementById("time").value);
  const transport = document.getElementById("transport").value;
  const mood = document.getElementById("mood").value;
  const hour = new Date().getHours();

  const speed = getSpeed(transport);
  const factor = timeFactor(hour);

  const results = document.getElementById("results");
  results.innerHTML = "📍 Getting your location...";

  navigator.geolocation.getCurrentPosition(
    position => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;

      results.innerHTML = "";
      let found = false;

      places.forEach(place => {
        if (!place.mood.includes(mood)) return;

        const distanceKm = getDistanceKm(
          userLat,
          userLng,
          place.lat,
          place.lng
        );

        if (distanceKm > 15) return;

        const baseTravel = (distanceKm / speed) * 60;
        const travelTime = baseTravel * factor;
        const totalNeeded = travelTime * 2 + place.minTime;

        if (availableTime >= totalNeeded) {
          found = true;

          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = `
            <h3>${place.name}</h3>
            <p>📍 Distance: ${distanceKm.toFixed(1)} km</p>
            <p>⏳ Travel Time (one way): ~${Math.round(travelTime)} mins</p>
            <p>🕒 Best Time: ${place.best}</p>
            <p>💰 Budget: ${place.budget}</p>
            <p class="note">Nearby & fits your time + mood.</p>
          `;
          results.appendChild(card);
        }
      });

      if (!found) {
        results.innerHTML = `
          <div class="card">
            <h3>No nearby match 😕</h3>
            <p class="note">Try increasing time or changing mood.</p>
          </div>
        `;
      }
    },
    () => {
      results.innerHTML = "❌ Location permission denied.";
    }
  );
}
