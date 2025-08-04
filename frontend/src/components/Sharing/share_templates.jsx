// src/components/Sharing/ShareTemplates.jsx
import React from 'react';
import { Star, Sun, Moon, ArrowUp, Heart } from 'lucide-react';

// Šablona pro Velkou trojku
export const BigThreeTemplate = ({ horoscope, userName }) => {
  return (
    <div className="w-[1080px] h-[1920px] bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col justify-center items-center text-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-4 h-4 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-2 h-2 bg-yellow-300 rounded-full"></div>
        <div className="absolute bottom-40 left-32 w-3 h-3 bg-pink-300 rounded-full"></div>
        <div className="absolute bottom-60 right-20 w-2 h-2 bg-blue-300 rounded-full"></div>
        <div className="absolute top-[30%] left-16 w-1 h-1 bg-white rounded-full"></div>
        <div className="absolute top-[60%] right-24 w-1 h-1 bg-white rounded-full"></div>
      </div>

      {/* Header */}
      <div className="text-center mb-16">
        <div className="flex items-center justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-pink-500 rounded-full flex items-center justify-center">
            <Star className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
          AstroAI
        </h1>
        <p className="text-2xl text-gray-200">
          {userName ? `${userName}'s` : 'Moje'} Velká trojka
        </p>
      </div>

      {/* Big Three */}
      <div className="flex flex-col space-y-12 items-center">
        {/* Sun */}
        <div className="flex items-center space-x-8 bg-white/10 backdrop-blur-md rounded-3xl px-12 py-8 border border-white/20">
          <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <Sun className="w-12 h-12 text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-semibold mb-2">Slunce</h3>
            <p className="text-5xl font-bold text-yellow-300">
              {horoscope?.sun?.sign || 'Beran'}
            </p>
            <p className="text-xl text-gray-300 mt-2">
              {horoscope?.sun?.element || 'Oheň'}
            </p>
          </div>
        </div>

        {/* Moon */}
        <div className="flex items-center space-x-8 bg-white/10 backdrop-blur-md rounded-3xl px-12 py-8 border border-white/20">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
            <Moon className="w-12 h-12 text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-semibold mb-2">Měsíc</h3>
            <p className="text-5xl font-bold text-blue-300">
              {horoscope?.moon?.sign || 'Rak'}
            </p>
            <p className="text-xl text-gray-300 mt-2">
              {horoscope?.moon?.element || 'Voda'}
            </p>
          </div>
        </div>

        {/* Ascendant */}
        <div className="flex items-center space-x-8 bg-white/10 backdrop-blur-md rounded-3xl px-12 py-8 border border-white/20">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
            <ArrowUp className="w-12 h-12 text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-semibold mb-2">Ascendent</h3>
            <p className="text-5xl font-bold text-purple-300">
              {horoscope?.ascendant?.sign || 'Váhy'}
            </p>
            <p className="text-xl text-gray-300 mt-2">
              {horoscope?.ascendant?.element || 'Vzduch'}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-20 text-center">
        <p className="text-gray-300 text-xl mb-2">
          Objevte více na
        </p>
        <p className="text-2xl font-semibold">
          astroai.cz
        </p>
      </div>
    </div>
  );
};

// Šablona pro kompatibilitu
export const CompatibilityTemplate = ({ compatibility, userName, partnerName }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Výborná';
    if (score >= 60) return 'Dobrá';
    if (score >= 40) return 'Průměrná';
    return 'Nízká';
  };

  return (
    <div className="w-[1080px] h-[1920px] bg-gradient-to-br from-pink-900 via-purple-900 to-indigo-900 flex flex-col justify-center items-center text-white relative overflow-hidden">
      {/* Background hearts */}
      <div className="absolute inset-0 opacity-10">
        <Heart className="absolute top-20 left-20 w-8 h-8" />
        <Heart className="absolute top-40 right-32 w-6 h-6" />
        <Heart className="absolute bottom-40 left-32 w-10 h-10" />
        <Heart className="absolute bottom-60 right-20 w-4 h-4" />
        <Heart className="absolute top-[30%] left-16 w-5 h-5" />
        <Heart className="absolute top-[60%] right-24 w-7 h-7" />
      </div>

      {/* Header */}
      <div className="text-center mb-16">
        <div className="flex items-center justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center">
            <Heart className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-pink-300 to-red-300 bg-clip-text text-transparent">
          AstroAI
        </h1>
        <p className="text-2xl text-gray-200">
          Partnerská kompatibilita
        </p>
      </div>

      {/* Names */}
      <div className="flex items-center justify-center space-x-8 mb-12">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl font-bold">
              {userName ? userName.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <p className="text-xl font-semibold">{userName || 'Vy'}</p>
        </div>
        
        <Heart className="w-12 h-12 text-pink-400" />
        
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl font-bold">
              {partnerName ? partnerName.charAt(0).toUpperCase() : 'P'}
            </span>
          </div>
          <p className="text-xl font-semibold">{partnerName || 'Partner'}</p>
        </div>
      </div>

      {/* Overall Score */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-r from-pink-100/20 to-red-100/20 border-4 border-pink-400/50 mb-6">
          <span className={`text-8xl font-bold ${getScoreColor(compatibility?.scores?.overall || 75)}`}>
            {compatibility?.scores?.overall || 75}%
          </span>
        </div>
        <h3 className="text-4xl font-bold mb-4">
          {getScoreLabel(compatibility?.scores?.overall || 75)} kompatibilita
        </h3>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
          {compatibility?.description || 'Vaše energie se krásně doplňují a vytváříte harmonický vztah plný vzájemného porozumění.'}
        </p>
      </div>

      {/* Detailed Scores */}
      <div className="flex justify-center space-x-8 mb-16">
        <div className="text-center bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20">
          <Sun className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <p className="text-lg font-semibold mb-1">Slunce</p>
          <p className={`text-3xl font-bold ${getScoreColor(compatibility?.scores?.sun || 80)}`}>
            {compatibility?.scores?.sun || 80}%
          </p>
        </div>

        <div className="text-center bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20">
          <Moon className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <p className="text-lg font-semibold mb-1">Měsíc</p>
          <p className={`text-3xl font-bold ${getScoreColor(compatibility?.scores?.moon || 70)}`}>
            {compatibility?.scores?.moon || 70}%
          </p>
        </div>

        <div className="text-center bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20">
          <ArrowUp className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <p className="text-lg font-semibold mb-1">Ascendent</p>
          <p className={`text-3xl font-bold ${getScoreColor(compatibility?.scores?.ascendant || 85)}`}>
            {compatibility?.scores?.ascendant || 85}%
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-20 text-center">
        <p className="text-gray-300 text-xl mb-2">
          Objevte více na
        </p>
        <p className="text-2xl font-semibold">
          astroai.cz
        </p>
      </div>
    </div>
  );
};

// Šablona pro AI odpověď
export const AIResponseTemplate = ({ question, response, lifeArea, userName }) => {
  const getAreaIcon = (area) => {
    const icons = {
      career: '💼',
      relationships: '💕',
      personal: '🌟',
      health: '🌿',
      finances: '💰'
    };
    return icons[area] || '✨';
  };

  const getAreaColor = (area) => {
    const colors = {
      career: 'from-blue-600 to-indigo-700',
      relationships: 'from-pink-600 to-red-700',
      personal: 'from-purple-600 to-indigo-700',
      health: 'from-green-600 to-emerald-700',
      finances: 'from-yellow-600 to-orange-700'
    };
    return colors[area] || 'from-purple-600 to-indigo-700';
  };

  return (
    <div className="w-[1080px] h-[1920px] bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col justify-between p-16 text-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 text-6xl">{getAreaIcon(lifeArea)}</div>
        <div className="absolute top-40 right-32 text-4xl">✨</div>
        <div className="absolute bottom-40 left-32 text-5xl">🌟</div>
        <div className="absolute bottom-60 right-20 text-3xl">💫</div>
      </div>

      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-6">
          <div className={`w-20 h-20 bg-gradient-to-br ${getAreaColor(lifeArea)} rounded-full flex items-center justify-center text-4xl`}>
            {getAreaIcon(lifeArea)}
          </div>
        </div>
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
          AstroAI
        </h1>
        <p className="text-2xl text-gray-200 mb-8">
          Osobní astrologické poradenství
        </p>
        
        {userName && (
          <p className="text-xl text-gray-300">
            Pro {userName}
          </p>
        )}
      </div>

      {/* Question */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-center">Vaša otázka:</h2>
        <p className="text-xl text-center text-gray-200 leading-relaxed">
          "{question || 'Jak mohu zlepšit svou kariéru?'}"
        </p>
      </div>

      {/* Response */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 flex-grow flex items-center">
        <div>
          <h2 className="text-2xl font-bold mb-6 text-center">Odpověď AI astrologa:</h2>
          <p className="text-lg text-gray-200 leading-relaxed">
            {response?.length > 400 
              ? `${response.substring(0, 400)}...` 
              : response || 'Hvězdy naznačují, že je to perfektní čas pro nové začátky ve vaší kariéře. Váš vrozený talent a odhodlání vás povedou k úspěchu.'
            }
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center">
        <p className="text-gray-300 text-xl mb-2">
          Objevte více na
        </p>
        <p className="text-2xl font-semibold">
          astroai.cz
        </p>
      </div>
    </div>
  );
};