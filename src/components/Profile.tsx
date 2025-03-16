import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Twitter, Github, Music, BookOpen, Trophy, Compass, Sparkles, Search, Linkedin, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import WishForm from './WishForm';
import WishBubble from './WishBubble';

interface Wish {
  id: string;
  content: string;
  author_name: string;
  display_name_type: 'full' | 'anonymous' | 'censored';
  created_at: string;
}

export default function Profile() {
  const [showWishForm, setShowWishForm] = useState(false);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredWishes, setFilteredWishes] = useState<Wish[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showMusicNotice, setShowMusicNotice] = useState(false);
  const navigate = useNavigate();

  const fetchWishes = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .or(`status.eq.0,and(status.eq.-1,scheduled_visibility_date.lte.${today.toISOString()})`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching wishes:', error);
      return;
    }

    if (data) {
      setWishes(data);
      setFilteredWishes(data);
    }
  };

  // Update the automated wish status check
  useEffect(() => {
    const updateScheduledWishes = async () => {
      const now = new Date();
      
      // First, get wishes that should be visible now
      const { data: wishesToUpdate } = await supabase
        .from('wishes')
        .select('id')
        .eq('status', -1)
        .lte('scheduled_visibility_date', now.toISOString());

      if (wishesToUpdate && wishesToUpdate.length > 0) {
        // Update status for scheduled wishes
        const { error } = await supabase
          .from('wishes')
          .update({ status: 0, scheduled_visibility_date: null })
          .in('id', wishesToUpdate.map(w => w.id));

        if (!error) {
          fetchWishes(); // Refresh wishes after update
        }
      }
    };

    updateScheduledWishes();
    const interval = setInterval(updateScheduledWishes, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchWishes();
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
  }, []);

  // Add helper function for secure name searching
  const getSearchableName = (wish: Wish): string => {
    switch (wish.display_name_type) {
      case 'anonymous':
        return ''; // Anonymous names won't be searchable
      case 'censored':
        // Only first letters are searchable
        return wish.author_name
          .split(' ')
          .map(word => word[0])
          .join(' ');
      default:
        return wish.author_name;
    }
  };

  useEffect(() => {
    const filtered = wishes.filter(wish => {
      const searchTermLower = searchTerm.toLowerCase();
      const contentMatch = wish.content.toLowerCase().includes(searchTermLower);
      
      // Special handling for name search
      if (wish.display_name_type === 'anonymous') {
        // Only match content for anonymous wishes
        return contentMatch;
      }

      const searchableName = getSearchableName(wish);
      const nameMatch = searchableName.toLowerCase().includes(searchTermLower);

      return contentMatch || nameMatch;
    });
    
    setFilteredWishes(filtered);
  }, [searchTerm, wishes]);

  const handleLogout = async () => {
    localStorage.removeItem('admin');
    setIsAdmin(false);
    navigate('/');
  };

  const handleMusicClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowMusicNotice(true);
    setTimeout(() => setShowMusicNotice(false), 3000); // Hide after 3 seconds
  };

  const menuItems = [
    {
      icon: <Compass className="text-purple-400" size={24} />,
      title: "Might Interest You 🤔",
      description: "Discover what something might interest you",
      path: "/interests",
      bgImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=60"
    },
    {
      icon: <BookOpen className="text-blue-400" size={24} />,
      title: "Storiess",
      description: "A glimpse into my journey and experiences",
      path: "/story",
      bgImage: "https://images.unsplash.com/photo-1518818419601-72c8673f5852?w=1200&auto=format&fit=crop&q=60"
    },
    {
      icon: <Trophy className="text-yellow-400" size={24} />,
      title: "Challenges?",
      description: "Challenge to learn, grow, and have fun",
      path: "/challenges",
      bgImage: "https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=1200&auto=format&fit=crop&q=60"
    }
  ];

  return (
    <>
      {/* Profile Section */}
      <section className="mb-12">
        <div className="relative">
          <img
            src="https://scontent.fcgk43-1.fna.fbcdn.net/v/t39.30808-6/484226844_9326809544069803_3420606101682940855_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeEdXsTKLoN0BSpxTxvSB_Oth6lcZjzihw-HqVxmPOKHD0ipflhs_7TYxpYYjGQ5LE8y9P0gAxrKGKRqoGkVkaBJ&_nc_ohc=YCH_gu4tgkYQ7kNvgGVdOEe&_nc_oc=AdhddYScWnWoQr0cCd5Ho_fE1oyOhkpuhqLnvpRl23uMRZvUIa_uxfqLkuDrPpzjzPU&_nc_zt=23&_nc_ht=scontent.fcgk43-1.fna&_nc_gid=53ht8tII7VUFzelVexiw-g&oh=00_AYETZVaJicxyGbwrhjPDaD5h98KX0tYc-r2InO7TlqCVAQ&oe=67DD1C76"
            alt="Cover"
            className="w-full h-48 object-cover rounded-xl"
          />
          <div className="absolute left-1/2 -translate-x-1/2 -bottom-16">
            <img
              src="https://scontent.fkno9-3.fna.fbcdn.net/v/t1.6435-9/58373586_2132812703469559_8783387778801991680_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEe6f-VXeL_WdiKLTC_gRwY8dBxxCHv0Xvx0HHEIe_RezoS40luqaGEQpe7icEexV-Bd-5CdxWvNgIu-K_XZ93C&_nc_ohc=laWi0D8NsksQ7kNvgGksx29&_nc_oc=AdgRXaSc4lr19RtJpeSagM_Kj0LcktNwycDcfEGBdUmIHJLKqFEJwHtNWaQIMwvb3MY&_nc_zt=23&_nc_ht=scontent.fkno9-3.fna&_nc_gid=A3RiHf-aE0xYtgfm23QgFtZ&oh=00_AYBO8HIWyhJ7nXpINzfTZO6MwXWPRypB7iL96PX5nTud7w&oe=67E98618"
              alt="Profile"
              className="w-32 h-32 rounded-full border-4 border-black"
            />
          </div>
        </div>
      </section>

      {/* Bio Section */}
      <section className="mt-20 mb-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Shanto Moyrano</h2>
        <p className="text-xl text-gray-400 mb-6">Business Analayst | AI Enthusiast</p>
        <p className="text-gray-300 max-w-2xl mx-auto mb-8">
          Passionate to do something.
        </p>
        
        <div className="flex justify-center gap-6 mb-12">
          <a href="https://x.com/Zhanto_Moyzrano" className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors">
            <X size={24} />
            <span></span>
          </a>
          <a href="https://id.linkedin.com/in/shanto-moyrano-830a5b17a" className="flex items-center gap-2 text-gray-400 hover:text-gray-300 transition-colors">
            <Linkedin size={24} />
            <span></span>
          </a>
          <button
            onClick={handleMusicClick}
            className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors"
          >
            <Music size={24} />
            <span></span>
          </button>
        </div>
      </section>

      {/* Menu Section */}
      <section className="max-w-4xl mx-auto mb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className="group relative bg-gray-900 rounded-xl p-6 hover:bg-gray-800/80 transition-all transform hover:scale-[1.02] cursor-pointer overflow-hidden h-64"
            >
              <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity">
                <img src={item.bgImage} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-gray-900/90 to-gray-900/50" />
              <div className="relative flex flex-col items-center text-center h-full justify-center">
                <div className="mb-4 transform group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2 group-hover:text-blue-400 transition-colors">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Make a Wish Button */}
      <section className="max-w-4xl mx-auto mb-12 text-center">
        <button
          onClick={() => setShowWishForm(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3 rounded-full hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
        >
          <Sparkles className="text-yellow-300" size={24} />
          <span className="text-lg font-semibold">Make a Wish</span>
        </button>
      </section>

      {/* Wishes Section */}
      <section className="max-w-4xl mx-auto mb-12">
        <h2 className="text-2xl font-bold mb-8 text-center">Recent Wishes</h2>
        
        {/* Search Wishes - Moved under the title */}
        <div className="relative mb-8 px-4">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search wishes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-900 rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        <div className="relative min-h-[600px] px-4">
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 absolute inset-0">
            {filteredWishes.map((wish, index) => (
              <div
                key={wish.id}
                className="bubble-float"
                style={{
                  animationDelay: `${index * 0.3}s`,
                  left: `${Math.random() * 60 + 20}%`,
                  top: `${Math.random() * 60 + 20}%`,
                  animationPlayState: showWishForm ? 'paused' : 'running'
                }}
              >
                <WishBubble
                  id={wish.id}
                  content={wish.content}
                  authorName={wish.author_name}
                  displayType={wish.display_name_type}
                  timestamp={wish.created_at}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {showWishForm && (
        <WishForm
          onClose={() => setShowWishForm(false)}
          onWishCreated={fetchWishes}
        />
      )}

      {showMusicNotice && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-fadeIn">
          <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/50 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-gray-300 text-sm">🎵 Music profile is under maintenance</p>
          </div>
        </div>
      )}
    </>
  );
}