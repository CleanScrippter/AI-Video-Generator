import React, { useState } from 'react';
import { api } from '../services/api';
import { UserPlus, Loader2 } from 'lucide-react';

const AvatarCreator = ({ onAvatarCreated }) => {
  const [description, setDescription] = useState('');
  const [ethnicity, setEthnicity] = useState('Caucasian');
  const [gender, setGender] = useState('Female');
  const [style, setStyle] = useState('Realistic');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);

    try {
      const newAvatar = await api.createAvatar({
        description,
        ethnicity,
        gender,
        style
      });
      if (onAvatarCreated) onAvatarCreated(newAvatar);
      setDescription('');
    } catch (err) {
      alert(err.message || 'Error creating avatar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ height: '100%' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <UserPlus size={20} /> Generate AI Avatar
      </h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem' }}>
        Describe your perfect avatar and our AI will render it instantly in any style.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div>
            <label className="label">Ethnicity</label>
            <select 
              className="input-field" 
              value={ethnicity} 
              onChange={(e) => setEthnicity(e.target.value)}
            >
              <option value="Caucasian">Caucasian</option>
              <option value="Indian">Indian</option>
              <option value="Asian">Asian</option>
              <option value="African">African</option>
              <option value="Hispanic">Hispanic</option>
              <option value="Middle Eastern">Middle Eastern</option>
            </select>
          </div>
          <div>
            <label className="label">Gender</label>
            <select 
              className="input-field" 
              value={gender} 
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label">Art Style</label>
          <select 
            className="input-field" 
            value={style} 
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="Realistic">High-Fidelity Realistic</option>
            <option value="Cartoon">3D Pixar Cartoon</option>
            <option value="Anime">Anime Illustration</option>
            <option value="Lego">Miniature Lego Toy</option>
            <option value="Cyberpunk">Neon Cyberpunk</option>
          </select>
        </div>

        <div>
          <label className="label">Description (Appearance & Clothing)</label>
          <textarea 
            className="input-field" 
            placeholder="e.g. Wearing a blue suit, thick black glasses, green eyes, gentle smile..." 
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ resize: 'none' }}
            required
          />
        </div>

        <button 
          type="submit" 
          className="btn-primary" 
          disabled={!description.trim() || loading}
        >
          {loading ? <><Loader2 size={18} className="animate-spin" /> Rendering Avatar...</> : 'Synthesize Avatar'}
        </button>
      </form>
    </div>
  );
};

export default AvatarCreator;
