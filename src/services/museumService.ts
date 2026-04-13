import Papa from 'papaparse';
import { Museum, GeocodeCache } from '../types';

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTFybZkkYn2RsnmFSaNME3WbyJkXoWU54o4hiGKUbMQ6Ijd8m_wO2nK5sRQQnd93XtQS0poQBGBXgGX/pub?output=csv';
const CACHE_KEY = 'museum_geocode_cache_v1';

export async function fetchMuseums(): Promise<Museum[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(CSV_URL, {
      download: true,
      header: true,
      complete: (results) => {
        const museums = results.data.map((row: any) => ({
          name: row['Müze Adı'] || row['Adı'] || Object.values(row)[0],
          district: row['İlçe'] || row['Bölge'] || '',
          address: row['Adres'] || '',
          phone: row['Telefon'] || '',
        })).filter(m => m.name && m.address);
        resolve(museums as Museum[]);
      },
      error: (error) => reject(error),
    });
  });
}

export async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  const cache: GeocodeCache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  
  if (cache[address]) {
    return cache[address];
  }

  try {
    // Adding "Istanbul, Turkey" to improve accuracy
    const query = encodeURIComponent(`${address}, Istanbul, Turkey`);
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
    const data = await response.json();

    if (data && data.length > 0) {
      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      
      // Update cache
      cache[address] = result;
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      
      return result;
    }
  } catch (error) {
    console.error('Geocoding error:', error);
  }

  return null;
}

// Helper to geocode all museums with a delay to respect rate limits
export async function enrichMuseumsWithCoordinates(museums: Museum[], onProgress?: (count: number) => void): Promise<Museum[]> {
  const enriched: Museum[] = [];
  let count = 0;

  for (const museum of museums) {
    const coords = await geocodeAddress(museum.address);
    if (coords) {
      enriched.push({ ...museum, ...coords });
    } else {
      // Try with just name and district if address fails
      const fallbackCoords = await geocodeAddress(`${museum.name}, ${museum.district}`);
      if (fallbackCoords) {
        enriched.push({ ...museum, ...fallbackCoords });
      }
    }
    count++;
    if (onProgress) onProgress(count);
    
    // Small delay to avoid hitting Nominatim too hard if not cached
    const cache: GeocodeCache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    if (!cache[museum.address]) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return enriched;
}
