import React, { useState } from 'react';
import { Users, AlertCircle, CheckCircle, Download, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';

export const BulkResults = ({ results, onViewDashboard, onReset }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'risk', direction: 'desc' });

  const getRiskLevel = (probability) => {
    if (probability >= 0.7) return { level: 'Critical', color: 'text-red-600', bg: 'bg-red-100', border: 'border-red-300' };
    if (probability >= 0.5) return { level: 'High', color: 'text-orange-600', bg: 'bg-orange-100', border: 'border-orange-300' };
    if (probability >= 0.3) return { level: 'Medium', color: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-300' };
    return { level: 'Low', color: 'text-green-600', bg: 'bg-green-100', border: 'border-green-300' };
  };

  // Filter and search
  const filteredResults = results.filter(employee => {
    const matchesSearch = searchTerm === '' || 
      Object.values(employee.data).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      ) ||
      String(employee.index).includes(searchTerm);

    const matchesFilter = filterRisk === 'all' || 
      getRiskLevel(employee.prediction.details.leave_probability).level.toLowerCase() === filterRisk;

    return matchesSearch && matchesFilter;
  });

  // Sort
  const sortedResults = [...filteredResults].sort((a, b) => {
    let aValue, bValue;
    
    if (sortConfig.key === 'risk') {
      aValue = a.prediction.details.leave_probability;
      bValue = b.prediction.details.leave_probability;
    } else if (sortConfig.key === 'index') {
      aValue = a.index;
      bValue = b.index;
    } else {
      aValue = a.data[sortConfig.key];
      bValue = b.data[sortConfig.key];
    }

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const exportToCSV = () => {
    const headers = ['Employee #', ...Object.keys(results[0].data), 'Attrition Risk (%)', 'Risk Level', 'Prediction'];
    const rows = results.map(emp => {
      const risk = getRiskLevel(emp.prediction.details.leave_probability);
      return [
        emp.index + 1,
        ...Object.values(emp.data),
        (emp.prediction.details.leave_probability * 100).toFixed(1),
        risk.level,
        emp.prediction.prediction_text
      ];
    });

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attrition_predictions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const stats = {
    total: results.length,
    critical: results.filter(r => r.prediction.details.leave_probability >= 0.7).length,
    high: results.filter(r => r.prediction.details.leave_probability >= 0.5 && r.prediction.details.leave_probability < 0.7).length,
    medium: results.filter(r => r.prediction.details.leave_probability >= 0.3 && r.prediction.details.leave_probability < 0.5).length,
    low: results.filter(r => r.prediction.details.leave_probability < 0.3).length,
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Bulk Prediction Results</h2>
              <p className="text-gray-600 text-sm">{results.length} employees analyzed</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onViewDashboard}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg"
            >
              View Dashboard
            </button>
            <button
              onClick={exportToCSV}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={onReset}
              className="px-6 py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-all"
            >
              Upload New File
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
            <p className="text-sm text-gray-600 mb-1">Total Employees</p>
            <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
            <p className="text-sm text-gray-600 mb-1">Critical Risk</p>
            <p className="text-3xl font-bold text-red-600">{stats.critical}</p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
            <p className="text-sm text-gray-600 mb-1">High Risk</p>
            <p className="text-3xl font-bold text-orange-600">{stats.high}</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 border border-yellow-200">
            <p className="text-sm text-gray-600 mb-1">Medium Risk</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.medium}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-gray-600 mb-1">Low Risk</p>
            <p className="text-3xl font-bold text-green-600">{stats.low}</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4 mt-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
            >
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <tr>
                <th className="px-4 py-4 text-left font-semibold cursor-pointer hover:bg-blue-600" onClick={() => handleSort('index')}>
                  <div className="flex items-center gap-2">
                    # {sortConfig.key === 'index' && (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
                  </div>
                </th>
                <th className="px-4 py-4 text-left font-semibold cursor-pointer hover:bg-blue-600" onClick={() => handleSort('risk')}>
                  <div className="flex items-center gap-2">
                    Risk Level {sortConfig.key === 'risk' && (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
                  </div>
                </th>
                <th className="px-4 py-4 text-left font-semibold">Probability</th>
                <th className="px-4 py-4 text-left font-semibold">Age</th>
                <th className="px-4 py-4 text-left font-semibold">Department</th>
                <th className="px-4 py-4 text-left font-semibold">Job Role</th>
                <th className="px-4 py-4 text-left font-semibold">Years at Company</th>
                <th className="px-4 py-4 text-left font-semibold">Monthly Income</th>
                <th className="px-4 py-4 text-left font-semibold">Prediction</th>
              </tr>
            </thead>
            <tbody>
              {sortedResults.map((employee, idx) => {
                const risk = getRiskLevel(employee.prediction.details.leave_probability);
                return (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 font-semibold text-gray-700">{employee.index + 1}</td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${risk.bg} ${risk.color} ${risk.border} border`}>
                        {risk.level}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${risk.level === 'Critical' ? 'bg-red-500' : risk.level === 'High' ? 'bg-orange-500' : risk.level === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${employee.prediction.details.leave_probability * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                          {(employee.prediction.details.leave_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-700">{employee.data.Age}</td>
                    <td className="px-4 py-4 text-gray-700">{employee.data.Department}</td>
                    <td className="px-4 py-4 text-gray-700">{employee.data.JobRole}</td>
                    <td className="px-4 py-4 text-gray-700">{employee.data.YearsAtCompany}</td>
                    <td className="px-4 py-4 text-gray-700">${employee.data.MonthlyIncome?.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      {employee.prediction.prediction === 1 ? (
                        <AlertCircle className="w-5 h-5 text-red-600" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
