// Supabase falso para pruebas: tablas en memoria
(function(){
  const st=JSON.parse(localStorage.getItem("__mock")||'{"session":null,"profiles":[],"days":[],"push_subs":[]}');
  st.push_subs=st.push_subs||[]; st.friend_alias=st.friend_alias||[]; st.mood_reactions=st.mood_reactions||[{from_id:'f1',to_id:'d1',day:'2026-12-06',emoji:'❤️',created_at:'2026-12-06T10:00:00Z'},{from_id:'f2',to_id:'d1',day:'2026-12-06',emoji:'❤️',created_at:'2026-12-06T11:00:00Z'},{from_id:'f3',to_id:'d1',day:'2026-12-06',emoji:'🔥',created_at:'2026-12-06T12:00:00Z'}];
  const save=()=>localStorage.setItem("__mock",JSON.stringify(st));
  function q(table){ st[table]=st[table]||[]; let rows=()=>st[table]; const f=[]; let rng=null, single=false;
    const api={ or(){return api;}, gte(){return api;}, match(o){Object.entries(o).forEach(([k,v])=>f.push(r=>r[k]===v));return api;}, select(){return api;}, order(){return api;}, eq(k,v){f.push(r=>r[k]===v);return api;}, range(a,b){rng=[a,b];return api;}, maybeSingle(){single=true;return api;},
      upsert(x){ (Array.isArray(x)?x:[x]).forEach(r=>{ const key=table==="days"?(o=>o.user_id===r.user_id&&o.day===r.day):table==="push_subs"?(o=>o.endpoint===r.endpoint):table==="friend_alias"?(o=>o.friend===r.friend):table==="mood_reactions"?(o=>o.from_id===r.from_id&&o.to_id===r.to_id&&o.day===r.day):(o=>o.id===r.id); const i=st[table].findIndex(key); if(i>=0) st[table][i]={...st[table][i],...r}; else st[table].push({...r}); }); save(); return Promise.resolve({error:null}); },
      delete(){ api._del=true; return api; }, update(x){ api._upd=x; return api; }, insert(x){ (Array.isArray(x)?x:[x]).forEach(r=>st[table].push(r)); save(); return Promise.resolve({error:null}); },
      then(res){ let out=st[table].filter(r=>f.every(fn=>fn(r)));
        if(api._upd){ out.forEach(r=>Object.assign(r,api._upd)); save(); return Promise.resolve({error:null}).then(res); }
        if(api._del){ st[table]=st[table].filter(r=>!out.includes(r)); save(); return Promise.resolve({error:null}).then(res); }
        if(rng) out=out.slice(rng[0],rng[1]+1); return Promise.resolve({data:single?(out[0]||null):out,error:null}).then(res); } };
    return api; }
  window.supabase={createClient(){ return { from:q, rpc(fn,args){ st.soc=st.soc||[{kind:'friend',id:'f1',name:'Pablo',handle:'pablo1234',gender:'m',alias:null,last_day:'2026-12-09',last_emos:{querida:3,genial:2},last_phys:[]},{kind:'friend',id:'f2',name:'Dina',handle:'dina0042',gender:'f',alias:'Dinita',last_day:'2026-12-03',last_emos:{tranquila:3,cansada:1},last_phys:['cansada']},{kind:'received',id:'f3',name:'Franki',handle:'franki7777',gender:'m',alias:null},{kind:'sent',id:'f4',name:'Lucía',handle:'lucia5555',gender:'f',alias:null}];
  if(fn==='delete_my_account'){ window.__deleted=true; return Promise.resolve({error:null}); }
  if(fn==='social_reaction_counts') return Promise.resolve({data:[{to_id:'f1',day:'2026-12-05',emoji:'❤️',n:3},{to_id:'f1',day:'2026-12-05',emoji:'😂',n:1},{to_id:'f2',day:'2026-12-03',emoji:'🤗',n:2}],error:null});
  if(fn==='dev_set_recap'){ st.app_config=[{key:'recap',value:{start:args.p_start,end:args.p_end}}]; save(); return Promise.resolve({error:null}); }
  if(fn==='friend_amulets') return Promise.resolve({data:[{id:'f1',year:2026,key:'GL',c1:'#ffd23f',c2:'#ff8db0'}],error:null});
  if(fn==='activity_feed'){ const n=Date.now(); return Promise.resolve({data:[
    {kind:'reaction',who:'f1',name:'Lucía',day:new Date(n).toISOString().slice(0,10),emoji:'❤️',at:new Date(n-2*36e5).toISOString()},
    {kind:'reaction',who:'f2',name:'Marcos',day:new Date(n).toISOString().slice(0,10),emoji:'🔥',at:new Date(n-3*36e5).toISOString()},
    {kind:'request',who:'r9',name:'Nerea',day:null,emoji:null,at:new Date(n-5*36e5).toISOString()},
    {kind:'accepted',who:'f2',name:'Marcos',day:null,emoji:null,at:new Date(n-3*864e5).toISOString()},
    {kind:'reaction',who:'f1',name:'Lucía',day:new Date(n-12*864e5).toISOString().slice(0,10),emoji:'😢',at:new Date(n-12*864e5).toISOString()}],error:null}); }
  if(fn==='my_days'){ const rows=(st.days||[]).filter(d=>d.user_id===(st.session&&st.session.user.id)).sort((a,b)=>a.day<b.day?-1:1); return {range:(a,b)=>Promise.resolve({data:rows.slice(a,b+1),error:null})}; }
  if(fn==='social_week') return Promise.resolve({data:[{id:'f1',ndays:6,week:{querida:5,feliz:3,genial:2}},{id:'f2',ndays:5,week:{estresada:5,ansiosa:3,enfadada:2,triste:2,frustrada:1,feliz:1}}],error:null});
  if(fn==='social_overview') return Promise.resolve({data:st.soc,error:null});
  if(fn==='social_search') return Promise.resolve({data:[{id:'f5',name:'Garbanzo',handle:'garbanzo1111',relation:'none'},{id:'f1',name:'Pablo',handle:'pablo1234',relation:'friend'}],error:null});
  if(fn==='social_request'){ st.soc.push({kind:'sent',id:args.target,name:'Garbanzo',handle:'garbanzo1111'}); save(); return Promise.resolve({data:'sent',error:null}); }
  if(fn==='social_respond'){ const r=st.soc.find(x=>x.id===args.other); if(args.accept){ r.kind='friend'; r.last_emos={feliz:3}; r.last_day='2026-12-04'; } else st.soc=st.soc.filter(x=>x!==r); save(); return Promise.resolve({error:null}); }
  if(fn==='social_remove'){ st.soc=st.soc.filter(x=>x.id!==args.other); save(); return Promise.resolve({error:null}); }
  if(fn==='social_join') return Promise.resolve({data:[{result:'friend',name:'Pablo'}],error:null});
 if(fn==='dev_list_users') return Promise.resolve({data:[{id:'d1',email:'albertoraez1998@gmail.com',name:'Alberto',days:st.days.filter(d=>d.user_id==='d1').length,demo_days:st.days.filter(d=>d.user_id==='d1'&&d.demo).length},{id:'u2',email:'paula@gmail.com',name:'Paula',days:st.days.filter(d=>d.user_id==='u2').length,demo_days:0}],error:null}); if(fn==='dev_assign_demo'){ args.rows.forEach(r=>st.days.push({...r,user_id:args.target,demo:true})); save(); return Promise.resolve({data:args.rows.length,error:null}); } if(fn==='dev_clear_demo'){ const n=st.days.length; st.days=st.days.filter(d=>!(d.user_id===args.target&&d.demo)); save(); return Promise.resolve({data:n-st.days.length,error:null}); } return Promise.resolve({data:[],error:null}); }, auth:{
    getSession:()=>Promise.resolve({data:{session:st.session}}), onAuthStateChange(){},
    signInWithOAuth(){ window.__oauth=true; return Promise.resolve({error:null}); }, signOut(){ st.session=null; save(); return Promise.resolve({}); } } }; }};
})();
