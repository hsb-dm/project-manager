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
  await page.evaluate(()=>renderScreen(false));
  await expect(page.locator('#driveCountResult')).toContainText('2 task diperbarui');
  await page.reload();await page.waitForFunction(()=>window.ZC_READY===true&&API.on);await page.evaluate(()=>go('settings','automation'));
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
  await expect(page.locator('#drawer .av-count input.count-input')).toHaveCount(1);
  await expect(page.locator('#drawer').getByRole('button', { name: 'Approve counts', exact: true })).toBeVisible();
  await page.evaluate(() => { closeDrawer(); go('tasks', 'kanban'); });
  await expect(page.locator('.kcard[data-id="' + task.id + '"] .acount')).toContainText('Auto');
  expect(errors).toEqual([]);
});

test('asset icons, names and URLs open the existing link popup; split counts show recount errors',async({page})=>{
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY===true&&API.on);
  const t=await page.evaluate(async()=>{
    const me=ME,email='asset-collab-'+Date.now()+'@e2e.test';
    await apiFetch('POST','/api/members',{name:'Asset collaborator',email:email,perm:'member',cap:40});
    const people=(await apiFetch('GET','/api/bootstrap')).people,other=Object.keys(people).find(id=>people[id].email===email);
    var t=await apiFetch('POST','/api/tasks',{title:'Links and split counts',status:WS.workflow[1].id,prio:'medium',assignee:me,assignees:[me,other],files:[{id:'f_drive',name:'Partnership Hampers',type:'document',source:'gdrive',size:'Link',url:'https://drive.google.com/drive/folders/final-folder'},{id:'f_figma',name:'Offline Event',type:'document',source:'link',size:'Link',url:'https://www.figma.com/design/design123/Offline'}]});
    await reloadAll();gdCfg().assetCountAuto=true;openTask(t.id);S.drawerTab='files';renderDrawer();return t;
  });
  await expect(page.locator('#drawer .av-count.av-split')).toHaveCount(1);
  for(const id of ['f_drive','f_figma'])for(const cls of ['file-icon-link','file-title-link','file-url-link']){
    const el=page.locator('#drawer .file[data-fid="'+id+'"] .'+cls);await el.scrollIntoViewIfNeeded();await el.click();
    await expect(page.locator('.link-card.open')).toBeVisible();await expect(page.locator('.link-card.open button[data-act=open]')).toBeVisible();await expect(page.locator('.link-card.open button[data-act=copy]')).toBeVisible();await page.evaluate(()=>linkCardClose());
  }
  await page.route('**/api/tasks/'+t.id+'/asset-count/refresh',r=>r.fulfill({json:{...t,meta:{assetCountAuto:{error:'Folder tidak dapat dibaca (403)',attemptedAt:new Date().toISOString()}}}}));
  await page.locator('#drawer .av-count').getByRole('button',{name:'Hitung ulang',exact:true}).click();
  await expect(page.locator('#drawer .av-count')).toContainText('Folder tidak dapat dibaca (403)');
});
