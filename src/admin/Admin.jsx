import React,{useEffect,useState} from 'react';
import './admin.css';

function ResumeUpload({onChange}) {
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true); setMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/upload-resume', {method:'POST', body:form});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange('resumeUrl', '/resume.pdf');
      setMsg('✓ Uploaded. Resume URL set to /resume.pdf — publish to save.');
    } catch(err) {
      setMsg('✗ ' + err.message);
    } finally {
      setUploading(false);
    }
  }
  return (
    <div style={{gridColumn:'1/-1', marginBottom:'22px', padding:'18px', background:'#f7f7fb', borderRadius:'8px', border:'1px solid #e5e6e9'}}>
      <p style={{fontSize:'12px', fontWeight:'600', marginBottom:'10px'}}>Upload resume PDF</p>
      <p style={{fontSize:'12px', color:'#747982', marginBottom:'12px'}}>Upload a PDF (max 5 MB) and the URL will be set automatically. Or paste a URL in the field above.</p>
      <input type="file" accept=".pdf,application/pdf" onChange={handleFile} disabled={uploading} style={{fontSize:'13px'}}/>
      {uploading && <p style={{fontSize:'12px', marginTop:'8px', color:'#747982'}}>Uploading…</p>}
      {msg && <p style={{fontSize:'12px', marginTop:'8px', color: msg.startsWith('✓') ? '#246044' : '#a52534'}}>{msg}</p>}
    </div>
  );
}

const sections=[['about','About'],['projects','Projects'],['posts','Journal'],['caseStudies','Case studies'],['skills','Skills'],['experience','Experience'],['services','Capabilities'],['workflow','Workflow']];
const fields={
 about:[['name','Your name'],['headline','Homepage headline'],['role','Professional title'],['intro','Homepage introduction','area'],['bio','About you','area'],['availability','Availability message'],['location','Location / collaboration'],['email','Contact email','email'],['resumeUrl','Resume URL or local path'],['github','GitHub URL'],['linkedin','LinkedIn URL'],['twitter','X / Twitter URL']],
 projects:[['title','Project name'],['category','Category'],['role','Your role / collaboration'],['description','Short description','area'],['technologies','Technologies'],['imageUrl','Screenshot URL (HTTPS or local path)'],['imageCaption','Screenshot caption / provenance'],['secondaryImageUrl','Additional screenshot URL'],['secondaryImageCaption','Additional screenshot caption'],['viewLink','Live project URL'],['codeLink','Source code URL'],['problem','The problem','area'],['approach','My approach','area'],['implementation','Technical implementation (one item per line)','area'],['decisions','Engineering decisions','area'],['contribution','My contribution','area'],['evidence','Results, evidence & limitations','area'],['architecture','Architecture (one stage per line)','area'],['featured','Featured on homepage','check'],['published','Published on site','check']],
 posts:[['title','Article title'],['summary','Short introduction','area'],['projectId','Related project','project'],['status','Project update type','status'],['date','Publication date','date'],['coverUrl','Cover image URL'],['body','Article (Markdown supported)','article'],['published','Published on site','check']],
 caseStudies:[['title','Case study title'],['category','Case category'],['summary','Summary','area'],['symptoms','Symptoms','area'],['investigation','Investigation','area'],['rootCause','What the evidence established','area'],['solution','Response / solution','area'],['verification','Verification & limits','area'],['context','Context and attribution','area'],['published','Published on site','check']],
 skills:[['name','Skill name'],['color','Accent color','color']],
 experience:[['jobTitle','Job title'],['company','Company'],['location','Location'],['employmentType','Employment type','employment'],['startDate','Start date','month'],['endDate','End date','month'],['isCurrent','I currently work here','check'],['description','What you did','area'],['skills','Skills used (comma-separated)','tags']],
 services:[['title','Capability title'],['description','Capability description','area']],
 workflow:[['title','Step title'],['description','Step description','area']]
};
const singular={projects:'project',posts:'article',caseStudies:'case study',skills:'skill',experience:'role',services:'capability',workflow:'step'};
function createItem(key){const item={id:crypto.randomUUID()};for(const [name,,type] of fields[key])item[name]=type==='check'?false:type==='tags'?[]:'';if(key==='projects')item.published=true;if(key==='skills')item.color='#245d46';if(key==='experience'){item.employmentType='full-time';item.isCurrent=true;}if(key==='posts'){item.status='note';item.date=new Date().toISOString().slice(0,10);}return item;}
async function api(path,options={}){const response=await fetch('/api/'+path,{...options,headers:{'Content-Type':'application/json',...options.headers}});const result=await response.json();if(!response.ok){const error=new Error(result.error||'Request failed');error.status=response.status;throw error;}return result;}
function Field({field,item,onChange,projects}){const [key,label,type]=field;const value=item[key]??'';
 if(type==='check')return <label className="cms-check"><input type="checkbox" checked={!!value} onChange={e=>onChange(key,e.target.checked)}/>{label}</label>;
 const options=type==='project'?[['','General / no project'],...projects.map(p=>[p.id,p.title])]:type==='status'?[['note','Engineering note'],['in-progress','Work in progress'],['completed','Completed project']]:type==='employment'?['full-time','part-time','contract','freelance'].map(v=>[v,v]):null;
 return <label className={'cms-field'+(['area','article'].includes(type)?' cms-wide':'')}><span>{label}</span>{options?<select value={value} onChange={e=>onChange(key,e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:type==='area'||type==='article'?<textarea rows={type==='article'?18:4} value={value} onChange={e=>onChange(key,e.target.value)}/>:<input type={['email','date','month','color'].includes(type)?type:'text'} value={type==='tags'?value.join(','):value} disabled={key==='endDate'&&item.isCurrent} onChange={e=>onChange(key,type==='tags'?e.target.value.split(','):e.target.value)}/>} {type==='article'&&<small>Use # headings, **bold**, links, lists and fenced code blocks. Raw HTML is not rendered.</small>}</label>;
}
export default function Admin(){
 const [auth,setAuth]=useState(false),[checking,setChecking]=useState(true),[password,setPassword]=useState(''),[data,setData]=useState(null),[revision,setRevision]=useState(0),[section,setSection]=useState('about'),[expanded,setExpanded]=useState('');
 const [busy,setBusy]=useState(false),[dirty,setDirty]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 async function load(){const result=await api('admin/content');setData(result.content);setRevision(result.revision);setDirty(false);}
 useEffect(()=>{api('admin/session').then(()=>{setAuth(true);return load();}).catch(e=>{if(e.status!==401)setError(e.message);}).finally(()=>setChecking(false));},[]);
 useEffect(()=>{document.title='Portfolio studio | Brian Azukaeme';if(!dirty)return;const guard=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);},[dirty]);
 const change=fn=>{setData(fn);setDirty(true);setMessage('');};
 const update=(id,key,value)=>change(d=>section==='about'?{...d,about:{...d.about,[key]:value}}:{...d,[section]:d[section].map(item=>item.id===id?{...item,[key]:value}:item)});
 const add=()=>{const item=createItem(section);change(d=>({...d,[section]:[...(d[section]||[]),item]}));setExpanded(item.id);};
 const remove=id=>{if(window.confirm('Remove this item? The change applies when you publish.'))change(d=>({...d,[section]:d[section].filter(i=>i.id!==id)}));};
 const move=(index,step)=>change(d=>{const items=[...d[section]];[items[index],items[index+step]]=[items[index+step],items[index]];return {...d,[section]:items};});
 async function login(e){e.preventDefault();setBusy(true);setError('');try{await api('admin/login',{method:'POST',body:JSON.stringify({password})});setPassword('');setAuth(true);await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function publish(e){e.preventDefault();setBusy(true);setError('');setMessage('');try{const content={...data,experience:data.experience.map(e=>({...e,skills:e.skills.map(s=>s.trim()).filter(Boolean)}))};const result=await api('admin/content',{method:'PUT',body:JSON.stringify({content,revision})});setData(result.content);setRevision(result.revision);setDirty(false);setMessage('Published. Your portfolio is up to date.');}catch(e){setError(e.status===401?'Your session expired. Copy unsaved work before reloading and signing in again.':e.message);}finally{setBusy(false);}}
 async function logout(){if(dirty&&!window.confirm('Discard unpublished changes and sign out?'))return;setBusy(true);try{await api('admin/logout',{method:'POST',body:'{}'});setAuth(false);setData(null);setDirty(false);}catch(e){setError(e.message);}finally{setBusy(false);}}
 if(checking)return <main className="cms"><div className="cms-login"><p>Opening your workspace…</p></div></main>;
 if(!auth)return <main className="cms"><form className="cms-login" onSubmit={login}><span className="cms-eyebrow">PORTFOLIO STUDIO</span><h1>A little space<br/>for your next big thing.</h1><p>Sign in to update your work, story and project journal.</p><label className="cms-field"><span>Admin password</span><input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="cms-error" role="alert">{error}</p>}<button className="cms-primary" disabled={busy}>{busy?'Signing in…':'Sign in →'}</button><a href="/">← Back to portfolio</a></form></main>;
 const title={about:'Tell your story.',projects:'Show your work.',posts:'Keep a project journal.',caseStudies:'Explain the investigation.',skills:'Share your strengths.',experience:'Your journey so far.',services:'What you bring to a team.',workflow:'Show how you work.'}[section];
 return <main className="cms"><aside className="cms-sidebar"><a className="cms-brand" href="/admin"><span className="cms-mark">B.</span>Portfolio studio</a><p className="cms-eyebrow">YOUR CONTENT</p><nav aria-label="Content sections">{sections.map(([key,label],i)=><button key={key} onClick={()=>setSection(key)} className={section===key?'active':''} aria-current={section===key?'page':undefined}><span>{String(i+1).padStart(2,'0')}</span>{label}{data&&key!=='about'&&<small>{data[key]?.length||0}</small>}</button>)}</nav><div className="cms-sidebar-bottom"><a href="/" target="_blank" rel="noreferrer">View portfolio ↗</a><button onClick={logout} disabled={busy}>Sign out</button></div></aside><div className="cms-workspace"><header className="cms-topbar"><span>YOUR PERSONAL CORNER OF THE WEB</span><span className="cms-status"><i/>{dirty?'Unpublished changes':'All changes published'}</span></header><div className="cms-content"><div className="cms-heading"><div><span className="cms-eyebrow">MAKE IT YOURS</span><h1>{title}</h1><p>{section==='posts'?'Write about the projects you have shipped and the ones still taking shape.':'Useful details. Real evidence. Your voice.'}</p></div><button form="cms-editor" className="cms-primary" disabled={busy||!dirty||!data}>{busy?'Publishing…':'Publish changes ↗'}</button></div>{error&&<div role="alert" className="cms-error">{error}</div>}{message&&<div role="status" className="cms-success">{message}</div>}{!data?<div className="cms-card"><p>Content could not be loaded.</p><button onClick={()=>load().catch(e=>setError(e.message))}>Try again</button></div>:<form id="cms-editor" noValidate onSubmit={publish}><fieldset disabled={busy}><div className="cms-note">Publish changes saves every section. Items with “Published on site” unchecked stay private drafts.</div>{section==='about'?<section className="cms-card"><h2>The introduction</h2><div className="cms-grid">{fields.about.map(field=><Field key={field[0]} field={field} item={data.about} onChange={(k,v)=>update(null,k,v)} projects={data.projects}/>)}<ResumeUpload onChange={(k,v)=>update(null,k,v)}/></div></section>:<section><div className="cms-list-heading"><h2>{sections.find(([key])=>key===section)[1]} <span>{data[section]?.length||0}</span></h2><button type="button" onClick={add} disabled={data[section]?.length>=100}>+ Add {singular[section]}</button></div>{!data[section]?.length&&<div className="cms-empty"><h2>Your next chapter starts here.</h2><p>Add a {singular[section]} to get started.</p><button type="button" onClick={add}>Add {singular[section]}</button></div>}{(data[section]||[]).map((item,index)=><details className="cms-card cms-item" key={item.id} open={expanded===item.id}><summary><span className="cms-item-number">{String(index+1).padStart(2,'0')}</span><strong>{item.title||item.name||item.jobTitle||'New '+singular[section]}</strong>{'published' in item&&<span className={'cms-badge '+(item.published?'published':'')}>{item.published?'Published':'Draft'}</span>}</summary><div className="cms-item-tools"><button type="button" aria-label="Move up" disabled={index===0} onClick={()=>move(index,-1)}>↑</button><button type="button" aria-label="Move down" disabled={index===(data[section].length-1)} onClick={()=>move(index,1)}>↓</button><button type="button" className="cms-remove" onClick={()=>remove(item.id)}>Remove</button>{item.published&&['projects','posts','caseStudies'].includes(section)&&<a href={(section==='posts'?'/journal/':section==='caseStudies'?'/case-studies/':'/projects/')+item.id} target="_blank" rel="noreferrer">View published page ↗</a>}</div><div className="cms-grid">{fields[section].map(field=><Field key={field[0]} field={field} item={item} projects={data.projects} onChange={(k,v)=>update(item.id,k,v)}/>)}</div></details>)}</section>}</fieldset></form>}<footer className="cms-footer">Built around you. Updated by you.</footer></div></div></main>;
}
