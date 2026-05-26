import { useState, useEffect } from "react";
import { collection, doc, getDocs, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

const LOGO = "https://i.ibb.co/dww1Pnpj/Whats-App-Image-2026-05-20-at-18-29-16-1.jpg";
const DEF_PASS = "admin1234";
const DEF_RUBROS = [
  { id:"electricista", label:"Electricistas", icon:"⚡", color:"#F59E0B" },
  { id:"gasista",      label:"Gasistas",      icon:"🔥", color:"#EF4444" },
  { id:"techista",     label:"Techistas",     icon:"🏠", color:"#3B82F6" },
  { id:"plomero",      label:"Plomeros",      icon:"🔧", color:"#10B981" },
  { id:"albanil",      label:"Albañiles",     icon:"🧱", color:"#8B5CF6" },
  { id:"pintor",       label:"Pintores",      icon:"🎨", color:"#EC4899" },
];
const DEF_SUSC = [
  { id:"basico",   label:"Básico",   precio:"$2.000/mes", color:"#10B981", orden:3 },
  { id:"estandar", label:"Estándar", precio:"$3.500/mes", color:"#3B82F6", orden:2 },
  { id:"premium",  label:"Premium",  precio:"$6.000/mes", color:"#C9932A", orden:1 },
];
const VERIFICACIONES = [
  { id:"verificado",  label:"Verificado",     icon:"✅", color:"#10B981" },
  { id:"matriculado", label:"Matriculado",     icon:"🎓", color:"#3B82F6" },
  { id:"premium",     label:"Premium",         icon:"⭐", color:"#C9932A" },
  { id:"identidad",   label:"ID Verificado",   icon:"🪪", color:"#8B5CF6" },
  { id:"experiencia", label:"Exp. Comprobada", icon:"💼", color:"#EC4899" },
];
const ZONAS = [
  "Centro","San Gerónimo","Cambá Cuá","Laguna Brava","Punta Tacuara",
  "Lipton","La Olla","San Martín","Ferré","Berón de Astrada",
  "Aldana","Pompeya","Molina Punta","Quinta Zona","Toda la ciudad"
];
const ICONOS = ["⚡","🔥","🏠","🔧","🧱","🎨","🪟","🌿","🚿","❄️","🛠️","💡","🪣","🔩","🏗️","🪚","🚰","🌡️","🔑","🧹"];
const COLORES = ["#F59E0B","#EF4444","#3B82F6","#10B981","#8B5CF6","#EC4899","#C9932A","#06B6D4","#84CC16","#F97316"];

const C = {
  bg:"#F5F7FA", card:"#FFFFFF", card2:"#F8F9FB",
  border:"#E8DDD0", gold:"#C9932A", gold2:"#E8B84B",
  text:"#1A1A2E", muted:"#8A9BB0", shadow:"rgba(201,147,42,0.12)",
};

const inp=(x={})=>({width:"100%",background:"#fff",border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit",...x});
const btn=(bg,color,x={})=>({border:"none",borderRadius:12,padding:"11px 16px",fontWeight:700,cursor:"pointer",fontSize:14,background:bg,color,fontFamily:"inherit",transition:"all 0.15s",display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,...x});

function Spinner(){
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh",gap:20,background:C.bg}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}`}</style>
      <img src={LOGO} alt="logo" style={{width:110,height:110,borderRadius:"50%",objectFit:"contain",border:`3px solid ${C.gold}`,background:"#fff",padding:5,animation:"pulse 1.5s ease-in-out infinite",boxShadow:`0 8px 30px ${C.shadow}`}}/>
      <div style={{width:32,height:32,border:`3px solid ${C.border}`,borderTop:`3px solid ${C.gold}`,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
      <p style={{color:C.gold,fontWeight:700,fontSize:14}}>Cargando Corrientes Services...</p>
    </div>
  );
}

function Modal({onClose,children}){
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:20,padding:24,width:"100%",maxWidth:400,boxShadow:"0 24px 64px rgba(0,0,0,0.2)",maxHeight:"92vh",overflowY:"auto",border:`1px solid ${C.border}`}}>
        {children}
      </div>
    </div>
  );
}

function Stars({value,onChange}){
  const [hov,setHov]=useState(0);
  return(
    <div style={{display:"flex",gap:2}}>
      {[1,2,3,4,5].map(s=>(
        <span key={s} onClick={()=>onChange?.(s)} onMouseEnter={()=>onChange&&setHov(s)} onMouseLeave={()=>onChange&&setHov(0)}
          style={{fontSize:22,cursor:onChange?"pointer":"default",color:s<=(hov||value)?C.gold:"#DDD",transition:"color 0.1s"}}>★</span>
      ))}
    </div>
  );
}

function VerifBadges({verificaciones}){
  const lista=Array.isArray(verificaciones)?verificaciones:(verificaciones?[verificaciones]:[]);
  if(!lista.length) return null;
  return(
    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
      {lista.map(id=>{const v=VERIFICACIONES.find(x=>x.id===id);if(!v) return null;
        return <span key={id} style={{background:v.color+"18",color:v.color,fontSize:10,fontWeight:800,padding:"2px 8px",borderRadius:20,border:`1px solid ${v.color}33`}}>{v.icon} {v.label}</span>;
      })}
    </div>
  );
}

function LoginAdmin({pass,onLogin,onCerrar}){
  const [c,setC]=useState("");const [err,setErr]=useState(false);
  const ok=()=>{if(c===pass) onLogin();else{setErr(true);setC("");setTimeout(()=>setErr(false),2000);}};
  return(
    <Modal onClose={onCerrar}>
      <div style={{textAlign:"center",marginBottom:20}}>
        <img src={LOGO} alt="logo" style={{width:72,height:72,borderRadius:"50%",objectFit:"contain",border:`2px solid ${C.gold}`,background:"#fff",padding:3,marginBottom:12}}/>
        <h3 style={{color:C.text,fontWeight:900,margin:0,fontSize:20}}>Panel Administrador</h3>
        <p style={{color:C.muted,fontSize:13,margin:"6px 0 0"}}>Ingresá tu clave</p>
      </div>
      <input type="password" placeholder="Contraseña" value={c} onChange={e=>setC(e.target.value)} onKeyDown={e=>e.key==="Enter"&&ok()}
        style={{...inp({textAlign:"center",letterSpacing:6,fontSize:20,marginBottom:8,border:err?`1.5px solid #EF4444`:`1px solid ${C.border}`})}} autoFocus/>
      {err&&<p style={{color:"#EF4444",fontSize:13,textAlign:"center",margin:"0 0 8px"}}>❌ Clave incorrecta</p>}
      <div style={{display:"flex",gap:8,marginTop:6}}>
        <button onClick={ok} style={{...btn(C.gold,"#fff"),flex:1}}>Ingresar</button>
        <button onClick={onCerrar} style={{...btn(C.card2,C.muted),flex:1}}>Cancelar</button>
      </div>
      <p style={{color:"#CCC",fontSize:11,textAlign:"center",marginTop:12}}>Clave por defecto: admin1234</p>
    </Modal>
  );
}

function CambiarClave({passActual,onGuardar,onCerrar}){
  const [f,setF]=useState({actual:"",nueva:"",confirm:""});const [msg,setMsg]=useState(null);const [load,setLoad]=useState(false);
  const ok=async()=>{
    if(f.actual!==passActual) return setMsg({ok:false,t:"Clave incorrecta"});
    if(f.nueva.length<4) return setMsg({ok:false,t:"Mínimo 4 caracteres"});
    if(f.nueva!==f.confirm) return setMsg({ok:false,t:"No coinciden"});
    setLoad(true);await onGuardar(f.nueva);setMsg({ok:true,t:"✅ Guardada"});setTimeout(onCerrar,1500);
  };
  return(
    <Modal onClose={onCerrar}>
      <h3 style={{color:C.text,fontWeight:900,margin:"0 0 16px",fontSize:18}}>🔑 Cambiar contraseña</h3>
      {[["actual","Actual"],["nueva","Nueva"],["confirm","Confirmar"]].map(([k,l])=>(
        <div key={k} style={{marginBottom:10}}>
          <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>{l}</label>
          <input type="password" value={f[k]} onChange={e=>setF(p=>({...p,[k]:e.target.value}))} style={inp()}/>
        </div>
      ))}
      {msg&&<p style={{color:msg.ok?"#10B981":"#EF4444",fontSize:13,margin:"6px 0"}}>{msg.t}</p>}
      <div style={{display:"flex",gap:8,marginTop:10}}>
        <button onClick={ok} disabled={load} style={{...btn(C.gold,"#fff"),flex:1,opacity:load?0.6:1}}>{load?"...":"Guardar"}</button>
        <button onClick={onCerrar} style={{...btn(C.card2,C.muted),flex:1}}>Cancelar</button>
      </div>
    </Modal>
  );
}

function EditarPrecios({susc,onGuardar,onCerrar}){
  const [lista,setLista]=useState(susc.map(s=>({...s})));const [load,setLoad]=useState(false);
  const upd=(id,k,v)=>setLista(l=>l.map(s=>s.id===id?{...s,[k]:v}:s));
  return(
    <Modal onClose={onCerrar}>
      <h3 style={{color:C.text,fontWeight:900,margin:"0 0 16px",fontSize:18}}>💰 Editar Precios</h3>
      {lista.map(s=>(
        <div key={s.id} style={{background:C.card2,border:`1px solid ${s.color}33`,borderRadius:12,padding:14,marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:s.color}}/>
            <strong style={{color:C.text,fontSize:14}}>{s.label}</strong>
          </div>
          <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Nombre del plan</label>
          <input value={s.label} onChange={e=>upd(s.id,"label",e.target.value)} style={{...inp(),marginBottom:8}}/>
          <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Precio</label>
          <input value={s.precio} onChange={e=>upd(s.id,"precio",e.target.value)} style={inp()}/>
        </div>
      ))}
      <div style={{display:"flex",gap:8}}>
        <button onClick={async()=>{setLoad(true);await onGuardar(lista);}} disabled={load} style={{...btn(C.gold,"#fff"),flex:1,opacity:load?0.6:1}}>{load?"...":"✅ Guardar"}</button>
        <button onClick={onCerrar} style={{...btn(C.card2,C.muted),flex:1}}>Cancelar</button>
      </div>
    </Modal>
  );
}

function GestionOficios({rubros,onGuardar,onCerrar}){
  const [lista,setLista]=useState([...rubros]);const [n,setN]=useState({label:"",icon:"🛠️",color:C.gold});const [err,setErr]=useState("");const [load,setLoad]=useState(false);
  const agregar=()=>{
    if(!n.label.trim()) return setErr("Escribí el nombre");
    const id=n.label.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g,"_").replace(/[^a-z0-9_]/g,"");
    if(lista.find(r=>r.id===id)) return setErr("Ya existe");
    setLista(l=>[...l,{id,...n,label:n.label.trim()}]);setN({label:"",icon:"🛠️",color:C.gold});setErr("");
  };
  return(
    <Modal onClose={onCerrar}>
      <h3 style={{color:C.text,fontWeight:900,margin:"0 0 14px",fontSize:18}}>🛠️ Gestionar Oficios</h3>
      <div style={{maxHeight:170,overflowY:"auto",marginBottom:14}}>
        {lista.map(r=>(
          <div key={r.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",marginBottom:5}}>
            <span style={{fontSize:18}}>{r.icon}</span>
            <span style={{fontWeight:700,color:C.text,fontSize:13,flex:1,marginLeft:8}}>{r.label}</span>
            <button onClick={()=>setLista(l=>l.filter(x=>x.id!==r.id))} style={{background:"#FEE2E2",border:"none",borderRadius:6,color:"#EF4444",fontWeight:700,padding:"2px 8px",cursor:"pointer",fontSize:12}}>✕</button>
          </div>
        ))}
      </div>
      <div style={{background:C.card2,borderRadius:12,padding:14,border:`1px solid ${C.border}`,marginBottom:14}}>
        <input placeholder="Nombre del oficio" value={n.label} onChange={e=>setN(x=>({...x,label:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&agregar()} style={{...inp(),marginBottom:10}}/>
        <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
          {ICONOS.map(i=><button key={i} onClick={()=>setN(x=>({...x,icon:i}))} style={{fontSize:18,background:n.icon===i?C.gold:"#fff",border:`1px solid ${C.border}`,borderRadius:8,padding:"4px 8px",cursor:"pointer"}}>{i}</button>)}
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
          {COLORES.map(c=><div key={c} onClick={()=>setN(x=>({...x,color:c}))} style={{width:26,height:26,borderRadius:"50%",background:c,cursor:"pointer",border:n.color===c?"3px solid #333":"2px solid transparent"}}/>)}
        </div>
        {err&&<p style={{color:"#EF4444",fontSize:12,margin:"0 0 8px"}}>{err}</p>}
        <button onClick={agregar} style={{...btn(C.gold,"#fff",{width:"100%"})}}>Agregar oficio</button>
      </div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={async()=>{setLoad(true);await onGuardar(lista);}} disabled={load} style={{...btn(C.gold,"#fff"),flex:1,opacity:load?0.6:1}}>{load?"...":"✅ Guardar"}</button>
        <button onClick={onCerrar} style={{...btn(C.card2,C.muted),flex:1}}>Cancelar</button>
      </div>
    </Modal>
  );
}

function TerminosModal({onCerrar}){
  return(
    <Modal onClose={onCerrar}>
      <h3 style={{color:C.text,fontWeight:900,margin:"0 0 16px",fontSize:18}}>📋 Términos y Condiciones</h3>
      <div style={{fontSize:12,color:C.muted,lineHeight:1.7,maxHeight:"60vh",overflowY:"auto"}}>
        <p><strong style={{color:C.text}}>1. Aceptación</strong><br/>Al usar Corrientes Services aceptás estos términos. Si no estás de acuerdo, no uses la plataforma.</p>
        <p><strong style={{color:C.text}}>2. Servicio</strong><br/>Corrientes Services es una plataforma que conecta usuarios con profesionales independientes. No somos empleadores ni responsables de los trabajos realizados.</p>
        <p><strong style={{color:C.text}}>3. Responsabilidad</strong><br/>Los profesionales son independientes. Corrientes Services no garantiza la calidad de los servicios prestados. El acuerdo es entre el cliente y el profesional.</p>
        <p><strong style={{color:C.text}}>4. Reseñas</strong><br/>Las reseñas deben ser verídicas. Nos reservamos el derecho de eliminar comentarios falsos o inapropiados.</p>
        <p><strong style={{color:C.text}}>5. Suscripciones</strong><br/>Los profesionales pagan una suscripción mensual para aparecer en la plataforma. El pago no garantiza contratación.</p>
        <p><strong style={{color:C.text}}>6. Privacidad</strong><br/>Los datos personales se usan solo para el funcionamiento de la plataforma y no se comparten con terceros.</p>
        <p><strong style={{color:C.text}}>7. Modificaciones</strong><br/>Corrientes Services puede modificar estos términos en cualquier momento notificando a los usuarios.</p>
        <p style={{color:C.text,fontWeight:700}}>Corrientes Services — Corrientes, Argentina</p>
      </div>
      <button onClick={onCerrar} style={{...btn(C.gold,"#fff",{width:"100%",marginTop:16})}}>Entendido</button>
    </Modal>
  );
}

function PrivacidadModal({onCerrar}){
  return(
    <Modal onClose={onCerrar}>
      <h3 style={{color:C.text,fontWeight:900,margin:"0 0 16px",fontSize:18}}>🔒 Política de Privacidad</h3>
      <div style={{fontSize:12,color:C.muted,lineHeight:1.7,maxHeight:"60vh",overflowY:"auto"}}>
        <p><strong style={{color:C.text}}>¿Qué datos recopilamos?</strong><br/>Nombre, teléfono y zona de los profesionales. Para usuarios solo se guardan las reseñas que publican voluntariamente.</p>
        <p><strong style={{color:C.text}}>¿Para qué usamos los datos?</strong><br/>Exclusivamente para mostrar el perfil del profesional en la plataforma y permitir el contacto con clientes.</p>
        <p><strong style={{color:C.text}}>¿Compartimos datos?</strong><br/>No vendemos ni compartimos datos con terceros. El teléfono del profesional es público porque él lo autoriza al registrarse.</p>
        <p><strong style={{color:C.text}}>¿Cómo protegemos tus datos?</strong><br/>Usamos Firebase de Google con encriptación. Los datos se almacenan en servidores seguros.</p>
        <p><strong style={{color:C.text}}>¿Podés eliminar tus datos?</strong><br/>Sí, contactanos por WhatsApp y eliminamos tu perfil y datos en 48 horas.</p>
        <p><strong style={{color:C.text}}>Cookies</strong><br/>No usamos cookies de seguimiento ni publicidad.</p>
        <p style={{color:C.text,fontWeight:700}}>Corrientes Services — Corrientes, Argentina</p>
      </div>
      <button onClick={onCerrar} style={{...btn(C.gold,"#fff",{width:"100%",marginTop:16})}}>Entendido</button>
    </Modal>
  );
}

function Galeria({fotos}){
  const [sel,setSel]=useState(null);
  if(!fotos?.length) return <p style={{color:C.muted,fontSize:14,textAlign:"center",padding:24}}>Sin fotos.</p>;
  return(
    <>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:8}}>
        {fotos.map((f,i)=><img key={i} src={f} alt="" onClick={()=>setSel(f)} style={{width:"100%",height:90,objectFit:"cover",borderRadius:10,cursor:"pointer",border:`2px solid ${C.border}`}}/>)}
      </div>
      {sel&&<div onClick={()=>setSel(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.93)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}><img src={sel} alt="" style={{maxWidth:"93vw",maxHeight:"88vh",borderRadius:12}}/></div>}
    </>
  );
}

function FormProfesional({rubros,susc,profEditar,onGuardar,onCancelar}){
  const [form,setForm]=useState(profEditar
    ?{...profEditar,verificaciones:profEditar.verificaciones||(profEditar.verificacion?[profEditar.verificacion]:[]),zonas:profEditar.zonas||[]}
    :{rubro:rubros[0]?.id||"",nombre:"",telefono:"",descripcion:"",foto:"",fotos:[],resenas:[],verificaciones:[],suscripcion:"basico",zonas:[]}
  );
  const [fotoUrl,setFotoUrl]=useState("");const [load,setLoad]=useState(false);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const toggleV=(id)=>{const a=form.verificaciones||[];set("verificaciones",a.includes(id)?a.filter(v=>v!==id):[...a,id]);};
  const toggleZ=(z)=>{const a=form.zonas||[];set("zonas",a.includes(z)?a.filter(x=>x!==z):[...a,z]);};
  const guardar=async()=>{if(!form.nombre.trim()) return alert("Ingresá el nombre");if(!form.telefono.trim()) return alert("Ingresá el teléfono");setLoad(true);await onGuardar(form);};
  return(
    <div style={{animation:"fadeIn 0.3s ease"}}>
      <button onClick={onCancelar} style={{background:"none",border:"none",color:C.gold,fontSize:14,cursor:"pointer",marginBottom:18,fontFamily:"inherit",fontWeight:700}}>← Volver</button>
      <h2 style={{color:C.text,fontSize:18,fontWeight:900,margin:"0 0 20px"}}>{profEditar?"✏️ Editar":"➕ Nuevo profesional"}</h2>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Oficio *</label>
      <select value={form.rubro} onChange={e=>set("rubro",e.target.value)} style={{...inp(),marginBottom:14,cursor:"pointer"}}>
        {rubros.map(r=><option key={r.id} value={r.id}>{r.icon} {r.label}</option>)}
      </select>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Nombre completo *</label>
      <input value={form.nombre||""} onChange={e=>set("nombre",e.target.value)} style={{...inp(),marginBottom:14}}/>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Teléfono WhatsApp * (ej: 3794123456)</label>
      <input value={form.telefono||""} inputMode="numeric" onChange={e=>set("telefono",e.target.value.replace(/\D/g,""))} style={{...inp(),marginBottom:14}}/>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Foto de perfil (URL)</label>
      <input value={form.foto||""} onChange={e=>set("foto",e.target.value)} placeholder="https://..." style={{...inp(),marginBottom:14}}/>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:4}}>Descripción</label>
      <textarea value={form.descripcion||""} onChange={e=>set("descripcion",e.target.value)} rows={3} placeholder="Experiencia, especialidad, zona..." style={{...inp(),resize:"vertical",marginBottom:14}}/>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:8}}>📍 Zonas de cobertura</label>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {ZONAS.map(z=>{const sel=(form.zonas||[]).includes(z);return(
          <button key={z} onClick={()=>toggleZ(z)} style={{...btn(sel?C.gold:C.card2,sel?"#fff":C.muted,{padding:"6px 10px",fontSize:11,borderRadius:8,border:`1px solid ${sel?C.gold:C.border}`})}}>
            {sel?"✓ ":""}{z}
          </button>
        );})}
      </div>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:8}}>Verificaciones</label>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {VERIFICACIONES.map(v=>{const sel=(form.verificaciones||[]).includes(v.id);return(
          <button key={v.id} onClick={()=>toggleV(v.id)} style={{...btn(sel?v.color+"22":C.card2,sel?v.color:C.muted,{padding:"7px 12px",fontSize:12,borderRadius:10,border:`1px solid ${sel?v.color:C.border}`})}}>
            {v.icon} {v.label}
          </button>
        );})}
      </div>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:8}}>Plan de suscripción</label>
      <div style={{display:"flex",gap:6,marginBottom:16}}>
        {susc.map(s=>(
          <button key={s.id} onClick={()=>set("suscripcion",s.id)}
            style={{flex:1,...btn(form.suscripcion===s.id?s.color:C.card2,form.suscripcion===s.id?"#fff":C.muted,{padding:"8px 4px",fontSize:11,borderRadius:10,border:`1px solid ${form.suscripcion===s.id?s.color:C.border}`,flexDirection:"column",gap:2})}}>
            <span style={{fontWeight:900}}>{s.label}</span>
            <span style={{fontSize:10}}>{s.precio}</span>
          </button>
        ))}
      </div>

      <label style={{fontSize:12,color:C.muted,display:"block",marginBottom:6}}>Fotos de trabajos (URL)</label>
      <div style={{display:"flex",gap:8,marginBottom:8}}>
        <input placeholder="https://..." value={fotoUrl} onChange={e=>setFotoUrl(e.target.value)} style={{...inp(),flex:1}}/>
        <button onClick={()=>{if(fotoUrl.trim()){set("fotos",[...(form.fotos||[]),fotoUrl.trim()]);setFotoUrl("");}}} style={{...btn(C.gold,"#fff",{padding:"11px 16px",borderRadius:8,flexShrink:0})}}>+</button>
      </div>
      {(form.fotos||[]).map((f,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,background:C.card2,borderRadius:6,padding:"5px 10px",border:`1px solid ${C.border}`}}>
          <img src={f} alt="" style={{width:32,height:32,objectFit:"cover",borderRadius:4}} onError={e=>e.target.style.display="none"}/>
          <span style={{fontSize:11,color:C.muted,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f}</span>
          <button onClick={()=>set("fotos",(form.fotos||[]).filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:16}}>✕</button>
        </div>
      ))}

      <button onClick={guardar} disabled={load} style={{...btn(C.gold,"#fff",{width:"100%",marginTop:20,padding:"14px",fontSize:15,boxShadow:`0 4px 14px ${C.shadow}`}),opacity:load?0.7:1}}>
        {load?"☁️ Guardando...":"💾 Guardar profesional"}
      </button>
    </div>
  );
}

// ── Tarjeta de profesional mejorada ──────────────────────────────────────────
function TarjetaProfesional({p,rubro,susc,isAdmin,onClick,onEditar}){
  const avg=p.resenas?.length?(p.resenas.reduce((a,b)=>a+b.estrellas,0)/p.resenas.length).toFixed(1):null;
  const s=susc.find(x=>x.id===p.suscripcion)||susc[0]||DEF_SUSC[0];
  const isPremium=p.suscripcion==="premium";
  const wa=`https://wa.me/549${(p.telefono||"").replace(/\D/g,"")}`;
  return(
    <div style={{background:"#fff",borderRadius:18,overflow:"hidden",boxShadow:isPremium?`0 4px 20px ${C.gold}33`:`0 2px 10px rgba(0,0,0,0.07)`,border:isPremium?`2px solid ${C.gold}44`:`1px solid ${C.border}`,transition:"all 0.2s",marginBottom:0}}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=isPremium?`0 8px 28px ${C.gold}44`:`0 8px 24px rgba(0,0,0,0.12)`;}}
      onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow=isPremium?`0 4px 20px ${C.gold}33`:`0 2px 10px rgba(0,0,0,0.07)`;}}>

      {/* Banner Premium */}
      {isPremium&&<div style={{background:`linear-gradient(90deg,${C.gold},${C.gold2})`,padding:"4px 12px",fontSize:11,fontWeight:800,color:"#fff",textAlign:"center",letterSpacing:1}}>⭐ PREMIUM</div>}

      <div style={{padding:14}}>
        <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
          {/* Foto o ícono */}
          <div style={{position:"relative",flexShrink:0}}>
            {p.foto?(
              <img src={p.foto} alt={p.nombre} style={{width:62,height:62,borderRadius:"50%",objectFit:"cover",border:`2px solid ${rubro.color}55`}} onError={e=>{e.target.style.display="none";e.target.nextSibling.style.display="flex";}}/>
            ):null}
            <div style={{width:62,height:62,borderRadius:"50%",background:rubro.color+"18",display:p.foto?"none":"flex",alignItems:"center",justifyContent:"center",fontSize:28,border:`2px solid ${rubro.color}44`,flexShrink:0}}>
              {rubro.icon}
            </div>
            {/* Badge verificado sobre foto */}
            {(p.verificaciones?.length||p.verificacion)&&(
              <div style={{position:"absolute",bottom:-2,right:-2,background:"#10B981",borderRadius:"50%",width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,border:"2px solid #fff"}}>✓</div>
            )}
          </div>

          {/* Info */}
          <div style={{flex:1,minWidth:0}} onClick={onClick} style={{flex:1,minWidth:0,cursor:"pointer"}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2,flexWrap:"wrap"}}>
              <strong style={{color:C.text,fontSize:15,fontWeight:800}}>{p.nombre}</strong>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
              <span style={{background:rubro.color+"18",color:rubro.color,fontSize:10,fontWeight:700,padding:"1px 8px",borderRadius:20}}>{rubro.icon} {rubro.label}</span>
              {avg&&<span style={{background:"#FFF8EE",color:C.gold,fontSize:10,fontWeight:800,padding:"1px 8px",borderRadius:20,border:`1px solid ${C.gold}33`}}>★ {avg}</span>}
            </div>
            <p style={{color:C.muted,fontSize:12,margin:"0 0 6px",lineHeight:1.4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
              {p.descripcion?p.descripcion.slice(0,55)+"...":"Tocá para ver más info"}
            </p>
            {p.zonas?.length>0&&(
              <span style={{background:C.card2,color:C.muted,fontSize:10,padding:"1px 7px",borderRadius:20,border:`1px solid ${C.border}`}}>📍 {p.zonas[0]}{p.zonas.length>1?` +${p.zonas.length-1}`:""}</span>
            )}
          </div>

          {isAdmin&&(
            <button onClick={e=>{e.stopPropagation();onEditar();}} style={{...btn(C.card2,C.muted,{padding:"4px 8px",fontSize:11,borderRadius:6,border:`1px solid ${C.border}`,flexShrink:0})}}>✏️</button>
          )}
        </div>

        {/* Botón WhatsApp directo en la tarjeta */}
        <a href={wa} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{
          display:"flex",alignItems:"center",justifyContent:"center",gap:8,
          background:"#25D366",color:"#fff",textDecoration:"none",borderRadius:12,
          padding:"10px",fontWeight:800,fontSize:14,marginTop:12,
          boxShadow:"0 3px 12px rgba(37,211,102,0.3)"}}>
          <span style={{fontSize:18}}>💬</span> WhatsApp
        </a>
      </div>
    </div>
  );
}

function Detalle({prof,rubro,isAdmin,susc,onVolver,onActualizar,onEliminar,onEditar}){
  const [tab,setTab]=useState("info");const [formR,setFormR]=useState(false);const [res,setRes]=useState({nombre:"",comentario:"",estrellas:5});const [load,setLoad]=useState(false);
  const avg=prof.resenas?.length?(prof.resenas.reduce((a,b)=>a+b.estrellas,0)/prof.resenas.length).toFixed(1):null;
  const s=susc.find(x=>x.id===prof.suscripcion)||susc[0]||DEF_SUSC[0];
  const wa=`https://wa.me/549${(prof.telefono||"").replace(/\D/g,"")}`;
  const pub=async()=>{if(!res.nombre.trim()||!res.comentario.trim()) return;setLoad(true);await onActualizar({...prof,resenas:[...(prof.resenas||[]),{...res}]});setRes({nombre:"",comentario:"",estrellas:5});setFormR(false);setLoad(false);};
  const tabs=[{id:"info",label:"Información"},{id:"fotos",label:`📷 ${prof.fotos?.length||0}`},{id:"resenas",label:`★ ${prof.resenas?.length||0}`}];
  return(
    <div style={{animation:"fadeIn 0.3s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <button onClick={onVolver} style={{background:"none",border:"none",color:C.gold,fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>← Volver</button>
        {isAdmin&&<div style={{display:"flex",gap:6}}>
          <button onClick={onEditar} style={{...btn(C.card2,C.text,{padding:"6px 12px",fontSize:12,borderRadius:8,border:`1px solid ${C.border}`})}}>✏️</button>
          <button onClick={onEliminar} style={{...btn("#FEE2E2","#EF4444",{padding:"6px 12px",fontSize:12,borderRadius:8})}}>🗑️</button>
        </div>}
      </div>

      <div style={{background:"#fff",borderRadius:20,padding:20,marginBottom:14,border:`1px solid ${rubro.color}44`,boxShadow:`0 4px 20px ${C.shadow}`}}>
        <div style={{display:"flex",gap:14,marginBottom:14}}>
          <div style={{position:"relative",flexShrink:0}}>
            {prof.foto?(
              <img src={prof.foto} alt={prof.nombre} style={{width:72,height:72,borderRadius:"50%",objectFit:"cover",border:`2px solid ${rubro.color}55`}}/>
            ):(
              <div style={{width:72,height:72,borderRadius:"50%",background:rubro.color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,border:`2px solid ${rubro.color}44`}}>{rubro.icon}</div>
            )}
            {(prof.verificaciones?.length||prof.verificacion)&&(
              <div style={{position:"absolute",bottom:0,right:0,background:"#10B981",borderRadius:"50%",width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,border:"2px solid #fff"}}>✓</div>
            )}
          </div>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4,flexWrap:"wrap"}}>
              <span style={{background:rubro.color+"18",color:rubro.color,fontSize:11,fontWeight:700,padding:"2px 10px",borderRadius:20}}>{rubro.icon} {rubro.label}</span>
              <span style={{background:s.color+"18",color:s.color,fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20}}>💼 {s.label} — {s.precio}</span>
            </div>
            <h2 style={{color:C.text,fontSize:20,fontWeight:900,margin:"0 0 3px"}}>{prof.nombre}</h2>
            <p style={{color:C.muted,fontSize:13,margin:"0 0 8px"}}>📞 {prof.telefono}</p>
            <VerifBadges verificaciones={prof.verificaciones||(prof.verificacion?[prof.verificacion]:[])}/>
          </div>
          {avg&&<div style={{background:C.card2,borderRadius:12,padding:"8px 12px",textAlign:"center",border:`1px solid ${C.border}`,flexShrink:0}}>
            <div style={{fontSize:22,fontWeight:900,color:C.gold,lineHeight:1}}>{avg}</div>
            <div style={{fontSize:9,color:C.muted,marginTop:2}}>★ prom.</div>
          </div>}
        </div>

        {prof.zonas?.length>0&&(
          <div style={{marginBottom:14}}>
            <p style={{color:C.muted,fontSize:11,margin:"0 0 6px",fontWeight:700}}>📍 ZONAS DE COBERTURA</p>
            <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
              {prof.zonas.map(z=><span key={z} style={{background:C.card2,color:C.text,fontSize:11,padding:"3px 8px",borderRadius:20,border:`1px solid ${C.border}`}}>📍 {z}</span>)}
            </div>
          </div>
        )}

        <a href={wa} target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,background:"#25D366",color:"#fff",textDecoration:"none",borderRadius:14,padding:"15px",fontWeight:900,fontSize:17,marginBottom:8,boxShadow:"0 6px 20px rgba(37,211,102,0.3)"}}>
          <span style={{fontSize:24}}>💬</span> Contactar por WhatsApp
        </a>
        <a href={`tel:+549${(prof.telefono||"").replace(/\D/g,"")}`} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:C.card2,color:"#3B82F6",textDecoration:"none",borderRadius:12,padding:"11px",fontWeight:700,fontSize:14,border:`1px solid ${C.border}`}}>
          📞 Llamar
        </a>
      </div>

      <div style={{display:"flex",gap:4,background:C.card2,borderRadius:12,padding:4,marginBottom:16,border:`1px solid ${C.border}`}}>
        {tabs.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"9px 4px",border:"none",borderRadius:10,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit",transition:"all 0.18s",background:tab===t.id?C.gold:"transparent",color:tab===t.id?"#fff":C.muted}}>{t.label}</button>)}
      </div>

      {tab==="info"&&<div style={{background:"#fff",borderRadius:12,padding:16,border:`1px solid ${C.border}`}}><p style={{color:C.text,lineHeight:1.75,margin:0,fontSize:14}}>{prof.descripcion||<em style={{color:C.muted}}>Sin descripción.</em>}</p></div>}
      {tab==="fotos"&&<Galeria fotos={prof.fotos}/>}
      {tab==="resenas"&&(
        <div>
          {!(prof.resenas?.length)&&!formR&&<p style={{color:C.muted,textAlign:"center",padding:24}}>¡Sé el primero en dejar una reseña!</p>}
          {(prof.resenas||[]).map((r,i)=>(
            <div key={i} style={{background:"#fff",border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <span style={{fontWeight:700,color:C.text,fontSize:14}}>{r.nombre}</span>
                <Stars value={r.estrellas}/>
              </div>
              <p style={{color:C.muted,fontSize:13,margin:0,lineHeight:1.5}}>{r.comentario}</p>
              {isAdmin&&<button onClick={()=>onActualizar({...prof,resenas:(prof.resenas||[]).filter((_,j)=>j!==i)})} style={{background:"none",border:"none",color:"#EF4444",fontSize:12,cursor:"pointer",marginTop:6,padding:0,fontFamily:"inherit"}}>✕ Eliminar</button>}
            </div>
          ))}
          {!formR?(
            <button onClick={()=>setFormR(true)} style={{...btn(C.card2,C.gold,{width:"100%",marginTop:4,border:`1px solid ${C.border}`})}}>✍️ Escribir reseña</button>
          ):(
            <div style={{background:"#fff",border:`1px solid ${C.gold}44`,borderRadius:14,padding:16,marginTop:10}}>
              <p style={{color:C.gold,fontWeight:700,fontSize:14,margin:"0 0 12px"}}>✍️ Tu reseña</p>
              <input placeholder="Tu nombre" value={res.nombre} onChange={e=>setRes(r=>({...r,nombre:e.target.value}))} style={{...inp(),marginBottom:10}}/>
              <textarea placeholder="Tu experiencia..." value={res.comentario} onChange={e=>setRes(r=>({...r,comentario:e.target.value}))} rows={3} style={{...inp(),resize:"vertical",marginBottom:10}}/>
              <Stars value={res.estrellas} onChange={v=>setRes(r=>({...r,estrellas:v}))}/>
              <div style={{display:"flex",gap:8,marginTop:14}}>
                <button onClick={pub} disabled={load} style={{...btn(C.gold,"#fff"),flex:1,opacity:load?0.6:1}}>{load?"...":"Publicar"}</button>
                <button onClick={()=>setFormR(false)} style={{...btn(C.card2,C.muted),flex:1}}>Cancelar</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App(){
  const [rubros,setRubros]=useState([]);const [profs,setProfs]=useState([]);const [susc,setSusc]=useState(DEF_SUSC);
  const [pass,setPass]=useState(DEF_PASS);const [load,setLoad]=useState(true);
  const [vista,setVista]=useState("inicio");const [filtro,setFiltro]=useState(null);
  const [detalle,setDetalle]=useState(null);const [profEdit,setProfEdit]=useState(null);
  const [busqueda,setBusqueda]=useState("");const [zonaFiltro,setZonaFiltro]=useState("");
  const [isAdmin,setIsAdmin]=useState(false);const [modal,setModal]=useState(null);

  useEffect(()=>{
    const u1=onSnapshot(collection(db,"profesionales"),s=>{setProfs(s.docs.map(d=>({id:d.id,...d.data()})));});
    const u2=onSnapshot(collection(db,"rubros"),async s=>{
      if(s.empty){for(const r of DEF_RUBROS) await setDoc(doc(db,"rubros",r.id),r);}
      else setRubros(s.docs.map(d=>({id:d.id,...d.data()})));
    });
    const u3=onSnapshot(collection(db,"suscripciones"),async s=>{
      if(s.empty){for(const x of DEF_SUSC) await setDoc(doc(db,"suscripciones",x.id),x);setSusc(DEF_SUSC);}
      else setSusc(s.docs.map(d=>({id:d.id,...d.data()})));
    });
    const u4=onSnapshot(doc(db,"config","admin"),async s=>{
      if(!s.exists()){await setDoc(doc(db,"config","admin"),{password:DEF_PASS});setPass(DEF_PASS);}
      else setPass(s.data().password||DEF_PASS);
      setLoad(false);
    });
    return()=>{u1();u2();u3();u4();};
  },[]);

  const getRubro=id=>rubros.find(r=>r.id===id)||{icon:"🔧",label:"Otro",color:"#AAA",id};
  const guardarProf=async(prof)=>{const id=(prof.id&&typeof prof.id==="string")?prof.id:String(Date.now());const data={...prof,id};await setDoc(doc(db,"profesionales",id),data);setDetalle(data);setVista(profEdit?"detalle":"lista");setProfEdit(null);};
  const actualizarProf=async(p)=>{await setDoc(doc(db,"profesionales",String(p.id)),p);setDetalle(p);};
  const eliminarProf=async()=>{await deleteDoc(doc(db,"profesionales",String(detalle.id)));setVista("lista");setDetalle(null);};
  const guardarRubros=async(lista)=>{const s=await getDocs(collection(db,"rubros"));for(const d of s.docs) if(!lista.find(r=>r.id===d.id)) await deleteDoc(doc(db,"rubros",d.id));for(const r of lista) await setDoc(doc(db,"rubros",r.id),r);setModal(null);};
  const guardarSusc=async(lista)=>{for(const s of lista) await setDoc(doc(db,"suscripciones",s.id),s);setModal(null);};
  const guardarPass=async(nueva)=>{await setDoc(doc(db,"config","admin"),{password:nueva});setPass(nueva);};

  // Ordenar: premium primero, luego estándar, luego básico
  const suscOrden={premium:1,estandar:2,basico:3};
  const listaFiltrada=profs
    .filter(p=>(!filtro||p.rubro===filtro)&&(!busqueda||p.nombre?.toLowerCase().includes(busqueda.toLowerCase())||getRubro(p.rubro).label.toLowerCase().includes(busqueda.toLowerCase()))&&(!zonaFiltro||!zonaFiltro.trim()||(p.zonas||[]).includes(zonaFiltro)||(p.zonas||[]).includes("Toda la ciudad")))
    .sort((a,b)=>(suscOrden[a.suscripcion]||3)-(suscOrden[b.suscripcion]||3));

  if(load) return <Spinner/>;

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'Segoe UI',system-ui,sans-serif",color:C.text,maxWidth:430,margin:"0 auto"}}>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
        *{box-sizing:border-box;}
        input::placeholder,textarea::placeholder{color:#BBCCD8;}
        select option{background:#fff;color:#1A1A2E;}
        a,button{-webkit-tap-highlight-color:transparent;}
      `}</style>

      {modal==="login"&&<LoginAdmin pass={pass} onLogin={()=>{setIsAdmin(true);setModal(null);}} onCerrar={()=>setModal(null)}/>}
      {modal==="clave"&&<CambiarClave passActual={pass} onGuardar={guardarPass} onCerrar={()=>setModal(null)}/>}
      {modal==="oficios"&&<GestionOficios rubros={rubros} onGuardar={guardarRubros} onCerrar={()=>setModal(null)}/>}
      {modal==="precios"&&<EditarPrecios susc={susc} onGuardar={guardarSusc} onCerrar={()=>setModal(null)}/>}
      {modal==="terminos"&&<TerminosModal onCerrar={()=>setModal(null)}/>}
      {modal==="privacidad"&&<PrivacidadModal onCerrar={()=>setModal(null)}/>}

      {/* HEADER */}
      <div style={{background:"linear-gradient(135deg,#8B6914 0%,#C9932A 40%,#E8B84B 70%,#C9932A 100%)",borderBottom:"2px solid #8B6914",padding:"12px 16px",position:"sticky",top:0,zIndex:100,boxShadow:`0 4px 20px ${C.shadow}`}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={()=>{setVista("inicio");setFiltro(null);setBusqueda("");setZonaFiltro("");}}>
            <img src={LOGO} alt="logo" style={{width:48,height:48,borderRadius:"50%",objectFit:"contain",border:"2px solid rgba(255,255,255,0.6)",background:"#fff",padding:2,boxShadow:"0 2px 10px rgba(0,0,0,0.2)"}}/>
            <div>
              <div style={{fontWeight:900,fontSize:17,color:"#fff",letterSpacing:"-0.5px",textShadow:"0 1px 3px rgba(0,0,0,0.2)"}}>CORRIENTES</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.85)",fontWeight:700,letterSpacing:3}}>SERVICES</div>
            </div>
          </div>
          <div style={{display:"flex",gap:5,alignItems:"center"}}>
            {!isAdmin?(
              <button onClick={()=>setModal("login")} style={{...btn("rgba(0,0,0,0.2)","#fff",{padding:"7px 12px",fontSize:12,borderRadius:8,border:"1px solid rgba(255,255,255,0.3)"})}}>🔐 Admin</button>
            ):(
              <>
                <button onClick={()=>setModal("oficios")} style={{...btn("rgba(0,0,0,0.2)","#fff",{padding:"7px 10px",fontSize:12,borderRadius:8})}}>🛠</button>
                <button onClick={()=>setModal("precios")} style={{...btn("rgba(0,0,0,0.2)","#fff",{padding:"7px 10px",fontSize:12,borderRadius:8})}}>💰</button>
                <button onClick={()=>setModal("clave")} style={{...btn("rgba(0,0,0,0.2)","#fff",{padding:"7px 10px",fontSize:12,borderRadius:8})}}>🔑</button>
                <button onClick={()=>{setProfEdit(null);setVista("form");}} style={{...btn("rgba(0,0,0,0.3)","#fff",{padding:"7px 12px",fontSize:12,borderRadius:8,fontWeight:900})}}>+ Agregar</button>
                <button onClick={()=>setIsAdmin(false)} style={{...btn("rgba(0,0,0,0.2)","#fff",{padding:"7px 8px",fontSize:11,borderRadius:8})}}>Salir</button>
              </>
            )}
          </div>
        </div>
        {isAdmin&&<div style={{marginTop:8,background:"rgba(0,0,0,0.15)",borderRadius:8,padding:"4px 12px",fontSize:11,color:"#fff",fontWeight:700,textAlign:"center"}}>⚙️ MODO ADMIN — cambios guardados en la nube</div>}
      </div>

      <div style={{padding:"20px 16px"}}>

        {vista==="form"&&<FormProfesional rubros={rubros} susc={susc} profEditar={profEdit} onGuardar={guardarProf} onCancelar={()=>{setVista(profEdit?"detalle":"lista");setProfEdit(null);}}/>}

        {vista==="detalle"&&detalle&&(()=>{
          const r=getRubro(detalle.rubro);
          return <Detalle prof={detalle} rubro={r} isAdmin={isAdmin} susc={susc} onVolver={()=>{setVista("lista");setDetalle(null);}} onActualizar={actualizarProf} onEliminar={eliminarProf} onEditar={()=>{setProfEdit(detalle);setVista("form");}}/>;
        })()}

        {vista==="lista"&&(
          <div style={{animation:"fadeIn 0.3s ease"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <button onClick={()=>{setVista("inicio");setFiltro(null);setBusqueda("");setZonaFiltro("");}} style={{background:"none",border:"none",color:C.gold,fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>← Inicio</button>
              {isAdmin&&<button onClick={()=>{setProfEdit(null);setVista("form");}} style={{...btn(C.gold,"#fff",{padding:"7px 14px",fontSize:12,borderRadius:8})}}>+ Nuevo</button>}
            </div>
            <h2 style={{color:C.text,fontSize:18,fontWeight:900,margin:"0 0 12px"}}>
              {filtro?`${getRubro(filtro).icon} ${getRubro(filtro).label}`:"Todos los profesionales"}
            </h2>
            <input placeholder="🔍 Buscar nombre u oficio..." value={busqueda} onChange={e=>setBusqueda(e.target.value)} style={{...inp(),marginBottom:10}}/>
            <select value={zonaFiltro} onChange={e=>setZonaFiltro(e.target.value)} style={{...inp(),marginBottom:16,cursor:"pointer"}}>
              <option value="">📍 Todas las zonas</option>
              {ZONAS.map(z=><option key={z} value={z}>{z}</option>)}
            </select>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {listaFiltrada.length===0?(
                <p style={{color:C.muted,textAlign:"center",padding:32}}>No se encontraron profesionales.</p>
              ):listaFiltrada.map(p=>(
                <TarjetaProfesional key={p.id} p={p} rubro={getRubro(p.rubro)} susc={susc} isAdmin={isAdmin}
                  onClick={()=>{setDetalle(p);setVista("detalle");}}
                  onEditar={()=>{setProfEdit(p);setVista("form");}}/>
              ))}
            </div>
          </div>
        )}

        {vista==="inicio"&&(
          <div style={{animation:"fadeIn 0.3s ease"}}>
            {/* Hero */}
            <div style={{textAlign:"center",marginBottom:24,background:"linear-gradient(135deg,#fff,#FFF8EE)",borderRadius:24,padding:"28px 16px 24px",border:`1px solid ${C.border}`,boxShadow:`0 8px 32px ${C.shadow}`}}>
              <img src={LOGO} alt="Corrientes Services" style={{width:140,height:140,borderRadius:"50%",objectFit:"contain",border:`3px solid ${C.gold}`,background:"#fff",padding:5,boxShadow:`0 8px 32px ${C.shadow}`,marginBottom:16}}/>
              <h1 style={{fontSize:24,fontWeight:900,color:C.text,margin:"0 0 6px"}}>Corrientes Services</h1>
              <p style={{color:C.muted,fontSize:14,margin:"0 0 20px"}}>Encontrá el profesional ideal para tu hogar</p>
              <button onClick={()=>{setFiltro(null);setVista("lista");}} style={{...btn(`linear-gradient(135deg,${C.gold},${C.gold2})`,"#fff",{padding:"12px 32px",fontSize:15,fontWeight:900,borderRadius:14,boxShadow:`0 4px 14px ${C.shadow}`})}}>
                Ver profesionales →
              </button>
            </div>

            {/* Rubros */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
              {rubros.map(r=>{
                const cant=profs.filter(p=>p.rubro===r.id).length;
                return(
                  <button key={r.id} onClick={()=>{setFiltro(r.id);setVista("lista");}}
                    style={{background:"#fff",border:`1px solid ${r.color}33`,borderRadius:16,padding:"16px 12px",cursor:"pointer",textAlign:"left",transition:"all 0.18s",fontFamily:"inherit",boxShadow:`0 2px 8px rgba(0,0,0,0.05)`}}
                    onMouseEnter={e=>{e.currentTarget.style.background=r.color+"12";e.currentTarget.style.borderColor=r.color;e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 6px 16px ${r.color}22`;}}
                    onMouseLeave={e=>{e.currentTarget.style.background="#fff";e.currentTarget.style.borderColor=r.color+"33";e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow=`0 2px 8px rgba(0,0,0,0.05)`;}}>
                    <div style={{width:48,height:48,borderRadius:"50%",background:r.color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,border:`2px solid ${r.color}44`,marginBottom:10}}>{r.icon}</div>
                    <div style={{color:C.text,fontWeight:700,fontSize:13}}>{r.label}</div>
                    <div style={{color:C.muted,fontSize:11,marginTop:3}}>{cant} disponible{cant!==1?"s":""}</div>
                  </button>
                );
              })}
            </div>

            {/* Planes */}
            <div style={{background:"#fff",borderRadius:16,padding:16,border:`1px solid ${C.border}`,marginBottom:12,boxShadow:`0 2px 8px rgba(0,0,0,0.05)`}}>
              <p style={{color:C.gold,fontWeight:900,fontSize:13,margin:"0 0 12px",textAlign:"center"}}>💼 Planes para profesionales</p>
              <div style={{display:"flex",gap:6}}>
                {susc.map(s=>(
                  <div key={s.id} style={{flex:1,background:s.color+"12",border:`1px solid ${s.color}33`,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
                    <div style={{fontWeight:900,color:s.color,fontSize:13}}>{s.label}</div>
                    <div style={{fontWeight:700,color:C.text,fontSize:11,marginTop:2}}>{s.precio}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {[{label:"Profesionales",v:profs.length},{label:"Reseñas",v:profs.reduce((a,p)=>a+(p.resenas?.length||0),0)},{label:"Oficios",v:rubros.length}].map(s=>(
                <div key={s.label} style={{flex:1,background:"#fff",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 8px",textAlign:"center",boxShadow:`0 2px 6px rgba(0,0,0,0.04)`}}>
                  <div style={{fontSize:20,fontWeight:900,color:C.gold}}>{s.v}</div>
                  <div style={{fontSize:10,color:C.muted,marginTop:2}}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Footer legal */}
            <div style={{background:"#fff",borderRadius:14,padding:14,border:`1px solid ${C.border}`,textAlign:"center"}}>
              <p style={{color:C.muted,fontSize:12,margin:"0 0 10px"}}>Corrientes Services © 2025</p>
              <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                <button onClick={()=>setModal("terminos")} style={{...btn(C.card2,C.muted,{padding:"6px 14px",fontSize:11,borderRadius:8,border:`1px solid ${C.border}`})}}>📋 Términos</button>
                <button onClick={()=>setModal("privacidad")} style={{...btn(C.card2,C.muted,{padding:"6px 14px",fontSize:11,borderRadius:8,border:`1px solid ${C.border}`})}}>🔒 Privacidad</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
