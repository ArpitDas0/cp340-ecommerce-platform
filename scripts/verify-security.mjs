// Read-only deployment check. Does not submit reviews or create Stripe sessions.
const origin = 'https://mossandmind.vercel.app';
const selectedHeaders = [
  'strict-transport-security',
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
];
const checks = [];
const results = [];

try {
  const http = await fetch('http://mossandmind.vercel.app/', {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
  });
  checks.push({
    name: 'HTTP redirects to the HTTPS origin',
    passed:
      [301, 302, 307, 308].includes(http.status) && http.headers.get('location') === `${origin}/`,
  });
  results.push({
    url: 'http://mossandmind.vercel.app/',
    status: http.status,
    location: http.headers.get('location'),
  });
  await http.body?.cancel();

  for (const path of ['/', '/collection', '/api/checkout']) {
    const response = await fetch(origin + path, {
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
    });
    const headers = Object.fromEntries(
      selectedHeaders.map((name) => [name, response.headers.get(name)]),
    );
    results.push({ url: origin + path, status: response.status, headers });
    checks.push(
      {
        name: `${path}: responds successfully or rejects the incomplete checkout reference`,
        passed: path === '/api/checkout' ? response.status === 400 : response.status === 200,
      },
      {
        name: `${path}: HSTS enabled`,
        passed: /max-age=[1-9]\d*/.test(headers['strict-transport-security'] ?? ''),
      },
      {
        name: `${path}: framing denied`,
        passed:
          headers['x-frame-options'] === 'DENY' &&
          /frame-ancestors 'none'/.test(headers['content-security-policy'] ?? ''),
      },
      {
        name: `${path}: MIME sniffing disabled`,
        passed: headers['x-content-type-options'] === 'nosniff',
      },
    );
    await response.body?.cancel();
  }
} catch (error) {
  checks.push({ name: 'Network verification completed', passed: false });
  results.push({ error: error instanceof Error ? error.message : 'Verification failed' });
}

console.log(
  JSON.stringify({ verifiedAt: new Date().toISOString(), origin, checks, results }, null, 2),
);
if (checks.some(({ passed }) => !passed)) process.exitCode = 1;
