import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Footer from '../components/Footer';
import { getJakartaISOString } from '../utils/dateUtils';
import { formatDate } from '../utils/formatDate';

interface Wish {
  id: string;
  content: string;
  author_name: string;
  display_name_type: 'full' | 'anonymous' | 'censored';
  created_at: string;
  view_count: number;
  view_cities: Record<string, number>;
  view_ips?: Record<string, any>;
  comments?: {
    text: string;
    created_at: string;
    admin_name: string;
  }[];
}

interface WishAnalytics {
  view_count: number;
  cities: Record<string, number>;
  ips?: Record<string, any>;
}

export default function WishDetails() {
  const { maskedId } = useParams();
  const [wish, setWish] = useState<Wish | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<{ view_count: number; cities: Record<string, number> }>({ 
    view_count: 0, 
    cities: {} 
  });
  const [comment, setComment] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
    window.scrollTo(0, 0); // Scroll to top on mount
  }, []);

  useEffect(() => {
    const fetchWishAndUpdateAnalytics = async () => {
      try {
        if (!maskedId) {
          setError('Invalid wish ID');
          return;
        }

        const id = atob(maskedId);

        // Get current wish data first
        const { data: currentWish, error: fetchError } = await supabase
          .from('wishes')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        // Get IP data
        let ipData;
        try {
          const response = await fetch('https://ipapi.co/json/');
          ipData = await response.json();
          
          if (!ipData.ip || !ipData.city) {
            throw new Error('Invalid IP data');
          }
        } catch (e) {
          console.error('IP lookup error:', e);
          ipData = { 
            city: 'unknown', 
            ip: 'unknown' 
          };
        }

        // Prepare and send analytics update in a single operation
        const analyticsUpdate = {
          view_count: (currentWish.view_count || 0) + 1,
          view_cities: {
            ...(currentWish.view_cities || {}),
            [ipData.city]: ((currentWish.view_cities || {})[ipData.city] || 0) + 1
          },
          view_ips: {
            ...(currentWish.view_ips || {}),
            [ipData.ip]: {
              ip: ipData.ip,
              count: ((currentWish.view_ips || {})[ipData.ip]?.count || 0) + 1,
              last_visit: getJakartaISOString(),
              cities: [...new Set([
                ...((currentWish.view_ips || {})[ipData.ip]?.cities || []),
                ipData.city
              ])]
            }
          },
          lastupdatetime: getJakartaISOString()
        };

        // Update wish with new analytics in a single call
        const { data: updatedWish, error: updateError } = await supabase
          .from('wishes')
          .update(analyticsUpdate)
          .eq('id', id)
          .select()
          .single();

        if (updateError) throw updateError;

        // Update all state at once
        setWish({
          ...updatedWish,
          comments: updatedWish.comments || []
        });
        setAnalytics({
          view_count: updatedWish.view_count || 0,
          cities: updatedWish.view_cities || {}
        });
      } catch (err) {
        console.error('Error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load wish');
      } finally {
        setLoading(false);
      }
    };

    fetchWishAndUpdateAnalytics();
  }, [maskedId]); // Only run once when maskedId changes

  const formatCensoredName = (name: string) => {
    return name.split(' ').map(word => `${word[0]}.`).join(' ');
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const displayName = wish?.display_name_type === 'anonymous'
    ? 'Anonymous'
    : wish?.display_name_type === 'censored'
      ? formatCensoredName(wish.author_name)
      : wish?.author_name;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const admin = JSON.parse(localStorage.getItem('admin') || '{}');
    if (!admin.id) return;

    const newComment = {
      text: comment,
      created_at: new Date().toISOString(),
      admin_name: 'ran-as-administrator'
    };

    const { data, error } = await supabase
      .from('wishes')
      .update({
        comments: [...(wish?.comments || []), newComment]
      })
      .eq('id', atob(maskedId || ''))
      .select();

    if (error) {
      console.error('Error adding comment:', error);
      return;
    }

    if (data) {
      setWish(data[0]);
      setComment('');
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen flex flex-col justify-between">
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
            <div className="relative">
              <Sparkles className="text-blue-400 animate-pulse" size={48} />
              <Loader2 className="absolute inset-0 animate-spin text-purple-400" size={48} />
            </div>
            <p className="text-gray-400 animate-pulse">Loading wish details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen flex flex-col justify-between">
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Link>

          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!wish) {
    return (
      <div className="w-full min-h-screen flex flex-col justify-between">
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Link>

          <div className="bg-gray-900 rounded-xl p-6 text-center">
            <p className="text-gray-400">Wish not found</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col justify-between">
      <div className="w-full max-w-4xl mx-auto px-4 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </Link>

        <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl p-8 backdrop-blur-sm border border-gray-800">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="text-yellow-400" size={32} />
            <h2 className="text-3xl font-bold">Wish Details</h2>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg text-gray-400 mb-2">From</h3>
              <p className="text-xl font-semibold">{displayName}</p>
            </div>

            <div>
              <h3 className="text-lg text-gray-400 mb-2">Wish</h3>
              <p className="text-xl leading-relaxed">{wish.content}</p>
            </div>

            <div>
              <h3 className="text-lg text-gray-400 mb-2">Made on</h3>
              <p className="text-gray-300">
                {new Date(wish.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>

            {/* Analytics section - Only visible to admin */}
            {isAdmin && (
              <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Analytics</h3>
                <p className="text-gray-300">Views: {analytics.view_count}</p>
                {Object.keys(analytics.cities).length > 0 && (
                  <div className="mt-2">
                    <p className="text-gray-400 mb-1">Cities:</p>
                    <div className="space-y-1">
                      {Object.entries(analytics.cities)
                        .sort(([,a], [,b]) => b - a) // Sort by count in descending order
                        .map(([city, count]) => (
                          <p key={city} className="text-gray-300 text-sm">
                            {city}: {count}
                          </p>
                        ))}
                    </div>
                  </div>
                )}
                <div>
                  <h4 className="font-semibold mb-2">IP Addresses:</h4>
                  <div className="space-y-2">
                    {Object.entries(wish.view_ips || {}).map(([ip, data]: [string, any]) => (
                      <div key={ip} className="bg-gray-700/50 p-2 rounded">
                        <div className="flex justify-between text-sm">
                          <span>{ip}</span>
                          <span className="text-gray-400">{data.count} visits</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          <div>Last visit: {formatDateTime(data.last_visit)}</div>
                          <div>Cities: {data.cities?.join(', ')}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Comments section - Only show if there are comments or user is admin */}
        {((wish?.comments ?? []).length > 0 || isAdmin) && (
          <div className="mt-8 border-t border-gray-700 pt-6">
            <h3 className="text-xl font-semibold mb-4">Comments</h3>
            
            {isAdmin && (
              <form onSubmit={handleAddComment} className="mb-6">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white"
                  placeholder="Add a comment..."
                  rows={3}
                />
                <button
                  type="submit"
                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Add Comment
                </button>
              </form>
            )}

            {/* Show comments if they exist */}
            {(wish?.comments ?? []).length > 0 ? (
              <div className="space-y-4">
                {(wish.comments ?? []).map((comment, index) => (
                  <div key={index} className="bg-gray-900 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-blue-400">{comment.admin_name}</span>
                      <span className="text-sm text-gray-400">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-300">{comment.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              // Only show "No comments yet" to admin
              isAdmin && (
                <p className="text-gray-500 text-center">No comments yet</p>
              )
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}