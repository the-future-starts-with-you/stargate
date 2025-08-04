// src/pages/DashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Star, 
  Heart, 
  Bot, 
  Plus, 
  Sun, 
  Moon, 
  ArrowUp,
  Sparkles,
  Clock
} from 'lucide-react';
import LoadingSpinner from '@components/UI/LoadingSpinner';
import SocialShare from '@components/Sharing/SocialShare';
import { BigThreeTemplate } from '@components/Sharing/ShareTemplates';

const DashboardPage = () => {
  const { user, userProfile } = useAuth();
  const [horoscope, setHoroscope] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentQueries, setRecentQueries] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load personal horoscope
      if (userProfile?.birthData) {
        const horoscopeResponse = await fetch('/api/horoscope/personal', {
          headers: {
            'Authorization': `Bearer ${await user.getIdToken()}`,
          },
        });
        
        if (horoscopeResponse.ok) {
          const horoscopeData = await horoscopeResponse.json();
          setHoroscope(horoscopeData);
        }
      }

      // Load recent AI queries
      const queriesResponse = await fetch('/api/ai-astrologer/recent', {
        headers: {
          'Authorization': `Bearer ${await user.getIdToken()}`,
        },
      });
      
      if (queriesResponse.ok) {
        const queriesData = await queriesResponse.json();
        setRecentQueries(queriesData.queries || []);
      }
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Partnerská kompatibilita',
      description: 'Porovnejte horoskopy s partnerem',
      icon: Heart,
      href: '/compatibility',
      color: 'from-pink-500 to-red-500',
    },
    {
      title: 'AI Astrolog',
      description: 'Zeptejte se na otázky o životě',
      icon: Bot,
      href: '/ai-astrologer',
      color: 'from-purple-500 to-indigo-500',
    },
    {
      title: 'Přidat profil',
      description: 'Uložte údaje partnera nebo přítele',
      icon: Plus,
      href: '/profile?action=add',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" message="Načítám váš dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-display font-bold text-gray-900 mb-4">
            Vítejte zpět, {user?.displayName?.split(' ')[0]}! ✨
          </h1>
          <p className="text-lg text-gray-600">
            Podívejte se, co vám hvězdy připravily
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Horoscope */}
            {horoscope ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-gray-900 flex items-center">
                    <Star className="w-6 h-6 text-primary-600 mr-2" />
                    Vaše Velká trojka
                  </h2>
                  <SocialShare 
                    filename="moje-velka-trojka"
                    title="Moje Velká trojka z AstroAI"
                  >
                    <BigThreeTemplate 
                      horoscope={horoscope} 
                      userName={user?.displayName?.split(' ')[0]} 
                    />
                  </SocialShare>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Sun Sign */}
                  <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sun className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Slunce</h3>
                    <p className="text-2xl font-bold text-gray-900 mb-2">
                      {horoscope.sun?.sign || 'Načítám...'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {horoscope.sun?.element || 'Váš hlavní znak'}
                    </p>
                  </div>

                  {/* Moon Sign */}
                  <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Moon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Měsíc</h3>
                    <p className="text-2xl font-bold text-gray-900 mb-2">
                      {horoscope.moon?.sign || 'Načítám...'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {horoscope.moon?.element || 'Vaše emoce'}
                    </p>
                  </div>

                  {/* Ascendant */}
                  <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ArrowUp className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Ascendent</h3>
                    <p className="text-2xl font-bold text-gray-900 mb-2">
                      {horoscope.ascendant?.sign || 'Načítám...'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {horoscope.ascendant?.element || 'Jak vás vidí ostatní'}
                    </p>
                  </div>
                </div>

                {horoscope.description && (
                  <div className="mt-6 p-4 bg-primary-50 rounded-lg">
                    <p className="text-gray-700 leading-relaxed">
                      {horoscope.description}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              // No birth data yet
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-8 text-center">
                <Sparkles className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Připravte se na svůj horoskop!
                </h3>
                <p className="text-gray-600 mb-6">
                  Pro zobrazení personalizovaného horoskopu potřebujeme vaše porodní údaje.
                </p>
                <Link
                  to="/profile"
                  className="inline-flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Zadat porodní údaje</span>
                </Link>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={index}
                    to={action.href}
                    className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6 hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                  >
                    <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center mb-4 group-hover:animate-pulse`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {action.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent AI Queries */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 text-primary-600 mr-2" />
                Nedávné dotazy
              </h3>
              
              {recentQueries.length > 0 ? (
                <div className="space-y-3">
                  {recentQueries.slice(0, 3).map((query, index) => (
                    <div key={index} className="p-3 bg-primary-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        {query.question}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(query.createdAt).toLocaleDateString('cs-CZ')}
                      </p>
                    </div>
                  ))}
                  <Link
                    to="/ai-astrologer"
                    className="block text-center text-sm text-primary-600 hover:text-primary-700 font-medium mt-3"
                  >
                    Zobrazit všechny dotazy →
                  </Link>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Bot className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Zatím jste se AI astrologa na nic nezeptali
                  </p>
                  <Link
                    to="/ai-astrologer"
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Položit první otázku →
                  </Link>
                </div>
              )}
            </div>

            {/* Daily Tip */}
            <div className="bg-gradient-to-br from-cosmic-50 to-primary-50 rounded-2xl border border-primary-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Sparkles className="w-5 h-5 text-primary-600 mr-2" />
                Tip dne
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                Dnes je skvělý den na to, abyste se zaměřili na své vnitřní já. 
                Mercury ve vašem znamení vám pomůže lépe komunikovat se svými blízkými.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;