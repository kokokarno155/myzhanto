import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Twitter, Github, Music, BookOpen, Trophy, Compass, Sparkles, Search } from 'lucide-react';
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
  const navigate = useNavigate();

  const fetchWishes = async () => {
    const { data } = await supabase
      .from('wishes')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) {
      setWishes(data);
      setFilteredWishes(data);
    }
  };

  useEffect(() => {
    fetchWishes();
    const admin = localStorage.getItem('admin');
    if (admin) {
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    const filtered = wishes.filter(wish => 
      wish.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wish.author_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredWishes(filtered);
  }, [searchTerm, wishes]);

  const handleLogout = async () => {
    localStorage.removeItem('admin');
    setIsAdmin(false);
    navigate('/');
  };

  const menuItems = [
    {
      icon: <Compass className="text-purple-400" size={24} />,
      title: "Might Interest You",
      description: "Discover what something might interest you",
      path: "/interests",
      bgImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=60"
    },
    {
      icon: <BookOpen className="text-blue-400" size={24} />,
      title: "Storieesss",
      description: "A glimpse into my journey and experiences",
      path: "/story",
      bgImage: "https://images.unsplash.com/photo-1518818419601-72c8673f5852?w=1200&auto=format&fit=crop&q=60"
    },
    {
      icon: <Trophy className="text-yellow-400" size={24} />,
      title: "Challenges",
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
            src="https://scontent.cdninstagram.com/v/t51.2885-15/73177685_597617647647901_8519448215825651450_n.jpg?stp=c288.0.864.864a_dst-jpg_e35_s640x640_tt6&_nc_cat=100&ccb=1-7&_nc_sid=18de74&_nc_ohc=1lff1uyARNQQ7kNvgEGfUsF&_nc_oc=AdhSNWbuZsF_efM3un3ZbM4IWjulPEk3oA3whh9g8LCQOjyrLYB4wlOa-5-riH_w0k8&_nc_zt=23&_nc_ht=scontent.cdninstagram.com&oh=00_AYCoD7IsW990F12f6qdXdt9Mc47WewxJZE-oTUdbeNiEwQ&oe=67CE281A"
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
          <a href="#" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors">
            <Twitter size={24} />
            <span>@zhanto_moyzrano</span>
          </a>
          <a href="#" className="flex items-center gap-2 text-gray-400 hover:text-gray-300 transition-colors">
            <Github size={24} />
            <span>github/zhanto</span>
          </a>
          <a href="#" className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors">
            <Music size={24} />
            <span>Spotify</span>
          </a>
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
    </>
  );
}
