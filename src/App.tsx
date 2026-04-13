import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import MapPage from './components/MapPage';
import { Museum } from './types';
import { fetchMuseums, enrichMuseumsWithCoordinates } from './services/museumService';

export default function App() {
  const [page, setPage] = useState<'landing' | 'map'>('landing');
  const [museums, setMuseums] = useState<Museum[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Pre-fetch basic data
    const loadInitialData = async () => {
      try {
        const rawData = await fetchMuseums();
        setMuseums(rawData);
        setTotal(rawData.length);
      } catch (error) {
        console.error('Failed to fetch museums:', error);
      }
    };
    loadInitialData();
  }, []);

  const startExploring = async () => {
    setPage('map');
    setLoading(true);
    
    try {
      const enriched = await enrichMuseumsWithCoordinates(museums, (count) => {
        setProgress(count);
      });
      setMuseums(enriched);
    } catch (error) {
      console.error('Failed to enrich museums:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full">
      {page === 'landing' ? (
        <LandingPage onStart={startExploring} />
      ) : (
        <MapPage 
          museums={museums} 
          loading={loading} 
          progress={progress} 
          total={total} 
        />
      )}
    </div>
  );
}
