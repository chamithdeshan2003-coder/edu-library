"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Item={id:string;title:string;grade:number;subject:string;resource_type:string;is_published:boolean;created_at:string};
export default function AdminPage(){
  const router=useRouter(); const [ready,setReady]=useState(false); const [items,setItems]=useState<Item[]>([]); const [msg,setMsg]=useState("");
  const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [grade,setGrade]=useState("11");
  const [subject,setSubject]=useState("Science"); const [type,setType]=useState("Notes"); const [year,setYear]=useState("");
  const [language,setLanguage]=useState("si"); const [file,setFile]=useState<File|null>(null); const [busy,setBusy]=useState(false);

  async function refresh(){if(!supabase)return;const {data}=await supabase.from("resources").select("id,title,grade,subject,resource_type,is_published,created_at").order("created_at",{ascending:false});setItems((data||[]) as Item[]);}
  useEffect(()=>{(async()=>{if(!supabase){setMsg("Configure Supabase first. See SETUP.md.");setReady(true);return;}const {data}=await supabase.auth.getUser();if(!data.user){router.replace("/admin/login");return;}const {data:profile}=await supabase.from("profiles").select("role").eq("id",data.user.id).single();if(profile?.role!=="admin"){await supabase.auth.signOut();setMsg("Access denied: this account is not an administrator.");setReady(true);return;}await refresh();setReady(true);})();},[router]);
  async function upload(e:React.FormEvent){e.preventDefault();setMsg("");if(!supabase||!file)return setMsg("Choose a PDF file.");if(file.type!=="application/pdf")return setMsg("Only PDF files are accepted.");if(file.size>20*1024*1024)return setMsg("Maximum file size is 20 MB.");setBusy(true);
    const path=`${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
    const {error:storageError}=await supabase.storage.from("study-files").upload(path,file,{contentType:"application/pdf",upsert:false});
    if(storageError){setBusy(false);return setMsg(storageError.message);}
    const {error}=await supabase.from("resources").insert({title,description,grade:Number(grade),subject,resource_type:type,year:year?Number(year):null,language,file_path:path,is_published:true});
    setBusy(false);if(error){setMsg("Database error: "+error.message);return;}setTitle("");setDescription("");setFile(null);setMsg("Resource published successfully.");await refresh();
  }
  async function remove(item:Item){if(!supabase||!confirm(`Delete "${item.title}"?`))return;const {error}=await supabase.from("resources").delete().eq("id",item.id);setMsg(error?.message||"Resource deleted.");await refresh();}
  async function logout(){if(supabase)await supabase.auth.signOut();router.push("/admin/login");}
  if(!ready)return <main className="admin-page"><p>Loading admin dashboard...</p></main>;
  return <main className="admin-page"><div className="dashboard"><header className="dash-head"><div><Link href="/" className="backlink">← View website</Link><h1>EDU LIBRARY Admin</h1><p>Manage published study resources</p></div><button className="secondary" onClick={logout}>Sign out</button></header>
    {msg&&<div className="notice">{msg}</div>}
    <section className="panel"><h2>Add a resource</h2><form className="upload-form" onSubmit={upload}>
      <label>Title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Grade 8 Science - Unit 1 Notes"/></label>
      <label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Short description"/></label>
      <div className="form-row"><label>Grade<select value={grade} onChange={e=>setGrade(e.target.value)}>{Array.from({length:13},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <label>Subject<input required value={subject} onChange={e=>setSubject(e.target.value)}/></label></div>
      <div className="form-row"><label>Resource type<select value={type} onChange={e=>setType(e.target.value)}>{["Notes","Past Paper","Model Paper","Answer Scheme"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Year (optional)<input type="number" min="1950" max="2100" value={year} onChange={e=>setYear(e.target.value)}/></label></div>
      <label>Language<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="si">Sinhala</option><option value="en">English</option><option value="ta">Tamil</option></select></label>
      <label>PDF file (max 20 MB)<input type="file" accept="application/pdf,.pdf" required onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
      <button disabled={busy}>{busy?"Uploading...":"Upload and publish"}</button>
    </form></section>
    <section className="panel"><h2>Existing resources ({items.length})</h2>{items.length===0?<p>No resources uploaded yet.</p>:<div className="admin-list">{items.map(x=><div className="admin-item" key={x.id}><div><b>{x.title}</b><small>Grade {x.grade} • {x.subject} • {x.resource_type}</small></div><button className="danger" onClick={()=>remove(x)}>Delete</button></div>)}</div>}</section>
  </div></main>;
}
