import React, { useState, useEffect } from 'react';
import { BookOpen, ArrowLeft, PlusCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Footer from '../components/Footer';

const PAGE_SIZE = 5;

export default function Story() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [stories, setStories] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    const fetchStories = async () => {
      const { data, error, count } = await supabase
        .from('stories')
        .select('*', { count: 'exact' })
        .order('made_on', { ascending: false }) // Changed ordering to made_on desc
        .range((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE - 1);

      if (error) {
        console.error('Error fetching stories:', error);
      } else {
        setStories(data);
        setTotalPages(Math.ceil((count ?? 0) / PAGE_SIZE));
      }
    };

    fetchStories();
  }, [currentPage]);

  const handleCreateStory = () => {
    navigate('/admin/create-story');
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back to Home</span>
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <BookOpen className="text-blue-400" size={32} />
        <h2 className="text-3xl font-bold">My Story</h2>
      </div>

      {isAdmin && (
        <div className="mb-8 text-right">
          <button
            onClick={handleCreateStory}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-800 px-4 py-2 rounded-full hover:from-green-700 hover:to-green-900 transition-all transform hover:scale-105 shadow-lg"
          >
            <PlusCircle size={20} />
            <span>Create Story</span>
          </button>
        </div>
      )}
      
      <div className="prose prose-invert max-w-none space-y-8">
        {stories.map(story => (
          <Link
            key={story.id}
            to={`/story/${btoa(story.id)}`} // Mask the ID
            className="block bg-gray-900 rounded-xl p-6 hover:bg-gray-800/80 transition-all"
          >
            <h3 className="text-2xl font-semibold mb-2">{story.title}</h3>
            <p className="text-gray-400 text-sm mb-2">{story.made_on}</p>
            <p className="text-gray-300 line-clamp-3">
              {story.content}
            </p>
            {story.content.length > 100 && (
              <span className="text-blue-400">...Read more</span>
            )}
          </Link>
        ))}
      </div>

      <div className="flex justify-between items-center mt-8">
        <button
          onClick={handlePreviousPage}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={20} />
          <span>Previous</span>
        </button>
        <span className="text-gray-400">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight size={20} />
        </button>
      </div>
      <Footer />
    </div>
  );
}