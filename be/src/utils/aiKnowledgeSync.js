'use strict';

const http = require('http');
const https = require('https');

/** Refresh the Python RAG index after FAQ changes. A sync failure must not undo a saved FAQ. */
const refreshAiKnowledge = () => new Promise((resolve) => {
  const baseUrl = (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
  const adminKey = (process.env.AI_INTERNAL_API_KEY || '').trim();
  if (!adminKey) {
    console.warn('[AI Knowledge Sync] Skipped: AI_INTERNAL_API_KEY is not configured.');
    return resolve(false);
  }

  let url;
  try {
    url = new URL(`${baseUrl}/knowledge/reload-db`);
  } catch (error) {
    console.warn('[AI Knowledge Sync] Invalid AI_SERVICE_URL:', error.message);
    return resolve(false);
  }

  const transport = url.protocol === 'https:' ? https : http;
  const request = transport.request(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': '2',
      'X-AI-Admin-Key': adminKey,
    },
    timeout: 15000,
  }, (response) => {
    response.resume();
    response.on('end', () => {
      const synced = response.statusCode >= 200 && response.statusCode < 300;
      if (synced) {
        console.info('[AI Knowledge Sync] RAG index refreshed after FAQ change.');
      } else {
        console.warn(`[AI Knowledge Sync] Refresh failed with HTTP ${response.statusCode}.`);
      }
      resolve(synced);
    });
  });

  request.on('timeout', () => request.destroy(new Error('AI knowledge refresh timed out')));
  request.on('error', (error) => {
    console.warn('[AI Knowledge Sync] Could not refresh RAG index:', error.message);
    resolve(false);
  });
  request.end('{}');
});

module.exports = { refreshAiKnowledge };
