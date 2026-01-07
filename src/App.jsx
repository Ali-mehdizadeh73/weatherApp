import React, { useState } from 'react';
import NoCity from './components/NoCity';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [cityTempData, setCityTempData] = useState({});
  const [hourlyData, setHourlyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const tempCityData = {
    currentUrl: 'https://api.openweathermap.org/data/2.5/weather?q=',
    forecastUrl: 'https://api.openweathermap.org/data/2.5/forecast?q=',
    key: '46478d1f709c1cd4326d49f29e2b56ea',
  };

  const showTempHandler = async () => {
    if (!city.trim()) {
      setError('لطفا نام شهر را وارد کنید');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // دریافت داده‌های فعلی آب و هوا
      const currentResponse = await fetch(
        `${tempCityData.currentUrl}${city}&appid=${tempCityData.key}&units=metric&lang=fa`
      );

      if (!currentResponse.ok) {
        throw new Error('شهر یافت نشد');
      }

      const currentData = await currentResponse.json();

      // دریافت داده‌های پیش‌بینی (برای ساعتی و روزانه)
      const forecastResponse = await fetch(
        `${tempCityData.forecastUrl}${city}&appid=${tempCityData.key}&units=metric&lang=fa`
      );

      if (!forecastResponse.ok) {
        throw new Error('خطا در دریافت داده‌های پیش‌بینی');
      }

      const forecastData = await forecastResponse.json();

      // ذخیره داده‌های فعلی
      setCityTempData({
        name: currentData.name,
        temp: Math.round(currentData.main.temp),
        desc: currentData.weather[0].description,
        icon: currentData.weather[0].icon,
      });

      // پردازش داده‌های ساعتی (4 ساعت اول)
      const hourly = forecastData.list.slice(0, 4).map((item) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString('fa-IR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        temp: Math.round(item.main.temp),
        icon: item.weather[0].icon,
        desc: item.weather[0].description,
      }));
      setHourlyData(hourly);

      // پردازش داده‌های روزانه (4 روز اول)
      const daily = [];
      const seenDates = new Set();

      forecastData.list.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toLocaleDateString('fa-IR', {
          month: '2-digit',
          day: '2-digit',
        });

        if (!seenDates.has(dateKey) && daily.length < 4) {
          seenDates.add(dateKey);
          daily.push({
            date: dateKey,
            day: date
              .toLocaleDateString('fa-IR', { weekday: 'short' })
              .toUpperCase(),
            temp: Math.round(item.main.temp),
            icon: item.weather[0].icon,
            desc: item.weather[0].description,
          });
        }
      });
      setDailyData(daily);
    } catch (err) {
      setError(err.message);
      setCityTempData({});
      setHourlyData([]);
      setDailyData([]);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIconUrl = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  return (
    <article id="weather-card">
      <header className="" id="weather-card.header">
        <div id="city-name">{cityTempData.name || ''}</div>
        <div className="temp-parent">
          <span id="symbol">°C</span>
          <span id="temperature">{cityTempData.temp || ''}</span>
        </div>
        <div id="desc">{cityTempData.desc || 'وضعیت هوا'}</div>
        {error && (
          <div style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>
            {error}
          </div>
        )}
        <div id="search-field">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && showTempHandler()}
            type="text"
            placeholder="نام شهر خود را جستجو کنید ..."
            id="search-input"
            className="w-full h-10 bg-black"
            disabled={loading}
          />
          <button id="search-btn" onClick={showTempHandler} disabled={loading}>
            {loading ? 'در حال جستجو...' : 'جستجو'}
          </button>
        </div>
      </header>
      <main>
        <div id="in-hours">
          {hourlyData.length > 0
            ? hourlyData.map((hour, index) => (
                <article key={index} className="hourly-card">
                  <p className="hour">{hour.time}</p>
                  <img
                    src={getWeatherIconUrl(hour.icon)}
                    alt={hour.desc}
                    style={{ width: '50px', height: '50px' }}
                  />
                  <p className="hour-temp">{hour.temp}°C</p>
                </article>
              ))
            : Array.from({ length: 4 }).map((_, index) => (
                <article key={index} className="hourly-card">
                  <p className="hour">--:--</p>
                  <img
                    src="./public/images/sunny.png"
                    alt="Weather"
                    style={{ width: '50px', height: '50px' }}
                  />
                  <p className="hour-temp">--°C</p>
                </article>
              ))}
        </div>
      </main>
      <footer id="daily-section">
        {dailyData.length > 0
          ? dailyData.map((day, index) => (
              <article key={index} className="daily-card">
                <p className="daily-date">{day.date}</p>
                <p className="dayly-day">{day.day}</p>
                <img
                  src={getWeatherIconUrl(day.icon)}
                  alt={day.desc}
                  style={{ width: '40px', height: '40px' }}
                />
                <p className="daily-temp">{day.temp}°C</p>
              </article>
            ))
          : Array.from({ length: 4 }).map((_, index) => (
              <article key={index} className="daily-card">
                <p className="daily-date">--/--</p>
                <p className="dayly-day">---</p>
                <img
                  src="./public/images/rainy.png"
                  alt="Weather"
                  style={{ width: '40px', height: '40px' }}
                />
                <p className="daily-temp">--°C</p>
              </article>
            ))}
      </footer>
    </article>
  );
}

export default App;
