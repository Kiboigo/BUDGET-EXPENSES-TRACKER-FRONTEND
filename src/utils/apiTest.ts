import { baseQueryWithAuth } from './baseQuery';
import toast from 'react-hot-toast';

// Test basic backend connectivity
export const testBackendConnection = async () => {
  try {
    console.log('🔍 Testing backend connection...');
    console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000');
    
    // Test a simple endpoint that should exist
    const result = await baseQueryWithAuth('/health', {} as any, {});
    
    if (result.error) {
      console.error('❌ Backend connection failed:', result.error);
      toast.error(`Backend connection failed: ${result.error.status || 'Unknown error'}`);
      return false;
    } else {
      console.log('✅ Backend connection successful');
      toast.success('Backend connection successful!');
      return true;
    }
  } catch (error) {
    console.error('❌ Backend connection error:', error);
    toast.error(`Backend connection error: ${error.message}`);
    return false;
  }
};

// Test authentication endpoint
export const testAuthEndpoint = async () => {
  try {
    console.log('🔍 Testing authentication endpoint...');
    
    // This should return 401 if backend is running and secured
    const result = await baseQueryWithAuth('/auth/signin', {} as any, {});
    
    if (result.error) {
      if (result.error.status === 401) {
        console.log('✅ Auth endpoint is accessible (unauthorized as expected)');
        toast.success('Auth endpoint is working!');
        return true;
      } else {
        console.error('❌ Auth endpoint error:', result.error);
        toast.error(`Auth endpoint error: ${result.error.status}`);
        return false;
      }
    } else {
      console.log('✅ Auth endpoint is working');
      toast.success('Auth endpoint is working!');
      return true;
    }
  } catch (error) {
    console.error('❌ Auth endpoint error:', error);
    toast.error(`Auth endpoint error: ${error.message}`);
    return false;
  }
};

// Test users endpoint
export const testUsersEndpoint = async () => {
  try {
    console.log('🔍 Testing users endpoint...');
    
    // This should return 401 if no token is provided
    const result = await baseQueryWithAuth('/users/get-all', {} as any, {});
    
    if (result.error) {
      if (result.error.status === 401) {
        console.log('✅ Users endpoint is accessible (unauthorized as expected)');
        toast.success('Users endpoint is working!');
        return true;
      } else {
        console.error('❌ Users endpoint error:', result.error);
        toast.error(`Users endpoint error: ${result.error.status}`);
        return false;
      }
    } else {
      console.log('✅ Users endpoint is working');
      toast.success('Users endpoint is working!');
      return true;
    }
  } catch (error) {
    console.error('❌ Users endpoint error:', error);
    toast.error(`Users endpoint error: ${error.message}`);
    return false;
  }
};

// Run all tests
export const runAllApiTests = async () => {
  console.log('🚀 Running API connection tests...');
  toast.loading('Testing API connection...', { id: 'api-test' });
  
  const tests = [
    { name: 'Backend Connection', test: testBackendConnection },
    { name: 'Auth Endpoint', test: testAuthEndpoint },
    { name: 'Users Endpoint', test: testUsersEndpoint },
  ];
  
  const results = [];
  
  for (const { name, test } of tests) {
    console.log(`\n📋 Running ${name} test...`);
    const result = await test();
    results.push({ name, success: result });
  }
  
  const successfulTests = results.filter(r => r.success).length;
  const totalTests = results.length;
  
  console.log('\n📊 Test Results:');
  results.forEach(result => {
    console.log(`${result.success ? '✅' : '❌'} ${result.name}: ${result.success ? 'PASSED' : 'FAILED'}`);
  });
  
  console.log(`\n🎯 Summary: ${successfulTests}/${totalTests} tests passed`);
  
  if (successfulTests === totalTests) {
    toast.success(`All API tests passed! (${successfulTests}/${totalTests})`, { id: 'api-test' });
  } else {
    toast.error(`Some API tests failed. ${successfulTests}/${totalTests} passed`, { id: 'api-test' });
  }
  
  return { successful: successfulTests, total: totalTests, results };
};