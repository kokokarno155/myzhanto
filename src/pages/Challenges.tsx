import React from 'react';
import { Trophy, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Challenges() {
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

  const challenges = [
    {
      title: "100 Days of Code",
      description: "Join me in coding every day for 100 days",
      difficulty: "Beginner",
      participants: 156
    },
    {
      title: "Full Stack Project",
      description: "Build a complete web application from scratch",
      difficulty: "Intermediate",
      participants: 89
    },
    {
      title: "Algorithm Marathon",
      description: "Solve one algorithmic problem every day",
      difficulty: "Advanced",
      participants: 45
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
        <Trophy className="text-yellow-400" size={32} />
        <h2 className="text-3xl font-bold">Challenges</h2>
      </div>
      
      <div className="grid gap-6">
        {challenges.map((challenge, index) => (
          <div key={index} className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800/80 transition-all transform hover:scale-[1.02]">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">{challenge.title}</h3>
              <span className="px-3 py-1 bg-gray-800 rounded-full text-sm">
                {challenge.difficulty}
              </span>
            </div>
            <p className="text-gray-400 mb-4">{challenge.description}</p>
            <div className="text-sm text-gray-500">
              {challenge.participants} participants
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}