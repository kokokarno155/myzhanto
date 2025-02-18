import React from 'react';
import { Link } from 'react-router-dom';

export default function Interests() {
  const admin = localStorage.getItem('admin');
  if (!admin) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-3xl font-bold">Coming Soon</h2>
        <p>The page is under construction.</p>
        <Link
          to="/"
          className="inline-block mt-8 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  const interests = [
    {
      title: "Web Development",
      description: "Modern frameworks, best practices, and innovative solutions"
    },
    {
      title: "Artificial Intelligence",
      description: "Machine learning, neural networks, and AI applications"
    },
    {
      title: "Open Source",
      description: "Contributing to and maintaining open source projects"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
      >
        <span>&larr; Back to Home</span>
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <h2 className="text-3xl font-bold">What Might Interest You</h2>
      </div>
      
      <div className="grid gap-6">
        {interests.map((interest, index) => (
          <div 
            key={index} 
            className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800/80 transition-all transform hover:scale-[1.02] cursor-pointer"
          >
            <h3 className="text-xl font-semibold mb-3">{interest.title}</h3>
            <p className="text-gray-400">{interest.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}