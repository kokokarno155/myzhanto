import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Profile from './components/Profile';
import Interests from './pages/Interests';
import Story from './pages/Story';
import StoryDetails from './pages/StoryDetails';
import Challenges from './pages/Challenges';
import WishDetails from './pages/WishDetails';
import AdminLogin from './pages/AdminLogin';
import CreateStory from './pages/CreateStory';
import ImagePreview from './pages/ImagePreview';
import Playlists from './pages/Playlists';

function App() {
  const [dark, setDark] = React.useState(true); // Default to dark mode

  React.useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  return (
    <div className="relative min-h-screen w-full font-sans transition-colors bg-latte-base dark:bg-mocha-base overflow-hidden">
      {/* Global dark/light mode switch */}
      <div className="fixed top-6 right-8 z-50">
        <label className="relative inline-flex items-center cursor-pointer w-16 h-9">
          <input
            type="checkbox"
            checked={dark}
            onChange={() => setDark(!dark)}
            className="sr-only peer"
            aria-label="Toggle dark mode"
          />
          <span
            className={`absolute inset-0 rounded-full transition-colors duration-300 border border-white/20 ${dark ? 'bg-[#232634]' : 'bg-[#f9e2af]'}`}
            style={{ boxShadow: '0 2px 8px 0 rgba(0,0,0,0.10)' }}
          />
          {dark
            ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#fab387] text-xl pointer-events-none">🌙</span>
            : <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#dca561] text-xl pointer-events-none">☀️</span>
          }
          <span
            className={`
              absolute top-1 left-1 h-7 w-7 rounded-full shadow transition-transform duration-300
              ${dark ? 'translate-x-7 bg-[#181825]' : 'translate-x-1 bg-white'}
            `}
            style={{ zIndex: 1 }}
          />
        </label>
      </div>
      {/* Main content */}
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Profile dark={dark} setDark={setDark} />} />
          <Route path="/interests" element={<Interests dark={dark} />} />
          <Route path="/story" element={<Story />} />
          <Route path="/story/:maskedId" element={<StoryDetails />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/wish/:maskedId" element={<WishDetails />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/create-story" element={<CreateStory />} />
          <Route path="/preview/:id" element={<ImagePreview />} />
          <Route path="/playlists" element={<Playlists />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;