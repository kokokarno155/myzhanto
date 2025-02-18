import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const CreateStory = () => {
  const navigate = useNavigate();
  // All hooks are declared unconditionally:
  const [admin, setAdmin] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [madeOn, setMadeOn] = useState('');
  const [urlLink, setUrlLink] = useState('');
  const [picture, setPicture] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    } else {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Conditionally render UI based on admin.
  if (!admin) return null; // or a loading indicator

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size > 100 * 1024) {
      setError('File size exceeds 100KB');
      setPicture(null);
    } else {
      setError('');
      setPicture(file || null);
    }
  };

  const handleSubmit = async () => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);
      setError('');

      if (!title.trim() || !content.trim()) {
        setError('Please fill in all fields');
        return;
      }

      if (!admin.id) {
        setError('Admin not logged in');
        return;
      }

      let pictureUrl = null;
      if (picture) {
        // Create a clean filename
        const timestamp = Date.now();
        const cleanFileName = picture.name.toLowerCase().replace(/[^a-z0-9.]/g, '_');
        const filePath = `${timestamp}_${cleanFileName}`; // Remove the 'picture/' prefix

        const { data, error: uploadError } = await supabase.storage
          .from('picture')
          .upload(filePath, picture, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        // Get the public URL right after upload
        const { data: publicUrlData } = supabase.storage
          .from('picture')
          .getPublicUrl(filePath);

        pictureUrl = filePath; // Store only the filename in the database
      }

      const { error: insertError } = await supabase.from('stories').insert({
        title: title.trim(),
        content: content.trim(),
        made_on: madeOn || null,
        url_link: urlLink.trim() || null,
        picture: pictureUrl,
        created_at: new Date().toISOString(),
        admin_id: admin.id
      });

      if (insertError) {
        console.error('Insert error:', insertError);
        throw insertError;
      }

      navigate('/story');
    } catch (err) {
      setError('Failed to create story. Please try again.');
      console.error('Error creating story:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-20">
      {/* Back button added */}
      <button 
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-400 hover:text-blue-600 transition-colors"
      >
        &larr; Back
      </button>
      <h2 className="text-3xl font-bold mb-6 text-center">Create Story</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-32 bg-gray-800 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
        />
        <input
          type="date"
          placeholder="Made On"
          value={madeOn}
          onChange={(e) => setMadeOn(e.target.value)}
          className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <input
          type="text"
          placeholder="URL Link"
          value={urlLink}
          onChange={(e) => setUrlLink(e.target.value)}
          className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Creating...' : 'Create Story'}
        </button>
      </div>
    </div>
  );
};

export default CreateStory;
