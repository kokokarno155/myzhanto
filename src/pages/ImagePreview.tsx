import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SUPABASE_BUCKET_NAME } from '../config/supabase.config';
import Footer from '../components/Footer';

export default function ImagePreview() {
  const { id } = useParams<{ id: string }>();
  const [pictureUrl, setPictureUrl] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPicture = async () => {
      try {
        if (!id) {
          setError('Invalid story ID');
          return;
        }
        const { data, error } = await supabase
          .from('stories')
          .select('picture')
          .eq('id', id)
          .single();
        if (error || !data) {
          setError('Failed to fetch image');
          return;
        }
        let filePath = data.picture.replace(/^\/+/, '').replace(/\/{2,}/g, '');
        // Remove any encoded "\x" patterns and leading "x"
        filePath = filePath.replace(/^\\?x/, '');
        // Helper: convert hex string to ASCII
        const hexToAscii = (hex: string): string => {
          let str = '';
          for (let i = 0; i < hex.length; i += 2) {
            str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
          }
          return str;
        };
        if (/^[0-9a-f]+$/i.test(filePath)) {
          filePath = hexToAscii(filePath);
        }
        const { data: forcedSignedData, error: forcedSignedError } = await supabase
          .storage
          .from(SUPABASE_BUCKET_NAME)
          .createSignedUrl(filePath, 3600);
        if (forcedSignedError) {
          setError('Error creating preview URL');
        } else if (forcedSignedData?.signedUrl) {
          setPictureUrl(forcedSignedData.signedUrl);
        }
      } catch (err) {
        setError('Error fetching image preview');
      }
    };

    fetchPicture();
  }, [id]);

  return (
    <div>
      <div className="max-w-4xl mx-auto mt-20">
        <Link to={id ? `/story/${btoa(id)}` : "/story"} className="text-blue-400 hover:underline">
          Back to Story
        </Link>
        {error ? (
          <p className="text-red-500 mt-4">{error}</p>
        ) : pictureUrl ? (
          <img
            src={pictureUrl}
            alt="Full Preview"
            className="w-full h-auto object-contain mt-4 rounded-xl"
          />
        ) : (
          <p className="text-gray-400 mt-4">Loading image preview...</p>
        )}
      </div>
      <Footer />
    </div>
  );
}
