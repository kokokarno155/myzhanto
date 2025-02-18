import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WishFormProps {
  onClose: () => void;
  onWishCreated: () => void;
}

export default function WishForm({ onClose, onWishCreated }: WishFormProps) {
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [displayType, setDisplayType] = useState<'full' | 'anonymous' | 'censored'>('full');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);
      setError('');

      if (!content.trim()) {
        setError('Please enter your wish');
        return;
      }

      if (!authorName.trim()) {
        setError('Please enter your name');
        return;
      }

      // Insert the wish without requiring authentication
      const { error: insertError } = await supabase.from('wishes').insert({
        content: content.trim(),
        author_name: authorName.trim(),
        display_name_type: displayType
      });

      if (insertError) throw insertError;

      onWishCreated();
      onClose();
    } catch (err) {
      setError('Failed to save wish. Please try again.');
      console.error('Error saving wish:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-900 w-full max-w-lg rounded-xl p-8 mx-4 border border-gray-800">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">Make a Wish</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Your name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={displayType === 'full'}
                  onChange={() => setDisplayType('full')}
                  className="form-radio text-blue-500"
                />
                <span>Full Name</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={displayType === 'anonymous'}
                  onChange={() => setDisplayType('anonymous')}
                  className="form-radio text-blue-500"
                />
                <span>Anonymous</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={displayType === 'censored'}
                  onChange={() => setDisplayType('censored')}
                  className="form-radio text-blue-500"
                />
                <span>Censored</span>
              </label>
            </div>
          </div>
          
          <textarea
            placeholder="What's your wish?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-32 bg-gray-800 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
          />
          
          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}
          
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="text-yellow-300" />
            {isSubmitting ? 'Saving...' : 'Share Wish'}
          </button>
        </div>
      </div>
    </div>
  );
}