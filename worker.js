/**
 * Optional Cloudflare Worker Proxy (Zero-Setup Multi-Device AI)
 * Deploy free on https://workers.cloudflare.com
 * Add Secret Variable: GEMINI_API_KEY = your_key_from_aistudio
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }
    if (request.method !== 'POST') {
      return new Response('Rover Vision AI Proxy Ready', { headers: cors });
    }

    const url = new URL(request.url);
    const model = url.searchParams.get('model') || 'gemini-2.5-flash';
    const body = await request.text();

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body
      }
    );

    const data = await upstream.text();
    return new Response(data, {
      status: upstream.status,
      headers: { ...cors, 'Content-Type': 'application/json' }
    });
  }
};
