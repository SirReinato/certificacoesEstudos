const officialHost = 'https://learn.microsoft.com';
const allowedPath = /^\/[a-z]{2}-[a-z]{2}\/azure\/[a-z0-9/-]+$/;
const maxBytes = 1_000_000;

function officialUrl(value, base = officialHost) {
  const url = new URL(value, base);
  if (url.origin !== officialHost || url.username || url.password || !allowedPath.test(url.pathname)) {
    throw new Error('Fonte fora do Microsoft Learn.');
  }
  return new URL(url.pathname, officialHost);
}

export async function fetchOfficialSource(value) {
  let url;
  try {
    if (typeof value !== 'string' || value.length > 350) throw new Error('URL inválida.');
    url = officialUrl(value);
  } catch {
    return Response.json({ error: 'Informe uma página Azure do Microsoft Learn.' }, { status: 400 });
  }

  try {
    const signal = AbortSignal.timeout(10_000);
    for (let hops = 0; hops < 3; hops++) {
      const upstream = await fetch(url, {
        redirect: 'manual',
        headers: { Accept: 'text/html' },
        signal,
      });
      const location = upstream.headers.get('location');
      if (upstream.status >= 300 && upstream.status < 400 && location) {
        await upstream.body?.cancel();
        url = officialUrl(location, url);
        continue;
      }
      if (!upstream.ok || !upstream.headers.get('content-type')?.includes('text/html') || !upstream.body) {
        await upstream.body?.cancel();
        break;
      }
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let bytes = 0;
      let html = '';
      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) return Response.json({ html: html + decoder.decode(), url: url.href }, { headers: { 'Cache-Control': 'no-store' } });
        bytes += chunk.byteLength;
        if (bytes > maxBytes) {
          await reader.cancel();
          break;
        }
        html += decoder.decode(chunk, { stream: true });
      }
      break;
    }
  } catch {
    // The linked page remains available for manual study.
  }
  return Response.json({ error: 'Não foi possível consultar a página oficial.' }, { status: 502 });
}
