// src/pages/CompatibilityPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Users, 
  Plus, 
  Star, 
  Sun, 
  Moon, 
  ArrowUp,
  TrendingUp,
  Share2,
  Clock,
  AlertCircle
} from 'lucide-react';
import LoadingSpinner from '@components/UI/LoadingSpinner';
import SocialShare from '@components/Sharing/SocialShare';
import { CompatibilityTemplate } from '@components/Sharing/ShareTemplates';

const CompatibilityPage = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState('');
  const [compatibility, setCompatibility] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfiles();
    loadHistory();
  }, []);

  const loadProfiles = async () => {
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/user/profiles', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfiles(data.profiles);
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoadingProfiles(false);
    }
  };

  const loadHistory = async () => {
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/compatibility/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setHistory(data.compatibilities);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const calculateCompatibility = async () => {
    if (!selectedProfile) return;

    try {
      setLoading(true);
      setError('');

      const token = await user.getIdToken();
      const response = await fetch('/api/compatibility/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          profileId: selectedProfile,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCompatibility(data);
        await loadHistory(); // Refresh history
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Nastala chyba při výpočtu kompatibility');
      }
    } catch (error) {
      setError('Nastala chyba při výpočtu kompatibility');
    } finally {
      setLoading(false);
    }
  };

  const getCompatibilityColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getCompatibilityLabel = (score) => {
    if (score >= 80) return 'Výborná';
    if (score >= 60) return 'Dobrá';
    if (score >= 40) return 'Průměrná';
    return 'Nízká';
  };

  if (loadingProfiles) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" message="Načítám profily..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-4 flex items-center justify-center">
            <Heart className="w-8 h-8 text-pink-500 mr-3" />
            Partnerská kompatibilita
          </h1>
          <p className="text-lg text-gray-600">
            Objevte, jak dobře se k sobě hodíte podle hvězd
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Analysis */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Selection */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 text-primary-600 mr-2" />
                Vyberte profil pro porovnání
              </h2>

              {profiles.length > 0 ? (
                <div className="space-y-4">
                  <select
                    value={selectedProfile}
                    onChange={(e) => setSelectedProfile(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Vyberte profil...</option>
                    {profiles.map((profile) => (
                      <option key={profile.id} value={profile.id}>
                        {profile.name} ({profile.relationship === 'partner' ? 'Partner/ka' : 
                         profile.relationship === 'friend' ? 'Přítel/kyně' : 
                         profile.relationship === 'family' ? 'Rodina' : 'Ostatní'})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={calculateCompatibility}
                    disabled={!selectedProfile || loading}
                    className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-pink-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <LoadingSpinner size="small" />
                    ) : (
                      <>
                        <TrendingUp className="w-5 h-5" />
                        <span>Vypočítat kompatibilitu</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Zatím nemáte žádné profily
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Pro výpočet kompatibility nejprve přidejte profil partnera nebo přítele
                  </p>
                  <Link
                    to="/profile?action=add"
                    className="inline-flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Přidat profil</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Compatibility Results */}
            {compatibility && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Výsledky kompatibility
                  </h2>
                  <SocialShare 
                    filename="partnerska-kompatibilita"
                    title="Naše partnerská kompatibilita z AstroAI"
                  >
                    <CompatibilityTemplate 
                      compatibility={compatibility.compatibility}
                      userName={compatibility.user.name}
                      partnerName={compatibility.partner.name}
                    />
                  </SocialShare>
                </div>

                {/* Overall Score */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-pink-100 to-red-100 mb-4">
                    <span className="text-3xl font-bold text-gray-900">
                      {compatibility.compatibility.scores.overall}%
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {getCompatibilityLabel(compatibility.compatibility.scores.overall)} kompatibilita
                  </h3>
                  <p className="text-gray-600">
                    {compatibility.compatibility.description}
                  </p>
                </div>

                {/* Detailed Scores */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-4 bg-yellow-50 rounded-xl">
                    <Sun className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 mb-1">Slunce</h4>
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getCompatibilityColor(compatibility.compatibility.scores.sun)}`}>
                      {compatibility.compatibility.scores.sun}%
                    </div>
                    <p className="text-xs text-gray-600 mt-2">Základní povaha</p>
                  </div>

                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <Moon className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 mb-1">Měsíc</h4>
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getCompatibilityColor(compatibility.compatibility.scores.moon)}`}>
                      {compatibility.compatibility.scores.moon}%
                    </div>
                    <p className="text-xs text-gray-600 mt-2">Emoční stránka</p>
                  </div>

                  <div className="text-center p-4 bg-purple-50 rounded-xl">
                    <ArrowUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 mb-1">Ascendent</h4>
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getCompatibilityColor(compatibility.compatibility.scores.ascendant)}`}>
                      {compatibility.compatibility.scores.ascendant}%
                    </div>
                    <p className="text-xs text-gray-600 mt-2">První dojem</p>
                  </div>
                </div>

                {/* Horoscope Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* User */}
                  <div className="bg-primary-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 text-center">
                      {compatibility.user.name}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <Sun className="w-4 h-4 text-yellow-500 mr-2" />
                          Slunce:
                        </span>
                        <span className="font-medium">{compatibility.user.horoscope.sun.sign}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <Moon className="w-4 h-4 text-blue-500 mr-2" />
                          Měsíc:
                        </span>
                        <span className="font-medium">{compatibility.user.horoscope.moon.sign}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <ArrowUp className="w-4 h-4 text-purple-500 mr-2" />
                          Ascendent:
                        </span>
                        <span className="font-medium">{compatibility.user.horoscope.ascendant.sign}</span>
                      </div>
                    </div>
                  </div>

                  {/* Partner */}
                  <div className="bg-pink-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 text-center">
                      {compatibility.partner.name}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <Sun className="w-4 h-4 text-yellow-500 mr-2" />
                          Slunce:
                        </span>
                        <span className="font-medium">{compatibility.partner.horoscope.sun.sign}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <Moon className="w-4 h-4 text-blue-500 mr-2" />
                          Měsíc:
                        </span>
                        <span className="font-medium">{compatibility.partner.horoscope.moon.sign}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center">
                          <ArrowUp className="w-4 h-4 text-purple-500 mr-2" />
                          Ascendent:
                        </span>
                        <span className="font-medium">{compatibility.partner.horoscope.ascendant.sign}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Analysis */}
                {compatibility.comparison && (
                  <div className="mt-8 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Podrobná analýza</h3>
                    
                    {Object.entries(compatibility.comparison).map(([key, analysis]) => {
                      if (key === 'elements') return null; // Skip elements for now
                      
                      const icons = {
                        sun: Sun,
                        moon: Moon,
                        ascendant: ArrowUp
                      };
                      
                      const Icon = icons[key];
                      
                      return (
                        <div key={key} className="p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                            {Icon && <Icon className="w-4 h-4 mr-2" />}
                            {key === 'sun' ? 'Slunce' : key === 'moon' ? 'Měsíc' : 'Ascendent'}
                          </h4>
                          <p className="text-sm text-gray-700">{analysis.description}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Tips */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Star className="w-5 h-5 text-primary-600 mr-2" />
                Tipy pro kompatibilitu
              </h3>
              
              <div className="space-y-3 text-sm text-gray-700">
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="font-medium mb-1">💫 Stejné elementy</p>
                  <p>Stejné elementy znamenají snadné porozumění</p>
                </div>
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="font-medium mb-1">🔥 Oheň + Vzduch</p>
                  <p>Vzrušující a energická kombinace</p>
                </div>
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="font-medium mb-1">🌍 Země + Voda</p>
                  <p>Stabilní a harmonické partnerství</p>
                </div>
              </div>
            </div>

            {/* History */}
            {history.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Clock className="w-5 h-5 text-primary-600 mr-2" />
                  Historie ({history.length})
                </h3>
                
                <div className="space-y-3">
                  {history.slice(0, 5).map((item, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-medium text-gray-900 text-sm">
                        {item.profileName}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-600">
                          {new Date(item.createdAt).toLocaleDateString('cs-CZ')}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getCompatibilityColor(item.compatibility.overall)}`}>
                          {item.compatibility.overall}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompatibilityPage;