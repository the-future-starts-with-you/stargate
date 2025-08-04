// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { 
  User, 
  Calendar, 
  Clock, 
  MapPin, 
  Plus, 
  Edit3, 
  Trash2, 
  Save,
  X,
  AlertCircle,
  Users
} from 'lucide-react';
import LoadingSpinner from '@components/UI/LoadingSpinner';

const ProfilePage = () => {
  const { user, userProfile, updateUserProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [mainProfileForm, setMainProfileForm] = useState({
    displayName: '',
    birthData: {
      date: '',
      time: '',
      location: { name: '', lat: null, lng: null, timezone: '' }
    }
  });

  const [newProfileForm, setNewProfileForm] = useState({
    name: '',
    relationship: 'partner',
    birthData: {
      date: '',
      time: '',
      location: { name: '', lat: null, lng: null, timezone: '' }
    }
  });

  useEffect(() => {
    loadProfiles();
    
    // Auto-open add profile modal if requested
    if (searchParams.get('action') === 'add') {
      setShowAddProfile(true);
    }

    // Initialize main profile form
    if (userProfile) {
      setMainProfileForm({
        displayName: userProfile.displayName || '',
        birthData: userProfile.birthData || {
          date: '',
          time: '',
          location: { name: '', lat: null, lng: null, timezone: '' }
        }
      });
    }
  }, [userProfile, searchParams]);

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
    }
  };

  const updateMainProfile = async () => {
    try {
      setLoading(true);
      setError('');

      await updateUserProfile({
        displayName: mainProfileForm.displayName,
        birthData: mainProfileForm.birthData.date ? mainProfileForm.birthData : null,
      });

      setSuccess('Profil byl úspěšně aktualizován');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Nastala chyba při aktualizaci profilu');
    } finally {
      setLoading(false);
    }
  };

  const addNewProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const token = await user.getIdToken();
      const response = await fetch('/api/user/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newProfileForm),
      });

      if (response.ok) {
        await loadProfiles();
        setShowAddProfile(false);
        setNewProfileForm({
          name: '',
          relationship: 'partner',
          birthData: {
            date: '',
            time: '',
            location: { name: '', lat: null, lng: null, timezone: '' }
          }
        });
        setSuccess('Profil byl úspěšně přidán');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Nastala chyba při přidávání profilu');
      }
    } catch (error) {
      setError('Nastala chyba při přidávání profilu');
    } finally {
      setLoading(false);
    }
  };

  const deleteProfile = async (profileId) => {
    if (!window.confirm('Opravdu chcete smazat tento profil?')) {
      return;
    }

    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/user/profiles/${profileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await loadProfiles();
        setSuccess('Profil byl smazán');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError('Nastala chyba při mazání profilu');
    }
  };

  const relationshipLabels = {
    partner: 'Partner/ka',
    friend: 'Přítel/kyně',
    family: 'Rodina',
    other: 'Ostatní'
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-4">
            Správa profilu
          </h1>
          <p className="text-lg text-gray-600">
            Spravujte své údaje a profily svých blízkých
          </p>
        </div>

        {/* Success/Error Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2 text-green-700">
            <Save className="w-5 h-5 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Main Profile */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <User className="w-5 h-5 text-primary-600 mr-2" />
              Můj profil
            </h2>

            <div className="space-y-4">
              {/* Display Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zobrazované jméno
                </label>
                <input
                  type="text"
                  value={mainProfileForm.displayName}
                  onChange={(e) => setMainProfileForm(prev => ({
                    ...prev,
                    displayName: e.target.value
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Birth Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Datum narození
                </label>
                <input
                  type="date"
                  value={mainProfileForm.birthData.date}
                  onChange={(e) => setMainProfileForm(prev => ({
                    ...prev,
                    birthData: { ...prev.birthData, date: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Birth Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Čas narození
                </label>
                <input
                  type="time"
                  value={mainProfileForm.birthData.time}
                  onChange={(e) => setMainProfileForm(prev => ({
                    ...prev,
                    birthData: { ...prev.birthData, time: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Birth Place */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Místo narození
                </label>
                <input
                  type="text"
                  value={mainProfileForm.birthData.location.name}
                  onChange={(e) => setMainProfileForm(prev => ({
                    ...prev,
                    birthData: { 
                      ...prev.birthData, 
                      location: { ...prev.birthData.location, name: e.target.value }
                    }
                  }))}
                  placeholder="Zadejte město narození"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={updateMainProfile}
                disabled={loading}
                className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <LoadingSpinner size="small" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Uložit změny</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Saved Profiles */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <Users className="w-5 h-5 text-primary-600 mr-2" />
                Uložené profily ({profiles.length})
              </h2>
              <button
                onClick={() => setShowAddProfile(true)}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Přidat</span>
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {profiles.length > 0 ? (
                profiles.map((profile) => (
                  <div key={profile.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{profile.name}</h3>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setEditingProfile(profile)}
                          className="text-gray-400 hover:text-primary-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProfile(profile.id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="flex items-center">
                        <span className="font-medium mr-2">Vztah:</span>
                        {relationshipLabels[profile.relationship]}
                      </p>
                      <p className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(profile.birthData.date).toLocaleDateString('cs-CZ')}
                      </p>
                      <p className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {profile.birthData.time}
                      </p>
                      <p className="flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {profile.birthData.location.name}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">
                    Zatím jste nepřidali žádné profily
                  </p>
                  <button
                    onClick={() => setShowAddProfile(true)}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Přidat první profil →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Add Profile Modal */}
        {showAddProfile && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Přidat nový profil
                  </h3>
                  <button
                    onClick={() => setShowAddProfile(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jméno
                    </label>
                    <input
                      type="text"
                      value={newProfileForm.name}
                      onChange={(e) => setNewProfileForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Zadejte jméno"
                    />
                  </div>

                  {/* Relationship */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vztah
                    </label>
                    <select
                      value={newProfileForm.relationship}
                      onChange={(e) => setNewProfileForm(prev => ({ ...prev, relationship: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {Object.entries(relationshipLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Birth Data */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Datum narození
                    </label>
                    <input
                      type="date"
                      value={newProfileForm.birthData.date}
                      onChange={(e) => setNewProfileForm(prev => ({
                        ...prev,
                        birthData: { ...prev.birthData, date: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Čas narození
                    </label>
                    <input
                      type="time"
                      value={newProfileForm.birthData.time}
                      onChange={(e) => setNewProfileForm(prev => ({
                        ...prev,
                        birthData: { ...prev.birthData, time: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Místo narození
                    </label>
                    <input
                      type="text"
                      value={newProfileForm.birthData.location.name}
                      onChange={(e) => setNewProfileForm(prev => ({
                        ...prev,
                        birthData: { 
                          ...prev.birthData, 
                          location: { ...prev.birthData.location, name: e.target.value }
                        }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Zadejte město narození"
                    />
                  </div>
                </div>

                <div className="flex space-x-4 mt-6">
                  <button
                    onClick={() => setShowAddProfile(false)}
                    className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Zrušit
                  </button>
                  <button
                    onClick={addNewProfile}
                    disabled={loading || !newProfileForm.name}
                    className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <LoadingSpinner size="small" />
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Uložit</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;