import React from "react";
import React, { useState, useRef, useEffect } from "react";
 
const CATEGORIES = [
  { id: "ropa",    label: "Ropa y Accesorios",  icon: "👗", accent: "#c4956a", bg: "#c4956a22",
    subcats: ["Camisas/Blusas","Pantalones/Faldas","Zapatos","Abrigos","Ropa interior","Accesorios","Otros"] },
  { id: "docs",    label: "Documentos",          icon: "📄", accent: "#5a82b4", bg: "#5a82b422",
    subcats: ["Identidad","Facturas","Contratos","Títulos","Seguros","Médicos","Otros"] },
  { id: "electro", label: "Electrónicos",        icon: "💻", accent: "#5a9e5a", bg: "#5a9e5a22",
    subcats: ["Teléfonos","Computadoras","Cables","Auriculares","Cámaras","Electrodomésticos","Otros"] },
  { id: "hogar",   label: "Hogar y Cocina",      icon: "🏠", accent: "#b45a5a", bg: "#b45a5a22",
    subcats: ["Cocina","Vajilla","Muebles","Decoración","Limpieza","Herramientas","Otros"] },
];
 
const STATES = ["Pendiente ❓","Conservar ✅","Donar 💛","Vender 💰","Desechar 🗑️"];
const SC = {
  "Conservar ✅":"#4caf50","Donar 💛":"#ff9800","Desechar 🗑️":"#f44336",
  "Vender 💰":"#9c27b0","Pendiente ❓":"#9e9e9e",
};
const STATE_EMOJI = {
  "Conservar ✅":"✅","Donar 💛":"💛","Desechar 🗑️":"🗑️","Vender 💰":"💰","Pendiente ❓":"❓"
};
 
const STORAGE_KEY = "mis_objetos_v1";
 
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
 
function saveToStorage(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
}
 
function getNextId(items) {
  const all = Object.values(items).flat();
  return all.length === 0 ? 1 : Math.max(...all.map(i => i.id)) + 1;
}
 
function toDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
  });
}
 
function useVoice(onResult) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(false);
  const rec = useRef(null);
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setOk(true);
    const r = new SR(); r.lang = "es-ES"; r.interimResults = false;
    r.onresult = e => onResult(e.results[0][0].transcript);
    r.onend = () => setOn(false);
    r.onerror = () => setOn(false);
    rec.current = r;
  }, []);
  const toggle = () => {
    if (!rec.current) return;
    if (on) { rec.current.stop(); setOn(false); }
    else { try { rec.current.start(); setOn(true); } catch(e) { setOn(false); } }
  };
  return { on, ok, toggle };
}
 
function Donut({ data, total, cx=80, cy=80, r=60, stroke=18 }) {
  if (total === 0) return (
    <svg width={cx*2} height={cy*2}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a2a4a" strokeWidth={stroke}/>
      <text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle" fill="#555" fontSize={11} fontFamily="sans-serif">vacío</text>
    </svg>
  );
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = data.filter(d => d.value > 0).map(d => {
    const dash = (d.value / total) * circ;
    const s = { ...d, dash, offset };
    offset += dash;
    return s;
  });
  return (
    <svg width={cx*2} height={cy*2} style={{transform:"rotate(-90deg)"}}>
      {slices.map((s,i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${circ-s.dash}`} strokeDashoffset={-s.offset} strokeLinecap="butt"/>
      ))}
      <text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle" fill="#f0ead6" fontSize={22}
        fontFamily="sans-serif" fontWeight="bold" style={{transform:`rotate(90deg)`,transformOrigin:`${cx}px ${cy}px`}}>{total}</text>
      <text x={cx} y={cy+18} textAnchor="middle" dominantBaseline="middle" fill="#888" fontSize={9}
        fontFamily="sans-serif" style={{transform:`rotate(90deg)`,transformOrigin:`${cx}px ${cy}px`}}>objetos</text>
    </svg>
  );
}
 
function BarChart({ items }) {
  const max = Math.max(...CATEGORIES.map(c => (items[c.id]||[]).length), 1);
  return (
    <div style={{display:"flex",gap:12,alignItems:"flex-end",height:80,padding:"0 4px"}}>
      {CATEGORIES.map(c => {
        const count = (items[c.id]||[]).length;
        return (
          <div key={c.id} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
            <div style={{fontSize:10,color:"#aaa",fontFamily:"sans-serif"}}>{count}</div>
            <div style={{width:"100%",background:"#2a2a4a",borderRadius:4,height:60,display:"flex",alignItems:"flex-end",overflow:"hidden"}}>
              <div style={{width:"100%",background:c.accent,borderRadius:4,height:`${Math.max((count/max)*100,4)}%`,transition:"height 0.5s ease"}}/>
            </div>
            <div style={{fontSize:16}}>{c.icon}</div>
          </div>
        );
      })}
    </div>
  );
}
 
function PhotoSheet({ accent, onFile, onClose }) {
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000000bb",zIndex:3000,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#1a1a2e",borderRadius:"20px 20px 0 0",padding:"24px 20px 40px",width:"100%",maxWidth:500,borderTop:`2px solid ${accent}`}}>
        <div style={{textAlign:"center",marginBottom:20,fontSize:11,letterSpacing:3,color:accent,textTransform:"uppercase",fontFamily:"sans-serif"}}>Agregar foto</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
          <label style={{background:"#0f1a2e",border:`1px solid ${accent}55`,borderRadius:14,padding:"20px 12px",textAlign:"center",cursor:"pointer"}}>
            <div style={{fontSize:34,marginBottom:8}}>📷</div>
            <div style={{fontSize:13,color:"#ccc",fontFamily:"sans-serif"}}>Cámara</div>
            <input type="file" accept="image/*" capture="environment" onChange={async e=>{const f=e.target.files[0];if(f){onFile(await toDataURL(f));onClose();}}} style={{display:"none"}}/>
          </label>
          <label style={{background:"#0f1a2e",border:`1px solid ${accent}55`,borderRadius:14,padding:"20px 12px",textAlign:"center",cursor:"pointer"}}>
            <div style={{fontSize:34,marginBottom:8}}>🖼️</div>
            <div style={{fontSize:13,color:"#ccc",fontFamily:"sans-serif"}}>Galería</div>
            <input type="file" accept="image/*" onChange={async e=>{const f=e.target.files[0];if(f){onFile(await toDataURL(f));onClose();}}} style={{display:"none"}}/>
          </label>
        </div>
        <button onClick={onClose} style={{width:"100%",background:"transparent",border:"1px solid #333",borderRadius:10,padding:"12px",color:"#666",cursor:"pointer",fontFamily:"sans-serif",fontSize:14}}>Cancelar</button>
      </div>
    </div>
  );
}
 
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [catId, setCatId] = useState("ropa");
  const [items, setItems] = useState(loadFromStorage);
  const [filter, setFilter] = useState("Todos");
  const [form, setForm] = useState({ name:"", subcat:"", state:"Pendiente ❓", notes:"", photo:null });
  const [lightbox, setLightbox] = useState(null);
  const [photoSheet, setPhotoSheet] = useState(null);
  const [voiceTarget, setVoiceTarget] = useState("name");
  const [savedFlash, setSavedFlash] = useState(false);
 
  // Save to localStorage whenever items change
  useEffect(() => {
    saveToStorage(items);
    if (Object.values(items).flat().length > 0) {
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1500);
    }
  }, [items]);
 
  const cat = CATEGORIES.find(c => c.id === catId);
  const allItems = Object.values(items).flat();
  const total = allItems.length;
  const stateCounts = allItems.reduce((a,i) => { a[i.state]=(a[i.state]||0)+1; return a; }, {});
  const catItems = (items[catId]||[]).filter(i => filter==="Todos" || i.state===filter);
  const donutData = STATES.map(s => ({ label:s, value:stateCounts[s]||0, color:SC[s] }));
 
  const voice = useVoice(t => {
    if (voiceTarget==="name") setForm(p=>({...p,name:t}));
    else setForm(p=>({...p,notes:t}));
  });
 
  function addItem() {
    if (!form.name.trim()) return;
    const id = getNextId(items);
    setItems(prev => ({...prev, [catId]: [...(prev[catId]||[]), {...form, subcat:form.subcat||cat.subcats[0], id}]}));
    setForm({ name:"", subcat:cat.subcats[0], state:"Pendiente ❓", notes:"", photo:null });
    setTab("list");
  }
 
  function updateItem(id, field, value) {
    setItems(prev => ({...prev, [catId]: prev[catId].map(i => i.id===id ? {...i,[field]:value} : i)}));
  }
 
  function deleteItem(id) {
    if (!window.confirm("¿Eliminar este objeto?")) return;
    setItems(prev => ({...prev, [catId]: prev[catId].filter(i => i.id!==id)}));
  }
 
  function clearAll() {
    if (!window.confirm("¿Borrar TODOS los objetos? Esta acción no se puede deshacer.")) return;
    setItems({});
    localStorage.removeItem(STORAGE_KEY);
  }
 
  return (
    <div style={{minHeight:"100vh",background:"#111827",color:"#f0ead6",fontFamily:"'Georgia',serif",paddingBottom:80,maxWidth:600,margin:"0 auto"}}>
 
      {lightbox && (
        <div onClick={()=>setLightbox(null)} style={{position:"fixed",inset:0,background:"#000000dd",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <img src={lightbox} alt="" style={{maxWidth:"95vw",maxHeight:"90vh",borderRadius:12}}/>
          <div style={{position:"absolute",top:16,right:20,fontSize:30,color:"#fff",cursor:"pointer"}}>✕</div>
        </div>
      )}
 
      {photoSheet && (
        <PhotoSheet accent={cat.accent} onClose={()=>setPhotoSheet(null)}
          onFile={url => {
            if (photoSheet==="form") setForm(p=>({...p,photo:url}));
            else updateItem(photoSheet,"photo",url);
          }}/>
      )}
 
      {/* Saved flash */}
      {savedFlash && (
        <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",background:"#4caf5022",border:"1px solid #4caf5066",borderRadius:20,padding:"6px 16px",fontSize:12,color:"#4caf50",fontFamily:"sans-serif",zIndex:4000}}>
          ✓ Guardado automáticamente
        </div>
      )}
 
      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#1f2d4a,#0f1e36)",padding:"24px 20px 16px",borderBottom:"1px solid #e8c97a44"}}>
        <div style={{fontSize:11,letterSpacing:5,color:"#e8c97a",textTransform:"uppercase",fontFamily:"sans-serif",marginBottom:4}}>Mis Objetos</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <h1 style={{margin:0,fontSize:22,fontWeight:"normal",letterSpacing:1}}>
            {tab==="dashboard"?"Resumen":tab==="add"?"Agregar Objeto":cat.icon+" "+cat.label}
          </h1>
          <span style={{background:"#e8c97a22",border:"1px solid #e8c97a55",borderRadius:20,padding:"4px 12px",fontSize:12,color:"#e8c97a",fontFamily:"sans-serif"}}>
            {total} obj.
          </span>
        </div>
      </div>
 
      {/* ── DASHBOARD ── */}
      {tab==="dashboard" && (
        <div style={{padding:"20px 16px"}}>
          <div style={{background:"#1f2d4a",borderRadius:16,padding:"24px 20px",marginBottom:16,display:"flex",alignItems:"center",gap:20}}>
            <Donut data={donutData} total={total}/>
            <div style={{flex:1}}>
              <div style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Por estado</div>
              {STATES.map(s => {
                const n = stateCounts[s]||0;
                const pct = total>0 ? Math.round(n/total*100) : 0;
                return (
                  <div key={s} style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{fontSize:12,fontFamily:"sans-serif",color:"#ccc"}}>{STATE_EMOJI[s]} {s.split(" ")[0]}</span>
                      <span style={{fontSize:12,fontFamily:"sans-serif",color:SC[s]}}>{n}</span>
                    </div>
                    <div style={{height:4,background:"#2a2a4a",borderRadius:2,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${pct}%`,background:SC[s],borderRadius:2,transition:"width 0.5s"}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
 
          <div style={{background:"#1f2d4a",borderRadius:16,padding:"20px",marginBottom:16}}>
            <div style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Por categoría</div>
            <BarChart items={items}/>
          </div>
 
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
            {CATEGORIES.map(c => {
              const n = (items[c.id]||[]).length;
              const conservar = (items[c.id]||[]).filter(i=>i.state==="Conservar ✅").length;
              const pendiente = (items[c.id]||[]).filter(i=>i.state==="Pendiente ❓").length;
              return (
                <button key={c.id} onClick={()=>{setCatId(c.id);setFilter("Todos");setTab("list");}}
                  style={{background:"#1f2d4a",border:`1px solid ${c.accent}44`,borderRadius:14,padding:"16px",textAlign:"left",cursor:"pointer",color:"#f0ead6"}}>
                  <div style={{fontSize:28,marginBottom:6}}>{c.icon}</div>
                  <div style={{fontSize:11,fontFamily:"sans-serif",color:"#aaa",marginBottom:4}}>{c.label}</div>
                  <div style={{fontSize:26,fontWeight:"bold",color:c.accent,marginBottom:6}}>{n}</div>
                  <div style={{height:3,background:"#2a2a4a",borderRadius:2,overflow:"hidden"}}>
                    <div style={{height:"100%",width:n>0?`${conservar/n*100}%`:"0%",background:c.accent,borderRadius:2}}/>
                  </div>
                  {pendiente>0 && <div style={{marginTop:6,fontSize:10,color:"#9e9e9e",fontFamily:"sans-serif"}}>⏳ {pendiente} pendiente{pendiente>1?"s":""}</div>}
                </button>
              );
            })}
          </div>
 
          <div style={{background:"#1f2d4a",borderRadius:16,padding:"16px 20px",marginBottom:16}}>
            <div style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Desglose completo</div>
            {STATES.map(s => (
              <div key={s} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #2a2a4a55"}}>
                <span style={{fontFamily:"sans-serif",fontSize:14,color:"#ddd"}}>{s}</span>
                <span style={{fontFamily:"sans-serif",fontSize:18,fontWeight:"bold",color:SC[s]}}>{stateCounts[s]||0}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12}}>
              <span style={{fontFamily:"sans-serif",fontSize:14,color:"#e8c97a"}}>Total</span>
              <span style={{fontFamily:"sans-serif",fontSize:22,fontWeight:"bold",color:"#e8c97a"}}>{total}</span>
            </div>
          </div>
 
          {total > 0 && (
            <button onClick={clearAll} style={{width:"100%",background:"transparent",border:"1px solid #f4433633",borderRadius:12,padding:"12px",color:"#f44336",cursor:"pointer",fontFamily:"sans-serif",fontSize:13}}>
              🗑️ Borrar todos los datos
            </button>
          )}
        </div>
      )}
 
      {/* ── LIST ── */}
      {tab==="list" && (
        <div style={{padding:"16px"}}>
          <div style={{display:"flex",gap:8,marginBottom:14,overflowX:"auto",paddingBottom:4}}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={()=>{setCatId(c.id);setFilter("Todos");}}
                style={{flexShrink:0,background:catId===c.id?c.accent+"33":"#1f2d4a",border:`1px solid ${catId===c.id?c.accent:"#2a2a4a"}`,
                  borderRadius:20,padding:"6px 14px",color:catId===c.id?c.accent:"#888",cursor:"pointer",fontFamily:"sans-serif",fontSize:13}}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
 
          <div style={{display:"flex",gap:6,marginBottom:14,overflowX:"auto",paddingBottom:4}}>
            {["Todos",...STATES].map(s => (
              <button key={s} onClick={()=>setFilter(s)} style={{flexShrink:0,
                background:filter===s?(SC[s]||cat.accent):"transparent",
                border:`1px solid ${SC[s]||cat.accent}`,borderRadius:20,padding:"4px 12px",fontSize:11,
                color:filter===s?"#fff":"#aaa",cursor:"pointer",fontFamily:"sans-serif"}}>
                {s}
              </button>
            ))}
          </div>
 
          {catItems.length===0 ? (
            <div style={{textAlign:"center",padding:"60px 20px",color:"#444",fontFamily:"sans-serif",lineHeight:1.8}}>
              {(items[catId]||[]).length===0 ? "No hay objetos aquí.\nToca ➕ para agregar." : "Sin objetos con este filtro."}
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {catItems.map(item => (
                <div key={item.id} style={{background:"#1f2d4a",border:`1px solid ${SC[item.state]}44`,borderLeft:`4px solid ${SC[item.state]}`,borderRadius:12,padding:"12px",display:"flex",gap:12,alignItems:"center"}}>
                  {item.photo
                    ? <img src={item.photo} onClick={()=>setLightbox(item.photo)} style={{width:56,height:56,borderRadius:10,objectFit:"cover",cursor:"pointer",flexShrink:0,border:`2px solid ${cat.accent}55`}}/>
                    : <button onClick={()=>setPhotoSheet(item.id)} style={{width:56,height:56,borderRadius:10,background:"#111827",border:"1px dashed #333",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,cursor:"pointer",flexShrink:0}}>📷</button>
                  }
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontFamily:"sans-serif",fontSize:15,color:"#f0ead6",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.name}</div>
                    <div style={{fontSize:11,color:"#666",marginTop:2,fontFamily:"sans-serif"}}>{item.subcat}{item.notes?` · ${item.notes}`:""}</div>
                    <select value={item.state} onChange={e=>updateItem(item.id,"state",e.target.value)}
                      style={{marginTop:6,background:`${SC[item.state]}22`,border:`1px solid ${SC[item.state]}`,color:SC[item.state],borderRadius:20,padding:"3px 8px",fontSize:11,fontFamily:"sans-serif",cursor:"pointer"}}>
                      {STATES.map(s=><option key={s} style={{color:"#000"}}>{s}</option>)}
                    </select>
                  </div>
                  <button onClick={()=>deleteItem(item.id)} style={{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontSize:18,flexShrink:0,padding:"4px"}}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
 
      {/* ── ADD ── */}
      {tab==="add" && (
        <div style={{padding:"20px 16px"}}>
          <div style={{display:"flex",gap:8,marginBottom:16,overflowX:"auto",paddingBottom:4}}>
            {CATEGORIES.map(c=>(
              <button key={c.id} onClick={()=>{setCatId(c.id);setForm(p=>({...p,subcat:c.subcats[0]}));}}
                style={{flexShrink:0,background:catId===c.id?c.accent+"33":"#1f2d4a",border:`1px solid ${catId===c.id?c.accent:"#2a2a4a"}`,
                  borderRadius:20,padding:"6px 14px",color:catId===c.id?c.accent:"#888",cursor:"pointer",fontFamily:"sans-serif",fontSize:13}}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
 
          <div style={{background:"#1f2d4a",borderRadius:16,padding:"20px",display:"flex",flexDirection:"column",gap:14}}>
            <div>
              <label style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:6}}>Nombre</label>
              <div style={{display:"flex",gap:8}}>
                <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}
                  placeholder="Ej: Chaqueta de cuero" style={{...inp(),flex:1}}/>
                {voice.ok && (
                  <button onClick={()=>{setVoiceTarget("name");voice.toggle();}} style={{
                    background:voice.on&&voiceTarget==="name"?"#e8394433":"#111827",
                    border:`1px solid ${voice.on&&voiceTarget==="name"?"#e83944":cat.accent+"66"}`,
                    borderRadius:10,padding:"0 14px",cursor:"pointer",fontSize:20,flexShrink:0,
                  }}>🎤</button>
                )}
              </div>
            </div>
 
            <div>
              <label style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:6}}>Subcategoría</label>
              <select value={form.subcat||cat.subcats[0]} onChange={e=>setForm(p=>({...p,subcat:e.target.value}))} style={inp()}>
                {cat.subcats.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
 
            <div>
              <label style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:8}}>Estado</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {STATES.map(s=>(
                  <button key={s} onClick={()=>setForm(p=>({...p,state:s}))} style={{
                    background:form.state===s?`${SC[s]}33`:"transparent",
                    border:`1px solid ${SC[s]}`,borderRadius:20,padding:"6px 12px",
                    color:form.state===s?SC[s]:"#777",cursor:"pointer",fontSize:12,fontFamily:"sans-serif"
                  }}>{s}</button>
                ))}
              </div>
            </div>
 
            <div>
              <label style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:6}}>Notas</label>
              <div style={{display:"flex",gap:8}}>
                <input value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))}
                  placeholder="Opcional..." style={{...inp(),flex:1}}/>
                {voice.ok && (
                  <button onClick={()=>{setVoiceTarget("notes");voice.toggle();}} style={{
                    background:voice.on&&voiceTarget==="notes"?"#e8394433":"#111827",
                    border:`1px solid ${voice.on&&voiceTarget==="notes"?"#e83944":cat.accent+"66"}`,
                    borderRadius:10,padding:"0 14px",cursor:"pointer",fontSize:20,flexShrink:0,
                  }}>🎤</button>
                )}
              </div>
            </div>
 
            {voice.on && (
              <div style={{padding:"10px 14px",background:"#e8394422",border:"1px solid #e8394466",borderRadius:10,fontSize:12,color:"#ff6b6b",fontFamily:"sans-serif",display:"flex",alignItems:"center",gap:8}}>
                <span style={{width:8,height:8,borderRadius:"50%",background:"#e83944",display:"inline-block"}}/>
                Escuchando... habla ahora
              </div>
            )}
 
            <div>
              <label style={{fontSize:11,color:"#888",fontFamily:"sans-serif",letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:8}}>Foto</label>
              {form.photo ? (
                <div style={{position:"relative",display:"inline-block"}}>
                  <img src={form.photo} onClick={()=>setLightbox(form.photo)} style={{width:100,height:100,borderRadius:12,objectFit:"cover",cursor:"pointer",border:`2px solid ${cat.accent}`}}/>
                  <button onClick={()=>setForm(p=>({...p,photo:null}))} style={{position:"absolute",top:-8,right:-8,background:"#f44336",border:"none",borderRadius:"50%",width:22,height:22,color:"#fff",cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
                </div>
              ) : (
                <button onClick={()=>setPhotoSheet("form")} style={{background:"#111827",border:`1px dashed ${cat.accent}88`,borderRadius:12,padding:"16px 24px",cursor:"pointer",color:cat.accent,fontSize:14,fontFamily:"sans-serif",display:"flex",alignItems:"center",gap:8}}>
                  📷 <span>Agregar foto</span>
                </button>
              )}
            </div>
 
            <button onClick={addItem} disabled={!form.name.trim()} style={{
              background:form.name.trim()?cat.accent:"#333",color:"#fff",border:"none",
              borderRadius:12,padding:"16px",cursor:form.name.trim()?"pointer":"default",
              fontFamily:"Georgia,serif",fontSize:16,letterSpacing:1,marginTop:4
            }}>+ Agregar objeto</button>
          </div>
        </div>
      )}
 
      {/* Bottom nav */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:600,background:"#1f2d4a",borderTop:"1px solid #2a2a4a",display:"flex",zIndex:100}}>
        {[
          {id:"dashboard",icon:"📊",label:"Resumen"},
          {id:"list",     icon:"📋",label:"Objetos"},
          {id:"add",      icon:"➕",label:"Agregar"},
        ].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            flex:1,background:"transparent",border:"none",padding:"12px 0",cursor:"pointer",
            display:"flex",flexDirection:"column",alignItems:"center",gap:3,
            color:tab===t.id?"#e8c97a":"#555",transition:"color 0.2s"
          }}>
            <span style={{fontSize:20}}>{t.icon}</span>
            <span style={{fontSize:10,fontFamily:"sans-serif",letterSpacing:1}}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
 
function inp() {
  return {
    background:"#111827",border:"1px solid #2a2a4a",borderRadius:10,
    padding:"12px 14px",color:"#f0ead6",fontFamily:"Georgia,serif",
    fontSize:14,outline:"none",width:"100%",boxSizing:"border-box"
  };
}
