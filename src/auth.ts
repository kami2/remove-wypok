import { api } from './api';
import { config } from './config';

export const getAppToken = async () => {
  try {
    console.log('Authenticating application...');
    const response = await api.post('/auth', {
        data: {
            key: config.apiKey,
            secret: config.apiSecret
        }
    });
    
    console.log('App authentication successful.');
    return response.data.data.token;
  } catch (error: any) {
    console.error('App authentication failed:', error.response?.data || error.message);
    throw error;
  }
};

export const getConnectUrl = async () => {
    try {
        console.log('Fetching connect URL...');
        const response = await api.get('/connect');
        // Log the response to help debug if the structure is different
        // console.log('Connect Response:', JSON.stringify(response.data, null, 2));
        return response.data?.data?.connect_url || response.data?.data?.url || response.data?.data; 
    } catch (error: any) {
        console.error('Failed to get connect URL:', error.response?.data || error.message);
        return null;
    }
}

export const refreshUserToken = async (token: string) => {
    try {
        console.log('Refreshing user token...');
        // The API accepts either a refresh_token or a login cookie.
        // We'll try sending it as 'refresh_token'.
        const response = await api.post('/refresh-token', {
            data: {
                refresh_token: token
            }
        });
        
        console.log('User token refreshed.');
        return response.data.data.token;
    } catch (error: any) {
        console.error('Failed to refresh user token:', error.response?.data || error.message);
        throw error;
    }
}
