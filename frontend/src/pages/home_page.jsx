// src/pages/HomePage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, Bot, Sparkles, ArrowRight } from 'lucide-react';

const HomePage = () => {
  const features = [
    {
      icon: Star,
      title: 'Osobní horoskop',
      description: 'Získejte podrobný přehled své Velké trojky a planet osobnosti na základě přesného času a místa narození.'
    },
    {
      icon: Heart,
      title: 'Partnerská kompatibilita',
      description: 'Porovnejte své horoskopy s partnerem a objevte, jak dobře se k sobě hodíte v různých oblastech života.'
    },
    {
      icon: Bot,
      title: 'AI Astrolog',
      description: 'Zeptejte se na konkrétní otázky o kariéře, vztazích nebo osobním rozvoji a získejte personalizované odpovědi.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="absolute inset-0 bg-gradient-cosmic opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="w-20 h-20 bg-gradient-cosmic rounded-full flex items-center justify-center animate-float">
                <Star className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-display font-bold text-gray-900 mb-6">
              Objevte svůj{' '}
              <span className="text-transparent bg-clip-text bg-gradient-cosmic">
                astrologický
              </span>{' '}
              potenciál
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              AstroAI kombinuje věky starou moudrost astrologie s moderní umělou inteligencí, 
              aby vám poskytla personalizované poznatky o vaší osobnosti, vztazích a životní cestě.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/login"
                className="bg-gradient-cosmic text-white px-8 py-4 rounded-lg font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <span>Začít zdarma</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <button className="border-2 border-primary-300 text-primary-700 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-primary-50 transition-colors">
                Zjistit více
              </button>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-4 h-4 bg-primary-300 rounded-full animate-float opacity-60"></div>
        <div className="absolute top-40 right-20 w-6 h-6 bg-cosmic-300 rounded-full animate-float opacity-40" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-20 w-3 h-3 bg-primary-400 rounded-full animate-float opacity-50" style={{ animationDelay: '2s' }}></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900 mb-4">
              Proč zvolit AstroAI?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nabízíme jedinečnou kombinaci tradiční astrologie a moderních technologií
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group text-center p-8 rounded-2xl bg-white/80 backdrop-blur-sm border border-primary-100 hover:border-primary-300 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  <div className="w-16 h-16 bg-gradient-cosmic rounded-full flex items-center justify-center mx-auto mb-6 group-hover:animate-pulse">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-astral opacity-5"></div>
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center mb-8">
            <Sparkles className="w-12 h-12 text-primary-500 animate-pulse" />
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900 mb-6">
            Připraveni odkrýt tajemství hvězd?
          </h2>
          
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Připojte se k tisícům žen, které již objevily sílu personalizované astrologie. 
            Začněte svou cestu sebedpoznání ještě dnes.
          </p>
          
          <Link
            to="/login"
            className="inline-flex items-center space-x-2 bg-gradient-cosmic text-white px-8 py-4 rounded-lg font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            <span>Vytvořit účet zdarma</span>
            <Star className="w-5 h-5" />
          </Link>
          
          <p className="text-sm text-gray-500 mt-4">
            ✨ Žádné poplatky, žádné skryté náklady
          </p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;