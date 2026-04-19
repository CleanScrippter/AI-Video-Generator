import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AvatarCreator from '../components/AvatarCreator';
import VideoCreator from '../components/VideoCreator';
import { LogOut, User, Video, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [avatars, setAvatars] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [avatarsData, videosData] = await Promise.all([
        api.getAvatars(),
        api.getVideos()
      ]);
      setAvatars(avatarsData);
      setVideos(videosData);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Poll for status updates if any video is processing
  useEffect(() => {
    const hasProcessing = videos.some(v => v.status === 'processing');
    if (!hasProcessing) return;

    const interval = setInterval(async () => {
      try {
        const videosData = await api.getVideos();
        setVideos(videosData);
      } catch (err) {
        console.error('Polling failed', err);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [videos]);

  const handleAvatarCreated = (newAvatar) => {
    setAvatars([newAvatar, ...avatars]);
  };

  const handleVideoCreated = () => {
    fetchData(); // Refresh to show new video job
  };

  return (
    <div className="container" style={{ padding: '40px 24px', animation: 'fadeIn 0.5s ease' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1>Welcome, {user?.name || 'Creator'}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome to your AI Video Studio</p>
        </div>
        <button onClick={logout} className="btn-secondary">
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div className="grid-cols-2" style={{ marginBottom: '40px' }}>
        <AvatarCreator onAvatarCreated={handleAvatarCreated} />
        <VideoCreator avatars={avatars} onVideoCreated={handleVideoCreated} />
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><User size={20} /> Your Avatars</h3>
          <button onClick={fetchData} className="btn-secondary" style={{ padding: '8px' }}><RefreshCw size={16} /></button>
        </div>
        
        {loading ? (
          <p>Loading avatars...</p>
        ) : avatars.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No avatars yet. Create one above.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '16px' }}>
            {avatars.map(avatar => (
              <div key={avatar.id} style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                <img src={avatar.image_url} alt="Avatar" style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-panel">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}><Video size={20} /> Your Videos</h3>
        
        {loading ? (
          <p>Loading videos...</p>
        ) : videos.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No videos generated yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {videos.map(video => (
              <div key={video.id} className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ marginBottom: '4px' }}>Video Request <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>#{video.id.substring(0,8)}</span></h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {video.script}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontSize: '0.85rem',
                    background: video.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(99, 102, 241, 0.2)',
                    color: video.status === 'completed' ? 'var(--success-color)' : 'var(--accent-color)'
                  }}>
                    {video.status.toUpperCase()}
                  </span>
                  {video.status === 'completed' && video.video_url && (
                    <a href={video.video_url} target="_blank" rel="noreferrer" className="btn-primary" style={{ padding: '8px 16px' }}>
                      Watch
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
