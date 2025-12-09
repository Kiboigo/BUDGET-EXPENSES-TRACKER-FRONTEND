import React, { useState } from 'react';
import { runAllApiTests } from '../../utils/apiTest';

interface ApiTestResults {
  successful: number;
  total: number;
  results: Array<{
    name: string;
    success: boolean;
  }>;
}

const ApiTestComponent: any = () => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [results, setResults] = useState<ApiTestResults | null>(null);

  const handleRunTests = async () => {
    setIsRunning(true);
    try {
      const testResults = await runAllApiTests();
      setResults(testResults);
    } catch (error: any) {
      console.error('Error running API tests:', error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">API Connection Test</h2>
        <button
          onClick={handleRunTests}
          disabled={isRunning}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isRunning ? 'Running Tests...' : 'Run API Tests'}
        </button>
      </div>

      {results && (
        <div className="mt-4">
          <div className="mb-3">
            <span className="font-medium">Summary: </span>
            <span className={`font-bold ${results.successful === results.total ? 'text-green-600' : 'text-red-600'}`}>
              {results.successful}/{results.total} tests passed
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-gray-700">Test Results:</h3>
            {results.results.map((result, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                <span className="text-sm">{result.name}</span>
                <span className={`text-sm font-medium ${result.success ? 'text-green-600' : 'text-red-600'}`}>
                  {result.success ? '✅ PASSED' : '❌ FAILED'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 rounded border-l-4 border-blue-400">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> This component tests the connection to your backend API endpoints.
          Check the browser console for detailed logs and the developer network tab for request details.
        </p>
      </div>
    </div>
  );
};

export default ApiTestComponent;