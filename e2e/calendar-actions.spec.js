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
