"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, FileText, Search, GraduationCap, Download, ShieldCheck, Languages } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Lang, t } from "@/lib/i18n";

type Resource = {
  id: string; title: string; description: string | null; grade: number;
  subject: string; resource_type: string; year: number | null;
  language: string; file_path: string; created_at: string;
};

const demo: Resource[] = [
  {id:"demo1",title:"Grade 11 Science - Revision Notes",description:"Example resource. Connect Supabase and add real PDFs in the admin panel.",grade:11,subject:"Science",resource_type:"Notes",year:null,language:"si",file_path:"",created_at:new Date().toISOString()},
  {id:"demo2",title:"Grade 10 Mathematics - Term Test",description:"Example resource. Replace this sample with your own material.",grade:10,subject:"Mathematics",resource_type:"Past Paper",year:2025,language:"en",file_path:"",created_at:new Date().toISOString()},
  {id:"demo3",title:"Grade 6 English - Practice Paper",description:"Example resource. Add PDF files after configuring the database.",grade:6,subject:"English",resource_type:"Model Paper",year:2026,language:"en",file_path:"",created_at:new Date().toISOString()}
];

export default function Home() {
  const [lang,setLang] = useState<Lang>("si");
  const [items,setItems] = useState<Resource[]>(demo);
  const [query,setQuery] = useState("");
  const [grade,setGrade] = useState("all");
  const [subject,setSubject] = useState("all");
  const [kind,setKind] = useState("all");
  const [loading,setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    setLoading(true);
    supabase.from("resources").select("*").eq("is_published",true).order("created_at",{ascending:false})
      .then(({data,error}) => {
        if (!error && data) setItems(data as Resource[]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => items.filter(x =>
    (grade==="all" || String(x.grade)===grade) &&
    (subject==="all" || x.subject===subject) &&
    (kind==="all" || x.resource_type===kind) &&
    (x.title+" "+x.subject+" "+(x.description??"")).toLowerCase().includes(query.toLowerCase())
  ),[items,grade,subject,kind,query]);

  const subjects = Array.from(new Set(items.map(x=>x.subject))).sort();
  const types = ["Notes","Past Paper","Model Paper","Answer Scheme"];

  async function download(item: Resource) {
    if (!supabase || !item.file_path) { alert("This is a sample item. Configure Supabase and upload a PDF to enable downloads."); return; }
    const {data,error} = await supabase.storage.from("study-files").createSignedUrl(item.file_path,60);
    if (error || !data?.signedUrl) { alert("Could not open this file. Please contact the site administrator."); return; }
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }

  return <main>
    <header className="topbar">
      <a className="brand" href="#"><span className="brandmark"><BookOpen size={22}/></span><span>EDU <b>LIBRARY</b><small>SRI LANKA</small></span></a>
      <nav><a href="#resources">{t(lang,"resources")}</a><a href="/admin/login">{t(lang,"admin")}</a></nav>
      <label className="language"><Languages size={16}/><select value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="si">සිංහල</option><option value="en">English</option><option value="ta">தமிழ்</option></select></label>
    </header>

    <section className="hero">
      <div className="hero-inner">
        <span className="eyebrow">SRI LANKA'S STUDENT RESOURCE HUB</span>
        <h1>Study smarter.<br/><em>Go further.</em></h1>
        <p>{t(lang,"tagline")} — Free learning resources for Grades 1–13.</p>
        <div className="searchbox"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t(lang,"search")}/><span>⌕</span></div>
        <div className="hero-tags"><span>Grades 1–13</span><span>PDF Resources</span><span>3 Languages</span></div>
      </div>
      <div className="hero-art"><div className="art-circle"></div><div className="paper paper-back"></div><div className="paper paper-front"><BookOpen size={58}/><b>YOUR NEXT<br/>CHAPTER</b><small>STARTS HERE</small></div><div className="art-star">✳</div></div>
    </section>

    <section className="quickstats">
      <div><GraduationCap/><b>Grades 1–13</b><small>Primary to Advanced Level</small></div>
      <div><FileText/><b>Study materials</b><small>Notes, papers and answers</small></div>
      <div><ShieldCheck/><b>Student friendly</b><small>Easy access to resources</small></div>
    </section>

    <section className="content" id="resources">
      <div className="section-heading"><div><span className="eyebrow">EXPLORE & LEARN</span><h2>{t(lang,"resources")}</h2></div><span className="result-count">{filtered.length} resources</span></div>
      <div className="filters">
        <label>{t(lang,"grade")}<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="all">{t(lang,"all")}</option>{Array.from({length:13},(_,i)=>i+1).map(n=><option key={n} value={n}>Grade {n}</option>)}</select></label>
        <label>{t(lang,"subject")}<select value={subject} onChange={e=>setSubject(e.target.value)}><option value="all">{t(lang,"all")}</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>{t(lang,"type")}<select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">{t(lang,"all")}</option>{types.map(s=><option key={s}>{s}</option>)}</select></label>
      </div>
      <div className="resource-grid">
        {filtered.map(item=><article className="resource-card" key={item.id}>
          <div className="file-icon"><FileText size={25}/><span>PDF</span></div>
          <div className="resource-meta"><span>GRADE {item.grade}</span><span>{item.resource_type}</span></div>
          <h3>{item.title}</h3><p>{item.description || `${item.subject} learning resource`}</p>
          <div className="card-bottom"><small>{item.subject}{item.year ? ` • ${item.year}`:""}</small><button onClick={()=>download(item)}>{t(lang,"download")} <Download size={15}/></button></div>
        </article>)}
      </div>
      {!filtered.length && <div className="empty">{loading?"Loading resources...":t(lang,"noResults")}</div>}
      {!supabase && <div className="setup-note"><b>Preview mode:</b> These are sample cards. Follow SETUP.md to connect the database, publish real resources and enable downloads.</div>}
    </section>
    <footer><div className="brand footer-brand"><span className="brandmark"><BookOpen size={20}/></span><span>EDU <b>LIBRARY</b><small>SRI LANKA</small></span></div><p>Learning resources for every student.</p><small>© {new Date().getFullYear()} EDU LIBRARY. Use materials responsibly and respect copyright.</small></footer>
  </main>;
}
