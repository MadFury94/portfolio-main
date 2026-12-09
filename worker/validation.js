export function validateContent(value) {
  const fail = (message) => {
    throw new Error(message);
  };
  const text = (v, name, max = 500, required = false) => {
    if (typeof v !== "string" || v.length > max || (required && !v.trim()))
      fail(`Invalid ${name}`);
    return v.trim();
  };
  const url = (v, name, local = false) => {
    v = text(v, name, 2000);
    if (!v) return "";
    if (
      local &&
      v.startsWith("/") &&
      !v.startsWith("//") &&
      !v.includes("\\") &&
      !/[\r\n\t]/.test(v)
    )
      return v;
    try {
      if (new URL(v).protocol === "https:") return v;
    } catch {}
    fail(`${name} must be an HTTPS URL${local ? " or local path" : ""}`);
  };
  const list = (v, name, map) => {
    if (!Array.isArray(v) || v.length > 100)
      fail(`${name} must contain at most 100 items`);
    const result = v.map(map);
    if (new Set(result.map((x) => x.id)).size !== result.length)
      fail(`Duplicate ${name} IDs`);
    return result;
  };
  if (!value || typeof value !== "object" || !value.about)
    fail("Missing portfolio content");
  const a = value.about;
  return {
    schemaVersion: 3,
    about: {
      headline: text(a.headline ?? "", "headline", 180),
      intro: text(a.intro ?? "", "introduction", 1200),
      availability: text(a.availability ?? "", "availability", 180),
      location: text(a.location ?? "", "location", 180),
      email: (()=>{const email=text(a.email??"","email",254);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail("Invalid email");return email;})(),
      name: text(a.name, "name", 120, true),
      role: text(a.role, "role", 200, true),
      bio: text(a.bio, "biography", 10000, true),
      resumeUrl: url(a.resumeUrl, "resume URL", true),
      github: url(a.github, "GitHub URL"),
      linkedin: url(a.linkedin, "LinkedIn URL"),
      twitter: url(a.twitter, "X URL"),
    },
    projects: list(value.projects, "projects", (p) => ({
      id: text(p.id, "project ID", 100, true),
      published: p.published !== false,
      featured: p.featured === true,
      category: text(p.category ?? "", "project category", 150),
      role: text(p.role ?? "", "contribution role", 300),
      problem: text(p.problem ?? "", "project problem", 10000),
      approach: text(p.approach ?? "", "project approach", 10000),
      implementation: text(p.implementation ?? "", "implementation", 10000),
      decisions: text(p.decisions ?? "", "engineering decisions", 10000),
      contribution: text(p.contribution ?? "", "personal contribution", 10000),
      evidence: text(p.evidence ?? "", "results and evidence", 10000),
      architecture: text(p.architecture ?? "", "architecture", 3000),
      imageCaption: text(p.imageCaption ?? "", "image caption", 1000),
      secondaryImageUrl: url(p.secondaryImageUrl ?? "", "secondary image URL", true),
      secondaryImageCaption: text(p.secondaryImageCaption ?? "", "secondary image caption", 1000),
      title: text(p.title, "project title", 200, true),
      description: text(p.description, "project description", 10000),
      technologies: text(p.technologies, "technologies", 500),
      imageUrl: url(p.imageUrl, "image URL", true),
      codeLink: url(p.codeLink, "code URL"),
      viewLink: url(p.viewLink, "project URL"),
    })),
    posts: list(value.posts ?? [], "journal articles", p=>{
      if(!['note','in-progress','completed'].includes(p.status))fail('Invalid article status');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!Number.isFinite(Date.parse(p.date))||new Date(p.date).toISOString().slice(0,10)!==p.date)fail('Invalid publication date');
      const projectId=text(p.projectId??"","related project",100);
      const related=value.projects.find(project=>project.id===projectId);
      if(projectId&&!related)fail('The related project no longer exists. Reassign the article.');
      if(p.published&&related?.published===false)fail('Publish the related project before publishing its article.');
      return {id:text(p.id,"article ID",100,true),title:text(p.title,"article title",200,true),summary:text(p.summary??"","article summary",2000),body:text(p.body??"","article body",40000,p.published===true),projectId,status:p.status,date:p.date,coverUrl:url(p.coverUrl??"","article cover URL",true),published:p.published===true};
    }),
    caseStudies: list(value.caseStudies ?? [], "case studies", c=>({
      id:text(c.id,"case study ID",100,true), title:text(c.title,"case study title",200,true),
      category:text(c.category??"","case category",150),summary:text(c.summary??"","case summary",1200),
      symptoms:text(c.symptoms??"","symptoms",10000),investigation:text(c.investigation??"","investigation",10000),
      rootCause:text(c.rootCause??"","root cause",10000),solution:text(c.solution??"","solution",10000),
      verification:text(c.verification??"","verification",10000),context:text(c.context??"","evidence context",2000),published:c.published!==false,
    })),
    workflow: list(value.workflow ?? [], "workflow", w=>({id:text(w.id,"workflow ID",100,true),title:text(w.title,"workflow title",200,true),description:text(w.description,"workflow description",3000)})),
    services: list(value.services ?? [], "services", w=>({id:text(w.id,"service ID",100,true),title:text(w.title,"service title",200,true),description:text(w.description,"service description",3000)})),
    skills: list(value.skills, "skills", (s) => {
      if (!/^#[0-9a-f]{6}$/i.test(s.color)) fail("Invalid skill color");
      return {
        id: text(s.id, "skill ID", 100, true),
        name: text(s.name, "skill name", 100, true),
        color: s.color,
      };
    }),
    experience: list(value.experience, "experience", (e) => {
      if (
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(e.startDate) ||
        (e.endDate && !/^\d{4}-(0[1-9]|1[0-2])$/.test(e.endDate))
      )
        fail("Use YYYY-MM for experience dates");
      if (typeof e.isCurrent !== "boolean") fail("Invalid current role");
      if (!e.isCurrent && !e.endDate)
        fail("An end date is required for past roles");
      if (!e.isCurrent && e.endDate < e.startDate)
        fail("End date must follow start date");
      if (
        !["full-time", "part-time", "contract", "freelance"].includes(
          e.employmentType
        )
      )
        fail("Invalid employment type");
      if (!Array.isArray(e.skills) || e.skills.length > 30)
        fail("Invalid experience skills");
      return {
        id: text(e.id, "experience ID", 100, true),
        jobTitle: text(e.jobTitle, "job title", 200, true),
        company: text(e.company, "company", 200, true),
        location: text(e.location, "location", 200),
        description: text(e.description, "experience description", 10000),
        employmentType: e.employmentType,
        isContract: e.employmentType === "contract",
        startDate: e.startDate,
        endDate: e.isCurrent ? "" : e.endDate,
        isCurrent: e.isCurrent,
        skills: e.skills.map((s) => text(s, "experience skill", 100, true)),
      };
    }),
  };
}
