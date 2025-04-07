import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Profile from './components/Profile';
import Interests from './pages/Interests';
import Story from './pages/Story';
import StoryDetails from './pages/StoryDetails';
import Challenges from './pages/Challenges';
import WishDetails from './pages/WishDetails';
import AdminLogin from './pages/AdminLogin';
import CreateStory from './pages/CreateStory';
import { Home, LogOut } from 'lucide-react';
import { supabase } from './lib/supabase';
import ImagePreview from './pages/ImagePreview';

// Create a type for the window object with __INITIAL_STATE__
declare global {
  interface Window {
    __INITIAL_STATE__?: any;
  }
}

function App() {
  // Get initial state if available (SSR)
  const initialState = typeof window !== 'undefined' ? window.__INITIAL_STATE__ : {};

  const [isAdmin, setIsAdmin] = React.useState(false);

  React.useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
  }, []);

  const handleLogout = async () => {
    const admin = JSON.parse(localStorage.getItem('admin') || '{}');
    if (admin.id) {
      console.log('Logging out admin with id:', admin.id);
      const { error } = await supabase
        .from('admins')
        .update({ session_active: false })
        .eq('id', admin.id);

      if (error) {
        console.error('Error updating session:', error);
        return;
      }
    }
    localStorage.removeItem('admin');
    setIsAdmin(false);
    window.location.href = '/';
  };

  return (
    <Router>
      <div className="min-h-screen bg-black text-white">
        <header className="fixed top-0 w-full bg-black border-b border-gray-800 z-50">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Zhanto</h1>
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <Home size={20} />
                <span>Home</span>
              </Link>
              {isAdmin && (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 pt-20 pb-32">
          <Routes>
            <Route path="/" element={<Profile />} />
            <Route path="/interests" element={<Interests />} />
            <Route path="/story" element={<Story />} />
            <Route path="/story/:maskedId" element={<StoryDetails />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/wish/:maskedId" element={<WishDetails />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} /> {/* Keep this as fallback */}
            <Route path="/admin/create-story" element={<CreateStory />} />
            <Route path="/preview/:id" element={<ImagePreview />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;