// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { Star, LogIn, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
    } catch (error) {
      console.error('Login error:', error);
      setError('Nastala chyba při přihlašování. Zkuste to prosím znovu.');
    } finally {
      setLoading(false);
    }
  };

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
            Vítejte v AstroAI
          </h2>
          
          <p className="text-gray-600">
            Přihlaste se a objevte sílu personalizované astrologie
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-3 bg-white border-2 border-gray-300 rounded-lg px-6 py-4 text-gray-700 font-semibold hover:border-primary-300 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            <span>
              {loading ? 'Přihlašuji...' : 'Přihlásit se přes Google'}
            </span>
          </button>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Přihlášením souhlasíte s našimi{' '}
              <a href="#" className="text-primary-600 hover:text-primary-500 font-medium">
                podmínkami použití
              </a>{' '}
              a{' '}
              <a href="#" className="text-primary-600 hover:text-primary-500 font-medium">
                zásadami ochrany soukromí
              </a>
            </p>
          </div>
        </div>

        {/* Benefits */}
        <div className="bg-gradient-to-r from-primary-50 to-cosmic-50 rounded-2xl p-6 border border-primary-100">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
            <LogIn className="w-5 h-5 text-primary-600" />
            <span>Co získáte přihlášením:</span>
          </h3>
          
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-primary-400 rounded-full"></div>
              <span>Personalizovaný horoskop založený na čase narození</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-cosmic-400 rounded-full"></div>
              <span>AI asistenta pro astrologické poradenství</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-primary-400 rounded-full"></div>
              <span>Analýzu partnerské kompatibility</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-cosmic-400 rounded-full"></div>
              <span>Možnost sdílení výsledků na sociálních sítích</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;