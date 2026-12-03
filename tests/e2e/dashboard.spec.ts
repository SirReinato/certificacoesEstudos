import { expect, test } from '@playwright/test';

test('Home usa uma única ação e indica que a biblioteca está vazia', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sb-study-test-auth-token', JSON.stringify({
      access_token: 'test-token', refresh_token: 'test-refresh', token_type: 'bearer',
      expires_at: Math.floor(Date.now() / 1000) + 86400,
      user: { id: 'test-user', email: 'local@example.test', aud: 'authenticated' },
    }));
  });
  await page.route('https://study-test.supabase.co/**', route => route.fulfill({
    json: [], headers: { 'access-control-allow-origin': '*' },
  }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Estudar agora' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Adicionar material' })).toHaveAttribute('href', '/biblioteca/novo');
  await expect(page.getByText('Ponto de Atenção')).toHaveCount(0);
  await expect(page.getByText('Azure Functions - Triggers e Bindings')).toHaveCount(0);
});
