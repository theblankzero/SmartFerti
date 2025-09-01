import { useState } from 'react';
import { Brain, TrendingUp, CheckCircle, AlertTriangle, ShoppingCart } from 'lucide-react';
import { apiPost } from '@/react-app/hooks/useApi';
import type { SensorReading, Recommendation } from '@/shared/types';

interface RecommendationPanelProps {
  sensorData: SensorReading | null;
  onRecommendationGenerated: (recommendation: Recommendation) => void;
}

export default function RecommendationPanel({ sensorData, onRecommendationGenerated }: RecommendationPanelProps) {
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);

  const generateRecommendation = async () => {
    if (!sensorData) return;
    
    setLoading(true);
    try {
      const result = await apiPost<Recommendation>('/api/recommendations', sensorData);
      if (result.success && result.data) {
        setRecommendation(result.data);
        onRecommendationGenerated(result.data);
      }
    } catch (error) {
      console.error('Failed to generate recommendation:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-50';
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getConfidenceText = (score: number) => {
    if (score >= 0.8) return 'High Confidence';
    if (score >= 0.6) return 'Medium Confidence';
    return 'Low Confidence';
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-blue-100">
            <Brain className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">AI Fertilizer Recommendation</h2>
            <p className="text-sm text-gray-600">Neural network-powered soil analysis</p>
          </div>
        </div>
        
        <button
          onClick={generateRecommendation}
          disabled={!sensorData || loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4" />
              <span>Generate</span>
            </>
          )}
        </button>
      </div>

      {recommendation && (
        <div className="space-y-6">
          {/* Confidence Score */}
          <div className={`p-4 rounded-lg ${getConfidenceColor(recommendation.confidence_score || 0)}`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold">{getConfidenceText(recommendation.confidence_score || 0)}</span>
              <span className="text-sm font-mono">{((recommendation.confidence_score || 0) * 100).toFixed(1)}%</span>
            </div>
          </div>

          {/* NPK Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="font-semibold text-gray-700">Nitrogen (N)</span>
              </div>
              <div className="text-2xl font-bold text-green-600">
                {recommendation.recommended_nitrogen}
                <span className="text-sm font-normal text-gray-500 ml-1">kg/ha</span>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="font-semibold text-gray-700">Phosphorus (P)</span>
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {recommendation.recommended_phosphorus}
                <span className="text-sm font-normal text-gray-500 ml-1">kg/ha</span>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="font-semibold text-gray-700">Potassium (K)</span>
              </div>
              <div className="text-2xl font-bold text-purple-600">
                {recommendation.recommended_potassium}
                <span className="text-sm font-normal text-gray-500 ml-1">kg/ha</span>
              </div>
            </div>
          </div>

          {/* Recommendation Text */}
          {recommendation.recommendation_text && (
            <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-200">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-gray-800 mb-1">Detailed Recommendations</h4>
                  <p className="text-gray-600">{recommendation.recommendation_text}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="flex justify-center pt-4">
            <button className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl">
              <ShoppingCart className="w-4 h-4" />
              <span>Shop Recommended Fertilizers</span>
            </button>
          </div>
        </div>
      )}

      {!recommendation && !loading && (
        <div className="text-center py-8">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">Click "Generate" to get AI-powered fertilizer recommendations based on your current sensor readings.</p>
        </div>
      )}
    </div>
  );
}
