import { getAppToken, getConnectUrl } from './auth';
import { setAuthToken } from './api';
import { startServer } from './server';
import { config } from './config';
import * as readline from 'readline';

// We don't need readline for the server flow necessarily, but maybe for manual override.
// But the user specifically asked for a server to handle the callback.

const main = async () => {
    console.log('Wykop Cleaner v1.0');
    
    try {
        // 1. App Authentication
        console.log('Authenticating app...');
        const appToken = await getAppToken();
        setAuthToken(appToken);

        // 2. Start Local Server for Callback
        // The user said: "Musze wpisac go przed stworzeniem applikacji wykopu takze musissz mi go podac"
        // "Zeby zalogowac uzytkownika musisz postawic serwer i dodac endpoint callbacka ktory ustawilem tworzac aplikacje http://localhost:1234/callback"
        
        // So we start the server.
        startServer(appToken);

        // 3. Generate and Display Connect URL
        const connectUrl = await getConnectUrl();
        if (connectUrl) {
            console.log(`\nPlease visit this URL to login: ${connectUrl}`);
            console.log('Waiting for callback on http://localhost:1234/callback ...');
        } else {
            console.error('Failed to generate Connect URL.');
            process.exit(1);
        }

    } catch (error: any) {
        console.error('An error occurred:', error.message);
        if (error.response) {
            console.error('Response data:', JSON.stringify(error.response.data, null, 2));
        }
    }
};

main();
