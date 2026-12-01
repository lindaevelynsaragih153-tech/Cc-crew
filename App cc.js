const sb=supabase.createClient(CFG.url,CFG.anonKey);
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CATS=["Graphic Design","Social Media","Photo & Video","Website Development","Copywriting","Video Editing","Digital Marketing","Data Entry","Branding","Admin Support"];
const opts=(sel)=>CATS.map(c=>`<option ${c===sel?"selected":""}>${c}</option>`).join("");
const idr=n=>"Rp "+Number(n).toLocaleString("id-ID");
let me=null;
const mod=$("#m");
const openM=h=>{$("#mb").innerHTML='<button class="x" data-close aria-label="Close">×</button>'+h;if(!mod.open)mod.showModal()};
mod.addEventListener("click",e=>{if(e.target===mod||e.target.closest("[data-close]"))mod.close()});
function toast(m,bad){const t=$("#toast");t.textContent=m;t.className=bad?"bad show":"show";clearTimeout(t._t);t._t=setTimeout(()=>t.className="",3800)}
async function busy(btn,fn){if(!btn||btn.disabled)return;const o=btn.textContent;btn.disabled=true;btn.textContent="Please wait…";
 try{await fn()}catch(e){toast(e.code==="23505"?"You already did this.":(e.message||"Something went wrong"),true)}finally{btn.disabled=false;btn.textContent=o}}
const ck=r=>{if(r.error)throw r.error;return r.data};

/* ---- session ---- */
sb.auth.onAuthStateChange(async(ev,s)=>{
 me=null;
 if(s){const r=await sb.from("profiles").select("*").eq("id",s.user.id).single();me=r.data;
  if(me&&me.suspended){toast("This account is suspended.",true);await sb.auth.signOut();return}}
 $("#who").hidden=!me;$("#who").textContent=me?`${me.full_name} · ${me.role}`:"";
 ["in","up"].forEach(i=>$("#"+i).hidden=!!me);$("#out").hidden=!me;$("#dl").hidden=!me;
 if(ev==="PASSWORD_RECOVERY")return newPw();
 route()});
$("#out").onclick=()=>sb.auth.signOut().then(()=>{location.hash="#/";toast("Signed out")});
$("#in").onclick=()=>authM("in");$("#up").onclick=()=>authM("up");
window.addEventListener("hashchange",route);

/* ---- auth ---- */
function authM(mode,role){
 openM(`<div class="sw"><button class="btn sm ${mode==="in"?"":"out"}" data-mode="in">Sign In</button><button class="btn sm ${mode==="up"?"":"out"}" data-mode="up">Sign Up</button></div>
 ${mode==="in"?`<form id="fin"><div><label>Email</label><input name="email" type="email" required autocomplete="email"></div>
  <div><label>Password</label><input name="pw" type="password" required autocomplete="current-password"></div>
  <a href="#" data-mode="forgot" class="help">Forgot password?</a><button class="btn hi">Sign In</button></form>`
 :mode==="forgot"?`<form id="ffg"><p>We'll email you a reset link.</p><div><label>Email</label><input name="email" type="email" required></div><button class="btn hi">Send reset link</button></form>`
 :`<form id="fup"><div><label>I am a</label><select name="role"><option value="student" ${role==="student"?"selected":""}>Student Provider</option><option value="umkm">UMKM Owner</option></select></div>
  <div><label>Full name</label><input name="name" required minlength="2" maxlength="80"></div>
  <div><label>Email</label><input name="email" type="email" required></div>
  <div><label>Password (min 8)</label><input name="pw" type="password" required minlength="8" autocomplete="new-password"></div>
  <button class="btn hi">Create account</button></form>`}`)}
function newPw(){openM(`<h3>Set a new password</h3><form id="fnp"><input name="pw" type="password" minlength="8" required autocomplete="new-password"><button class="btn hi">Save password</button></form>`)}

/* ---- router ---- */
function route(){if(location.hash==="#/dash")dash();else browse()}

async function browse(){
 const app=$("#app");
 app.innerHTML=`<h1>Hire student talent.</h1><p>Browse services offered by university students. Sign in as a UMKM owner to post projects.</p>
 <form id="fq" class="bar2"><input name="q" placeholder="Search services…" aria-label="Search"><select name="c"><option value="">All categories</option>${opts()}</select>
 <input name="max" type="number" min="0" placeholder="Max price (Rp)"><button class="btn">Search</button></form><div id="res" class="cards">Loading…</div>`;
 $("#fq").onsubmit=e=>{e.preventDefault();list()};list();
}
async function list(){
 const f=new FormData($("#fq")),q=(f.get("q")||"").replace(/[,()%*]/g," ").trim();
 let r=sb.from("services").select("*,profiles(full_name)").order("created_at",{ascending:false}).limit(60);
 if(q)r=r.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
 if(f.get("c"))r=r.eq("category",f.get("c"));
 if(f.get("max"))r=r.lte("price",+f.get("max"));
 const {data,error}=await r,box=$("#res");
 if(error)return box.innerHTML=`<div class="empty">${esc(error.message)}</div>`;
 box.innerHTML=data.length?data.map(s=>`<div class="card"><span class="tag">${esc(s.category)}</span><h3 style="margin-top:8px">${esc(s.title)}</h3>
  <p>${esc(s.description)}</p><p class="help">by ${esc(s.profiles?.full_name)} · from ${idr(s.price)}</p></div>`).join(""):`<div class="empty" style="grid-column:1/-1">No services match yet. Real listings appear here once students add them.</div>`;
}

/* ---- dashboards ---- */
async function dash(){
 const app=$("#app");
 if(!me){app.innerHTML=`<div class="empty">Please sign in to view your dashboard.</div>`;return authM("in")}
 if(me.role==="admin"){app.innerHTML=`<div class="empty">Admin dashboard is not built yet. Use Supabase Table Editor and <code>set_suspended()</code> meanwhile.</div>`;return}
 app.innerHTML="Loading…";
 try{
  const notes=ck(await sb.from("notifications").select("*").order("created_at",{ascending:false}).limit(15));
  const nHtml=`<div class="panel"><h3>Notifications</h3>${notes.length?notes.map(n=>`<div class="item"><span>${n.read?"":"● "}${esc(n.message)}<br><small class="help">${new Date(n.created_at).toLocaleString()}</small></span>${n.read?"":`<button class="btn out sm" data-act="read" data-id="${n.id}">Mark read</button>`}</div>`).join(""):'<p class="help">No notifications yet.</p>'}</div>`;
  app.innerHTML=(me.role==="student"?await studentHtml():await umkmHtml())+`<div style="margin-top:22px">${nHtml}</div>`;
 }catch(e){app.innerHTML=`<div class="empty">${esc(e.message)}</div>`}
}
async function studentHtml(){
 const [sv,pj,ap]=await Promise.all([
  sb.from("services").select("*").eq("student_id",me.id).order("created_at",{ascending:false}),
  sb.from("projects").select("*,profiles(full_name)").eq("status","open").order("created_at",{ascending:false}),
  sb.from("applications").select("*,projects(title)").eq("student_id",me.id).order("created_at",{ascending:false})].map(p=>p.then(ck)))
 return `<h2>Student dashboard</h2><div class="cards">
 <div class="panel"><h3>Add a service</h3><form id="fsv"><input name="title" placeholder="Title" required minlength="3" maxlength="100"><select name="category">${opts()}</select>
  <textarea name="description" rows="3" placeholder="Describe what you offer" required minlength="10"></textarea><input name="price" type="number" min="0" placeholder="Starting price (Rp)" required><button class="btn hi">Add service</button></form></div>
 <div class="panel"><h3>My services</h3>${sv.length?sv.map(s=>`<div class="item"><span><b>${esc(s.title)}</b><br><small class="help">${esc(s.category)} · ${idr(s.price)}</small></span><button class="btn out sm" data-act="delsvc" data-id="${s.id}">Delete</button></div>`).join(""):'<p class="help">No services yet.</p>'}</div>
 <div class="panel"><h3>My applications</h3>${ap.length?ap.map(a=>`<div class="item"><span>${esc(a.projects?.title||"Project")}</span><span class="tag ${a.status==="pending"?"":"s"}">${a.status}</span></div>`).join(""):'<p class="help">You haven\'t applied yet.</p>'}</div></div>
 <div class="panel" style="margin-top:22px"><h3>Available projects</h3>${pj.length?pj.map(p=>{const done=ap.some(a=>a.project_id===p.id);return `<div class="item"><span><b>${esc(p.title)}</b> <span class="tag">${esc(p.category)}</span><br>${esc(p.description)}<br><small class="help">${esc(p.profiles?.full_name)} · budget ${idr(p.budget)}</small></span>
  <button class="btn sm" data-act="apply" data-id="${p.id}" ${done?"disabled":""}>${done?"Applied":"Apply now"}</button></div>`}).join(""):'<p class="help">No open projects right now.</p>'}</div>`;
}
async function umkmHtml(){
 const pj=ck(await sb.from("projects").select("*,applications(id,status,message,profiles(full_name))").eq("owner_id",me.id).order("created_at",{ascending:false}));
 return `<h2>UMKM dashboard</h2><div class="cards"><div class="panel"><h3>Post a project</h3><form id="fpj"><input name="title" placeholder="Project title" required minlength="3" maxlength="100"><select name="category">${opts()}</select>
  <textarea name="description" rows="3" placeholder="What do you need?" required minlength="10"></textarea><input name="budget" type="number" min="0" placeholder="Budget (Rp)" required><button class="btn hi">Post project</button></form></div></div>
 <div class="panel" style="margin-top:22px"><h3>My projects & applicants</h3>${pj.length?pj.map(p=>`<div class="item" style="display:block"><div class="item" style="border:0;padding:0"><span><b>${esc(p.title)}</b> <span class="tag s">${p.status}</span><br><small class="help">${idr(p.budget)}</small></span>
  <button class="btn out sm" data-act="delpj" data-id="${p.id}">Delete</button></div>
  ${p.applications.length?p.applications.map(a=>`<div class="item"><span>${esc(a.profiles?.full_name)}: ${esc(a.message)}</span><span class="acts"><span class="tag">${a.status}</span>${a.status==="pending"?`<button class="btn sm" data-act="acc" data-id="${a.id}">Accept</button><button class="btn out sm" data-act="rej" data-id="${a.id}">Reject</button>`:""}</span></div>`).join(""):'<p class="help">No applicants yet.</p>'}</div>`).join(""):'<p class="help">No projects yet.</p>'}</div>`;
}

/* ---- actions ---- */
const setApp=(btn,id,status)=>busy(btn,async()=>{ck(await sb.from("applications").update({status}).eq("id",id));toast("Application "+status);dash()});
document.addEventListener("click",e=>{
 const m=e.target.closest("[data-mode]");if(m){e.preventDefault();return authM(m.dataset.mode)}
 const b=e.target.closest("[data-act]");if(!b)return;const id=b.dataset.id,k=b.dataset.act;
 if(k==="acc")setApp(b,id,"accepted");if(k==="rej")setApp(b,id,"rejected");
 if(k==="read")busy(b,async()=>{ck(await sb.from("notifications").update({read:true}).eq("id",id));dash()});
 if(k==="delsvc"&&confirm("Delete this service?"))busy(b,async()=>{ck(await sb.from("services").delete().eq("id",id));toast("Service deleted");dash()});
 if(k==="delpj"&&confirm("Delete this project and its applications?"))busy(b,async()=>{ck(await sb.from("projects").delete().eq("id",id));toast("Project deleted");dash()});
 if(k==="apply"){const msg=prompt("Short message to the business:");if(msg&&msg.trim().length>=5)busy(b,async()=>{ck(await sb.from("applications").insert({project_id:id,student_id:me.id,message:msg.trim()}));toast("Application sent");dash()});else if(msg!==null)toast("Message must be at least 5 characters",true)}
});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),btn=f.querySelector("button:last-of-type");
 const T={
  fin:async()=>{ck(await sb.auth.signInWithPassword({email:d.email,password:d.pw}));mod.close();toast("Signed in")},
  fup:async()=>{ck(await sb.auth.signUp({email:d.email,password:d.pw,options:{data:{full_name:d.name.trim(),role:d.role},emailRedirectTo:location.origin+location.pathname}}));openM("<h3>Check your email</h3><p>Confirm your address via the link we sent, then sign in.</p>")},
  ffg:async()=>{ck(await sb.auth.resetPasswordForEmail(d.email,{redirectTo:location.origin+location.pathname}));openM("<h3>Email sent</h3><p>Check your inbox for the reset link.</p>")},
  fnp:async()=>{ck(await sb.auth.updateUser({password:d.pw}));mod.close();toast("Password updated")},
  fsv:async()=>{ck(await sb.from("services").insert({student_id:me.id,title:d.title.trim(),category:d.category,description:d.description.trim(),price:+d.price}));toast("Service added");dash()},
  fpj:async()=>{ck(await sb.from("projects").insert({owner_id:me.id,title:d.title.trim(),category:d.category,description:d.description.trim(),budget:+d.budget}));toast("Project posted");dash()}};
 if(T[f.id])busy(btn,T[f.id])});
