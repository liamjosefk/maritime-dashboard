const https = require('https');

exports.handler = async function(event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not set in environment variables' })
    };
  }

  const prompt = `You are running the maritime newsletter "news today" task. Search for today's maritime industry news articles for a daily newsletter. Cover these 3 categories:

1. Local (Oregon or Vancouver WA area ports, shipping, waterways — Portland, Vancouver USA, Longview, Kalama, Coos Bay, Astoria, Columbia River, Willamette River, ILWU Local 8, Oregon Container Terminal, Harbor Industrial Terminal 6, Dredge Oregon, Columbia River Pilots, Pacific Northwest Waterways Association, US Coast Guard Pacific Northwest)

2. National (US maritime industry — ports, Coast Guard, MARAD, Navy shipbuilding, inland waterways, Jones Act, port infrastructure, US-flagged vessels, maritime workforce, Great Lakes, Gulf Coast)

3. Global (international shipping — container, bulk carriers, tankers, LNG carriers, port operations, vessel news, ocean freight, IMO regulations, decarbonization, maritime technology, green shipping)

STRICT RULES: NO political content, NO Trump, NO tariffs, NO trade policy, NO executive orders, NO legislation, NO elections, NO military conflicts (Iran, Hormuz, Russia, Ukraine, Gaza). NO paywalled articles. NO articles older than 72 hours.

INCLUDE ONLY: vessel news, port operations, infrastructure, technology, safety, environment, labor/workforce, cargo volumes, industry trends, cruise operations.

Check these publications first: Oregonian, Portland Business Journal, The Columbian, Daily Astorian, OPB, gCaptain, WorkBoat, Marine Log, Maritime Executive, Splash 24/7, Marine Link, Dredge Wire, Journal of Commerce Maritime, Seatrade Maritime, TradeWinds, American Shipper, Pacific Maritime Magazine.

Only include articles with VERIFIED direct links to the specific article (not homepages, not section pages, not paywalled).

Return ONLY raw JSON with no markdown and no code blocks:
{"articles":[{"id":1,"category":"local","headline":"exact headline","summary":"1-2 sentence summary","source":"Source Name","url":"https://direct-article-url.com/path","date":"Month Day Year"}],"categoryStatus":{"local":"green","national":"green","global":"green"},"localNote":"only if no local articles"}

categoryStatus: green=3+ articles, orange=1-2 found, red=none. Aim for 9+ total.`;

  const requestBody = JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 4000,
    tools: [{ type: 'web_search_20250305', name: 'web_search' }],
    messages: [{ role: 'user', content: prompt }]
  });

  const result = await new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestBody),
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'web-search-2025-03-05'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, body: data });
      });
    });

    req.on('error', reject);
    req.setTimeout(55000, () => {
      req.destroy();
      reject(new Error('Request timeout after 55 seconds'));
    });
    req.write(requestBody);
    req.end();
  });

  if (result.status !== 200) {
    let errMsg = `Anthropic API returned ${result.status}`;
    try {
      const errBody = JSON.parse(result.body);
      errMsg = errBody.error?.message || errMsg;
    } catch(e) {}
    return {
      statusCode: result.status,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: errMsg })
    };
  }

  let parsed;
  try {
    const apiResponse = JSON.parse(result.body);
    let jsonStr = '';
    for (const block of (apiResponse.content || [])) {
      if (block.type === 'text') jsonStr += block.text;
    }
    jsonStr = jsonStr.trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');
    parsed = JSON.parse(jsonStr);
  } catch(e) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Failed to parse response: ' + e.message })
    };
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify(parsed)
  };
};
