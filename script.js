const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let currentUser=null,activeRole="guest",activeFilter="all",tab="umkm";
const SVC=[
{i:"📱",t:"Social Media Support",d:"Captions, content calendars, and posts for your accounts.",ex:["Instagram captions","Weekly content plan","Story templates"]},
{i:"🎨",t:"Design & Branding",d:"Simple visuals that make your brand look consistent.",ex:["Promotional posters","Digital menus","Logo refresh"]},
{i:"📸",t:"Photo & Video",d:"Product shots and short videos ready to post.",ex:["Product photos","Short vertical video edits","Basic photo retouching"]},
{i:"🗂️",t:"Admin & Business Support",d:"Everyday tasks that free up your time.",ex:["Product listing uploads","Spreadsheet cleanup","Customer reply templates"]},
{i:"🌐",t:"Website & Digital Setup",d:"Get online with simple, practical setups.",ex:["Simple landing page","Online catalog setup","Google Business profile"]}];
const OPP=[
{t:"Social Media Starter Pack",c:"Social Media Support",b:"Sample Café",d:"Create promotional posts for a café weekly menu.",del:"5 post designs with captions",tl:"3–5 days",sk:"Canva, copywriting",st:"Open (sample)"},
{t:"Online Catalog Update",c:"Admin & Business Support",b:"Sample Home Store",d:"Add product names, descriptions, and photos to an online catalog.",del:"Up to 30 product listings",tl:"1 week",sk:"Attention to detail, spreadsheets",st:"Open (sample)"},
{t:"Short Product Video Edit",c:"Photo & Video",b:"Sample Beauty Brand",d:"Edit vertical videos from footage supplied by the business.",del:"3 videos, 15–30 sec each",tl:"2–4 days",sk:"Video editing",st:"In review (sample)"},
{t:"Promotional Menu Design",c:"Design & Branding",b:"Sample Food Stall",d:"Create a digital menu or promotional flyer.",del:"1 design, print and digital",tl:"2–3 days",sk:"Graphic design",st:"Open (sample)"}];
const STEPS={umkm:["Explore services","Submit a task","Review applicants","Collaborate and get it done"],student:["Create your profile","List your skills","Apply to tasks","Deliver work and build your portfolio"]};
const ROLE={umkm:"UMKM Owner",student:"Student Provider"};
const mod=$("#m");
function openM(h){$("#mb").innerHTML='<button class="x" aria-label="Close" data-close>×</button>'+h;mod.showModal()}
mod.addEventListener("click",e=>{if(e.target===mod||e.target.closest("[data-close]"))mod.close()});
function go(id){$(id).scrollIntoView({behavior:"smooth"});$("#nav").classList.remove("open")}
$("#burger").onclick=()=>{const o=$("#nav").classList.toggle("open");$("#burger").setAttribute("aria-expanded",o)};
$$("#nav a").forEach(a=>a.addEventListener("click",()=>{$("#nav").classList.remove("open")}));
$("#theme").onclick=()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark"};
// steps
function steps(){$("#steps").innerHTML=STEPS[tab].map((s,i)=>`<div class="card step"><b>${i+1}</b><div><h3>${s}</h3></div></div>`).join("");$$("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tab))}
$$("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;steps()});steps();
// services
$("#svc").innerHTML=SVC.map((s,i)=>`<button class="card" data-svc="${i}"><div class="ic">${s.i}</div><h3>${s.t}</h3><p>${s.d}</p><span class="tag">View details</span></button>`).join("");
$("#r4").insertAdjacentHTML("beforeend",SVC.map(s=>`<option>${s.t}</option>`).join(""));
$("#svc").onclick=e=>{const b=e.target.closest("[data-svc]");if(!b)return;const s=SVC[b.dataset.svc];
openM(`<h3>${s.i} ${s.t}</h3><p>${s.d}</p><p><strong>Examples</strong></p><ul class="ticks">${s.ex.map(x=>`<li>${x}</li>`).join("")}</ul><button class="btn hi" data-act="request" data-svcname="${s.t}">Request Help</button>`)};
// opportunities
const cats=["all",...new Set(OPP.map(o=>o.c))];
function opps(){$("#filters").innerHTML=cats.map(c=>`<button aria-pressed="${c===activeFilter}" data-f="${c}">${c==="all"?"All":c}</button>`).join("");
const l=OPP.map((o,i)=>[o,i]).filter(([o])=>activeFilter==="all"||o.c===activeFilter);
$("#opplist").innerHTML=l.map(([o,i])=>`<button class="card" data-opp="${i}"><span class="tag s">SAMPLE</span><span class="tag">${o.c}</span><h3 style="margin-top:10px">${o.t}</h3><p>${o.d}</p><p class="help">${o.del} · ${o.tl} · ${o.st}</p></button>`).join("");
$("#oppempty").hidden=l.length>0}
$("#filters").onclick=e=>{const b=e.target.closest("[data-f]");if(b){activeFilter=b.dataset.f;opps()}};
$("#opplist").onclick=e=>{const b=e.target.closest("[data-opp]");if(!b)return;const o=OPP[b.dataset.opp];
openM(`<span class="tag s">SAMPLE LISTING</span><h3 style="margin-top:10px">${o.t}</h3><p class="help">${o.b} · ${o.c}</p><p>${o.d}</p><p><strong>Deliverables:</strong> ${o.del}<br><strong>Timeline:</strong> ${o.tl}<br><strong>Skills:</strong> ${o.sk}<br><strong>Status:</strong> ${o.st}</p><button class="btn hi" data-act="apply" data-t="${o.t}">Apply</button>`)};
opps();
// roles / dashboard
function render(){const u=currentUser;activeRole=u?u.role:"guest";
$$("[data-guest]").forEach(e=>e.hidden=!!u);$("#out").hidden=!u;$("#who").hidden=!u;
if(u)$("#who").textContent=`${u.name} · ${ROLE[u.role]}`;
const d=$("#dash");d.hidden=!u;
if(u&&u.role==="umkm")$("#dashbody").innerHTML=`<h2>UMKM dashboard (demo)</h2><div class="cards"><div class="card"><h3>Create a project request</h3><p>Describe what you need and when.</p><button class="btn" data-act="post">Post a Project</button></div><div class="card"><span class="tag s">SAMPLE</span><h3>My sample requests</h3><p>Weekly menu posts · 2 sample applicants<br>Promo flyer · Draft</p></div><div class="card"><span class="tag s">SAMPLE</span><h3>Sample applicants</h3><p>Sample Student A · Design<br>Sample Student B · Social media</p></div></div>`;
if(u&&u.role==="student")$("#dashbody").innerHTML=`<h2>Student dashboard (demo)</h2><div class="cards"><div class="card"><h3>Browse Opportunities</h3><p>Find sample tasks that match your skills.</p><a class="btn" href="#opps">Browse Opportunities</a></div><div class="card"><span class="tag s">SAMPLE</span><h3>My service profile</h3><p>${u.uni||"Your university"}<br>${u.skills||"Add your skills"}</p></div><div class="card"><h3>My applications</h3><p id="apps">${(u.apps||[]).join("<br>")||"No demo applications yet."}</p></div></div>`}
$("#out").onclick=()=>{currentUser=null;render();openM('<h3>Signed out</h3><p>Your demo session has ended.</p>')};
function need(role){ // guard for role-restricted actions (UI simulation only)
if(!currentUser){authM("in","Sign in (demo) to continue.");return false}
if(currentUser.role!==role){openM(`<h3>Not available for your role</h3><p>This action is only for ${ROLE[role]}s. Sign out and sign in with another role to try it.</p>`);return false}return true}
// auth
function authM(mode,msg,role){openM(`<div class="note">Demo only. No real account is created and nothing is stored. Do not enter a real password.</div>${msg?`<p>${msg}</p>`:""}
<div class="sw"><button class="btn sm ${mode==="in"?"":"out"}" data-mode="in">Sign In</button><button class="btn sm ${mode==="up"?"":"out"}" data-mode="up">Sign Up</button></div>
${mode==="in"?`<form id="fin" novalidate><div><label for="a1">Email Address</label><input id="a1" type="email" data-v="email" placeholder="Enter the email you registered with"><span class="err"></span></div>
<div><label for="a2">Password</label><div class="inl"><input id="a2" type="password" data-v="pw" placeholder="Enter your password"><button type="button" class="btn out sm" data-show="a2">Show</button></div><span class="err"></span></div>
<div><label for="a3">Demo role</label><select id="a3"><option value="umkm">UMKM Owner</option><option value="student">Student Service Provider</option></select></div>
<a href="#" data-forgot class="help">Forgot password? (demo only)</a><button class="btn hi" type="submit">Sign In</button></form>`
:`<form id="fup" novalidate><div><label for="b0">I am a</label><select id="b0"><option value="umkm">UMKM Owner</option><option value="student" ${role==="student"?"selected":""}>Student Service Provider</option></select></div>
<div><label for="b1">Full Name</label><input id="b1" data-v="req" placeholder="e.g. Rani"><span class="err"></span></div>
<div><label for="b2">Email Address</label><input id="b2" type="email" data-v="email" placeholder="you@example.com"><span class="err"></span></div>
<div id="gu"><label for="b3">Business Name</label><input id="b3" data-v="req" placeholder="e.g. Kopi Pagi"><span class="err"></span></div>
<div id="gs" hidden><label for="b4">University</label><input id="b4" data-v="req" placeholder="Your university"><span class="err"></span>
<label for="b5" style="margin-top:10px">Skills / Services</label><input id="b5" data-v="req" placeholder="Graphic design, short video editing"><span class="err"></span>
<label for="b6" style="margin-top:10px">Portfolio Link (optional)</label><input id="b6" placeholder="Paste a link to your work"></div>
<div><label for="b7">Password</label><div class="inl"><input id="b7" type="password" data-v="pw" placeholder="At least 8 characters"><button type="button" class="btn out sm" data-show="b7">Show</button></div><span class="err"></span></div>
<div><label for="b8">Confirm Password</label><input id="b8" type="password" data-v="match" placeholder="Repeat your password"><span class="err"></span></div>
<button class="btn hi" type="submit">Create Demo Account</button></form>`}`);
if(mode==="up"){const f=$("#b0"),t=()=>{$("#gu").hidden=f.value!=="umkm";$("#gs").hidden=f.value!=="student"};f.onchange=t;t()}}
$$("[data-auth]").forEach(b=>b.onclick=()=>{authM(b.dataset.auth,"",b.dataset.role);$("#nav").classList.remove("open")});
function check(f){let ok=true;$$("[data-v]",f).forEach(i=>{const e=i.parentElement.querySelector(".err")||i.closest("div").parentElement.querySelector(".err");const er=i.closest(".inl")?i.closest(".inl").nextElementSibling:i.nextElementSibling;
if(i.closest("[hidden]")){return}let m="",v=i.value.trim(),k=i.dataset.v;
if(!v)m="This field is required.";
else if(k==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))m="Enter a valid email, like name@example.com.";
else if(k==="pw"&&v.length<8)m="Use at least 8 characters.";
else if(k==="match"&&v!==$("#b7").value)m="Passwords do not match.";
if(er&&er.classList.contains("err"))er.textContent=m;if(m)ok=false});return ok}
document.addEventListener("click",e=>{
const s=e.target.closest("[data-show]");if(s){const i=$("#"+s.dataset.show);i.type=i.type==="password"?"text":"password";s.textContent=i.type==="password"?"Show":"Hide"}
const md=e.target.closest("[data-mode]");if(md)authM(md.dataset.mode);
if(e.target.closest("[data-forgot]")){e.preventDefault();openM("<h3>Forgot password</h3><p>This is a demo screen. No reset email is sent.</p>")}
const a=e.target.closest("[data-act]");if(!a)return;const k=a.dataset.act;
if(k==="request"){mod.close();$("#r4").value=a.dataset.svcname;go("#contact")}
if(k==="post"){if(need("umkm")){mod.close();go("#contact")}}
if(k==="apply"){if(need("student")){currentUser.apps=[...(currentUser.apps||[]),a.dataset.t+" (sample)"];render();openM(`<h3>Demo application submitted</h3><p>You applied to “${a.dataset.t}”. This is a simulation. Nothing was sent or saved.</p>`)}}});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target;if(!check(f))return;
if(f.id==="fin"){const em=$("#a1").value.trim();currentUser={name:em.split("@")[0],role:$("#a3").value};render();openM(`<h3>Signed in (demo)</h3><p>You are signed in as ${ROLE[currentUser.role]}. This is a mock state only.</p>`)}
if(f.id==="fup"){const r=$("#b0").value;currentUser={name:$("#b1").value.trim(),role:r,uni:$("#b4").value,skills:$("#b5").value};render();openM(`<h3>Demo account created</h3><p>Welcome, ${currentUser.name}! You are signed in as ${ROLE[r]}. No real account was made and no password was stored.</p>`)}
if(f.id==="req"){f.reset();openM("<h3>Demo request received</h3><p>Thanks! This is a demo form, so your details were not sent or saved.</p>")}});
render();
