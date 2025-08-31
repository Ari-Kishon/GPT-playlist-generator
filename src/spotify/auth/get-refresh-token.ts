// spotify-auth.ts
import fs from 'fs';
import express from 'express';
import * as dotenv from 'dotenv';

dotenv.config();

const client_id = process.env.SPOTIFY_CLIENT_ID!;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET!;
const redirect_uri = 'http://localhost:54321/callback';
const port = 54321;
const scopes = 'playlist-modify-private'; // adjust scopes as needed

export const getRefreshToken = async () => {
    if (!client_id || !client_secret) {
        console.error('Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET environment variables.');
        process.exit(1);
    }

    const app = express();

    app.get('/callback', async (req, res) => {
        const code = req.query.code as string;
        if (!code) {
            res.send('No code found in the query parameters.');
            return;
        }

        // Exchange code for access_token and refresh_token
        const params = new URLSearchParams();
        params.append('grant_type', 'authorization_code');
        params.append('code', code);
        params.append('redirect_uri', redirect_uri);

        const authOptions: RequestInit = {
            method: 'POST',
            headers: {
                Authorization: 'Basic ' + Buffer.from(client_id + ':' + client_secret).toString('base64'),
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString(),
        };

        try {
            const tokenResponse = await fetch('https://accounts.spotify.com/api/token', authOptions);
            const tokenData = await tokenResponse.json();

            if (tokenData.error) {
                console.error('Error retrieving tokens:', tokenData.error_description);
                res.send('Error retrieving tokens: ' + tokenData.error_description);
                return;
            }

            const refresh_token = tokenData.refresh_token;

            res.send('Tokens received! You can close this window.');

            fs.appendFileSync('.env', `SPOTIFY_REFRESH_TOKEN=${refresh_token}\n`);
            console.warn(
                `please store these tokens into the "SPOTIFY_REFRESH_TOKEN" environment variable via dotenv or CI secret
                `
            );

            // Close the server after tokens are retrieved
            server.close(() => {
                process.exit(0);
            });
        } catch (error) {
            console.error('Error fetching tokens:', error);
            res.send('Error fetching tokens.');
        }
    });

    const server = app.listen(port, () => {
        console.log(`Listening on port ${port}.`);
        const authUrl =
            'https://accounts.spotify.com/authorize?' +
            new URLSearchParams({
                response_type: 'code',
                client_id: client_id,
                scope: scopes,
                redirect_uri: redirect_uri,
            }).toString();
        console.log('Open browser to authorize application:', '\n', `---->`, authUrl);
    });
};
