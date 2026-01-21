import * as dotenv from 'dotenv';
dotenv.config();

export const config = {
  apiKey: process.env.WYKOP_API_KEY || '',
  apiSecret: process.env.WYKOP_API_SECRET || '',
  refreshToken: process.env.WYKOP_REFRESH_TOKEN || '',
  baseUrl: 'https://wykop.pl/api/v3'
};
