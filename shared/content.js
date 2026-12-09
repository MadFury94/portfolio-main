export function upgradeContent(existing, defaults) {
  if(existing.schemaVersion===3)return existing;
  const projects=[...(existing.projects||[])];
  for(const project of defaults.projects) if(!projects.some(p=>p.id===project.id||p.title.toLowerCase()===project.title.toLowerCase()))projects.push(project);
  return {...existing,schemaVersion:3,about:{...defaults.about,...existing.about,headline:existing.about.headline||defaults.about.headline,intro:existing.about.intro||defaults.about.intro,role:existing.about.role==='Fullstack WordPress Developer and Support Engineer'?defaults.about.role:existing.about.role},projects,posts:existing.posts||defaults.posts,caseStudies:existing.caseStudies||defaults.caseStudies,workflow:existing.workflow||defaults.workflow,services:existing.services||defaults.services};
}
export function publicContent(content){return {...content,posts:(content.posts||[]).filter(p=>p.published!==false),projects:content.projects.filter(p=>p.published!==false),caseStudies:(content.caseStudies||[]).filter(p=>p.published!==false)};}
