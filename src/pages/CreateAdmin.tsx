import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import bcrypt from 'bcryptjs';

export default function CreateAdmin() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCreateAdmin = async () => {
    try {
      setError('');
      setSuccess('');

      if (!username || !email || !password) {
        setError('All fields are required');
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const { error: insertError } = await supabase.from('admins').insert({
        username,
        email,
        password: hashedPassword
      });

      if (insertError) throw insertError;

      setSuccess('Admin created successfully');
    } catch (err) {
      setError('Failed to create admin. Please try again.');
      console.error('Error creating admin:', err);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f6faff] dark:bg-[#181825] px-4 transition-colors">
      <div className="w-full max-w-md bg-white/90 dark:bg-[#232634]/90 backdrop-blur-md rounded-2xl shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-center text-[#232634] dark:text-white">Create Admin</h2>
        {error && <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>}
        {success && <p className="text-green-600 dark:text-green-400 mb-4">{success}</p>}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-gray-100 dark:bg-gray-800 text-[#232634] dark:text-white placeholder:text-gray-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-gray-100 dark:bg-gray-800 text-[#232634] dark:text-white placeholder:text-gray-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-100 dark:bg-gray-800 text-[#232634] dark:text-white placeholder:text-gray-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <button
            onClick={handleCreateAdmin}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold"
          >
            Create Admin
          </button>
        </div>
      </div>
    </div>
  );
}
