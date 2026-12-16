const {test,expect}=require('@playwright/test');
test('date cells offer agenda or creation and clearly identify today on desktop and phone',async({page})=>{
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY===true&&API.on);
  await page.evaluate(async()=>{
    for(let i=0;i<5;i++)await apiFetch('POST','/api/tasks',{title:'Calendar choice '+i,status:WS.workflow[0].id,assignee:ME,dueDate:iso(0),startDate:iso(0)});
    await reloadAll();S.calMode='month';S.calScope='all';go('calendar');calToday();
  });
  const today=page.locator('.cal-grid .cal-day.today');await expect(today).toHaveAttribute('aria-current','date');
  await today.hover();await expect(today.locator('.cal-day-actions')).toBeVisible();
  for(const button of await today.locator('.cal-day-actions button').all()){
    const b=await button.boundingBox(),s=await button.locator('span').boundingBox();
    expect(Math.abs((b.x+b.width/2)-(s.x+s.width/2))).toBeLessThan(1);
  }
  await expect(page.locator('#drawer.open')).toHaveCount(0);
  await today.locator('.cal-view-tasks').click();await expect(page.locator('#modal .cal-more-list .row')).toHaveCount(5);
  await expect(page.locator('#modal .cal-more-list')).toContainText('Calendar choice 4');await page.evaluate(()=>closeModal());
  await today.locator('.dn').click();await today.locator('.cal-create-task').click();
  await expect.poll(()=>page.evaluate(()=>{var t=task(S.drawerTask);return t&&t._draft&&t.due===0;})).toBe(true);
  await page.evaluate(()=>closeDrawer());await today.hover();await page.screenshot({path:'e2e/results/calendar-actions-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await today.locator('.dn').click();
  await expect(today.locator('.cal-day-actions')).toBeHidden();
  await expect(page.locator('#modal .cal-more-list')).toContainText('Calendar choice 4');
  await page.evaluate(()=>closeModal());await page.screenshot({path:'e2e/results/calendar-actions-mobile.png',fullPage:true});
});

test('today text follows accent contrast and a crowded phone agenda never overlaps rows',async({page})=>{
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY===true&&API.on);
  await page.evaluate(async()=>{
    for(let i=0;i<13;i++)await apiFetch('POST','/api/tasks',{title:'Mobile calendar request '+i+' — Revamp withdrawal page and loyalty programme deliverables',status:WS.workflow[i%3].id,assignee:ME,reviewer:ME,assetCount:10,dueDate:iso(1),startDate:iso(1)});
    await reloadAll();S.calMode='month';S.calScope='all';go('calendar');calToday();
  });
  for(const appearance of ['light','dark'])for(const accent of ['#ffffff','#fef3a0','#879fff','#183eaa']){
    await page.evaluate(x=>{WS.theme=Object.assign({},WS.theme,x);myPrefs().theme={accent:x.accent};applyTheme();}, {appearance,accent});
    const ink=await page.locator('.cal-day.today .todaytag').evaluate(el=>getComputedStyle(el).color);
    expect(ink,appearance+' '+accent).toBe(accent==='#183eaa'?'rgb(255, 255, 255)':'rgb(0, 0, 0)');
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
    Object.values(TASKS).filter(t=>t.title.startsWith('Mobile calendar request')).forEach(t=>{t.meta=Object.assign({},t.meta,{assetCountAuto:{at:new Date().toISOString(),total:10}});});
    calAgenda(iso(1));
  });
  const list=page.locator('#modal .cal-more-list');await expect(list.locator('.row')).toHaveCount(13);
  for(const width of [320,390,430]){
    await page.setViewportSize({width,height:844});
    const issues=await list.evaluate(el=>{
      const rows=[...el.querySelectorAll(':scope > .row')],issues=[];
      rows.forEach((row,i)=>{const box=row.getBoundingClientRect(),main=row.querySelector('.mcell-main').getBoundingClientRect(),meta=row.querySelector('.meta-grid').getBoundingClientRect();
        if(meta.top<main.bottom-1||meta.bottom>box.bottom+1)issues.push('metadata overlaps '+i);
        if(row.scrollWidth>row.clientWidth+1)issues.push('horizontal overflow '+i);
        if(i&&box.top<rows[i-1].getBoundingClientRect().bottom-1)issues.push('row overlaps '+i);
      });return issues;
    });expect(issues).toEqual([]);
  }
  await page.screenshot({path:'e2e/results/calendar-agenda-mobile-crowded.png',fullPage:true});
  await list.locator('.row').last().scrollIntoViewIfNeeded();await expect(list.locator('.row').last()).toBeVisible();
});
