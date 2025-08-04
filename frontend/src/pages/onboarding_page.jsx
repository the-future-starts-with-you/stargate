// src/pages/OnboardingPage.jsx
import React, { useState } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Clock, Calendar, ArrowRight, AlertCircle } from 'lucide-react';
import LoadingSpinner from '@components/UI/LoadingSpinner';

const OnboardingPage = () => {
  const { user, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    location: {
      name: '',
      lat: null,
      lng: null,
      timezone: '',
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Mock Google Places API call (replace with real implementation)
  const searchPlaces = async (query) => {
    if (query.length < 3) {
      setLocationSuggestions([]);
      return;
    }

    setLoadingSuggestions(true);
    
    // Mock data - replace with real Google Places API call
    const mockSuggestions = [
      {
        description: 'Praha, Česká republika',
        place_id: 'ChIJi3lwCZyUC0cRkEAWZg5dQII',
        structured_formatting: {
          main_text: 'Praha',
          secondary_text: 'Česká republika'
        },
        geometry: {
          location: { lat: 50.0755, lng: 14.4378 }
        },
        timezone: 'Europe/Prague'
      },
      {
        description: 'Brno, Česká republika',
        place_id: 'ChIJ8fA1bTmRBkcRZOCCl20u4wU',
        structured_formatting: {
          main_text: 'Brno',
          secondary_text: 'Česká republika'
        },
        geometry: {
          location: { lat: 49.1951, lng: 16.6068 }
        },
        timezone: 'Europe/Prague'
      }
    ].filter(place => 
      place.description.toLowerCase().includes(query.toLowerCase())
    );

    setTimeout(() => {
      setLocationSuggestions(mockSuggestions);
      setLoadingSuggestions(false);
    }, 300);
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      location: { ...prev.location, name: value }
    }));
    searchPlaces(value);
  };

  const selectLocation = (place) => {
    setFormData(prev => ({
      ...prev,
      location: {
        name: place.description,
        lat: place.geometry.location.lat,
        lng: place.geometry.location.lng,
        timezone: place.timezone,
      }
    }));
    setLocationSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.date || !formData.time || !formData.location.name) {
      setError('Prosím vyplňte všechna pole');
      return;
    }

    if (!formData.location.lat || !formData.location.lng) {
      setError('Prosím vyberte místo ze seznamu návrhů');
      return;
    }

    try {
      setLoading(true);

      const birthData = {
        date: formData.date,
        time: formData.time,
        location: formData.location,
      };

      await updateUserProfile({
        birthData,
        hasCompletedOnboarding: true,
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving birth data:', error);
      setError('Nastala chyba při ukládání údajů. Zkuste to prosím znovu.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <LoadingSpinner message="Ověřuji přihlášení..." />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-cosmic rounded-full flex items-center justify-center animate-float">
              <Star className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
            Vítejte, {user.displayName?.split(' ')[0]}! 👋
          </h2>
          
          <p className="text-gray-600">
            Pro vytvoření vašeho personalizovaného horoskopu potřebujeme několik údajů o vašem narození
          </p>
        </div>

        {/* Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Datum narození
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              />
            </div>

            {/* Time of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Čas narození
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                💡 Pokud přesný čas neznáte, zkuste 12:00
              </p>
            </div>

            {/* Place of Birth */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Místo narození
              </label>
              <input
                type="text"
                value={formData.location.name}
                onChange={handleLocationChange}
                placeholder="Začněte psát název města..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              />
              
              {/* Location Suggestions */}
              {locationSuggestions.length > 0 && (
                <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                  {locationSuggestions.map((place, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectLocation(place)}
                      className="w-full px-4 py-3 text-left hover:bg-primary-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">
                        {place.structured_formatting.main_text}
                      </div>
                      <div className="text-sm text-gray-500">
                        {place.structured_formatting.secondary_text}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              {loadingSuggestions && (
                <div className="absolute right-3 top-11 transform -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-cosmic text-white px-6 py-4 rounded-lg font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
            >
              {loading ? (
                <LoadingSpinner size="small" message="" />
              ) : (
                <>
                  <span>Vytvořit můj horoskop</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Privacy Note */}
          <div className="mt-6 p-4 bg-primary-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center">
              🔒 Vaše porodní údaje jsou bezpečně uloženy a používány pouze pro výpočet horoskopu. 
              Nikdy je nesdílíme s třetími stranami.
            </p>
          </div>
        </div>

        {/* Why We Need This */}
        <div className="bg-gradient-to-r from-primary-50 to-cosmic-50 rounded-2xl p-6 border border-primary-100">
          <h3 className="font-semibold text-gray-900 mb-3">
            ✨ Proč potřebujeme tyto údaje?
          </h3>
          
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-primary-400 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Datum:</strong> Určuje pozici Slunce a vaše znamení</span>
            </li>
            <li className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-cosmic-400 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Čas:</strong> Potřebný pro výpočet ascendentu a domů</span>
            </li>
            <li className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-primary-400 rounded-full mt-2 flex-shrink-0"></div>
              <span><strong>Místo:</strong> Geografické souřadnice pro přesné pozice planet</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;