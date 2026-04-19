import React, { useState } from 'react';
import { api } from '../services/api';
import { Clapperboard, Sparkles } from 'lucide-react';

const VideoCreator = ({ avatars, onVideoCreated }) => {
  const [selectedAvatar, setSelectedAvatar] = useState('');
  const [script, setScript] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-select the first avatar if none is selected and avatars exist
  React.useEffect(() => {
    if (avatars.length > 0 && !selectedAvatar) {
      setSelectedAvatar(avatars[0].id);
    }
  }, [avatars, selectedAvatar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submit clicked. Avatar:", selectedAvatar, "Script:", script);
    if (!selectedAvatar || !script.trim()) {
       console.log("Validation failed: Missing avatar or script");
       return;
    }

    setLoading(true);

    try {
      await api.createVideo({
        avatar_id: selectedAvatar,
        script: script
      });
      alert('Video generation job submitted! Watch the dashboard as it processes.');
      if (onVideoCreated) onVideoCreated();
      setScript('');
      setSelectedAvatar('');
    } catch (err) {
      alert(err.message || 'Error generating video');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ height: '100%' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Clapperboard size={20} /> Generate Video
      </h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem' }}>
        Select a custom avatar and enter your script. Our AI will synthesize a high-quality video for you.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label className="label">Select Avatar</label>
          {avatars.length === 0 ? (
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--text-secondary)' }}>
              Create an avatar first.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {avatars.slice(0, 4).map(avatar => (
                <div 
                  key={avatar.id}
                  onClick={() => setSelectedAvatar(avatar.id)}
                  style={{ 
                    cursor: 'pointer',
                    borderRadius: '8px', 
                    overflow: 'hidden', 
                    border: selectedAvatar === avatar.id ? '2px solid var(--accent-color)' : '2px solid transparent',
                    opacity: selectedAvatar === avatar.id ? 1 : 0.6,
                    transition: 'all 0.2s'
                  }}
                >
                  <img src={avatar.image_url} alt="Avatar" style={{ width: '100%', height: '60px', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="label">Video Script</label>
          <textarea 
            className="input-field" 
            placeholder="Type what you want your avatar to say..." 
            rows="4"
            value={script}
            onChange={(e) => setScript(e.target.value)}
            style={{ resize: 'none' }}
          />
        </div>

        <button 
          type="submit" 
          className="btn-primary" 
          disabled={!selectedAvatar || !script.trim() || loading}
        >
          {loading ? 'Submitting Job...' : <><Sparkles size={18} /> Synthesize Video</>}
        </button>
      </form>
    </div>
  );
};

export default VideoCreator;
