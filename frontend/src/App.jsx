import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, TrendingUp, Users, Clock, DollarSign, Briefcase, Home, Heart, GraduationCap, Zap, Target, BarChart3, ArrowRight, } from 'lucide-react';
import { ErrorAlertBox } from './components/ErrorAlertBox';
import { FormInput } from './components/FormInput';
import { NavigationButtons } from './components/NavigationButtons';
import { PredictionDisplay } from './components/PredictionDisplay';
import { CSVUpload } from './components/CSVUpload';
import { BulkResults } from './components/BulkResults';
import { Dashboard } from './components/Dashboard';
import HomePage from './pages/HomePage';

const App = () => {
  const [currentView, setCurrentView] = useState('home'); // 'home', 'single', 'bulk', 'results', 'dashboard'
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [bulkResults, setBulkResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [features, setFeatures] = useState([]);
  const [apiError, setApiError] = useState(null);

  // API Configuration
  const API_BASE_URL = 'http://localhost:5000';

  // Icon mapping for features
  const iconMap = {
    Age: Users,
    MonthlyIncome: DollarSign,
    YearsAtCompany: Clock,
    OverTime: Zap,
    JobSatisfaction: Heart,
    WorkLifeBalance: Heart,
    JobRole: Briefcase,
    Department: Briefcase,
    EducationField: GraduationCap,
    MaritalStatus: Users,
    DistanceFromHome: Home,
    TotalWorkingYears: Clock,
    default: TrendingUp,
  };

  // Feature descriptions
  const descriptionMap = {
    Age: 'Employee age in years',
    MonthlyIncome: 'Monthly salary in USD',
    YearsAtCompany: 'Total years at company',
    OverTime: 'Does employee work overtime?',
    JobSatisfaction: 'Job satisfaction level (1=Low, 4=Very High)',
    WorkLifeBalance: 'Work-life balance rating (1=Bad, 4=Best)',
    JobRole: 'Current job role',
    Department: 'Department',
    EducationField: 'Field of education',
    MaritalStatus: 'Marital status',
    DistanceFromHome: 'Distance from home (km)',
    TotalWorkingYears: 'Total professional experience (years)',
    YearsSinceLastPromotion: 'Years since last promotion',
    YearsWithCurrManager: 'Years with current manager',
    NumCompaniesWorked: 'Number of companies worked at',
    EnvironmentSatisfaction: 'Environment satisfaction (1-4)',
    JobInvolvement: 'Job involvement level (1-4)',
    RelationshipSatisfaction: 'Relationship satisfaction (1-4)',
    StockOptionLevel: 'Stock option level (0-3)',
    TrainingTimesLastYear: 'Training times last year',
  };

  // Fetch features from API
  useEffect(() => {
    if (currentView === 'single' || currentView === 'bulk') {
      fetchFeatures();
    }
  }, [currentView]);

  const fetchFeatures = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/features`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      if (!data.features) throw new Error('Invalid response format: missing features array');

      const mappedFeatures = data.features.map((feature) => ({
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

  const handleGetStartedSingle = () => {
    setCurrentView('single');
    resetForm();
  };

  const handleGetStartedBulk = () => {
    setCurrentView('bulk');
    resetForm();
  };

  const handleCSVUpload = async (csvContent, filename) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const lines = csvContent.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1);

      const results = [];
      
      for (let i = 0; i < rows.length; i++) {
        const values = rows[i].split(',').map(v => v.trim());
        const employeeData = {};

        headers.forEach((header, idx) => {
          const feature = features.find(f => f.name === header);
          if (feature) {
            if (feature.type === 'numerical') {
              employeeData[header] = parseFloat(values[idx]);
            } else {
              employeeData[header] = values[idx];
            }
          }
        });

        // Send prediction request
        const response = await fetch(`${API_BASE_URL}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(employeeData),
        });

        const predictionData = await response.json();
        
        if (!response.ok) throw new Error(predictionData.error || 'Prediction failed');

        results.push({
          index: i,
          data: employeeData,
          prediction: predictionData
        });
      }

      setBulkResults(results);
      setCurrentView('results');
      setApiError(null);
    } catch (error) {
      console.error('Bulk prediction error:', error);
      setApiError(`Error processing CSV: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (featureName, value) => {
    setFormData((prev) => ({
      ...prev,
      [featureName]: value,
    }));
  };

  const handleNext = () => {
    const currentFeature = features[currentStep];
    const currentValue = formData[currentFeature.name];

    if (currentValue === null || currentValue === undefined || currentValue === '') {
      setApiError(`Please provide a value for ${currentFeature.name} before proceeding.`);
      return;
    }

    if (currentFeature.type === 'numerical') {
      const numValue = parseFloat(currentValue);
      if (isNaN(numValue)) {
        setApiError(`${currentFeature.name} must be a valid number.`);
        return;
      }
      if (currentFeature.min !== undefined && numValue < currentFeature.min) {
        setApiError(`${currentFeature.name} must be at least ${currentFeature.min}.`);
        return;
      }
      if (currentFeature.max !== undefined && numValue > currentFeature.max) {
        setApiError(`${currentFeature.name} must be at most ${currentFeature.max}.`);
        return;
      }
    }

    setApiError(null);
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
    features.forEach((feature) => {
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
      features.forEach((feature) => {
        const value = formData[feature.name];
        if (feature.type === 'numerical') {
          processedData[feature.name] = parseFloat(value);
        } else {
          processedData[feature.name] = String(value);
        }
      });

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(processedData),
      });

      const responseData = await response.json();

      if (!response.ok) throw new Error(responseData.error || `HTTP error! status: ${response.status}`);
      if (responseData.success === false || !('prediction' in responseData)) {
        throw new Error('Invalid prediction response from server');
      }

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
    setBulkResults([]);
    setCurrentStep(0);
    setApiError(null);
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    resetForm();
  };

  const expectedColumns = features.map(f => f.name);

  // Render based on current view
  if (currentView === 'home') {
    return <HomePage onGetStartedSingle={handleGetStartedSingle} onGetStartedBulk={handleGetStartedBulk} />;
  }

  if (currentView === 'bulk') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12">
        <div className="container mx-auto px-4">
          <button
            onClick={handleBackToHome}
            className="mb-6 px-6 py-3 bg-white text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-md"
          >
            ← Back to Home
          </button>
          
          {apiError && <ErrorAlertBox message={apiError} />}
          
          <CSVUpload
            onUpload={handleCSVUpload}
            expectedColumns={expectedColumns}
            isLoading={isLoading}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'results') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12">
        <BulkResults
          results={bulkResults}
          onViewDashboard={() => setCurrentView('dashboard')}
          onReset={() => setCurrentView('bulk')}
        />
      </div>
    );
  }

  if (currentView === 'dashboard') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12">
        <Dashboard
          results={bulkResults}
          onBack={() => setCurrentView('results')}
        />
      </div>
    );
  }

  // Single prediction view
  if (features.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        {apiError ? (
          <ErrorAlertBox message={apiError} />
        ) : (
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-700">Loading prediction form...</p>
          </div>
        )}
      </div>
    );
  }

  if (prediction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12">
        <div className="container mx-auto px-4">
          <PredictionDisplay prediction={prediction} onReset={resetForm} />
        </div>
      </div>
    );
  }

  const currentFeature = features[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <button
          onClick={handleBackToHome}
          className="mb-6 px-6 py-3 bg-white text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-md"
        >
          ← Back to Home
        </button>

        {apiError && <ErrorAlertBox message={apiError} />}

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-blue-600">
                Step {currentStep + 1} of {features.length}
              </span>
              <span className="text-sm text-gray-500">
                {Math.round(((currentStep + 1) / features.length) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / features.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{currentFeature.name}</h2>
            <p className="text-gray-600">{currentFeature.description}</p>
          </div>

          <FormInput
            feature={currentFeature}
            value={formData[currentFeature.name] || ''}
            onChange={(value) => handleInputChange(currentFeature.name, value)}
          />

          <NavigationButtons
            currentStep={currentStep}
            totalSteps={features.length}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default App;
