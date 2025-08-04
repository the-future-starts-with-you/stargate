// src/pages/AIAstrologerPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@contexts/AuthContext';
import { 
  Bot, 
  Sparkles, 
  Send, 
  History, 
  MessageCircle,
  Clock,
  Star,
  ChevronDown,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import LoadingSpinner from '@components/UI/LoadingSpinner';
import SocialShare from '@components/Sharing/SocialShare';
import { AIResponseTemplate } from '@components/Sharing/ShareTemplates';

const AIAstrologerPage = () => {
  const { user, userProfile } = useAuth();
  const [lifeAreas, setLifeAreas] = useState({});
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [currentResponse, setCurrentResponse] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuestions();
    loadHistory();
  }, []);

  const loadQuestions = async () => {
    try {
      const response = await fetch('/api/ai-astrologer/questions');
      if (response.ok) {
        const data = await response.json();
        setLifeAreas(data.lifeAreas);
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const loadHistory = async () => {
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/ai-astrologer/history?limit=20', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setHistory(data.queries);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const askQuestion = async () => {
    if (!selectedQuestion) return;

    try {
      setLoading(true);
      setError('');

      const token = await user.getIdToken();
      const response = await fetch('/api/ai-astrologer/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          questionId: selectedQuestion,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentResponse(data);
        await loadHistory(); // Refresh history
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Nastala chyba při komunikaci s AI astrologem');
      }
    } catch (error) {
      setError('Nastala chyba při komunikaci s AI astrologem');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedArea('');
    setSelectedQuestion('');
    setCurrentResponse(null);
    setError('');
  };

  const selectedAreaData = selectedArea ? lifeAreas[selectedArea] : null;
  const selectedQuestionData = selectedAreaData?.questions.find(q => q.id === selectedQuestion);

  // Check if user has birth data
  const hasBirthData = userProfile?.birthData;

  if (loadingQuestions) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" message="Načítám AI astrologa..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center animate-pulse">
              <Bot className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-4">
            AI Astrolog
          </h1>
          <p className="text-lg text-gray-600">
            Zeptejte se na otázky o svém životě a získejte personalizované astrologické rady
          </p>
        </div>

        {/* Birth Data Warning */}
        {!hasBirthData && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
            <div>
              <p className="text-yellow-800 font-medium">Potřebujeme vaše porodní údaje</p>
              <p className="text-yellow-700 text-sm">
                Pro personalizované astrologické rady prosím dokončete svůj profil.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Question Interface */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Selection */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <MessageCircle className="w-5 h-5 text-purple-600 mr-2" />
                Vyberte svou otázku
              </h2>

              <div className="space-y-4">
                {/* Life Area Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Životní oblast
                  </label>
                  <div className="relative">
                    <select
                      value={selectedArea}
                      onChange={(e) => {
                        setSelectedArea(e.target.value);
                        setSelectedQuestion('');
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
                    >
                      <option value="">Vyberte životní oblast...</option>
                      {Object.entries(lifeAreas).map(([key, area]) => (
                        <option key={key} value={key}>
                          {area.icon} {area.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Question Selection */}
                {selectedAreaData && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Konkrétní otázka
                    </label>
                    <div className="relative">
                      <select
                        value={selectedQuestion}
                        onChange={(e) => setSelectedQuestion(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
                      >
                        <option value="">Vyberte otázku...</option>
                        {selectedAreaData.questions.map((question) => (
                          <option key={question.id} value={question.id}>
                            {question.text}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Ask Button */}
                <div className="flex space-x-3">
                  <button
                    onClick={askQuestion}
                    disabled={!selectedQuestion || loading || !hasBirthData}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <LoadingSpinner size="small" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Zeptat se AI astrologa</span>
                      </>
                    )}
                  </button>

                  {currentResponse && (
                    <button
                      onClick={resetForm}
                      className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Nová otázka
                    </button>
                  )}
                </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>

            {/* AI Response */}
            {currentResponse && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-lg border border-purple-200 p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="mb-3">
                      <h3 className="font-semibold text-gray-900 flex items-center">
                        <span className="mr-2">{currentResponse.question.lifeArea.icon}</span>
                        {currentResponse.question.lifeArea.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        "{currentResponse.question.text}"
                      </p>
                    </div>
                    
                    <div className="prose prose-sm text-gray-700 leading-relaxed">
                      {currentResponse.response.split('\n').map((paragraph, index) => (
                        <p key={index} className="mb-3 last:mb-0">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-purple-200">
                      <span className="flex items-center text-xs text-gray-500">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(currentResponse.createdAt).toLocaleString('cs-CZ')}
                      </span>
                      
                      <div className="flex items-center space-x-2">
                        <SocialShare 
                          filename="ai-astrolog-odpoved"
                          title="Moje astrologická odpověď z AstroAI"
                        >
                          <AIResponseTemplate 
                            question={currentResponse.question.text}
                            response={currentResponse.response}
                            lifeArea={currentResponse.question.lifeArea.key}
                            userName={user?.displayName?.split(' ')[0]}
                          />
                        </SocialShare>
                        <button className="text-purple-600 hover:text-purple-700 text-sm">
                          Uložit
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tips */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 text-yellow-500 mr-2" />
                Tipy pro lepší odpovědi
              </h3>
              
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start space-x-2">
                  <Star className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <p>Vyberte oblast, která vás aktuálně nejvíce zajímá</p>
                </div>
                <div className="flex items-start space-x-2">
                  <Star className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <p>AI astrolog pracuje s vašimi porodními údaji pro personalizované rady</p>
                </div>
                <div className="flex items-start space-x-2">
                  <Star className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <p>Můžete se ptát na různé oblasti života během jedné relace</p>
                </div>
              </div>
            </div>

            {/* History Toggle */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-primary-100 p-6">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full flex items-center justify-between text-left"
              >
                <span className="font-semibold text-gray-900 flex items-center">
                  <History className="w-5 h-5 text-purple-600 mr-2" />
                  Historie dotazů ({history.length})
                </span>
                <ChevronDown className={`w-5 h-5 text-gray-400 transform transition-transform ${showHistory ? 'rotate-180' : ''}`} />
              </button>

              {showHistory && (
                <div className="mt-4 space-y-3 max-h-64 overflow-y-auto">
                  {history.length > 0 ? (
                    history.map((query, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {query.questionText}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded">
                            {query.lifeAreaName}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(query.createdAt).toLocaleDateString('cs-CZ')}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <Bot className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        Zatím jste se AI astrologa na nic nezeptali
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Current Planetary Info */}
            <div className="bg-gradient-to-br from-cosmic-50 to-primary-50 rounded-2xl border border-primary-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Sparkles className="w-5 h-5 text-primary-600 mr-2" />
                Aktuální energie
              </h3>
              <div className="text-sm text-gray-700 space-y-2">
                <p className="flex items-center justify-between">
                  <span>Měsíc:</span>
                  <span className="font-medium">Rostoucí ve Vodnáři</span>
                </p>
                <p className="flex items-center justify-between">
                  <span>Merkur:</span>
                  <span className="font-medium">Ve Panně</span>
                </p>
                <p className="flex items-center justify-between">
                  <span>Venuše:</span>
                  <span className="font-medium">Ve Váhách</span>
                </p>
              </div>
              <p className="text-xs text-gray-600 mt-3">
                Aktuální planetární pozice ovlivňují kvalitu odpovědí AI astrologa
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAstrologerPage;