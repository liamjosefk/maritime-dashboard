exports.handler = async function(event, context) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'API key not configured. Add ANTHROPIC_API_KEY to Netlify environment variables.' })
    };
  }

  const prompt = `You are running the maritime newsletter "news today" task. Search for today's maritime industry news articles for a daily newsletter. Cover these 3 categories:

1. Local (Oregon or Vancouver WA area ports, shipping, waterways — Portland, Vancouver USA, Longview, Kalama, Coos Bay, Astoria, Columbia River, Willamette River, ILWU Local 8, Oregon Container Terminal, Harbor Industrial Terminal 6, Dredge Oregon, Columbia River Pilots, Pacific Northwest Waterways Association, US Coast Guard Pacific Northwest)

2. National (US maritime industry — ports, Coast Guard, MARAD, Navy shipbuilding, inland waterways, Jones Act, port infrastructure, US-flagged vessels, maritime workforce, Great Lakes, Gulf Coast)

3. Global (international shipping — container, bulk carriers, tankers, LNG carriers, port operations, vessel news, ocean freight, IMO regulations, decarbonization, maritime technology, green shipping)

STRICT RULES — EXCLUDE ALL OF THE FOLLOWING:
- NO political content whatsoever
- NO mentions of Trump, tariffs, trade policy, executive orders
- NO legislation or government negotiations
- NO elections or political campaigns  
- NO military conflicts (Iran, Hormuz, Russia, Ukraine, Gaza, Red Sea conflict)
- NO paywalled articles
- NO articles older than 72 hours

INCLUDE ONLY:
- Vessel news (launches, deliveries, groundings, salvage, milestones)
- Port operations (cargo volumes, terminal expansions, infrastructure)
- Shipbuilding (contracts, keel layings, deliveries, milestones)
- Technology and innovation (autonomous vessels, green fuels, digital systems)
- Safety and environment (spills, accidents, NTSB reports, IMO regulations)
- Labor and workforce (union contracts, hiring, training programs)
- Cargo volumes and industry trends
- Cruise and passenger vessel operations

Check these publications first: Oregonian, Portland Business Journal, The Columbian, Daily Astorian, OPB, gCaptain, WorkBoat, Marine Log, Maritime Executive, Splash 24/7, Marine Link, Dredge Wire, Journal of Commerce Maritime, Seatrade Maritime, TradeWinds, American Shipper, Pacific Maritime Magazine.

Only include articles with VERIFIED direct links to the specific article (not homepages, not section pages, not paywalled).

Return ONLY raw JSON — no markdown, no code blocks, no explanation. Exact format:
{
  "articles": [
    {
      "id": 1,
      "category": "local",
      "headline": "exact article headline",
      "summary": "1-2 sentence factual summary of key facts and impact",
      "source": "Publication Name",
      "url": "https://direct-article-url.com/specific-article-path",
      "date": "Month Day, Year"
    }
  ],
  "categoryStatus": {
    "local": "green",
    "national": "green",
    "global": "green"
  },
  "localNote": "only include this field if no local articles found"
}

Category status values: green = 3+ articles found easily, orange = 1-2 articles found with difficulty, red = no eligible articles found.
Aim for at least 9 total articles (3 per category minimum).`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'web-search-2025-03-05'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data.error?.message || 'Anthropic API error' })
      };
    }

    let jsonStr = '';
    for (const block of (data.content || [])) {
      if (block.type === 'text') jsonStr += block.text;
    }

    jsonStr = jsonStr.trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');

    const parsed = JSON.parse(jsonStr);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(parsed)
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: err.message })
    };
  }
};
