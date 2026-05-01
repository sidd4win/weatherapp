const API_KEY = 'b199f0667ac9438bae8191936260105';

// Stars
const starsEl = document.getElementById('stars');
for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2 + 1;
    s.style.cssText = `
width:${size}px;height:${size}px;
left:${Math.random() * 100}%;top:${Math.random() * 100}%;
--d:${2 + Math.random() * 4}s;
--o:${0.3 + Math.random() * 0.6};
animation-delay:${Math.random() * 4}s;
`;
    starsEl.appendChild(s);
}

document.getElementById('cityInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') fetchWeather();
});

function getAQIInfo(pm2_5) {
    if (pm2_5 <= 12) return { label: 'Good', color: '#66bb6a', bg: 'rgba(102,187,106,0.15)' };
    if (pm2_5 <= 35.4) return { label: 'Moderate', color: '#ffa726', bg: 'rgba(255,167,38,0.15)' };
    if (pm2_5 <= 55.4) return { label: 'Unhealthy*', color: '#ef5350', bg: 'rgba(239,83,80,0.15)' };
    return { label: 'Hazardous', color: '#b71c1c', bg: 'rgba(183,28,28,0.2)' };
}

function getWindDir(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

function conditionEmoji(code, isDay) {
    if (code === 1000) return isDay ? '☀️' : '🌙';
    if ([1003].includes(code)) return '⛅';
    if ([1006, 1009].includes(code)) return '☁️';
    if ([1030, 1135, 1147].includes(code)) return '🌫️';
    if ([1063, 1150, 1153, 1180, 1183].includes(code)) return '🌦️';
    if ([1186, 1189, 1192, 1195].includes(code)) return '🌧️';
    if ([1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(code)) return '❄️';
    if ([1273, 1276, 1279, 1282].includes(code)) return '⛈️';
    if ([1087].includes(code)) return '🌩️';
    return '🌡️';
}

async function fetchWeather() {
    const city = document.getElementById('cityInput').value.trim();
    if (!city) return;

    document.getElementById('result').innerHTML = `
<div class="card">
<div class="loading">
  <div class="spinner"></div>
  <p style="color:var(--muted);font-size:14px">Fetching weather data...</p>
</div>
</div>`;

    try {
        const url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=yes`;
        const res = await fetch(url);
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error?.message || 'City not found');
        }
        const data = await res.json();
        renderWeather(data);
    } catch (e) {
        document.getElementById('result').innerHTML = `
<div class="card">
  <div class="error-msg">⚠️ ${e.message}</div>
</div>`;
    }
}

function renderWeather(d) {
    const loc = d.location;
    const cur = d.current;
    const aqi = d.current.air_quality;
    const pm = aqi?.pm2_5 ? aqi.pm2_5.toFixed(1) : null;
    const aqiInfo = pm ? getAQIInfo(parseFloat(pm)) : null;
    const emoji = conditionEmoji(cur.condition.code, cur.is_day);
    const localTime = new Date(loc.localtime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const localDate = new Date(loc.localtime).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

    document.getElementById('result').innerHTML = `
<div class="card">
<div class="loc-row">
  <div>
    <div class="city-name">${loc.name}</div>
    <div class="country">${loc.region ? loc.region + ', ' : ''}${loc.country}</div>
  </div>
  <div class="local-time">
    <div>${localTime}</div>
    <div style="margin-top:2px">${localDate}</div>
  </div>
</div>

<div class="main-row">
  <div class="weather-icon">${emoji}</div>
  <div class="temp-big">${Math.round(cur.temp_c)}<span class="temp-unit">°C</span></div>
</div>
<div class="condition-text">${cur.condition.text}</div>

<hr class="divider">

<div class="stats">
  <div class="stat">
    <div class="stat-icon">💧</div>
    <div class="stat-val">${cur.humidity}%</div>
    <div class="stat-label">Humidity</div>
  </div>
  <div class="stat">
    <div class="stat-icon">💨</div>
    <div class="stat-val">${Math.round(cur.wind_kph)} <span style="font-size:12px;color:var(--muted)">km/h</span></div>
    <div class="stat-label">Wind</div>
  </div>
  <div class="stat">
    <div class="stat-icon">👁️</div>
    <div class="stat-val">${cur.vis_km} <span style="font-size:12px;color:var(--muted)">km</span></div>
    <div class="stat-label">Visibility</div>
  </div>
</div>

<div class="extra-row">
  <div class="extra-item">
    <div class="extra-icon">🌡️</div>
    <div class="extra-val">${Math.round(cur.feelslike_c)}°C</div>
    <div class="extra-label">Feels Like</div>
  </div>
  <div class="extra-item">
    <div class="extra-icon">☁️</div>
    <div class="extra-val">${cur.cloud}%</div>
    <div class="extra-label">Cloud Cover</div>
  </div>
  <div class="extra-item">
    <div class="extra-icon">🧭</div>
    <div class="extra-val">${getWindDir(cur.wind_degree)}</div>
    <div class="extra-label">Direction</div>
  </div>
  <div class="extra-item">
    <div class="extra-icon">🌐</div>
    <div class="extra-val">${cur.pressure_mb}</div>
    <div class="extra-label">Pressure</div>
  </div>
</div>

${pm ? `
<hr class="divider">
<div class="aqi-row">
  <div>
    <div class="aqi-label">Air Quality (PM2.5)</div>
    <div class="aqi-val">${pm} <span style="font-size:13px;color:var(--muted)">µg/m³</span></div>
  </div>
  <div class="aqi-badge" style="background:${aqiInfo.bg};color:${aqiInfo.color};border:1px solid ${aqiInfo.color}40">
    ${aqiInfo.label}
  </div>
</div>` : ''}
</div>`;
}

// Auto-load on start
fetchWeather();
