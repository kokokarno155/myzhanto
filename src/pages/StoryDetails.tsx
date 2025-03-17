import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SUPABASE_BUCKET_NAME } from '../config/supabase.config';
import { ArrowLeft, ArrowRight, Edit, Loader } from 'lucide-react'; // Add Loader import
import { safeConsoleLog } from '../utils/maskLog';
import Footer from '../components/Footer';
import { getJakartaISOString } from '../utils/dateUtils'; // Add getJakartaISOString import

// Removed duplicate safeConsoleLog declaration because it's imported from '../utils/maskLog'

interface LinkItem {
  url: string;
  title: string;
}

export default function StoryDetails() {
  const { maskedId } = useParams<{ maskedId: string }>();
  const [story, setStory] = useState<any>(null);
  const [error, setError] = useState('');
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<{ view_count: number; cities: Record<string, number> }>({ view_count: 0, cities: {} });
  const fetched = useRef(false); // Flag to prevent duplicate fetch
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [editedTitle, setEditedTitle] = useState('');
  const [editedMadeOn, setEditedMadeOn] = useState('');
  const isAdmin = localStorage.getItem('admin');
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [adjacentStories, setAdjacentStories] = useState<{
    previous?: { id: string; title: string };
    next?: { id: string; title: string };
  }>({});

  const navigate = useNavigate();

  // Add this helper function to format the content
  const formatContent = (content: string) => {
    return content.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line}
        <br />
      </React.Fragment>
    ));
  };

  // Add this helper function to get a friendly website name
  const getWebsiteName = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      // Remove common prefixes and suffixes and format nicely
      const name = hostname
        .replace(/^www\./, '')
        .replace(/\.(com|org|net|io|dev|co|id)$/, '')
        .split('.')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
      return name;
    } catch {
      return 'Website';
    }
  };

  const updateAnalyticsAndTimestamp = async (storyId: string, updates: any) => {
    const { error } = await supabase
      .from('stories')
      .update({
        ...updates,
        lastupdatetime: getJakartaISOString()
      })
      .eq('id', storyId);

    if (error) console.error('Error updating analytics:', error);
  };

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
            setIsImageLoading(true);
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
            setIsImageLoading(false);
          }
        }
      } catch (err) {
        setIsImageLoading(false);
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

      // Single analytics update
      let city = '';
      try {
        const response = await fetch('https://ipapi.co/json/');
        const ipData = await response.json();
        city = ipData.city || '';
      } catch (e) {
        console.error('IP lookup error:', e);
      }

      const updatedViewCount = (data.view_count || 0) + 1;
      let currentCities = data.view_cities || {};
      if (city) {
        currentCities[city] = (currentCities[city] || 0) + 1;
      }

      // Single database update with all changes
      await updateAnalyticsAndTimestamp(decodedId, {
        view_count: updatedViewCount,
        view_cities: currentCities
      });

      if (localStorage.getItem('admin')) {
        setAnalytics({ 
          view_count: updatedViewCount, 
          cities: currentCities 
        });
      }
    };

    const fetchAdjacentStories = async (currentId: string) => {
      // Fetch all stories ordered by made_on to determine next/previous
      const { data: allStories } = await supabase
        .from('stories')
        .select('id, title, made_on')
        .order('made_on', { ascending: false });

      if (allStories) {
        const currentIndex = allStories.findIndex(s => s.id === currentId);
        if (currentIndex > -1) {
          setAdjacentStories({
            previous: currentIndex > 0 ? allStories[currentIndex - 1] : undefined,
            next: currentIndex < allStories.length - 1 ? allStories[currentIndex + 1] : undefined,
          });
        }
      }
    };

    if (maskedId) {
      const id = atob(maskedId);
      fetchAdjacentStories(id);
    }

    fetchStory();
    fetchStoryAndUpdateAnalytics();
  }, [maskedId]);

  const handleEditSubmit = async () => {
    try {
      const id = atob(maskedId!);
      const { error: updateError } = await supabase
        .from('stories')
        .update({
          title: editedTitle,
          content: editedContent,
          made_on: editedMadeOn || null,
          lastupdatetime: new Date().toISOString()
        })
        .eq('id', id);

      if (updateError) throw updateError;
      
      setStory({ 
        ...story, 
        title: editedTitle,
        content: editedContent,
        made_on: editedMadeOn 
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating story:', err);
      setError('Failed to update story');
    }
  };

  // When starting edit mode, populate all fields
  const startEditing = () => {
    setIsEditing(true);
    setEditedTitle(story.title || '');
    setEditedContent(story.content || '');
    setEditedMadeOn(story.made_on || '');
  };

  const handleNavigateToStory = (newStoryId: string) => {
    // Reset states
    setStory(null);
    setPictureUrl(null);
    setIsImageLoading(true);
    setAnalytics({ view_count: 0, cities: {} });
    fetched.current = false;

    // Navigate to new story
    const newMaskedId = btoa(newStoryId);
    navigate(`/story/${newMaskedId}`);
  };

  // Update the renderLinks function
  const renderLinks = () => {
    if (story.url_links && Array.isArray(story.url_links)) {
      const validLinks = story.url_links.filter((link: LinkItem) => link.url.trim());
      
      if (validLinks.length > 0) {
        return (
          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">Tautan yang tersedia</h3>
            <div className="space-y-2">
              {validLinks.map((link: LinkItem, index: number) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors group"
                >
                  <span>
                    {link.title && `${link.title} - `}{getWebsiteName(link.url)}
                  </span>
                  <svg 
                    className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
                    />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        );
      }
    }
    return null;
  };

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
          {/* Content section with edit functionality */}
          <div className="relative">
            {isAdmin && !isEditing && (
              <button
                onClick={startEditing}
                className="absolute -right-2 -top-2 p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"
              >
                <Edit size={16} />
              </button>
            )}

            {isEditing ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full bg-gray-800 rounded-lg px-4 py-3"
                  placeholder="Title"
                />
                <input
                  type="date"
                  value={editedMadeOn}
                  onChange={(e) => setEditedMadeOn(e.target.value)}
                  className="w-full bg-gray-800 rounded-lg px-4 py-3"
                />
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full h-64 bg-gray-800 rounded-lg p-4 text-gray-300 text-lg"
                />
                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEditSubmit}
                    className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
                <div className="text-gray-300 text-lg mb-8 whitespace-pre-line">
                {story.content ? (
                  formatContent(story.content)
                ) : (
                  <p className="text-gray-400 italic">
                    Sorry, the content you're looking for might have been deleted or archived.
                  </p>
                )}
              </div>
            )}
          </div>
          {/* Add this new links section */}
          {renderLinks()}
          {story.picture && (
            <div className={`${story.url_link ? "mt-8" : ""} relative mt-8`}>
              <h3 className="text-xl font-semibold mb-2">Pictura</h3>
              {isImageLoading ? (
                <div className="w-64 h-64 bg-gray-800 rounded-xl flex items-center justify-center">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Loader className="animate-spin" size={24} />
                    <span>Loading image...</span>
                  </div>
                </div>
              ) : pictureUrl ? (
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
                <p className="text-gray-400 mt-4">Failed to load image</p>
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
      <div className="max-w-4xl mx-auto mt-8 mb-8 flex justify-between items-center gap-4">
        {adjacentStories.previous && (
          <button
            onClick={() => handleNavigateToStory(adjacentStories.previous!.id)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group flex-1"
          >
            <ArrowLeft className="transition-transform group-hover:-translate-x-2" />
            <div className="overflow-hidden">
              <div className="text-sm text-gray-500">Previous</div>
              <div className="truncate">{adjacentStories.previous.title}</div>
            </div>
          </button>
        )}
        
        {adjacentStories.next && (
          <button
            onClick={() => handleNavigateToStory(adjacentStories.next!.id)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group flex-1 justify-end text-right"
          >
            <div className="overflow-hidden">
              <div className="text-sm text-gray-500">Next</div>
              <div className="truncate">{adjacentStories.next.title}</div>
            </div>
            <ArrowRight className="transition-transform group-hover:translate-x-2" />
          </button>
        )}
      </div>
      <Footer />
    </div>
  );
}
