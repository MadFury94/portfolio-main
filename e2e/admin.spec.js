import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const password=fs.readFileSync('.dev.vars','utf8').match(/ADMIN_PASSWORD="([^"]+)"/)[1];
test('journal drafts, publication, project navigation and mobile layout',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/admin');await page.getByLabel('Admin password').fill(password);await page.getByRole('button',{name:/Sign in/}).click();
 await expect(page.getByRole('heading',{name:'Tell your story.'})).toBeVisible();
 const original=await (await page.request.get('/api/admin/content')).json();original.content.posts=original.content.posts.filter(p=>p.title!=='Browser journal test');
 try{
 await page.getByRole('button',{name:/Journal/}).click();await page.getByRole('button',{name:'+ Add article'}).click();
 await page.getByLabel('Article title',{exact:true}).last().fill('Browser journal test');
 await page.getByLabel('Short introduction').last().fill('A project update for testing.');
 await page.getByLabel('Related project').last().selectOption('ai-diagnostic-bridge');
 await page.getByLabel('Project update type').last().selectOption('in-progress');
 await page.getByLabel('Article (Markdown supported)',{exact:true}).last().fill('## What changed\n\nTesting **publishing** and project links.\n\n<script>window.unsafe=true</script>');
 await page.getByRole('button',{name:/Publish changes/}).click();await expect(page.getByRole('status')).toBeVisible();
 let data=await (await page.request.get('/api/content')).json();expect(data.content.posts.some(p=>p.title==='Browser journal test')).toBe(false);
 await page.getByLabel('Published on site').last().check();await page.getByRole('button',{name:/Publish changes/}).click();await expect(page.getByRole('status')).toBeVisible();
 data=await (await page.request.get('/api/content')).json();const post=data.content.posts.find(p=>p.title==='Browser journal test');expect(post).toBeTruthy();
 await page.goto('/projects');await page.getByRole('link',{name:/Project journal/}).first().click();await expect(page).toHaveURL(/journal\?project=ai-diagnostic-bridge/);
 await page.getByRole('link',{name:'Browser journal test'}).click();await expect(page.getByRole('heading',{name:'What changed'})).toBeVisible();expect(await page.evaluate(()=>window.unsafe)).toBeUndefined();
 await page.goto('/');await page.setViewportSize({width:1440,height:1000});await expect(page.locator('h1')).toBeVisible();await page.screenshot({path:'test-results/home-desktop.jpg',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/home-mobile.jpg',fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto('/journal');await expect(page.getByRole('heading',{name:/Notes from/})).toBeVisible();await page.screenshot({path:'test-results/journal-mobile.jpg',fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
 }finally{const current=await (await page.request.get('/api/admin/content')).json();const r=await page.request.put('/api/admin/content',{headers:{Origin:'http://127.0.0.1:8787'},data:{content:original.content,revision:current.revision}});expect(r.status()).toBe(200);}
});
