/* Reference and delivered files share compact actions; secondary actions remain in the menu. */
const {test,expect}=require('@playwright/test');
const FIGMA='https://www.figma.com/design/LX5o1jcOcP2rc7mOa1kF7V/APPMS_Banner?node-id=7728-62';
test('comment references stay compact and retain comment, version and final-file actions',async({page})=>{
  await page.route(/^https:\/\/(www\.)?figma\.com\//,r=>r.fulfill({contentType:'text/html',body:'<title>Figma preview</title>'}));
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY&&API.on);
  const id=await page.evaluate(async()=>{const t=await apiFetch('POST','/api/tasks',{title:'Compact reference files',status:WS.workflow[2].id,assignee:ME,assignees:[ME]});TASKS.push(hTask(t));openTask(t.id);S.drawerTab='comments';renderDrawer();return t.id;});
  try{
    await page.evaluate(url=>{cmtStage({name:'Figma KV Insurance',url,named:true});cmtStage({name:'Key visual final.pdf',url:'https://example.org/files/kv-final.pdf'});document.getElementById('cmtText').value='Referensi untuk revisi';postComment();},FIGMA);
    await expect.poll(()=>page.evaluate(id=>task(id).files.length,id)).toBe(2);
    await page.evaluate(()=>{const t=task(S.drawerTask);markFileFinal(t.files.find(f=>/kv-final/.test(f.url||'')).id,true);setTab('files');});
    const ref=page.locator('.av-from-comments .file',{hasText:'Figma KV Insurance'}),final=page.locator('.av-final-files .file',{hasText:'Key visual final.pdf'});
    await expect(ref).toBeVisible();await expect(final).toBeVisible();
    expect(await ref.locator('.file-acts button').count()).toBeLessThanOrEqual(3);expect(await final.locator('.file-acts button').count()).toBeLessThanOrEqual(3);
    await expect(ref.getByRole('button',{name:'Mark as final',exact:true})).toBeVisible();await expect(ref.getByRole('button',{name:'Preview',exact:true})).toBeVisible();await expect(ref.getByRole('button',{name:'Use as new version',exact:true})).toHaveCount(0);
    await expect(ref.locator('.file-title-link')).toHaveAttribute('href',FIGMA);
    await ref.getByRole('button',{name:'Aksi file Figma KV Insurance',exact:true}).click();
    const menu=page.locator('#ctxMenu');await expect(menu.getByRole('button',{name:'Use as new version',exact:true})).toBeVisible();await expect(menu.getByRole('button',{name:'Save to device',exact:true})).toBeVisible();await expect(menu.getByRole('button',{name:'Remove file',exact:true})).toBeVisible();
    await menu.getByRole('button',{name:'View comment',exact:true}).click();await expect(page.locator('#drHead .tab.on')).toContainText('Comments');await expect(page.locator('.cmt.cmt-flash')).toContainText('Referensi untuk revisi');
    await page.evaluate(()=>setTab('files'));await ref.getByRole('button',{name:'Aksi file Figma KV Insurance',exact:true}).click();await menu.getByRole('button',{name:'Use as new version',exact:true}).click();await expect(page.locator('#modal')).toContainText('Use as Version');await page.evaluate(()=>closeModal());
    expect(await page.evaluate(id=>task(id).versions.length,id)).toBe(0);
    await ref.getByRole('button',{name:'Mark as final',exact:true}).click();await expect(page.locator('.av-from-comments .file',{hasText:'Figma KV Insurance'})).toHaveCount(0);
    const promoted=page.locator('.av-final-files .file',{hasText:'Figma KV Insurance'});await promoted.getByRole('button',{name:'Aksi file Figma KV Insurance',exact:true}).click();await menu.getByRole('button',{name:'Not final',exact:true}).click();await expect(ref).toBeVisible();
    await page.evaluate(async()=>{await reloadAll();S.drawerTab='files';renderDrawer();});await expect(ref).toBeVisible();await expect(final).toBeVisible();
    await page.setViewportSize({width:390,height:844});await expect(ref.getByRole('button',{name:'Mark as final',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await ref.screenshot({path:'e2e/results/comment-file-compact-mobile.png'});await page.setViewportSize({width:1366,height:768});await page.evaluate(()=>document.documentElement.dataset.theme='dark');await ref.screenshot({path:'e2e/results/comment-file-compact-dark.png'});
  }finally{await page.evaluate(async id=>{closeDrawer();await apiFetch('DELETE','/api/tasks/'+id).catch(()=>{});},id);}
});
