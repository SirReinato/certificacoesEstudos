import { expect, test } from '@playwright/test';

test('prepara cartões com fonte oficial e aguarda a confirmação para gravar', async ({ page }) => {
  const user = { id: 'test-user', email: 'local@example.test', aud: 'authenticated' };
  const writes: string[] = [];
  let sourceRequests = 0;
  await page.addInitScript(user => localStorage.setItem('sb-study-test-auth-token', JSON.stringify({
    access_token: 'test-token', refresh_token: 'test-refresh', token_type: 'bearer',
    expires_at: Math.floor(Date.now() / 1000) + 86400, user,
  })), user);
  await page.route('https://study-test.supabase.co/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.split('/').at(-1);
    let json: unknown = [];
    if (path === 'user') json = { ...user };
    if (path === 'settings') json = { ai: { provider: 'nvidia', model: 'fixture-model', apiKey: 'test-token' } };
    if (request.method() === 'POST') {
      writes.push(path!);
      json = path === 'contents' ? { id: 'saved-material' } : [{ id: 'saved-card' }];
    }
    await route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });
  const url = 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-get-started-docker-cli';
  const excerpt = 'O Azure Container Registry armazena imagens de contêiner. Um repositório agrupa imagens relacionadas e uma tag identifica uma versão. Para recuperar a imagem certa, indique o endereço do registro, o nome do repositório e a tag.';
  await page.route('**/api/ai/source', route => {
    sourceRequests += 1;
    expect(route.request().postDataJSON()).toEqual({ url });
    return route.fulfill({ json: { url, html: '<main><div class="content"><h1>Azure Container Registry</h1></div>'
      + '<div class="content"><p>' + excerpt + '</p></div></main>' } });
  });
  await page.route('**/api/nvidia/v1/chat/completions', route => {
    expect(JSON.stringify(route.request().postDataJSON())).toContain(excerpt);
    return route.fulfill({ json: { choices: [{ message: { content: JSON.stringify({
      studyGuide: [{ title: 'ACR', content: excerpt }],
      flashcards: [{ front: 'O que identifica a versão da imagem?', back: 'A tag.', format: 'flip' }],
    }) } }] } });
  });
  await page.goto('/');
  await page.getByText('Estudar o reforço preparado', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Reforço preparado' })).toBeVisible();
  await expect(page.getByText('O que identifica a versão da imagem?')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Fonte dos cartões no Microsoft Learn' })).toHaveAttribute('href', url);
  expect(writes).toEqual([]);
  await page.getByRole('link', { name: /configurações/i }).first().click();
  await expect(page.getByRole('heading', { name: /configurações/i })).toBeVisible();
  await page.getByRole('link', { name: /dashboard/i }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.getByText('Estudar o reforço preparado', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Reforço preparado' })).toBeVisible();
  expect(sourceRequests).toBe(1);
  await page.getByRole('button', { name: 'Salvar cartões na biblioteca' }).click();
  await expect(page.getByText('1 cartão adicionado à biblioteca.')).toBeVisible();
  expect(writes).toEqual(['contents', 'flashcards']);
});
