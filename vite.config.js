import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'leetcode-stats-dev-api',
      configureServer(server) {
        server.middlewares.use('/api/leetcode-stats', async (request, response) => {
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.setHeader('Cache-Control', 'no-store');
          if (request.method !== 'GET') {
            response.statusCode = 405;
            response.end(JSON.stringify({ error: 'Method not allowed' }));
            return;
          }

          try {
            const query = 'query ($username: String!) { matchedUser(username: $username) { submitStats { acSubmissionNum { difficulty count } } } }';
            const params = new URLSearchParams({ query, variables: JSON.stringify({ username: 'Sarthak_Tanpure_01' }) });
            const upstream = await fetch(`https://leetcode.com/graphql?${params}`, {
              headers: { Accept: 'application/json', Referer: 'https://leetcode.com/' },
              signal: AbortSignal.timeout(10000),
            });
            if (!upstream.ok) throw new Error(`LeetCode returned ${upstream.status}`);
            const payload = await upstream.json();
            const counts = payload?.data?.matchedUser?.submitStats?.acSubmissionNum;
            if (!Array.isArray(counts) || !counts.some((entry) => ['Easy', 'Medium', 'Hard'].includes(entry.difficulty))) {
              throw new Error(payload?.errors?.[0]?.message || 'LeetCode returned no difficulty counts for this username');
            }
            response.statusCode = 200;
            response.end(JSON.stringify({ counts, updatedAt: Date.now() }));
          } catch (error) {
            response.statusCode = 502;
            response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'LeetCode request failed' }));
          }
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lenis'],
        }
      }
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 3000,
    open: false
  }
})
