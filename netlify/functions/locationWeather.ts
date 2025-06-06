import type { Handler } from '@netlify/functions';
import fetch from 'node-fetch';

const IPAPI_URL = 'https://ipapi.co';
const WEATHER_API_KEY = '3401056b6db44ea8097b2f2950cec55f';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Helper fetch with timeout
async function fetchWithTimeout(resource: string, options: any = {}, timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(resource, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

// Helper to get IP and city like in WishDetails/StoryDetails
async function getIpAndCity(event: any) {
  try {
    // Ambil IP public dari frontend jika dikirim (misal: event.queryStringParameters.ip)
    const ipFromQuery = event.queryStringParameters?.ip;
    if (ipFromQuery) {
      const res = await fetch(`https://ipapi.co/${ipFromQuery}/json/`);
      if (!res.ok) throw new Error('Failed to fetch IP data');
      const data: any = await res.json();
      if (!data.ip || !data.city) throw new Error('Invalid IP data');
      return { ip: data.ip, city: data.city, country: data.country_name };
    } else {
      // fallback: ambil dari browser (localhost), tetap pakai /json/
      const res = await fetch('https://ipapi.co/json/');
      if (!res.ok) throw new Error('Failed to fetch IP data');
      const data: any = await res.json();
      if (!data.ip || !data.city) throw new Error('Invalid IP data');
      return { ip: data.ip, city: data.city, country: data.country_name };
    }
  } catch (e) {
    console.error('IP lookup error:', e);
    return { ip: 'unknown', city: 'Jakarta', country: 'Indonesia' };
  }
}

export const handler: Handler = async (event) => {
  let city = 'Jakarta';
  let country = 'Indonesia';
  try {
    // Use the same IP/city logic as WishDetails/StoryDetails, allow passing ip from frontend
    const ipData = await getIpAndCity(event);
    city = ipData.city || 'Jakarta';
    country = ipData.country || 'Indonesia';
    // Fetch weather info (always try, fallback to Jakarta if error)
    let weatherData;
    try {
      const weatherRes = await fetchWithTimeout(`${WEATHER_API_URL}?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`, {}, 5000);
      if (weatherRes.ok) {
        weatherData = await weatherRes.json();
      } else {
        // fallback to Jakarta
        const fallbackRes = await fetchWithTimeout(`${WEATHER_API_URL}?q=Jakarta&appid=${WEATHER_API_KEY}&units=metric`, {}, 5000);
        if (fallbackRes.ok) weatherData = await fallbackRes.json();
      }
    } catch (err) {
      console.error('Error fetching weather:', err);
      // fallback to Jakarta
      const fallbackRes = await fetchWithTimeout(`${WEATHER_API_URL}?q=Jakarta&appid=${WEATHER_API_KEY}&units=metric`, {}, 5000);
      if (fallbackRes.ok) weatherData = await fallbackRes.json();
    }
    return {
      statusCode: 200,
      body: JSON.stringify({
        ip: ipData.ip, // tambahkan ip ke response
        city,
        country,
        weather: weatherData?.weather?.[0]?.main || '',
        temp: weatherData?.main?.temp,
        icon: weatherData?.weather?.[0]?.icon,
      }),
      headers: { 'Content-Type': 'application/json' },
    };
  } catch (e) {
    console.error('Function error:', e);
    // Always return fallback
    return {
      statusCode: 200,
      body: JSON.stringify({
        city: 'Jakarta',
        country: 'Indonesia',
        weather: 'Clear',
        temp: 30,
        icon: '',
      }),
      headers: { 'Content-Type': 'application/json' },
    };
  }
};
