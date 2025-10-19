import "./styles/styles.css";

const weatherApiKey = "Z6BVZQ4ZWRUZJ38ZCEP2MKHMN"; //be a decent person and do not steal my precious api key
// https://www.visualcrossing.com/weather-api/ it takes 30 seconds to get one for free

const locationInput = document.querySelector("#location");
const button = document.querySelector("#search-btn");
const tempToggle = document.querySelector("#temp-toggle");
const weatherInfo = document.querySelector("#weather-info");

let tempScale = "C";
let latestWeatherData = null;

tempToggle.addEventListener("click", function () {
  tempScale = tempScale === "C" ? "F" : "C";
  this.textContent = getToggleLabel();

  if (latestWeatherData) {
    renderWeather(latestWeatherData);
  }
});

locationInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    button.click();
  }
});

button.addEventListener("click", async function () {
  await getWeatherData();
});

function getToggleLabel() {
  return `Switch to °${tempScale === "C" ? "F" : "C"}`;
}

function convertTemp(tempInCelsius) {
  return tempScale === "C" ? tempInCelsius : (tempInCelsius * 9) / 5 + 32;
}

async function getWeatherData() {
  const currentLocation = locationInput.value.trim();

  clearWeatherInfo();
  showLoader();

  if (!currentLocation) {
    weatherInfo.textContent = "Please enter a location.";
    return;
  }

  const weatherUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${currentLocation}/today?unitGroup=metric&key=${weatherApiKey}&contentType=json`;

  try {
    const response = await fetch(weatherUrl);
    if (!response.ok) {
      if (response.status === 400) {
        weatherInfo.textContent ="Please enter a valid location.";
      } else {
        weatherInfo.textContent = `Error ${response.status}: Unable to fetch weather data.`;
      }
      return;
    }

    const data = await response.json();
    latestWeatherData = extractWeatherData(data);
    renderWeather(latestWeatherData);
  } catch (error) {
    console.error("Fetch error:", error);
    weatherInfo.textContent = "Something went wrong. Please try again.";
  }
}

function extractWeatherData(data) {
  const today = data.days[0];
  return {
    location: data.resolvedAddress,
    date: today.datetime,
    temperature: today.temp,
    feelsLike: today.feelslike,
    conditions: today.conditions,
    humidity: today.humidity,
    windSpeed: today.windspeed,
    icon: today.icon,
  };
}

function renderWeather(weather) {
  clearWeatherInfo();

  const location = document.createElement("h3");
  location.textContent = weather.location;
  weatherInfo.appendChild(location);

  const date = document.createElement("p");
  date.textContent = `Today`;
  weatherInfo.appendChild(date);

  const temp = document.createElement("p");
  temp.textContent = `Temperature: ${convertTemp(weather.temperature).toFixed(1)} °${tempScale}`;
  weatherInfo.appendChild(temp);

  const feelsLike = document.createElement("p");
  feelsLike.textContent = `Feels Like: ${convertTemp(weather.feelsLike).toFixed(1)} °${tempScale}`;
  weatherInfo.appendChild(feelsLike);

  const conditions = document.createElement("p");
  conditions.textContent = `Conditions: ${weather.conditions}`;
  weatherInfo.appendChild(conditions);

  const humidity = document.createElement("p");
  humidity.textContent = `Humidity: ${weather.humidity}%`;
  weatherInfo.appendChild(humidity);

  const wind = document.createElement("p");
  wind.textContent = `Wind Speed: ${weather.windSpeed} km/h`;
  weatherInfo.appendChild(wind);

  const icon = document.createElement("img");
  icon.src = `https://raw.githubusercontent.com/visualcrossing/WeatherIcons/main/PNG/1st%20Set%20-%20Color/${weather.icon}.png`;
  icon.alt = weather.conditions;
  weatherInfo.appendChild(icon);
}

function clearWeatherInfo() {
  while (weatherInfo.firstChild) {
    weatherInfo.removeChild(weatherInfo.firstChild);
  }
}

function showLoader() {
  const loader = document.createElement("p");
  loader.classList.add("loader");
  const img = document.createElement('img');
  img.src = 'https://cdn.pixabay.com/animation/2023/08/11/21/18/21-18-05-265_512.gif';
  img.alt = 'Loading...';
  loader.appendChild(img);
  weatherInfo.appendChild(loader);
}