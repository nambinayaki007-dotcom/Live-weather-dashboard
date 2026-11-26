
const form = document.getElementById("weatherForm");
const cityInput = document.getElementById("city");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");
const searchBtn = document.getElementById("searchBtn");

// Weather codes and descriptions
const weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Cloudy", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Fog", "🌫️"],
    51: ["Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Snow", "🌨️"],
    73: ["Snow", "🌨️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Thunderstorm", "⛈️"]
};

// Find city using Geocoding API
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };
}

// Get weather data
async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude="
        + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load weather data.");
    }

    return await response.json();
}

// Display current weather
function displayCurrentWeather(city, weather) {

    const code = weather.current.weather_code;
    const info = weatherCodes[code] || ["Unknown", "🌡️"];

    currentWeather.replaceChildren();

    const card = document.createElement("div");
    card.className = "weather-card";

    const cityName = document.createElement("h2");
    cityName.textContent = city.name + ", " + city.country;

    const icon = document.createElement("div");
    icon.className = "weather-icon";
    icon.textContent = info[1];

    const temperature = document.createElement("p");
    temperature.className = "temperature";
    temperature.textContent =
        Math.round(weather.current.temperature_2m) + "°C";

    const description = document.createElement("p");
    description.textContent = info[0];

    card.append(cityName, icon, temperature, description);
    currentWeather.appendChild(card);
}

// Display five-day forecast
function displayForecast(weather) {

    forecast.replaceChildren();
    forecastTitle.textContent = "5-Day Weather Forecast";

    weather.daily.time.forEach((date, index) => {

        const day = new Date(date + "T12:00:00");

        const dayName = day.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const code = weather.daily.weather_code[index];
        const info = weatherCodes[code] || ["Unknown", "🌡️"];

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayElement = document.createElement("p");
        dayElement.textContent = dayName;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info[1];

        const description = document.createElement("p");
        description.textContent = info[0];

        const maxTemp = document.createElement("p");
        maxTemp.textContent =
            "Max: " +
            Math.round(weather.daily.temperature_2m_max[index]) + "°C";

        const minTemp = document.createElement("p");
        minTemp.textContent =
            "Min: " +
            Math.round(weather.daily.temperature_2m_min[index]) + "°C";

        card.append(
            dayElement,
            icon,
            description,
            maxTemp,
            minTemp
        );

        forecast.appendChild(card);
    });
}

// Form submission
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        status.textContent = "Please enter a city name.";
        status.className = "error";
        return;
    }

    if (!/[a-zA-Z]/.test(cityName)) {
        status.textContent = "Enter a valid city name.";
        status.className = "error";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    status.textContent = "Loading weather...";
    status.className = "";

    currentWeather.replaceChildren();
    forecast.replaceChildren();
    forecastTitle.textContent = "";

    try {

        const city = await findCity(cityName);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weather);
        displayForecast(weather);

        status.textContent = "Weather loaded successfully!";
        localStorage.setItem("lastCity", city.name);

    } catch (error) {

        if (error instanceof TypeError) {
            status.textContent =
                "Network problem. Check your internet connection.";
        } else {
            status.textContent = error.message;
        }

        status.className = "error";

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
});

// Remember last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.requestSubmit();
}
