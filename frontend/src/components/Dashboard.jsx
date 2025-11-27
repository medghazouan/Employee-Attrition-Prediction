import React from 'react';
import { BarChart3, PieChart, TrendingUp, Users, AlertTriangle, ArrowLeft } from 'lucide-react';

export const Dashboard = ({ results, onBack }) => {
  const getRiskLevel = (probability) => {
    if (probability >= 0.7) return 'critical';
    if (probability >= 0.5) return 'high';
    if (probability >= 0.3) return 'medium';
    return 'low';
  };

  // Calculate statistics
  const stats = {
    total: results.length,
    critical: results.filter(r => r.prediction.details.leave_probability >= 0.7).length,
    high: results.filter(r => r.prediction.details.leave_probability >= 0.5 && r.prediction.details.leave_probability < 0.7).length,
    medium: results.filter(r => r.prediction.details.leave_probability >= 0.3 && r.prediction.details.leave_probability < 0.5).length,
    low: results.filter(r => r.prediction.details.leave_probability < 0.3).length,
  };

  const highRiskPercentage = ((stats.critical + stats.high) / stats.total * 100).toFixed(1);
  const averageRisk = (results.reduce((sum, r) => sum + r.prediction.details.leave_probability, 0) / results.length * 100).toFixed(1);

  // Department analysis
  const departmentStats = results.reduce((acc, emp) => {
    const dept = emp.data.Department;
    if (!acc[dept]) acc[dept] = { total: 0, highRisk: 0 };
    acc[dept].total++;
    if (emp.prediction.details.leave_probability >= 0.5) acc[dept].highRisk++;
    return acc;
  }, {});

  const departmentData = Object.entries(departmentStats).map(([dept, data]) => ({
    name: dept,
    total: data.total,
    highRisk: data.highRisk,
    percentage: (data.highRisk / data.total * 100).toFixed(1)
  })).sort((a, b) => b.percentage - a.percentage);

  // Job role analysis
  const roleStats = results.reduce((acc, emp) => {
    const role = emp.data.JobRole;
    if (!acc[role]) acc[role] = { total: 0, highRisk: 0 };
    acc[role].total++;
    if (emp.prediction.details.leave_probability >= 0.5) acc[role].highRisk++;
    return acc;
  }, {});

  const topRiskRoles = Object.entries(roleStats)
    .map(([role, data]) => ({
      name: role,
      percentage: (data.highRisk / data.total * 100).toFixed(1),
      count: data.highRisk
    }))
    .filter(r => r.count > 0)
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);

  // Tenure analysis
  const tenureRanges = [
    { label: '0-2 years', min: 0, max: 2 },
    { label: '3-5 years', min: 3, max: 5 },
    { label: '6-10 years', min: 6, max: 10 },
    { label: '10+ years', min: 11, max: 100 }
  ];

  const tenureData = tenureRanges.map(range => {
    const inRange = results.filter(r => r.data.YearsAtCompany >= range.min && r.data.YearsAtCompany <= range.max);
    const highRisk = inRange.filter(r => r.prediction.details.leave_probability >= 0.5);
    return {
      label: range.label,
      total: inRange.length,
      highRisk: highRisk.length,
      percentage: inRange.length > 0 ? (highRisk.length / inRange.length * 100).toFixed(1) : 0
    };
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Attrition Risk Dashboard</h2>
              <p className="text-gray-600 text-sm">Comprehensive analysis of {results.length} employees</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-all flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Results
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-medium">Total Employees</p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-4xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-xs text-gray-500 mt-1">Analyzed employees</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-medium">High Risk Employees</p>
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-4xl font-bold text-gray-800">{stats.critical + stats.high}</p>
          <p className="text-xs text-gray-500 mt-1">{highRiskPercentage}% of workforce</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-medium">Average Risk Score</p>
            <TrendingUp className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-4xl font-bold text-gray-800">{averageRisk}%</p>
          <p className="text-xs text-gray-500 mt-1">Across all employees</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-medium">Critical Cases</p>
            <AlertTriangle className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-4xl font-bold text-gray-800">{stats.critical}</p>
          <p className="text-xs text-gray-500 mt-1">Immediate action required</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Risk Distribution */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-purple-600" />
            Risk Distribution
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Critical Risk', count: stats.critical, color: 'bg-red-500', textColor: 'text-red-600' },
              { label: 'High Risk', count: stats.high, color: 'bg-orange-500', textColor: 'text-orange-600' },
              { label: 'Medium Risk', count: stats.medium, color: 'bg-yellow-500', textColor: 'text-yellow-600' },
              { label: 'Low Risk', count: stats.low, color: 'bg-green-500', textColor: 'text-green-600' }
            ].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`font-semibold ${item.textColor}`}>{item.label}</span>
                  <span className="text-sm text-gray-600">{item.count} ({(item.count / stats.total * 100).toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${item.color} h-3 rounded-full transition-all`}
                    style={{ width: `${(item.count / stats.total * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Department Risk Analysis */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Risk by Department
          </h3>
          <div className="space-y-3">
            {departmentData.map((dept, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-semibold text-gray-700">{dept.name}</span>
                  <span className="text-xs text-gray-600">{dept.highRisk}/{dept.total} ({dept.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      parseFloat(dept.percentage) >= 50 ? 'bg-red-500' :
                      parseFloat(dept.percentage) >= 30 ? 'bg-orange-500' :
                      parseFloat(dept.percentage) >= 15 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${dept.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Risk Job Roles */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Highest Risk Job Roles
          </h3>
          <div className="space-y-4">
            {topRiskRoles.map((role, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    idx === 0 ? 'bg-red-500' : idx === 1 ? 'bg-orange-500' : 'bg-yellow-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{role.name}</p>
                    <p className="text-xs text-gray-600">{role.count} high-risk employees</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-red-600">{role.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tenure Analysis */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            Risk by Tenure
          </h3>
          <div className="space-y-4">
            {tenureData.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-gray-700">{item.label}</span>
                  <span className="text-xs text-gray-600">{item.highRisk}/{item.total} ({item.percentage}%)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${
                        parseFloat(item.percentage) >= 50 ? 'bg-red-500' :
                        parseFloat(item.percentage) >= 30 ? 'bg-orange-500' :
                        'bg-yellow-500'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-700 w-12 text-right">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
