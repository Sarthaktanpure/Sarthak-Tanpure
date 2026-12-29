const LEETCODE_QUERY = `query ($username: String!) {
  matchedUser(username: $username) {
    submitStats { acSubmissionNum { difficulty count } }
  }
}`;

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const params = new URLSearchParams({
      query: LEETCODE_QUERY,
      variables: JSON.stringify({ username: 'Sarthak_Tanpure_01' }),
    });
    const upstream = await fetch(`https://leetcode.com/graphql?${params}`, {
      headers: { Accept: 'application/json', Referer: 'https://leetcode.com/' },
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) return response.status(502).json({ error: `LeetCode returned ${upstream.status}` });

    const payload = await upstream.json();
    const counts = payload?.data?.matchedUser?.submitStats?.acSubmissionNum;
    if (!Array.isArray(counts) || !counts.some((entry) => ['Easy', 'Medium', 'Hard'].includes(entry.difficulty))) {
      return response.status(502).json({ error: payload?.errors?.[0]?.message || 'LeetCode returned no difficulty counts for this username' });
    }

    return response.status(200).json({ counts, updatedAt: Date.now() });
  } catch (error) {
    return response.status(502).json({ error: error instanceof Error ? error.message : 'LeetCode request failed' });
  }
}

