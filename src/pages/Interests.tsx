import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Lock } from 'lucide-react';

export default function Interests() {
  const admin = localStorage.getItem('admin');

  const interests = [
    {
      title: "Verse for you",
      description: "Generates random Bible verses for inspiration and reflection.",
      isPublic: true,
      link: "https://yourverse.netlify.app/",
      bgImage: "https://images.unsplash.com/photo-1532732883790-3acf4e1c8cae?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    },
    {
      /* Artificial Intelligence  */
      title: "",
      description: "Machine learning, neural networks, and AI applications",
      isPublic: false,
      bgImage: "https://plus.unsplash.com/premium_photo-1696530996752-aace29795dcb?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    },
    {
      /* Open Source */
      title: "",
      description: "Contributing to and maintaining open source projects",
      isPublic: false,
      bgImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80"
    }
  ];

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
        <h2 className="text-3xl font-bold">What Might Interest You</h2>
      </div>
      
      <div className="grid gap-6">
        {interests.map((interest, index) => (
          <div 
            key={index}
            onClick={() => {
              if (interest.isPublic && interest.link) {
                window.open(interest.link, '_blank');
              }
            }}
            className={`
              relative overflow-hidden rounded-xl p-6 h-48
              ${interest.isPublic ? 'cursor-pointer hover:scale-[1.02]' : !admin && 'cursor-default'}
              transform transition-all duration-300
            `}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <img 
                src={interest.bgImage}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className={`absolute inset-0 ${!interest.isPublic && !admin ? 'bg-gray-900/80 backdrop-blur-sm' : 'bg-gray-900/50'}`} />
            </div>

            {/* Content */}
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-semibold">{interest.title}</h3>
                {interest.isPublic && <ExternalLink size={20} className="text-blue-400" />}
              </div>
              <p className="text-gray-300">
                {!interest.isPublic && !admin ? "" : interest.description}
              </p>
            </div>

            {/* Coming Soon Overlay */}
            {!interest.isPublic && !admin && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="text-center">
                  <Lock className="mx-auto mb-2 text-gray-400" size={24} />
                  <p className="text-2xl font-bold text-white/90"></p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}