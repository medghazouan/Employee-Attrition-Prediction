import { CheckCircle, AlertCircle, TrendingUp, TrendingDown, Lightbulb, Award, MessageSquare, DollarSign, Target, Users } from 'lucide-react';

export const PredictionDisplay = ({ prediction, onReset }) => {
  // Extract probabilities from backend response
  const leaveProb = prediction.details?.leave_probability || 0;
  const stayProb = prediction.details?.stay_probability || 0;
  const isHighRisk = leaveProb > 0.5;

  // Generate retention advice based on risk level
  const getRetentionAdvice = () => {
    const leavePct = leaveProb * 100;
    
    if (leavePct >= 70) {
      return {
        urgency: "IMMEDIATE ACTION REQUIRED",
        urgencyColor: "text-red-700",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        advice: [
          { icon: MessageSquare, text: "Schedule an immediate one-on-one meeting to understand concerns and career aspirations" },
          { icon: DollarSign, text: "Review compensation package - consider salary adjustment or performance bonus" },
          { icon: Target, text: "Offer career advancement opportunities or leadership roles in upcoming projects" },
          { icon: Award, text: "Provide recognition and demonstrate value through awards or public acknowledgment" },
          { icon: Users, text: "Involve in strategic decision-making and give more autonomy in their work" }
        ]
      };
    } else if (leavePct >= 50) {
      return {
        urgency: "HIGH PRIORITY ATTENTION",
        urgencyColor: "text-orange-700",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        advice: [
          { icon: MessageSquare, text: "Conduct a career development discussion within the next week" },
          { icon: Target, text: "Set clear growth path and discuss promotion timeline" },
          { icon: Award, text: "Increase engagement through challenging projects aligned with their interests" },
          { icon: DollarSign, text: "Review benefits package and consider additional perks or flexibility" },
          { icon: Users, text: "Improve work-life balance through flexible scheduling or remote work options" }
        ]
      };
    } else if (leavePct >= 30) {
      return {
        urgency: "MODERATE MONITORING NEEDED",
        urgencyColor: "text-yellow-700",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
        advice: [
          { icon: MessageSquare, text: "Schedule regular check-ins to maintain engagement and address concerns early" },
          { icon: Target, text: "Ensure clear goals and provide regular feedback on performance" },
          { icon: Award, text: "Recognize contributions publicly and celebrate achievements" },
          { icon: Users, text: "Foster team collaboration and strengthen workplace relationships" },
          { icon: Lightbulb, text: "Offer professional development opportunities like training or conferences" }
        ]
      };
    } else {
      return {
        urgency: "EMPLOYEE IS ENGAGED",
        urgencyColor: "text-green-700",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        advice: [
          { icon: Award, text: "Continue providing recognition and appreciation for their work" },
          { icon: Target, text: "Maintain clear communication about company vision and their role in it" },
          { icon: Lightbulb, text: "Offer growth opportunities to keep them challenged and engaged" },
          { icon: Users, text: "Encourage mentorship opportunities where they can guide others" },
          { icon: MessageSquare, text: "Keep regular touchpoints to ensure continued satisfaction" }
        ]
      };
    }
  };

  const retentionData = getRetentionAdvice();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Main Prediction Card */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        {/* Alert Header */}
        <div className={`flex items-center gap-3 p-4 rounded-lg mb-6 ${
          isHighRisk 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-green-50 border border-green-200'
        }`}>
          {isHighRisk ? (
            <AlertCircle className="w-8 h-8 text-red-600" />
          ) : (
            <CheckCircle className="w-8 h-8 text-green-600" />
          )}
          <div className="flex-1">
            <h2 className={`text-2xl font-bold ${
              isHighRisk ? 'text-red-700' : 'text-green-700'
            }`}>
              {prediction.risk_level}
            </h2>
            <p className="text-gray-700 mt-1">
              {prediction.prediction_text}
            </p>
          </div>
        </div>

        {/* Probability Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Leave Probability */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-5 border border-red-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-gray-700">Probability of Leaving</span>
              </div>
            </div>
            <div className="text-4xl font-bold text-red-600 mb-2">
              {(leaveProb * 100).toFixed(1)}%
            </div>
            <div className="w-full bg-red-200 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-red-600 transition-all duration-500"
                style={{ width: `${leaveProb * 100}%` }}
              />
            </div>
          </div>

          {/* Stay Probability */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5 border border-green-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-gray-700">Probability of Staying</span>
              </div>
            </div>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {(stayProb * 100).toFixed(1)}%
            </div>
            <div className="w-full bg-green-200 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-green-600 transition-all duration-500"
                style={{ width: `${stayProb * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Retention Strategies Card */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        <div className={`flex items-center gap-3 p-4 rounded-lg mb-6 ${retentionData.bgColor} border ${retentionData.borderColor}`}>
          <Lightbulb className={`w-8 h-8 ${retentionData.urgencyColor}`} />
          <div>
            <h3 className={`text-xl font-bold ${retentionData.urgencyColor}`}>
              {retentionData.urgency}
            </h3>
            <p className="text-gray-600 text-sm mt-1">
              Recommended retention strategies for this employee
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {retentionData.advice.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0 w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-cyan-600" />
                </div>
                <p className="text-gray-700 flex-1 pt-2">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={onReset}
        className="w-full py-4 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
      >
        Analyze Another Employee
      </button>
    </div>
  );
};