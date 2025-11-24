import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, TrendingUp, Users, Clock, DollarSign, Briefcase, Home, Heart, GraduationCap, Zap, Target, BarChart3, ArrowRight } from 'lucide-react';

const App = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [features, setFeatures] = useState([]);
  const [apiError, setApiError] = useState(null);

  // API Configuration
  const API_BASE_URL = 'http://localhost:5000';

  // Icon mapping for features
  const iconMap = {
    'Age': Users,
    'MonthlyIncome': DollarSign,
    'YearsAtCompany': Clock,
    'OverTime': Zap,
    'JobSatisfaction': Heart,
    'WorkLifeBalance': Heart,
    'JobRole': Briefcase,
    'Department': Briefcase,
    'EducationField': GraduationCap,
    'MaritalStatus': Users,
    'DistanceFromHome': Home,
    'TotalWorkingYears': Clock,
    'default': TrendingUp
  };

  // Feature descriptions
  const descriptionMap = {
    'Age': 'Employee age in years',
    'MonthlyIncome': 'Monthly salary in USD',
    'YearsAtCompany': 'Total years at company',
    'OverTime': 'Does employee work overtime?',
    'JobSatisfaction': 'Job satisfaction level (1=Low, 4=Very High)',
    'WorkLifeBalance': 'Work-life balance rating (1=Bad, 4=Best)',
    'JobRole': 'Current job role',
    'Department': 'Department',
    'EducationField': 'Field of education',
    'MaritalStatus': 'Marital status',
    'DistanceFromHome': 'Distance from home (km)',
    'TotalWorkingYears': 'Total professional experience (years)',
    'YearsSinceLastPromotion': 'Years since last promotion',
    'YearsWithCurrManager': 'Years with current manager',
    'NumCompaniesWorked': 'Number of companies worked at',
    'EnvironmentSatisfaction': 'Environment satisfaction (1-4)',
    'JobInvolvement': 'Job involvement level (1-4)',
    'RelationshipSatisfaction': 'Relationship satisfaction (1-4)',
    'StockOptionLevel': 'Stock option level (0-3)',
    'TrainingTimesLastYear': 'Training times last year'
  };

  // Fetch features from API on component mount
  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/features`);  // Fixed!
    if (!response.ok) throw new Error(`HTTP error! status ${response.status}`);
    
    const data = await response.json();
    if (!data.features) throw new Error('Invalid response format: missing features array');

    // Map features with icons and descriptions
    const mappedFeatures = data.features.map(feature => ({
      ...feature,
      icon: iconMap[feature.name] || iconMap.default,
      description: descriptionMap[feature.name] || feature.name,
    }));

    setFeatures(mappedFeatures);
    setApiError(null);
  } catch (error) {
    console.error('Error fetching features:', error);
    setApiError(`Failed to connect to API: ${error.message}. Make sure the Flask server is running on port 5000.`);
  }
};

  const handleInputChange = (featureName, value) => {
    setFormData(prev => ({
      ...prev,
      [featureName]: value ? value : null
    }));
  };

  const handleNext = () => {
    if (currentStep < features.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const validateFormData = () => {
    const errors = [];
    features.forEach(feature => {
      const value = formData[feature.name];
      if (value === null || value === undefined || value === '') {
        errors.push(`${feature.name} is required`);
      }
      if (feature.type === 'numerical') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          errors.push(`${feature.name} must be a valid number`);
        } else if (feature.min !== undefined && numValue < feature.min) {
          errors.push(`${feature.name} must be at least ${feature.min}`);
        } else if (feature.max !== undefined && numValue > feature.max) {
          errors.push(`${feature.name} must be at most ${feature.max}`);
        }
      }
      if (feature.type === 'categorical' && !feature.options.includes(value)) {
        errors.push(`${feature.name} has invalid value`);
      }
    });
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateFormData();
    if (errors.length > 0) {
      setApiError(`Validation errors: ${errors.join(', ')}`);
      return;
    }

    setIsLoading(true);
    setApiError(null);

    try {
      const processedData = {};
      features.forEach(feature => {
        const value = formData[feature.name];
        if (feature.type === 'numerical') {
          processedData[feature.name] = parseFloat(value);
        } else {
          processedData[feature.name] = String(value);
        }
      });

      console.log('Sending data to API:', processedData);

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(processedData),
      });

      const responseData = await response.json();
      console.log('API Response:', responseData);

      if (!response.ok) throw new Error(responseData.error || `HTTP error! status ${response.status}`);
      if (responseData.success === false || !('prediction' in responseData)) {
        throw new Error('Invalid prediction response from server');
      }

      console.log('Prediction received:', responseData);
      setPrediction(responseData);
      setApiError(null);
    } catch (error) {
      console.error('Prediction error:', error);
      setApiError(`Error: ${error.message}`);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({});
    setPrediction(null);
    setCurrentStep(0);
    setApiError(null);
  };

  // Show loading or error state
  if (features.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 max-w-md w-full border border-white/20">
          {apiError ? (
            <>
              <div className="flex justify-center mb-4">
                <div className="bg-red-500/20 p-4 rounded-full">
                  <AlertCircle className="w-12 h-12 text-red-400" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-4">Connection Error</h2>
              <p className="text-gray-300 text-center mb-6">{apiError}</p>
              <button
                onClick={fetchFeatures}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 font-semibold"
              >
                Retry Connection
              </button>
            </>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <div className="animate-spin">
                  <TrendingUp className="w-12 h-12 text-indigo-400" />
                </div>
              </div>
              <p className="text-center text-gray-300 font-medium">Loading features from API...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  // Show prediction results
  if (prediction) {
    const riskColors = {
      'VERY HIGH RISK': 'bg-red-900/20 border-red-500/50 text-red-200',
      'HIGH RISK': 'bg-orange-900/20 border-orange-500/50 text-orange-200',
      'MODERATE RISK': 'bg-yellow-900/20 border-yellow-500/50 text-yellow-200',
      'LOW RISK': 'bg-green-900/20 border-green-500/50 text-green-200',
    };
    const riskColor = riskColors[prediction.risk_level] || riskColors['LOW RISK'];
    const riskIconColor = {
      'VERY HIGH RISK': 'text-red-400',
      'HIGH RISK': 'text-orange-400',
      'MODERATE RISK': 'text-yellow-400',
      'LOW RISK': 'text-green-400',
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-block bg-gradient-to-r from-indigo-500 to-purple-600 p-0.5 rounded-2xl mb-4">
              <div className="bg-slate-900 px-6 py-3 rounded-2xl">
                <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Prediction Results</h1>
              </div>
            </div>
          </div>

          {/* Risk Level Card */}
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
            <div className={`border-2 rounded-2xl p-8 mb-8 ${riskColor} transition-all duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-semibold opacity-75 mb-2">Risk Assessment</p>
                  <h2 className="text-4xl font-black">{prediction.risk_level}</h2>
                </div>
                <div className={`${riskIconColor[prediction.risk_level]}`}>
                  <Target className="w-16 h-16" />
                </div>
              </div>
            </div>

            {/* Prediction Status */}
            <div className="mb-8">
              {prediction.details.will_leave ? (
                <div className="flex items-center p-4 bg-red-900/20 border border-red-500/50 rounded-2xl">
                  <AlertCircle className="w-6 h-6 text-red-400 mr-4 flex-shrink-0" />
                  <span className="text-lg font-semibold text-red-200">Employee is <strong>LIKELY TO LEAVE</strong></span>
                </div>
              ) : (
                <div className="flex items-center p-4 bg-green-900/20 border border-green-500/50 rounded-2xl">
                  <CheckCircle className="w-6 h-6 text-green-400 mr-4 flex-shrink-0" />
                  <span className="text-lg font-semibold text-green-200">Employee is <strong>LIKELY TO STAY</strong></span>
                </div>
              )}
            </div>

            {/* Probability Breakdown - EXACTLY FROM YOUR ORIGINAL CODE */}
            <div className="bg-white/5 p-6 rounded-2xl mb-8 border border-white/10">
              <h3 className="font-extrabold text-lg mb-6 text-white flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-indigo-400" />
                Probability Breakdown
              </h3>
              
              <div className="space-y-6">
                {/* Staying Probability */}
                <div>
                  <div className="flex justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-300">Probability of STAYING</span>
                    <span className="text-sm font-bold text-green-400">{prediction.details.stay_probability_percent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden border border-white/20">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-400 h-4 rounded-full transition-all duration-500"
                      style={{ width: `${prediction.details.stay_probability * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Leaving Probability */}
                <div>
                  <div className="flex justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-300">Probability of LEAVING</span>
                    <span className="text-sm font-bold text-red-400">{prediction.details.leave_probability_percent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden border border-white/20">
                    <div
                      className="bg-gradient-to-r from-red-500 to-rose-400 h-4 rounded-full transition-all duration-500"
                      style={{ width: `${prediction.details.leave_probability * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Employee Data */}
            <div className="bg-white/5 p-6 rounded-2xl mb-8 border border-white/10">
              <h3 className="font-extrabold text-lg mb-6 text-white">Employee Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(formData).map(([key, value]) => (
                  <div key={key} className="bg-white/5 p-4 rounded-xl border border-white/10 hover:bg-white/10 transition-all">
                    <span className="font-semibold text-indigo-400 text-sm">{key}</span>
                    <p className="text-white mt-1">{String(value)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Actions */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-2xl p-6 mb-8">
              <h3 className="font-extrabold text-lg mb-4 text-white flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-400" />
                Recommended Actions
              </h3>
              <ul className="space-y-3">
                {prediction.details.will_leave ? (
                  <>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-indigo-400 flex-shrink-0 mt-1" />
                      <span>Schedule a retention discussion with the manager immediately</span>
                    </li>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-indigo-400 flex-shrink-0 mt-1" />
                      <span>Review compensation, benefits, and career growth opportunities</span>
                    </li>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-indigo-400 flex-shrink-0 mt-1" />
                      <span>Assess work-life balance and job satisfaction factors</span>
                    </li>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-indigo-400 flex-shrink-0 mt-1" />
                      <span>Offer targeted training or professional development</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-green-400 flex-shrink-0 mt-1" />
                      <span>Maintain current engagement and support strategies</span>
                    </li>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-green-400 flex-shrink-0 mt-1" />
                      <span>Continue regular feedback and recognition programs</span>
                    </li>
                    <li className="flex items-start text-gray-300">
                      <ArrowRight className="w-4 h-4 mr-3 text-green-400 flex-shrink-0 mt-1" />
                      <span>Invest in career development to boost retention</span>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Reset Button */}
            <button
              onClick={resetForm}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-4 rounded-xl hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 font-bold text-lg"
            >
              Make Another Prediction
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show form
  const currentFeature = features[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Main Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-10">
            <div className="mb-4">
              <p className="text-indigo-200 text-sm font-semibold tracking-wide">EMPLOYEE ATTRITION ANALYSIS</p>
            </div>
            <h1 className="text-4xl font-black text-white mb-2">Predict Resignations</h1>
            <p className="text-indigo-100 text-lg">Enter employee information to assess attrition risk accurately</p>
          </div>

          {/* Error Message */}
          {apiError && (
            <div className="bg-red-900/20 border-l-4 border-red-500 p-6 m-6 rounded-xl">
              <div className="flex items-start">
                <AlertCircle className="w-6 h-6 text-red-400 mr-4 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-red-200">Error</h3>
                  <p className="text-red-100 text-sm mt-1">{apiError}</p>
                </div>
              </div>
            </div>
          )}

          {/* Form Content */}
          <div className="p-8">
            {/* Progress Bar */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-300">
                  Step <span className="text-indigo-400">{currentStep + 1}</span> of <span className="text-indigo-400">{features.length}</span>
                </span>
                <span className="text-sm text-gray-400 bg-white/10 px-3 py-1 rounded-full">{currentFeature.name}</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/20">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / features.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Feature Input */}
            <div className="mb-10">
              <div className="flex items-center mb-6">
                {React.createElement(currentFeature.icon, {
                  className: 'w-8 h-8 text-indigo-400 mr-3'
                })}
                <label className="text-2xl font-black text-white">{currentFeature.name}</label>
              </div>
              <p className="text-gray-400 text-sm mb-6">{currentFeature.description}</p>

              {currentFeature.type === 'numerical' ? (
                <div>
                  <input
                    type="number"
                    value={formData[currentFeature.name] || ''}
                    onChange={(e) => handleInputChange(currentFeature.name, e.target.value)}
                    placeholder="Enter value"
                    min={currentFeature.min}
                    max={currentFeature.max}
                    className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white placeholder-gray-500 transition-all duration-300 text-lg"
                  />
                  <p className="text-xs text-gray-500 mt-3">
                    📊 Range: <strong>{currentFeature.min?.toFixed(0)} - {currentFeature.max?.toFixed(0)}</strong> | Avg: <strong>{currentFeature.mean?.toFixed(2)}</strong>
                  </p>
                </div>
              ) : (
                <select
                  value={formData[currentFeature.name] || ''}
                  onChange={(e) => handleInputChange(currentFeature.name, e.target.value)}
                  className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white transition-all duration-300 text-lg"
                >
                  <option value="">Select an option</option>
                  {currentFeature.options.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="flex-1 px-6 py-3 bg-white/10 text-white rounded-xl hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 font-semibold border border-white/20"
              >
                ← Previous
              </button>

              {currentStep === features.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:shadow-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold"
                >
                  {isLoading ? '🔄 Predicting...' : '⚡ Get Prediction'}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 font-bold"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-6">Powered by ML Attrition Model • Predictions based on historical data</p>
      </div>
    </div>
  );
};

export default App;