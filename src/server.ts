import express from 'express';
import { refreshUserToken } from './auth';
import { setAuthToken, api } from './api';
import { getUserContent, deleteContent } from './deleter';

export const startServer = (appToken: string) => {
    return new Promise<void>((resolve, reject) => {
        const app = express();
        const port = 1234;

        app.get('/callback', async (req, res) => {
            const { token, rtoken } = req.query;

            if (token && rtoken) {
                res.send('Login successful! You can close this window and return to the console.');
                
                console.log('Received tokens from callback.');
                // Wykop v3 connect usually returns token and rtoken (refresh token) in query params
                // We can use the token directly or refresh it.
                // Let's use the token directly if it's an access token.
                
                try {
                    setAuthToken(token as string);
                    
                    // Verify User
                    const profileRes = await api.get('/profile/short');
                    const username = profileRes.data.data.username;
                    console.log(`Logged in as: ${username}`);
                    
                    // Proceed with deletion logic
                    // Since we are inside the server callback, we might want to trigger the main logic here
                    // or resolve the promise to let main() continue.
                    // However, main() is waiting. Let's resolve with the token.
                    
                    // But we can't easily pass data back to the main flow if it's just waiting for the server to start.
                    // We need a way to signal the main flow.
                    
                    // Let's just run the logic here for simplicity or emit an event.
                    // For this script, running it here is fine.
                    
                    console.log('Starting deletion process automatically...');
                    const content = await getUserContent(username);
                    await deleteContent(content);
                    console.log('Done. You can stop the server now (Ctrl+C).');
                    
                    process.exit(0);
                    
                } catch (error: any) {
                    console.error('Error during post-login operations:', error.message);
                    res.status(500).send('Error occurred.');
                }
                
            } else {
                res.status(400).send('Missing token or rtoken in callback.');
            }
        });

        app.listen(port, () => {
            console.log(`Server listening at http://localhost:${port}`);
            console.log(`Callback URL: http://localhost:${port}/callback`);
        });
    });
};
