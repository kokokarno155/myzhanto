import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Footer from '../components/Footer';

interface Wish {
  id: string;
  content: string;
  author_name: string;
  display_name_type: 'full' | 'anonymous' | 'censored';
  created_at: string;
}

export default function WishDetails() {
  const { maskedId } = useParams();
  const [wish, setWish] = useState<Wish | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top on mount
  }, []);

  useEffect(() => {
    const fetchWish = async () => {
      try {
        const id = atob(maskedId!); // Decode the masked ID
        const { data, error } = await supabase
          .from('wishes')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setWish(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load wish');
      } finally {
        setLoading(false);
      }
    };

    try {
      atob(maskedId!); // Check if maskedId is a valid base64 string
      fetchWish();
    } catch (err) {
      setError('Invalid link. Please check the URL and try again.');
      setLoading(false);
    }
  }, [maskedId]);

  const formatCensoredName = (name: string) => {
    return name.split(' ').map(word => `${word[0]}.`).join(' ');
  };

  const displayName = wish?.display_name_type === 'anonymous'
    ? 'Anonymous'
    : wish?.display_name_type === 'censored'
      ? formatCensoredName(wish.author_name)
      : wish?.author_name;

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
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}