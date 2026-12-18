const {test,expect}=require('@playwright/test');
test('task feature settings hide unrelated UI and API data, grant features independently and preserve hidden counts on edit',async({page,browser})=>{
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY&&API.on);
  const fixture=await page.evaluate(async()=>{const tag=Date.now(),email='feature'+tag+'@e2e.test';await apiFetch('POST','/api/members',{name:'Feature Reader '+tag,email,perm:'member',cap:40});const b=await apiFetch('GET','/api/bootstrap'),id=Object.keys(b.people).find(id=>b.people[id].email===email);await apiFetch('POST','/api/members/'+id+'/password',{password:'E2E!Reader-2026'});const t=await apiFetch('POST','/api/tasks',{title:'Private task tools',status:WS.workflow[1].id,assetCount:12});await reloadAll();go('settings','taskFeatures');return {user:id,email,task:t.id};});
  const ctx=await browser.newContext(),reader=await ctx.newPage();
  const choice=(key)=>page.locator('input[name='+key+'-people]').filter({visible:true}).locator('xpath=self::*[@value="'+fixture.user+'"]');
  try{
    await expect(page.locator('#task-feature-settings')).toBeVisible();
    await expect(page.locator('[data-task-section]').first()).toHaveAttribute('data-task-section','versions');await page.getByRole('button',{name:'Turunkan Versions',exact:true}).click();await expect(page.locator('[data-task-section]').first()).toHaveAttribute('data-task-section','fileNaming');await page.getByRole('button',{name:'Simpan pengaturan',exact:true}).click();await page.waitForFunction(()=>WS.taskFeatures.layout[0]==='fileNaming');await page.getByRole('button',{name:'Kembalikan urutan default',exact:true}).click();await page.getByRole('button',{name:'Simpan pengaturan',exact:true}).click();await page.waitForFunction(()=>WS.taskFeatures.layout[0]==='versions');await page.screenshot({path:'e2e/results/task-features-settings.png',fullPage:true});
    await reader.goto('/');await reader.locator('#au_email').fill(fixture.email);await reader.locator('#au_pw').fill('E2E!Reader-2026');await reader.getByRole('button',{name:'Sign in',exact:true}).click();await reader.waitForFunction(()=>window.ZC_READY&&API.on);
    await reader.evaluate(id=>{openTask(id);S.drawerTab='files';renderDrawer();},fixture.task);
    await expect(reader.locator('.task-naming')).toHaveCount(0);await expect(reader.locator('.av-count,.av-distribution')).toHaveCount(0);
    const hidden=await reader.evaluate(async id=>{const t=await apiFetch('GET','/api/tasks/'+id),b=await apiFetch('GET','/api/bootstrap');return {direct:t.assetCount,bulk:b.tasks.find(t=>t.id===id).assetCount,status:(await fetch('/api/tasks/'+id+'/naming',{credentials:'same-origin'})).status,setting:(await fetch('/api/workspace/task-features',{method:'PUT',headers:{'Content-Type':'application/json'},body:'{}'})).status};},fixture.task);
    expect(hidden).toEqual({direct:undefined,bulk:undefined,status:403,setting:403});
    await choice('assetCount').check();await page.getByRole('button',{name:'Simpan pengaturan',exact:true}).click();await expect(choice('assetCount')).toBeChecked();
    await reader.evaluate(async id=>{await reloadAll();openTask(id);S.drawerTab='files';renderDrawer();},fixture.task);
    expect(await reader.evaluate(id=>assetCount(task(id)),fixture.task)).toBe(12);await expect(reader.locator('.task-naming')).toHaveCount(0);
    await choice('fileNaming').check();await page.getByRole('button',{name:'Simpan pengaturan',exact:true}).click();
    await reader.evaluate(async id=>{await reloadAll();openTask(id);S.drawerTab='files';renderDrawer();},fixture.task);await expect(reader.locator('.task-naming')).toBeVisible();
    await choice('assetCount').uncheck();await page.getByRole('button',{name:'Simpan pengaturan',exact:true}).click();
    await page.evaluate(async()=>{await apiFetch('PUT','/api/roles/member',{permissions:ROLES.find(r=>r.id==='member').permissions.concat('edit_any_task')});});
    await reader.evaluate(async id=>{await reloadAll();const t=await apiFetch('GET','/api/tasks/'+id);t.title='Hidden count survived editing';await apiFetch('PUT','/api/tasks/'+id,t);},fixture.task);
    expect(await page.evaluate(async id=>(await apiFetch('GET','/api/tasks/'+id)).assetCount,fixture.task)).toBe(12);
    await page.setViewportSize({width:390,height:844});await page.evaluate(()=>go('settings','taskFeatures'));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'e2e/results/task-features-mobile.png',fullPage:true});
  }finally{await ctx.close();await page.evaluate(async f=>{await apiFetch('DELETE','/api/tasks/'+f.task);await apiFetch('PUT','/api/workspace/task-features',{});const r=ROLES.find(r=>r.id==='member');await apiFetch('PUT','/api/roles/member',{permissions:r.permissions.filter(p=>p!=='edit_any_task')});},fixture);}
});
