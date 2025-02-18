import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Eye, EyeOff } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin) {
      navigate('/');
    }
  }, [navigate]);

  const handleLogin = async () => {
    try {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .single();

      if (error || !data) {
        setError('Invalid username or password');
        return;
      }

      // Set session as active in the database
      const { error: updateError } = await supabase
        .from('admins')
        .update({ session_active: true })
        .eq('id', data.id);

      if (updateError) {
        setError('Failed to update session. Please try again.');
        console.error('Error updating session:', updateError);
        console.log('Update request:', { session_active: true, id: data.id });
        return;
      }

      // Store admin session (this is a simple example, consider using more secure methods)
      localStorage.setItem('admin', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      if ((err as any).status === 401) {
        setError('Unauthorized. Please check your credentials.');
      } else {
        setError('Failed to login. Please try again.');
      }
      console.error('Error logging in:', err);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <h2 className="text-3xl font-bold mb-6 text-center">Admin Login</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <button
          onClick={handleLogin}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold"
        >
          Login
        </button>
      </div>
    </div>
  );
}
