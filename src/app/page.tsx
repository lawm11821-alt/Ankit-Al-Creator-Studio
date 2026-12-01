 "use client";
import { useState } from "react";
type Topic = { title: string; angle: string; format: string };
export default function Home() {
  const [active, setActive] = useState("Overview");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [idea, setIdea] = useState("");
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  async function runResearch() {
    setLoading(true); setMessage("");
    try {
      const res = await fetch("/api/ai", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({task:"research", prompt: idea || "Civil engineering learning, site practice, exam preparation, and engineering career topics for the AnkitBuildLearn YouTube channel."}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Research request failed");
      setTopics(data.topics || []);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Something went wrong"); }
    finally { setLoading(false); }
  }
  async function generateScript() {
    if (!idea.trim()) { setMessage("Enter a topic first."); return; }
    setLoading(true); setMessage("");
    try {
      const res = await fetch("/api/ai", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({task:"script", prompt:idea}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Script request failed");
      setScript(data.script || "");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Something went wrong"); }
    finally { setLoading(false); }
  }
  const nav = ["Overview","Topic Research","Script Studio","Content Planner","YouTube Setup"];
  return <main className="shell">
    <aside className="sidebar"><div className="brand"><span className="brandmark">A</span><div><b>Ankit Creator</b><small>AI STUDIO</small></div></div>
      <p className="navlabel">WORKSPACE</p>{nav.map(n=><button key={n} className={"nav "+(active===n?"selected":"")} onClick={()=>setActive(n)}><span>{n==="Overview"?"⌂":n==="Topic Research"?"⌕":n==="Script Studio"?"✎":n==="Content Planner"?"▦":"◉"}</span>{n}</button>)}
      <div className="sidefoot"><span className="dot"/> Local starter<br/><small>Version 1 • Setup pending</small></div>
    </aside>
    <section className="main">
      <header><div><p className="eyebrow">CREATOR WORKSPACE</p><h1>{active}</h1><p className="sub">Plan, research and prepare content for AnkitBuildLearn.</p></div><div className="avatar">AT</div></header>
      <div className="banner"><div><strong>Welcome to your creator workspace</strong><p>Research ideas and draft scripts here. YouTube publishing is not connected yet.</p></div><span className="badge">V1 STARTER</span></div>
      <div className="metrics"><article><small>WORKFLOW</small><h2>Research → Draft → Review</h2><p>Publishing stays approval-gated</p></article><article><small>CHANNEL CONNECTION</small><h2>Not connected</h2><p>OAuth setup will be a later step</p></article><article><small>AI PROVIDER</small><h2>Gemini API</h2><p>Requires your private API key</p></article></div>
      {(active==="Overview"||active==="Topic Research")&&<section className="panel"><div className="panelhead"><div><h2>Topic Research</h2><p>Generate candidate video ideas for your channel.</p></div><button className="primary" onClick={runResearch} disabled={loading}>{loading?"Working…":"Research topics"}</button></div><textarea value={idea} onChange={e=>setIdea(e.target.value)} placeholder="Optional: add a topic, audience, or focus (e.g., ESE civil engineering PYQ concepts)" rows={3}/>{message&&<p className="error">{message}</p>}{topics.length>0&&<div className="topiclist">{topics.map((t,i)=><div className="topic" key={i}><span className="number">{String(i+1).padStart(2,"0")}</span><div><b>{t.title}</b><p>{t.angle}</p><small>{t.format}</small></div><button className="textbutton" onClick={()=>{setIdea(t.title);setActive("Script Studio")}}>Draft ↗</button></div>)}</div>}</section>}
      {(active==="Overview"||active==="Script Studio")&&<section className="panel"><div className="panelhead"><div><h2>Script Studio</h2><p>Turn a selected idea into a structured video script draft.</p></div><button className="primary" onClick={generateScript} disabled={loading}>{loading?"Generating…":"Generate draft"}</button></div><textarea value={idea} onChange={e=>setIdea(e.target.value)} placeholder="Video topic (required for script generation)" rows={2}/>{script&&<div className="scriptout"><h3>Draft script</h3><pre>{script}</pre><button className="secondary" onClick={()=>navigator.clipboard?.writeText(script)}>Copy script</button></div>}</section>}
      {(active==="Overview"||active==="Content Planner")&&<section className="panel"><div className="panelhead"><div><h2>Content Planner</h2><p>Starter pipeline; items can be tracked manually in this version.</p></div></div><div className="plan"><div><span className="status idea">IDEA</span><p>Topic research</p></div><div><span className="status draft">DRAFT</span><p>Script writing</p></div><div><span className="status review">REVIEW</span><p>Approval</p></div><div><span className="status queue">QUEUE</span><p>Schedule upload</p></div></div></section>}
      {active==="YouTube Setup"&&<section className="panel"><h2>YouTube connection</h2><p className="sub">Not connected yet. Upload permission and OAuth setup will be added after the local app is tested.</p><div className="warning">Do not paste account passwords or API secrets into the dashboard or chat.</div></section>}
      <footer>Starter build • No video upload or publish actions are enabled</footer>
    </section>
  </main>;
}
