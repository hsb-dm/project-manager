const {test,expect}=require('@playwright/test');
test('team and person report periods default to this month and retain older completed output',async({page})=>{
  await page.goto('/');await page.locator('#au_email').fill('admin@e2e.test');await page.locator('#au_pw').fill('E2E!Admin-2026');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>window.ZC_READY===true&&API.on);
  const data=await page.evaluate(async()=>{
    const tid='period_'+Date.now();await apiFetch('POST','/api/teams',{id:tid,name:'Period Creative',color:'blue',lead:ME});await apiFetch('POST','/api/members/'+ME+'/team',{teamId:tid,isPrimary:true});
    const closed=WS.workflow.find(s=>s.kind==='closed'&&s.id!=='declined').id,now=new Date(),last=new Date(now.getFullYear(),now.getMonth()-1,15,12),older=new Date(now.getFullYear()-1,0,15,12);
    for(const [name,date,count] of [['Current output',now,3],['Previous output',last,5],['Archived output',older,7]])await apiFetch('POST','/api/tasks',{title:name,status:closed,team:tid,assignee:ME,assignees:[ME],reviewer:ME,reviewers:[ME],assetCount:count,completedAt:date.toISOString(),meta:{assetSplit:{[ME]:count}}});
    await reloadAll();go('teams',tid);return {tid,me:ME,last:last.getFullYear()+'-'+String(last.getMonth()+1).padStart(2,'0')};
  });
  const period=page.locator('#teamPeriodMode');
  const kpi=label=>page.locator('.team-kpis .kpi').filter({hasText:label}).locator('.v');
  await expect(period).toHaveValue('month');await expect(kpi('Tasks completed')).toHaveText('1');await expect(kpi('Assets produced')).toHaveText('3');
  await period.selectOption('previous',{force:true});await expect(kpi('Assets produced')).toHaveText('5');
  await period.selectOption('all',{force:true});await expect(kpi('Tasks completed')).toHaveText('3');await expect(kpi('Assets produced')).toHaveText('15');
  await page.evaluate(id=>go('team',id),data.me);await expect(period).toHaveValue('all');await expect(kpi('Assets produced')).toHaveText('15');
  await period.selectOption('pick',{force:true});await page.locator('input[type=month]').fill(data.last);await expect(kpi('Assets produced')).toHaveText('5');
  await page.screenshot({path:'e2e/results/team-period-preview.png',fullPage:true});
  await page.reload();await page.waitForFunction(()=>window.ZC_READY===true);await expect(period).toHaveValue('pick');
  await period.selectOption('month',{force:true});await expect(kpi('Assets produced')).toHaveText('3');
  await page.evaluate(()=>go('analytics'));
  await expect(period).toHaveValue('month');
  const analyticsKpi=label=>page.locator('.kpis .kpi').filter({hasText:label}).locator('.v');
  await expect(analyticsKpi('Tasks completed')).toHaveText('1');await expect(analyticsKpi('Assets produced')).toHaveText('3');
  await period.selectOption('previous',{force:true});await expect(analyticsKpi('Assets produced')).toHaveText('5');
  await period.selectOption('all',{force:true});await expect(analyticsKpi('Tasks completed')).toHaveText('3');await expect(analyticsKpi('Assets produced')).toHaveText('15');
  const report=await page.evaluate(()=>({range:aiReportPeriod('report sepanjang waktu'),quality:apiFetch('GET','/api/ai/review-report?all=true')}));
  expect(report.range).toEqual({all:true});
});
