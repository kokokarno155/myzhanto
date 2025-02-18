import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SUPABASE_BUCKET_NAME } from '../config/supabase.config';
import { ArrowLeft } from 'lucide-react';
import { safeConsoleLog } from '../utils/maskLog';
import Footer from '../components/Footer';

// Removed duplicate safeConsoleLog declaration because it's imported from '../utils/maskLog'

export default function StoryDetails() {
  const { maskedId } = useParams<{ maskedId: string }>();
  const [story, setStory] = useState<any>(null);
  const [error, setError] = useState('');
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<{ view_count: number; cities: Record<string, number> }>({ view_count: 0, cities: {} });
  const fetched = useRef(false); // Flag to prevent duplicate fetch

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    const fetchStory = async () => {
      try {
        if (!maskedId) {
          setError('Invalid story ID');
          return;
        }
        const id = atob(maskedId); // Decode the ID
        const { data, error } = await supabase
          .from('stories')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          setError('Failed to fetch story details');
          console.error('Error fetching story:', error);
        } else {
          setStory(data);
          if (data.picture) {
            safeConsoleLog('Raw picture path:', data.picture);
            let filePath = data.picture.replace(/^\/+/, '').replace(/\/{2,}/g, '');
            // Remove any encoded "\x" patterns and leading "x"
            filePath = filePath.replace(/^\\?x/, '');
            safeConsoleLog('Cleaned file path:', filePath);
            // Helper to convert hex string to ASCII
            const hexToAscii = (hex: string): string => {
              let str = '';
              for (let i = 0; i < hex.length; i += 2) {
                str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
              }
              return str;
            };
            // If filePath is all hexadecimal, decode it
            if (/^[0-9a-f]+$/i.test(filePath)) {
              filePath = hexToAscii(filePath);
              safeConsoleLog('Decoded file path:', filePath);
            }
            const { data: forcedSignedData, error: forcedSignedError } = await supabase
              .storage
              .from(SUPABASE_BUCKET_NAME)
              .createSignedUrl(filePath, 3600);
            if (forcedSignedError) {
              console.error('Error creating forced signed URL:', forcedSignedError);
            } else if (forcedSignedData?.signedUrl) {
              setPictureUrl(forcedSignedData.signedUrl);
              safeConsoleLog('Forced Signed URL:', forcedSignedData.signedUrl);
            }
          }
        }
      } catch (err) {
        setError('Invalid story ID');
        console.error('Error decoding story ID:', err);
      }
    };

    const fetchStoryAndUpdateAnalytics = async () => {
      if (!maskedId) {
        setError('Invalid story ID');
        return;
      }
      const decodedId = atob(maskedId);
      const { data, error: fetchError } = await supabase
        .from('stories')
        .select('*')
        .eq('id', decodedId)
        .single();
      if (fetchError || !data) {
        setError('Failed to fetch story');
        return;
      }
      setStory(data);

      // Always update view_count and view_cities on every access.
      let city = '';
      try {
        const response = await fetch('https://ipapi.co/json/');
        const ipData = await response.json();
        city = ipData.city || '';
      } catch (e) {
        console.error('IP lookup error:', e);
      }
      const updatedViewCount = (data.view_count || 0) + 1;
      let currentCities: Record<string, number> = data.view_cities || {};
      if (city) {
        currentCities[city] = (currentCities[city] || 0) + 1;
      }
      const updatePayload: any = {
        view_count: updatedViewCount,
        view_cities: currentCities,
      };

      const { error: updateError } = await supabase
        .from('stories')
        .update(updatePayload)
        .eq('id', decodedId);
      if (updateError) {
        console.error('Analytics update error:', updateError);
      }
      
      // Only update local analytics state (for display) if an admin is logged in.
      if (localStorage.getItem('admin')) {
        setAnalytics({ view_count: updatedViewCount, cities: currentCities });
      }
    };

    fetchStory();
    fetchStoryAndUpdateAnalytics();
  }, [maskedId]);

  if (error) {
    return <p className="text-red-500 text-center mt-20">{error}</p>;
  }

  if (!story) {
    return <p className="text-gray-400 text-center mt-20">Loading story details...</p>;
  }

  return (
    <div>
      <div className="max-w-4xl mx-auto mt-20">
        <Link
          to="/story"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Stories</span>
        </Link>

        <div className="bg-gray-900 rounded-xl p-6">
          <h2 className="text-3xl font-bold mb-4">{story.title}</h2>
          <p className="text-gray-400 text-sm mb-4">
            {new Date(story.made_on).toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </p>
          <p className="text-gray-300 text-lg mb-8">{story.content}</p>
          {story.url_link && (
            <>
              <h3 className="text-xl font-semibold mb-2">Tautan yang tersedia</h3>
              <a
                href={story.url_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:underline"
              >
                {new URL(story.url_link).hostname}
              </a>
            </>
          )}
          {story.picture && (
            <div className={`${story.url_link ? "mt-6" : ""}`}>
              <h3 className="text-xl font-semibold mb-2">Pictura</h3>
              {pictureUrl ? (
                <a href={`/preview/${story.id}`} className="block">
                  <img
                    src={pictureUrl}
                    alt={story.title}
                    className="w-64 h-64 object-cover rounded-xl mb-4 cursor-pointer"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      if (!target.getAttribute('data-fallback')) {
                        target.setAttribute('data-fallback', 'true');
                        target.src = '/fallback-image.png';
                      }
                    }}
                  />
                </a>
              ) : (
                <p className="text-gray-400 mt-4">Loading image preview...</p>
              )}
            </div>
          )}
          {/* Display analytics only for admin */}
          {localStorage.getItem('admin') && (
            <div className="mt-6 p-4 bg-gray-800 rounded-lg">
              <p>Views: {analytics.view_count}</p>
              <p>Cities:</p>
              <ul>
                {Object.entries(analytics.cities).map(([city, count]) => (
                  <li key={city}>
                    {city}: {count}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
