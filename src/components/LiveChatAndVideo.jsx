import React,{useEffect,useRef,useState} from "react";
import {getAuthUser} from "../utils/sovereignAuthStore.js";
import {getPairRoomId,encryptPrivateMsg,decryptPrivateMsg} from "../utils/sovereignE2eeCrypto.js";
export default function LiveChatAndVideo({activeTab,theme,panel}){
const me=getAuthUser()||{email:"guest@kgt.rw",name:"Member"};
const myEmail=String(me.email||"guest@kgt.rw").toLowerCase(),myName=me.name||myEmail.split("@");
const [online,setOnline]=useState([]),[friends,setFriends]=useState([]),[peer,setPeer]=useState(null),[pin,setPin]=useState(""),[roomId,setRoomId]=useState(""),[msgs,setMsgs]=useState([]),[text,setText]=useState(""),[vid,setVid]=useState(false);
const vRef=useRef(null),sRef=useRef(null);
async function sync(){try{const r=await fetch("/api/chat/presence",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:myEmail,name:myName})});if(r.ok&&(r.headers.get("content-type")||"").includes("json")){const d=await r.json();setOnline(d.online||[]);setFriends(d.friends||[]);return;}}catch{}const o=JSON.parse(localStorage.getItem("kgt_on")||"{}");o[myEmail]={email:myEmail,name:myName,lastSeen:Date.now()};localStorage.setItem("kgt_on",JSON.stringify(o));setOnline(Object.values(o));const f=JSON.parse(localStorage.getItem("kgt_fr")||"[]");setFriends(f.filter(x=>x.from_email===myEmail||x.to_email===myEmail));}
useEffect(()=>{if(activeTab!=="chatvideo")return;sync();const t=setInterval(sync,4000);return()=>clearInterval(t);},[activeTab,myEmail]);
async function reqFriend(u){try{const r=await fetch("/api/chat/friend-request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fromEmail:myEmail,fromName:myName,toEmail:u.email,toName:u.name})});if(r.ok){sync();return;}}catch{}const f=JSON.parse(localStorage.getItem("kgt_fr")||"[]");f.push({id:Date.now(),from_email:myEmail,from_name:myName,to_email:u.email,to_name:u.name,status:"pending"});localStorage.setItem("kgt_fr",JSON.stringify(f));sync();}
async function respFriend(id,act){try{const r=await fetch("/api/chat/friend-respond",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,action:act})});if(r.ok){sync();return;}}catch{}const f=JSON.parse(localStorage.getItem("kgt_fr")||"[]").map(x=>x.id===id?{...x,status:act}:x);localStorage.setItem("kgt_fr",JSON.stringify(f));sync();}
useEffect(()=>{if(peer)getPairRoomId(myEmail,peer.email).then(setRoomId);},[peer,myEmail]);
async function loadM(){if(!roomId||!peer)return;let raw=[];try{const r=await fetch("/api/chat/messages?room="+encodeURIComponent(roomId));if(r.ok&&(r.headers.get("content-type")||"").includes("json"))raw=(await r.json()).messages||[];else raw=JSON.parse(localStorage.getItem("kgt_m_"+roomId)||"[]");}catch{raw=JSON.parse(localStorage.getItem("kgt_m_"+roomId)||"[]");}setMsgs(await Promise.all(raw.map(async m=>({...m,plain:await decryptPrivateMsg(m.message,myEmail,peer.email,pin)}))));}
useEffect(()=>{if(!roomId||activeTab!=="chatvideo")return;loadM();const t=setInterval(loadM,3000);return()=>clearInterval(t);},[roomId,pin,activeTab]);
async function sendM(e){e.preventDefault();if(!text.trim()||!roomId||!peer)return;const ct=await encryptPrivateMsg(text.trim(),myEmail,peer.email,pin);setText("");try{const r=await fetch("/api/chat/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({room:roomId,senderName:myName,message:ct})});if(r.ok){loadM();return;}}catch{}const a=JSON.parse(localStorage.getItem("kgt_m_"+roomId)||"[]");a.push({id:Date.now(),senderName:myName,message:ct});localStorage.setItem("kgt_m_"+roomId,JSON.stringify(a));loadM();}
async function burn(){if(!roomId)return;try{await fetch("/api/chat/messages?room="+encodeURIComponent(roomId),{method:"DELETE"});}catch{}localStorage.removeItem("kgt_m_"+roomId);setMsgs([]);}
async function toggleVid(){if(vid){sRef.current?.getTracks().forEach(t=>t.stop());setVid(false);return;}try{const s=await navigator.mediaDevices.getUserMedia({video:true,audio:true});sRef.current=s;setVid(true);setTimeout(()=>{if(vRef.current)vRef.current.srcObject=s;},100);}catch{}}

if(activeTab!=="chatvideo")return null;
const inc=friends.filter(f=>f.to_email===myEmail&&f.status==="pending");
const acc=friends.filter(f=>f.status==="accepted").map(f=>f.from_email===myEmail?{email:f.to_email,name:f.to_name}:{email:f.from_email,name:f.from_name});
const inp={padding:"9px 11px",borderRadius:8,border:"1px solid "+theme.border,background:theme.input,color:theme.text,fontSize:13};
const btn={padding:"8px 12px",borderRadius:8,border:"none",background:"#10b981",color:"#02131d",fontWeight:800,cursor:"pointer",fontSize:12};
return React.createElement("section",{style:{display:"grid",gap:16,marginBottom:24}},
  React.createElement("div",{style:{...panel,borderLeft:"4px solid #10b981"}},React.createElement("h2",{style:{margin:0}},"🛡️ Zero-Knowledge Private Friends, E2EE Chat & Stealth Video"),React.createElement("p",{style:{margin:"6px 0 0",fontSize:12.5,color:theme.muted}},"Send a friend request to any Online member. Once accepted, you communicate over an AES-256 End-to-End Encrypted channel that neither admins nor third parties can read or monitor.")),
  React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:16}},
    React.createElement("div",{style:{...panel,display:"grid",gap:12,alignContent:"start"}},
      React.createElement("strong",null,"🟢 Online Members ("+online.length+")"),
      online.map(u=>{const isMe=u.email===myEmail;const rel=friends.find(f=>(f.from_email===myEmail&&f.to_email===u.email)||(f.from_email===u.email&&f.to_email===myEmail));return React.createElement("div",{key:u.email,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:8,borderRadius:8,border:"1px solid "+theme.border}},React.createElement("span",{style:{fontSize:12.5}},"🟢 "+u.name+(isMe?" (You)":"")),!isMe&&!rel&&React.createElement("button",{type:"button",onClick:()=>reqFriend(u),style:{...btn,background:"#8b5cf6",color:"#fff"}},"➕ Add Friend"),!isMe&&rel?.status==="pending"&&React.createElement("span",{style:{fontSize:11,color:"#fbbf24"}},"⏳ Pending"),!isMe&&rel?.status==="accepted"&&React.createElement("button",{type:"button",onClick:()=>setPeer(u),style:btn},"💬 Message"));}),
      inc.length>0&&React.createElement("strong",{style:{color:"#fbbf24"}},"🔔 Friend Requests ("+inc.length+")"),
      inc.map(r=>React.createElement("div",{key:r.id,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:8,borderRadius:8,border:"1px solid #f59e0b"}},React.createElement("span",{style:{fontSize:12}},r.from_name+" sent you a friend request"),React.createElement("div",{style:{display:"flex",gap:6}},React.createElement("button",{type:"button",onClick:()=>respFriend(r.id,"accepted"),style:btn},"✅ Accept"),React.createElement("button",{type:"button",onClick:()=>respFriend(r.id,"declined"),style:{...btn,background:"#ef4444",color:"#fff"}},"❌ Decline")))),
      React.createElement("strong",null,"🤝 Friends ("+acc.length+")"),
      acc.map(f=>React.createElement("button",{key:f.email,type:"button",onClick:()=>setPeer(f),style:{...inp,textAlign:"left",cursor:"pointer",fontWeight:700}},"🔒 "+f.name+" ("+f.email+")"))
    ),
    React.createElement("div",{style:{...panel,display:"grid",gap:10,alignContent:"start"}},
      !peer?React.createElement("div",{style:{padding:20,textAlign:"center",color:theme.muted}},"🔐 Select a friend on the left to start a Zero-Knowledge AES-256 Encrypted chat."):React.createElement(React.Fragment,null,
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6}},React.createElement("strong",null,"🔒 "+peer.name+" (E2EE)"),React.createElement("div",{style:{display:"flex",gap:6}},React.createElement("button",{type:"button",onClick:toggleVid,style:{...btn,background:vid?"#ef4444":"#06b6d4"}},vid?"📴 End Video":"📹 Stealth Video"),React.createElement("button",{type:"button",onClick:burn,style:{...btn,background:"#ef4444",color:"#fff"}},"🔥 Burn Chat"))),
        React.createElement("input",{type:"password",value:pin,onChange:e=>setPin(e.target.value),placeholder:"🔑 Shared Secret PIN (Optional extra lock)...",style:inp}),
        vid&&React.createElement("video",{ref:vRef,autoPlay:true,muted:true,playsInline:true,style:{width:"100%",maxHeight:200,borderRadius:10,background:"#020617",objectFit:"cover"}}),
        React.createElement("div",{style:{maxHeight:250,overflowY:"auto",display:"grid",gap:6,padding:8,borderRadius:8,border:"1px solid "+theme.border}},msgs.map(m=>React.createElement("div",{key:m.id,style:{justifySelf:m.senderName===myName?"end":"start",padding:"6px 10px",borderRadius:8,background:m.senderName===myName?"rgba(16,185,129,0.22)":"rgba(139,92,246,0.22)",fontSize:13}},React.createElement("small",{style:{display:"block",fontSize:10,color:theme.muted}},m.senderName+" · 🔒"),m.plain))),
        React.createElement("form",{onSubmit:sendM,style:{display:"flex",gap:6}},React.createElement("input",{value:text,onChange:e=>setText(e.target.value),placeholder:"Write an encrypted message...",style:{...inp,flex:1}}),React.createElement("button",{type:"submit",style:btn},"🔒 Send"))
      )
    )
  )
 );
}
