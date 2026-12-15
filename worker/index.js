// Worker in front of the static site:
// 1. sends skating.gr (no www) to https://www.skating.gr
// 2. handles the GitHub login for the CMS at /admin (routes /auth and /callback),
//    the same flow as sveltia-cms-auth. Needs two Worker secrets set in Cloudflare:
//    GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET (from a GitHub OAuth app whose
//    callback URL is https://www.skating.gr/callback).

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Page shown in the login popup: hands the result back to the CMS window.
function popup(status, content) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const html = `<!doctype html><html lang="el"><head><meta charset="utf-8"><title>Σύνδεση</title></head>
<body><p>${status === 'success' ? 'Συνδέθηκες. Το παράθυρο κλείνει…' : 'Η σύνδεση απέτυχε: ' + escape(content.error || '')}</p>
<script>
(() => {
  const msg = ${JSON.stringify(message)};
  window.addEventListener('message', ({ data, origin }) => {
    if (data === 'authorizing:github') window.opener?.postMessage(msg, origin);
  });
  window.opener?.postMessage('authorizing:github', '*');
})();
</script></body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      // Clear the one-time state cookie.
      'Set-Cookie': 'csrf-token=deleted; HttpOnly; Max-Age=0; Path=/; SameSite=Lax; Secure',
    },
  });
}

async function auth(url, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return popup('error', { provider: 'github', error: 'Λείπουν οι ρυθμίσεις GitHub στο Cloudflare.' });
  }
  const state = crypto.randomUUID().replaceAll('-', '');
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    scope: url.searchParams.get('scope') || 'repo,user',
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      'Set-Cookie': `csrf-token=${state}; HttpOnly; Max-Age=600; Path=/; SameSite=Lax; Secure`,
    },
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = request.headers.get('Cookie') || '';
  const saved = cookie.match(/(?:^|;\s*)csrf-token=([0-9a-f]+)/)?.[1];
  if (!code || !state || state !== saved) {
    return popup('error', { provider: 'github', error: 'Μη έγκυρο αίτημα. Δοκίμασε ξανά.' });
  }
  let token, error;
  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    ({ access_token: token, error } = await res.json());
  } catch {
    error = 'Δεν ήταν δυνατή η επικοινωνία με το GitHub.';
  }
  return token
    ? popup('success', { provider: 'github', token })
    : popup('error', { provider: 'github', error: error || 'Άγνωστο σφάλμα.' });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'skating.gr') {
      url.hostname = 'www.skating.gr';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/auth' || url.pathname === '/oauth/authorize') return auth(url, env);
    if (url.pathname === '/callback' || url.pathname === '/oauth/redirect') return callback(request, url, env);
    return env.ASSETS.fetch(request);
  },
};
