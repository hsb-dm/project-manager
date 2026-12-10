const { test, expect } = require('@playwright/test');

test('automatic count settings, refresh, Auto badge and pending team lead validation', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.locator('#au_email').fill('admin@e2e.test');
  await page.locator('#au_pw').fill('E2E!Admin-2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForFunction(() => window.ZC_READY === true && API.on);
  await page.evaluate(() => go('settings', 'automation'));
  const toggle = page.getByRole('switch', { name: 'Hitung otomatis asset count' });
  await toggle.check();
  await expect.poll(() => page.evaluate(() => apiFetch('GET', '/api/bootstrap').then(b => b.ws.cloud.find(c => c.id === 'gdrive').config.assetCountAuto))).toBe(true);
  await page.route('**/api/cloud/gdrive/asset-count/recount', r => r.fulfill({ json: { updated: 2, skipped: 1, errors: [{ id: 'T-test', error: 'Folder tidak dapat dibaca' }] } }));
  await page.getByRole('button', { name: 'Hitung ulang semua task aktif' }).click();
  await expect(page.locator('#driveCountResult')).toContainText('2 task diperbarui');
  await expect(page.locator('#driveCountResult')).toContainText('T-test: Folder tidak dapat dibaca');
  const task = await page.evaluate(async () => {
    const t = await apiFetch('POST', '/api/tasks', { title: 'Auto Drive UI test', status: WS.workflow[1].id, assignee: ME, assignees: [ME], prio: 'medium' });
    await reloadAll(); openTask(t.id); S.drawerTab = 'files'; renderDrawer(); return t;
  });
  await page.route('**/api/tasks/' + task.id + '/asset-count/refresh', r => r.fulfill({ json: { ...task, assetCount: 5, meta: { assetCountAuto: { folderId: 'folder', images: 3, videos: 2, total: 5, at: new Date().toISOString() } } } }));
  await page.locator('#drawer').getByRole('button', { name: 'Hitung ulang', exact: true }).click();
  await expect(page.locator('#drawer .av-count')).toContainText('Auto');
  await expect(page.locator('#drawer .av-count')).toContainText('5');
  await expect(page.locator('#drawer .av-count')).toContainText('Not validated yet');
  await expect(page.locator('#drawer .av-count input')).toHaveCount(0);
  await expect(page.locator('#drawer').getByRole('button', { name: 'Approve counts', exact: true })).toBeVisible();
  await page.evaluate(() => { closeDrawer(); go('tasks', 'kanban'); });
  await expect(page.locator('.kcard[data-id="' + task.id + '"] .acount')).toContainText('Auto');
  expect(errors).toEqual([]);
});
