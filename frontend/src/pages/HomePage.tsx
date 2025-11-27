import React, { useState, useEffect } from 'react';
import { Zap, TrendingUp, Users, BarChart3, Target, Heart, ArrowRight, Briefcase, CheckCircle, Upload } from 'lucide-react';

interface HomePageProps {
  onGetStartedSingle?: () => void;
  onGetStartedBulk?: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onGetStartedSingle, onGetStartedBulk }) => {
  const [currentCard, setCurrentCard] = useState(0);

  const cardConfigs = [
    {
      bgColor: 'bg-gradient-to-br from-cyan-400 to-blue-400',
      content: {
        greeting: 'Predict employee attrition before it happens',
        subtitle: 'AI-powered workforce retention'
      }
    },
    {
      bgColor: 'bg-gradient-to-br from-blue-400 to-cyan-500',
      content: {
        type: 'analytics',
        greeting: 'Attrition Analytics',
        subtitle: 'Real-time Risk Assessment'
      }
    },
    {
      bgColor: 'bg-gradient-to-br from-cyan-500 to-pink-500',
      content: {
        type: 'features',
        title: 'Key Features',
        subtitle: 'Comprehensive Analysis'
      }
    },
    {
      bgColor: 'bg-gradient-to-br from-green-400 to-emerald-500',
      content: {
        type: 'insights'
      }
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCard((prev) => (prev + 1) % cardConfigs.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const currentConfig = cardConfigs[currentCard];

  const features = [
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Predictive Analytics',
      description: 'AI-powered algorithms analyze employee data to forecast attrition risk with high accuracy.',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Data-Driven Insights',
      description: 'Comprehensive employee profile analysis to identify retention opportunities.',
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: 'Actionable Recommendations',
      description: 'Get specific retention strategies based on individual employee risk profiles.',
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Employee Retention',
      description: 'Proactively manage workforce stability and reduce unexpected departures.',
    },
  ];

  const benefits = [
    {
      number: '95%',
      label: 'Prediction Accuracy',
      description: 'Our ML model delivers highly reliable attrition predictions',
    },
    {
      number: '1000+',
      label: 'Employees Analyzed',
      description: 'Trained on comprehensive HR datasets',
    },
    {
      number: '60%',
      label: 'Cost Reduction',
      description: 'Potential savings through early intervention',
    },
  ];

  const options = [
    {
      icon: Users,
      title: 'Single Employee Analysis',
      description: 'Predict attrition risk for one employee at a time with detailed insights',
      action: 'Analyze Employee',
      onClick: onGetStartedSingle
    },
    {
      icon: Upload,
      title: 'Bulk CSV Upload',
      description: 'Upload multiple employees and get comprehensive analytics dashboard',
      action: 'Upload CSV File',
      onClick: onGetStartedBulk
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-pink-50 to-cyan-50 w-full overflow-hidden">
      {/* Floating Navigation */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-7xl px-6">
        <nav className="bg-white/80 backdrop-blur-md rounded-2xl px-6 py-1 shadow-lg border border-white/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src='../../public/assets/logo.png' className="w-20 h-20 text-white" />
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Features
              </a>
              <a href="#benefits" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Benefits
              </a>
              <a href="#how-it-works" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                How It Works
              </a>
            </div>

            <button
              onClick={onGetStartedSingle}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-1 text-sm font-medium"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </nav>
      </div>

      {/* Hero Content with Animated Card */}
      <div className="flex flex-col items-center justify-center px-6 pt-40 pb-16 max-w-7xl mx-auto">
        {/* Main Heading */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-7xl xl:text-8xl font-thin text-gray-900 leading-tight mb-6 tracking-tight">
            Retain Your Best<br />
            <span className="bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent font-semibold">Talent</span>
          </h1>
          <p className="text-lg font-light text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Powered by advanced machine learning to predict employee attrition and provide actionable retention strategies.
          </p>
        </div>

        {/* CTA Button */}
        <button
          onClick={onGetStartedSingle}
          className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 mb-16 flex items-center space-x-2 text-base font-medium group"
        >
          <span>Start Predicting Now</span>
          <Zap className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
        </button>

        {/* Animated Layered Cards Interface */}
        <div className="relative w-full max-w-3xl mx-auto">
          {/* Background Cards with staggered animations */}
          <div className="absolute inset-0 transform rotate-3 scale-95 transition-all duration-1000 ease-in-out">
            <div className={`w-full h-80 bg-orange-300 rounded-3xl shadow-2xl opacity-50 transition-all duration-1000 ${currentCard === 1 ? 'scale-105 opacity-70' : ''}`}></div>
          </div>
          <div className="absolute inset-0 transform -rotate-2 scale-96 transition-all duration-1000 ease-in-out delay-300">
            <div className={`w-full h-80 bg-cyan-400 rounded-3xl shadow-2xl opacity-60 transition-all duration-1000 ${currentCard === 2 ? 'scale-105 opacity-80' : ''}`}></div>
          </div>
          <div className="absolute inset-0 transform rotate-1 scale-97 transition-all duration-1000 ease-in-out delay-500">
            <div className={`w-full h-80 bg-pink-400 rounded-3xl shadow-2xl opacity-50 transition-all duration-1000 ${currentCard === 3 ? 'scale-105 opacity-70' : ''}`}></div>
          </div>
          <div className="absolute inset-0 transform -rotate-1 scale-98 transition-all duration-1000 ease-in-out delay-700">
            <div className={`w-full h-80 bg-yellow-300 rounded-3xl shadow-2xl opacity-40 transition-all duration-1000 ${currentCard === 0 ? 'scale-105 opacity-60' : ''}`}></div>
          </div>

          {/* Main Animated Card */}
          <div className={`relative z-10 w-full h-80 ${currentConfig.bgColor} rounded-3xl shadow-2xl p-6 flex flex-col transition-all duration-1000 ease-in-out transform hover:scale-[1.02]`}>
            {/* Card Interface */}
            <div className="bg-white/25 backdrop-blur-sm rounded-2xl p-5 flex-1 transition-all duration-500">
              {/* Card Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full transition-all duration-300 hover:scale-110"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full transition-all duration-300 hover:scale-110"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full transition-all duration-300 hover:scale-110"></div>
                </div>
                <span className="text-xs text-white font-medium bg-white/30 px-3 py-1 rounded-full">AttritionAI Dashboard</span>
              </div>

              {/* Card Content with Animation */}
              <div className="space-y-4">
                {currentConfig.content.type === 'insights' ? (
                  // Recent Insights
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white">Recent Predictions</h3>
                      <div className="w-12 h-1 bg-white/60 rounded-full"></div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 p-3 bg-white/30 rounded-xl hover:bg-white/40 transition-all duration-200 cursor-pointer">
                        <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">High Risk Alert</div>
                          <div className="text-xs text-white/80">3 employees flagged</div>
                        </div>
                        <div className="text-xs text-white bg-red-500/40 px-2 py-1 rounded-full">
                          Critical
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 p-3 bg-white/30 rounded-xl hover:bg-white/40 transition-all duration-200 cursor-pointer">
                        <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">Medium Risk</div>
                          <div className="text-xs text-white/80">12 employees monitored</div>
                        </div>
                        <div className="text-xs text-white bg-yellow-500/40 px-2 py-1 rounded-full">
                          Watch
                        </div>
                      </div>
                    </div>
                  </>
                ) : currentConfig.content.type === 'features' ? (
                  // Features Overview
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-white">AI Features</h3>
                      <div className="w-12 h-1 bg-white/60 rounded-full"></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/20 rounded-xl p-3">
                        <BarChart3 className="w-6 h-6 text-white mb-2" />
                        <div className="text-sm font-medium text-white">Risk Scoring</div>
                        <div className="text-xs text-white/80 mt-1">ML-powered analysis</div>
                      </div>

                      <div className="bg-white/20 rounded-xl p-3">
                        <Target className="w-6 h-6 text-white mb-2" />
                        <div className="text-sm font-medium text-white">Recommendations</div>
                        <div className="text-xs text-white/80 mt-1">Action plans</div>
                      </div>

                      <div className="bg-white/20 rounded-xl p-3">
                        <TrendingUp className="w-6 h-6 text-white mb-2" />
                        <div className="text-sm font-medium text-white">Trend Analysis</div>
                        <div className="text-xs text-white/80 mt-1">Historical patterns</div>
                      </div>

                      <div className="bg-white/20 rounded-xl p-3">
                        <Heart className="w-6 h-6 text-white mb-2" />
                        <div className="text-sm font-medium text-white">Retention Plans</div>
                        <div className="text-xs text-white/80 mt-1">Custom strategies</div>
                      </div>
                    </div>
                  </>
                ) : currentConfig.content.type === 'analytics' ? (
                  // Analytics Dashboard
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-white">Attrition Overview</h3>
                      <div className="w-12 h-1 bg-white/60 rounded-full"></div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium text-white">Overall Risk Level</span>
                          <span className="text-sm text-white/90">Low</span>
                        </div>
                        <div className="w-full bg-white/30 rounded-full h-2.5">
                          <div
                            className="bg-gradient-to-r from-green-400 to-emerald-500 h-2.5 rounded-full"
                            style={{ width: '23%' }}
                          ></div>
                        </div>
                        <div className="mt-1 text-xs text-white/80">23% attrition probability</div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/20 rounded-xl p-3">
                          <div className="text-xs text-white/80 mb-1">Employees Analyzed</div>
                          <div className="text-2xl font-bold text-white">1,247</div>
                          <div className="text-xs text-green-300 mt-1">✓ All current</div>
                        </div>

                        <div className="bg-white/20 rounded-xl p-3">
                          <div className="text-xs text-white/80 mb-1">High Risk</div>
                          <div className="text-2xl font-bold text-white">18</div>
                          <div className="text-xs text-red-300 mt-1">↑ 3 this week</div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  // Default Interface
                  <>
                    <div className="text-white transition-all duration-500 transform">
                      <span className="text-base font-medium">{currentConfig.content.greeting}</span>
                    </div>
                    <div className="text-sm text-white/90 font-light transition-all duration-500">
                      {currentConfig.content.subtitle}
                    </div>
                    <div className="mt-6 flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-white/90" />
                      <span className="text-sm text-white/90">95% accuracy rate</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Card Indicators */}
          <div className="flex justify-center space-x-2 mt-8">
            {cardConfigs.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentCard(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${currentCard === index ? 'bg-gray-800 scale-125' : 'bg-gray-400 hover:bg-gray-600'
                  }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Everything you need to understand and prevent employee attrition
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="p-6 bg-white rounded-xl border border-slate-200 hover:shadow-lg hover:border-cyan-200 transition-all duration-300 group"
            >
              <div className="text-cyan-600 mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-12 md:p-16 text-white">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why Choose AttritionAI?
            </h2>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Backed by data and proven to reduce employee turnover
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, idx) => (
              <div key={idx} className="text-center">
                <div className="text-5xl font-bold text-cyan-400 mb-2">
                  {benefit.number}
                </div>
                <h3 className="text-xl font-semibold mb-2">{benefit.label}</h3>
                <p className="text-slate-300 text-sm">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Simple, intuitive process to predict employee attrition
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: 1, title: 'Enter Data', description: 'Input employee information and metrics' },
            { step: 2, title: 'Process', description: 'Our AI analyzes all the data points' },
            { step: 3, title: 'Predict', description: 'Get accurate attrition risk assessment' },
            { step: 4, title: 'Act', description: 'Implement retention strategies' },
          ].map((item, idx) => (
            <div key={idx} className="relative">
              <div className="bg-white rounded-xl p-6 border border-slate-200 h-full">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-600 to-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm">{item.description}</p>
              </div>
              {idx < 3 && (
                <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                  <ArrowRight className="w-6 h-6 text-slate-300" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Updated CTA Section with Options */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Choose Your Analysis Method
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Start predicting and preventing attrition today with our AI-powered platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {options.map((option, index) => {
            const IconComponent = option.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 border-transparent hover:border-cyan-500 group"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-4 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-xl text-white group-hover:scale-110 transition-transform">
                    <IconComponent className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">{option.title}</h3>
                </div>
                
                <p className="text-slate-600 mb-8 text-lg leading-relaxed">
                  {option.description}
                </p>

                <button
                  onClick={option.onClick}
                  className="w-full py-4 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold text-lg hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
                >
                  {option.action}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Briefcase className="w-5 h-5" />
              <span>AttritionAI © 2025</span>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
