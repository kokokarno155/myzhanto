import React, { useState, useEffect } from 'react';
import { BookOpen, ArrowLeft, PlusCircle, ChevronLeft, ChevronRight, Loader, Search } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Footer from '../components/Footer';

const PAGE_SIZE = 5;

export default function Story() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [stories, setStories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const location = useLocation();
  
  // Update the page initialization logic
  const initialPage = React.useMemo(() => {
    const params = new URLSearchParams(location.search);
    const pageFromUrl = params.get('page');
    const savedPage = sessionStorage.getItem('lastStoryPage');
    
    if (document.referrer.includes('/story/') && savedPage) {
      return parseInt(savedPage);
    }
    return pageFromUrl ? parseInt(pageFromUrl) : 1;
  }, [location.search]);

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  // Update page persistence logic
  useEffect(() => {
    if (currentPage > 0) {
      sessionStorage.setItem('lastStoryPage', currentPage.toString());
      const searchParams = new URLSearchParams(location.search);
      searchParams.set('page', currentPage.toString());
      navigate(`?${searchParams.toString()}`, { replace: true });
    }
  }, [currentPage, navigate, location.search]);

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    const fetchStories = async () => {
      setIsLoading(true);
      try {
        let query = supabase
          .from('stories')
          .select('*', { count: 'exact' })
          .order('made_on', { ascending: false });

        // Add search filter if there's a search query
        if (searchQuery) {
          query = query.or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`);
        }

        const { data, error, count } = await query
          .range((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE - 1);

        if (error) {
          console.error('Error fetching stories:', error);
        } else {
          setStories(data);
          setTotalPages(Math.ceil((count ?? 0) / PAGE_SIZE));
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setIsLoading(false);
        setIsSearching(false);
      }
    };

    // Debounce search
    const timeoutId = setTimeout(() => {
      fetchStories();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [currentPage, searchQuery]);

  const handleCreateStory = () => {
    navigate('/admin/create-story');
  };

  const handlePreviousPage = () => {
    if (currentPage > 1 && !isLoading) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages && !isLoading) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Add search handler
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setIsSearching(true);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Enhanced getPageNumbers function
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 3;
    
    // Always add first page
    pageNumbers.push(1);
    
    if (currentPage > 3) {
      pageNumbers.push('...');
    }
    
    // Calculate range around current page
    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);
    
    // Adjust range for edge cases
    if (currentPage <= 3) {
      end = Math.min(totalPages - 1, maxVisiblePages + 1);
    }
    if (currentPage >= totalPages - 2) {
      start = Math.max(2, totalPages - maxVisiblePages);
    }
    
    // Add page numbers around current page
    for (let i = start; i <= end; i++) {
      pageNumbers.push(i);
    }
    
    if (currentPage < totalPages - 2) {
      pageNumbers.push('...');
    }
    
    // Always add last page if there's more than one page
    if (totalPages > 1) {
      pageNumbers.push(totalPages);
    }
    
    return pageNumbers;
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

      {/* Add search bar for admin */}
      {isAdmin && (
        <div className="mb-8 flex justify-between items-center gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search stories..."
              value={searchQuery}
              onChange={handleSearch}
              className="w-full bg-gray-800 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          </div>
          <button
            onClick={handleCreateStory}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-800 px-4 py-2 rounded-full hover:from-green-700 hover:to-green-900 transition-all transform hover:scale-105 shadow-lg whitespace-nowrap"
          >
            <PlusCircle size={20} />
            <span>Create Story</span>
          </button>
        </div>
      )}
      
      <div className="prose prose-invert max-w-none space-y-8 relative">
        {(isLoading || isSearching) && (
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="flex items-center gap-2">
              <Loader className="animate-spin" size={24} />
              <span>{isSearching ? 'Searching...' : 'Loading stories...'}</span>
            </div>
          </div>
        )}
        
        {stories.map(story => (
          <Link
            key={story.id}
            to={`/story/${btoa(story.id)}`} // Mask the ID
            className="block bg-gray-900 rounded-xl p-6 hover:bg-gray-800/80 transition-all"
          >
            <h3 className="text-2xl font-semibold mb-2">{story.title}</h3>
            <p className="text-gray-400 text-sm mb-2">{story.made_on}</p>
            <div className="text-gray-300">
              {story.content ? (
                <>
                  <p className="line-clamp-2">{story.content}</p>
                  <span className="text-blue-400 mt-2 inline-block hover:underline">
                    Read more...
                  </span>
                </>
              ) : (
                <p className="text-gray-400 italic">
                  Click to read this story...
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      <div className="flex justify-center items-center gap-2 mt-8 mb-8">
        <button
          onClick={handlePreviousPage}
          disabled={currentPage <= 1 || isLoading}
          className="px-3 py-2 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={20} />
        </button>

        {getPageNumbers().map((pageNum, index) => (
          <React.Fragment key={index}>
            {pageNum === '...' ? (
              <span className="px-3 py-2 text-gray-400">...</span>
            ) : (
              <button
                onClick={() => setCurrentPage(Number(pageNum))}
                disabled={isLoading || pageNum === currentPage}
                className={`px-4 py-2 rounded ${
                  pageNum === currentPage
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                } transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[40px]`}
              >
                {pageNum}
              </button>
            )}
          </React.Fragment>
        ))}

        <button
          onClick={handleNextPage}
          disabled={currentPage >= totalPages || isLoading}
          className="px-3 py-2 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <Footer />
    </div>
  );
}