import { useState, useEffect, useRef } from "react";

// ─── Design tokens ────────────────────────────────────────
const C = {
  bg: "#f8f9ff", surface: "#ffffff", card: "#ffffff", cardAlt: "#f3f4fb",
  border: "#ebebf5",
  accent: "#7c6fcd", accentLight: "#f0eefb", accentMid: "#d5d0f5",
  accentGrad: "linear-gradient(135deg,#7c6fcd 0%,#a78bfa 100%)",
  green: "#059669", greenLight: "#ecfdf5", greenMid: "#a7f3d0",
  red: "#e5484d", redLight: "#fff1f2",
  amber: "#b45309", amberLight: "#fffbeb",
  gold: "#f59e0b",
  casino: "linear-gradient(135deg,#1a0533 0%,#2d0a5e 50%,#1a0533 100%)",
  casinoBorder: "#5b21b6",
  casinoAccent: "#f59e0b",
  casinoGlow: "0 0 20px rgba(245,158,11,0.4)",
  text: "#1a1535", sub: "#52506b", muted: "#a09dbb", faint: "#f0eefb",
  shadow: "0 2px 16px rgba(124,111,205,0.07)",
  shadowMd: "0 4px 24px rgba(124,111,205,0.11)",
};

// ─── Data ─────────────────────────────────────────────────
const STORIES = [
  { id:1, name:"You", avatar:"ME", active:false, hot:false, isMe:true },
  { id:2, name:"SharpSarah", avatar:"SS", active:true, hot:true, streak:"🔥 8W" },
  { id:3, name:"ActionKing", avatar:"AK", active:true, hot:false, streak:"5W" },
  { id:4, name:"ParlayCzar", avatar:"PC", active:true, hot:false, streak:"3W" },
  { id:5, name:"MarcoML", avatar:"MM", active:false, hot:true, streak:"🔥 12W" },
  { id:6, name:"BetQueen", avatar:"BQ", active:true, hot:false, streak:"4W" },
  { id:7, name:"OddsGuru", avatar:"OG", active:false, hot:false, streak:"2W" },
];

const SUGGESTED_FOLLOWS = [
  { id:10, name:"SharpMindSarah", avatar:"SS", badge:"💎", record:"88-61", roi:"+22%", followers:12800 },
  { id:11, name:"OddsGuru99", avatar:"OG", badge:"🎯", record:"71-44", roi:"+18%", followers:8200 },
  { id:12, name:"BetQueenRia", avatar:"BQ", badge:"⚡", record:"55-30", roi:"+15%", followers:5100 },
];

const REACTIONS = ["🔥","💀","📈","💎","🎯","😤"];

const FEED = [
  {
    id:1, type:"user_bet",
    user:{ name:"ActionKing_88", avatar:"AK", badge:"🔥", followers:4201, following:false },
    time:"2m ago", league:"NBA", matchup:"Lakers vs Celtics",
    pick:"Lakers -3.5", odds:"-110", stake:"$250", payout:"$477",
    confidence:87, record:"63-41", likes:214, copies:38,
    status:"live", note:"Bron looks locked in tonight, fade the Celtics road woes 🏀",
    tags:["NBA","Spread"],
    reactions:{ "🔥":42, "📈":18, "💎":7 },
    comments:[
      { id:1, user:"SharpSarah", avatar:"SS", text:"Agree, LAL been covering at home all season 🏀", time:"1m ago" },
      { id:2, user:"BetKing99", avatar:"BK", text:"Fading this one, Celtics D is 🔒 on the road", time:"2m ago" },
    ],
  },
  {
    id:2, type:"promo",
    headline:"Parlay Boost Weekend 🚀",
    body:"All 3+ leg parlays get a 25% odds boost this weekend. Drop your slips in the feed!",
    cta:"Claim Boost",
  },
  {
    id:3, type:"user_bet",
    user:{ name:"SharpMindSarah", avatar:"SS", badge:"💎", followers:12800, following:true },
    time:"8m ago", league:"NFL", matchup:"Chiefs vs Ravens",
    pick:"Over 49.5", odds:"-105", stake:"$500", payout:"$976",
    confidence:72, record:"88-61", likes:519, copies:104,
    status:"pending", note:"Both offenses clicking, weather looks good, hammer the over 🎯",
    tags:["NFL","Total"],
    reactions:{ "🔥":104, "📈":67, "😤":12 },
    comments:[
      { id:1, user:"ParlayCzar", avatar:"PC", text:"Tailing this! Sarah never misses NFL totals 🎯", time:"5m ago" },
    ],
  },
  {
    id:4, type:"user_bet",
    user:{ name:"ParlayCzar", avatar:"PC", badge:"⚡", followers:7350, following:false },
    time:"15m ago", league:"Premier League", matchup:"Arsenal vs Man City",
    pick:"Arsenal +1.5", odds:"-130", stake:"$300", payout:"$531",
    confidence:65, record:"41-29", likes:88, copies:22,
    status:"pending", note:"Arsenal at home is a different animal. City without KDB questionable 🎭",
    tags:["Soccer","Spread"],
    reactions:{ "🔥":15, "💀":9 },
    comments:[],
  },
  {
    id:5, type:"user_bet",
    user:{ name:"MoneylineMarco", avatar:"MM", badge:"🎯", followers:2910, following:false },
    time:"22m ago", league:"MLB", matchup:"Yankees vs Red Sox",
    pick:"Yankees ML", odds:"-145", stake:"$145", payout:"$245",
    confidence:78, record:"52-38", likes:63, copies:14,
    status:"won", note:"Judge at Fenway historically kills it. Easy money 💰",
    tags:["MLB","Moneyline"],
    reactions:{ "🔥":28, "💎":14, "📈":33 },
    comments:[
      { id:1, user:"ActionKing", avatar:"AK", text:"🔥🔥🔥 easy bag", time:"20m ago" },
      { id:2, user:"OddsGuru", avatar:"OG", text:"Called it! Judge is automatic vs Sox", time:"21m ago" },
    ],
  },
  {
    id:6, type:"promo", isRed:true,
    headline:"New: Live Copy Bet 🔴",
    body:"You can now copy bets on live games! Follow top sharps and mirror their in-game moves instantly.",
    cta:"Try It Now",
  },
];

const MARKETS = [
  { sport:"NBA", icon:"🏀", games:[
    { id:"m1", home:"Lakers", away:"Celtics", time:"LIVE · Q3 4:22", spread:{home:"-3.5 −110",away:"+3.5 −110"}, total:{over:"O 221.5 −112",under:"U 221.5 −108"}, ml:{home:"−175",away:"+148"}, volume:"$2.4M", live:true },
    { id:"m2", home:"Warriors", away:"Nuggets", time:"Tonight · 9:30 ET", spread:{home:"+1.5 −108",away:"−1.5 −112"}, total:{over:"O 228.5 −110",under:"U 228.5 −110"}, ml:{home:"+115",away:"−138"}, volume:"$890K", live:false },
  ]},
  { sport:"NFL", icon:"🏈", games:[
    { id:"m3", home:"Chiefs", away:"Ravens", time:"Sun · 4:25 ET", spread:{home:"−4.5 −110",away:"+4.5 −110"}, total:{over:"O 49.5 −105",under:"U 49.5 −115"}, ml:{home:"−200",away:"+170"}, volume:"$5.1M", live:false },
  ]},
  { sport:"Soccer", icon:"⚽", games:[
    { id:"m4", home:"Arsenal", away:"Man City", time:"Sat · 10:00 ET", spread:{home:"+1.5 −130",away:"−1.5 +108"}, total:{over:"O 2.5 −120",under:"U 2.5 +100"}, ml:{home:"+180",away:"−220"}, volume:"$1.8M", live:false },
  ]},
];

// ─── Helpers ──────────────────────────────────────────────
function Avatar({ initials, size=42, ring=false, ringColor=C.accent }) {
  const sets=[["#ede9fe","#7c6fcd"],["#dbeafe","#3b82f6"],["#d1fae5","#059669"],["#fce7f3","#db2777"],["#fef3c7","#d97706"],["#ffedd5","#ea580c"]];
  const [bg,fg]=sets[initials.charCodeAt(0)%sets.length];
  return (
    <div style={{
      width:size,height:size,borderRadius:"50%",background:bg,
      display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:size*0.33,fontWeight:700,color:fg,flexShrink:0,
      fontFamily:"'Plus Jakarta Sans',sans-serif",
      boxSizing:"border-box",
      border: ring ? `2.5px solid ${ringColor}` : "none",
      boxShadow: ring ? `0 0 0 2px ${C.surface}` : "none",
    }}>{initials}</div>
  );
}

function StatusPill({ status }) {
  const m={live:{bg:C.redLight,color:C.red,label:"Live"},won:{bg:C.greenLight,color:C.green,label:"Won"},pending:{bg:C.amberLight,color:C.amber,label:"Pending"}};
  const s=m[status]||m.pending;
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 9px",borderRadius:99,background:s.bg,color:s.color,fontSize:10,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
    <span style={{width:5,height:5,borderRadius:"50%",background:s.color,display:"inline-block"}}/>
    {s.label}
  </span>;
}

function Chip({ label }) {
  return <span style={{padding:"3px 10px",borderRadius:99,background:C.accentLight,color:C.accent,fontSize:10,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{label}</span>;
}

function Toast({ message, visible }) {
  return <div style={{position:"fixed",bottom:96,left:"50%",transform:`translateX(-50%) translateY(${visible?0:12}px)`,background:C.accentGrad,color:"#fff",padding:"10px 22px",borderRadius:99,fontSize:12,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",opacity:visible?1:0,transition:"all 0.22s",zIndex:300,whiteSpace:"nowrap",pointerEvents:"none",boxShadow:"0 4px 18px rgba(124,111,205,0.38)"}}>{message}</div>;
}

// ─── Stories bar ──────────────────────────────────────────
function StoriesBar({ onView }) {
  return (
    <div style={{display:"flex",gap:12,overflowX:"auto",paddingBottom:4,marginBottom:16,paddingLeft:2,paddingRight:2}}>
      {STORIES.map(s => (
        <button key={s.id} onClick={()=>onView(s)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,border:"none",background:"none",flexShrink:0,padding:0}}>
          <div style={{position:"relative"}}>
            {s.isMe ? (
              <div style={{width:58,height:58,borderRadius:"50%",background:C.accentLight,border:`2.5px dashed ${C.accent}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,boxSizing:"border-box"}}>+</div>
            ) : (
              <div style={{
                width:58,height:58,borderRadius:"50%",padding:2.5,boxSizing:"border-box",
                background: s.hot ? "linear-gradient(135deg,#f59e0b,#ef4444,#a855f7)" : s.active ? C.accentGrad : C.border,
              }}>
                <div style={{width:"100%",height:"100%",borderRadius:"50%",background:C.surface,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <Avatar initials={s.avatar} size={48}/>
                </div>
              </div>
            )}
            {s.active && !s.isMe && <div style={{position:"absolute",bottom:1,right:1,width:12,height:12,borderRadius:"50%",background:C.green,border:`2px solid ${C.surface}`}}/>}
          </div>
          <span style={{fontSize:9,color:C.sub,fontWeight:600,maxWidth:58,textAlign:"center",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{s.isMe?"Add Story":s.name.split("_")[0]}</span>
          {s.streak && <span style={{fontSize:8,color:s.hot?C.red:C.muted,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{s.streak}</span>}
        </button>
      ))}
    </div>
  );
}

// ─── Story viewer modal ───────────────────────────────────
function StoryModal({ story, onClose }) {
  if (!story) return null;
  return (
    <div style={{position:"fixed",inset:0,zIndex:400,background:"rgba(26,21,53,0.85)",display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"linear-gradient(160deg,#1a0533,#2d0a5e)",borderRadius:24,padding:"28px 24px",maxWidth:340,width:"90%",textAlign:"center",boxShadow:"0 8px 40px rgba(0,0,0,0.5)"}} onClick={e=>e.stopPropagation()}>
        <Avatar initials={story.avatar} size={64} ring ringColor={story.hot?"#f59e0b":C.accent}/>
        <div style={{marginTop:12,color:"#fff",fontSize:16,fontWeight:800,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{story.name}</div>
        {story.streak && <div style={{color:C.gold,fontSize:13,fontWeight:700,marginTop:4,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{story.streak} streak</div>}
        <div style={{marginTop:18,background:"rgba(255,255,255,0.08)",borderRadius:16,padding:"16px",textAlign:"left"}}>
          <div style={{color:"rgba(255,255,255,0.6)",fontSize:10,fontWeight:700,marginBottom:8,letterSpacing:1,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>LATEST BET</div>
          <div style={{color:"#fff",fontSize:15,fontWeight:800,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Chiefs -4.5</div>
          <div style={{color:C.gold,fontSize:13,fontWeight:700,marginTop:2,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>-110 · $200 to win $382</div>
        </div>
        <div style={{display:"flex",gap:8,marginTop:16}}>
          <button onClick={onClose} style={{flex:1,padding:"11px",borderRadius:12,background:"rgba(255,255,255,0.12)",border:"none",color:"#fff",fontWeight:700,fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Follow</button>
          <button onClick={onClose} style={{flex:1,padding:"11px",borderRadius:12,background:C.accentGrad,border:"none",color:"#fff",fontWeight:700,fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 3px 12px rgba(124,111,205,0.4)"}}>Copy Bet</button>
        </div>
        <button onClick={onClose} style={{marginTop:12,background:"none",border:"none",color:"rgba(255,255,255,0.5)",fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Close</button>
      </div>
    </div>
  );
}

// ─── Who to Follow ────────────────────────────────────────
function WhoToFollow() {
  const [followed, setFollowed] = useState({});
  return (
    <div style={{background:C.card,borderRadius:20,border:`1.5px solid ${C.border}`,padding:"16px",marginBottom:14,boxShadow:C.shadow}}>
      <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:12,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>👥 Who to Follow</div>
      {SUGGESTED_FOLLOWS.map(u=>(
        <div key={u.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
          <Avatar initials={u.avatar} size={40}/>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{u.name} <span>{u.badge}</span></div>
            <div style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{u.record} · ROI {u.roi} · {(u.followers/1000).toFixed(1)}k followers</div>
          </div>
          <button onClick={()=>setFollowed(f=>({...f,[u.id]:!f[u.id]}))} style={{
            padding:"6px 14px",borderRadius:99,border:"none",
            background:followed[u.id]?C.accentLight:C.accentGrad,
            color:followed[u.id]?C.accent:"#fff",
            fontSize:11,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",
            boxShadow:followed[u.id]?"none":"0 2px 8px rgba(124,111,205,0.28)",
            flexShrink:0,
          }}>{followed[u.id]?"Following":"Follow"}</button>
        </div>
      ))}
    </div>
  );
}

// ─── Reactions row ────────────────────────────────────────
function ReactionsRow({ reactions, betId }) {
  const [myReacts, setMyReacts] = useState({});
  const [counts, setCounts] = useState({...reactions});
  const toggle = (emoji) => {
    const had = myReacts[emoji];
    setMyReacts(r=>({...r,[emoji]:!had}));
    setCounts(c=>({...c,[emoji]:(c[emoji]||0)+(had?-1:1)}));
  };
  return (
    <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:10}}>
      {REACTIONS.map(e=>{
        const count=counts[e]||0;
        const active=myReacts[e];
        if(!count && !active) return (
          <button key={e} onClick={()=>toggle(e)} style={{padding:"4px 8px",borderRadius:99,background:C.faint,border:"none",fontSize:13,opacity:0.4,transition:"opacity 0.15s"}}>{e}</button>
        );
        return (
          <button key={e} onClick={()=>toggle(e)} style={{
            display:"flex",alignItems:"center",gap:3,
            padding:"4px 9px",borderRadius:99,border:"none",
            background:active?"linear-gradient(135deg,#f0eefb,#e8e4f9)":C.faint,
            boxShadow:active?`0 0 0 1.5px ${C.accentMid}`:"none",
            fontSize:12,color:C.sub,fontWeight:active?700:500,
            fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.15s",
          }}>{e} <span style={{fontSize:11}}>{count}</span></button>
        );
      })}
    </div>
  );
}

// ─── Comments section ─────────────────────────────────────
function CommentsSection({ comments: initialComments }) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const submit = () => {
    if (!text.trim()) return;
    setComments(c=>[{id:Date.now(),user:"You",avatar:"ME",text:text.trim(),time:"now"},...c]);
    setText("");
  };
  return (
    <div>
      <button onClick={()=>setOpen(o=>!o)} style={{background:"none",border:"none",fontSize:12,fontWeight:600,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif",padding:0,marginBottom:open?10:0}}>
        {open?"▲ Hide":"💬"} {comments.length} comment{comments.length!==1?"s":""}
      </button>
      {open && (
        <div style={{marginTop:8}}>
          {comments.map(c=>(
            <div key={c.id} style={{display:"flex",gap:8,marginBottom:10,alignItems:"flex-start"}}>
              <Avatar initials={c.avatar} size={30}/>
              <div style={{flex:1,background:C.cardAlt,borderRadius:12,padding:"8px 12px"}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text,marginBottom:3,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{c.user} <span style={{color:C.muted,fontWeight:400}}>{c.time}</span></div>
                <div style={{fontSize:12,color:C.sub,fontFamily:"'Plus Jakarta Sans',sans-serif",lineHeight:1.5}}>{c.text}</div>
              </div>
            </div>
          ))}
          <div style={{display:"flex",gap:8,marginTop:6}}>
            <Avatar initials="ME" size={30}/>
            <div style={{flex:1,display:"flex",gap:6}}>
              <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="Add a comment…" style={{flex:1,padding:"8px 12px",borderRadius:12,border:`1.5px solid ${C.border}`,background:C.surface,fontSize:12,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif",outline:"none"}}/>
              <button onClick={submit} style={{padding:"8px 12px",borderRadius:12,background:C.accentGrad,border:"none",color:"#fff",fontWeight:700,fontSize:12,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>↑</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Share to feed modal ──────────────────────────────────
function ShareModal({ onClose, onShare }) {
  const [note, setNote] = useState("");
  return (
    <div style={{position:"fixed",inset:0,zIndex:400,background:"rgba(26,21,53,0.6)",display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:C.surface,borderRadius:"22px 22px 0 0",padding:"24px 20px 32px",width:"100%",maxWidth:480,boxShadow:"0 -8px 40px rgba(124,111,205,0.15)"}} onClick={e=>e.stopPropagation()}>
        <div style={{width:36,height:4,borderRadius:99,background:C.border,margin:"0 auto 20px"}}/>
        <div style={{fontSize:16,fontWeight:800,color:C.text,marginBottom:16,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>📤 Share to Feed</div>
        <div style={{background:C.cardAlt,borderRadius:14,padding:"12px 14px",marginBottom:14,border:`1.5px solid ${C.border}`}}>
          <div style={{fontSize:12,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:2}}>Sharing bet</div>
          <div style={{fontSize:15,fontWeight:800,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Lakers -3.5 · -110</div>
          <div style={{fontSize:12,color:C.green,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>$250 to win $477</div>
        </div>
        <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Add a note for your followers…" style={{width:"100%",padding:"12px",borderRadius:12,border:`1.5px solid ${C.border}`,background:C.cardAlt,fontSize:13,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif",resize:"none",height:80,outline:"none",boxSizing:"border-box"}}/>
        <button onClick={()=>{onShare(note);onClose();}} style={{width:"100%",marginTop:12,padding:"14px",borderRadius:14,background:C.accentGrad,border:"none",color:"#fff",fontWeight:700,fontSize:15,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 3px 14px rgba(124,111,205,0.32)"}}>Post to Feed 🚀</button>
      </div>
    </div>
  );
}

// ─── Feed card ────────────────────────────────────────────
function FeedCard({ item, onCopy, onShowShare }) {
  const [liked, setLiked] = useState(false);
  const [following, setFollowing] = useState(item.user?.following||false);
  const [copyDone, setCopyDone] = useState(false);

  if (item.type === "promo") return (
    <div style={{borderRadius:22,background:item.isRed?"linear-gradient(135deg,#fff1f2,#ffe4e6)":"linear-gradient(135deg,#f0eefb,#e8e4f9)",border:`1.5px solid ${item.isRed?"#fecdd3":C.accentMid}`,padding:"20px",marginBottom:14,boxShadow:C.shadow}}>
      <div style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",color:item.isRed?C.red:C.accent,marginBottom:8,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>BetSocial · Sponsored</div>
      <div style={{fontSize:17,fontWeight:800,color:C.text,marginBottom:6,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.headline}</div>
      <div style={{fontSize:13,color:C.sub,lineHeight:1.6,marginBottom:16,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.body}</div>
      <button style={{padding:"9px 20px",borderRadius:12,border:"none",background:item.isRed?C.red:C.accentGrad,color:"#fff",fontWeight:700,fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:item.isRed?"0 3px 10px rgba(229,72,77,0.28)":"0 3px 10px rgba(124,111,205,0.30)"}}>{item.cta}</button>
    </div>
  );

  const doCopy = () => { setCopyDone(true); onCopy?.(item.id); setTimeout(()=>setCopyDone(false),2000); };

  return (
    <div style={{background:C.card,borderRadius:22,border:`1.5px solid ${C.border}`,padding:"18px",marginBottom:14,boxShadow:C.shadow}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <Avatar initials={item.user.avatar} size={44}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
            <span style={{fontSize:14,fontWeight:700,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.user.name}</span>
            <span style={{fontSize:14}}>{item.user.badge}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.time}</span>
            <StatusPill status={item.status}/>
          </div>
        </div>
        <button onClick={()=>setFollowing(f=>!f)} style={{
          padding:"5px 12px",borderRadius:99,border:"none",flexShrink:0,
          background:following?C.accentLight:C.accentGrad,
          color:following?C.accent:"#fff",fontSize:11,fontWeight:700,
          fontFamily:"'Plus Jakarta Sans',sans-serif",
          boxShadow:following?"none":"0 2px 8px rgba(124,111,205,0.28)",
        }}>{following?"Following":"+ Follow"}</button>
      </div>

      {/* Bet block */}
      <div style={{background:C.cardAlt,borderRadius:16,padding:"14px",marginBottom:12,border:`1.5px solid ${C.border}`}}>
        <div style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:6}}>{item.league} · {item.matchup}</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
          <div>
            <div style={{fontSize:21,fontWeight:800,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif",letterSpacing:"-0.5px"}}>{item.pick}</div>
            <span style={{display:"inline-block",marginTop:5,padding:"4px 11px",borderRadius:8,background:C.accentLight,color:C.accent,fontSize:13,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.odds}</span>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:4}}>Stake → Win</div>
            <div style={{fontSize:14,fontFamily:"'Plus Jakarta Sans',sans-serif",color:C.sub}}>{item.stake} → <span style={{color:C.green,fontWeight:700}}>{item.payout}</span></div>
            <div style={{marginTop:8}}>
              <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:5,marginBottom:4}}>
                <span style={{fontSize:10,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Confidence</span>
                <span style={{fontSize:11,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",color:item.confidence>75?C.green:item.confidence>55?C.amber:C.red}}>{item.confidence}%</span>
              </div>
              <div style={{width:78,height:5,background:C.border,borderRadius:99,overflow:"hidden",marginLeft:"auto"}}>
                <div style={{width:`${item.confidence}%`,height:"100%",borderRadius:99,background:item.confidence>75?C.green:item.confidence>55?C.amber:C.red}}/>
              </div>
            </div>
          </div>
        </div>
        <div style={{display:"flex",gap:4,marginTop:10,flexWrap:"wrap"}}>{item.tags.map(t=><Chip key={t} label={t}/>)}</div>
      </div>

      {item.note && <div style={{fontSize:13,color:C.sub,lineHeight:1.65,marginBottom:12,paddingLeft:12,borderLeft:`3px solid ${C.accentMid}`,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{item.note}</div>}

      {/* Reactions */}
      <ReactionsRow reactions={item.reactions} betId={item.id}/>

      {/* Actions */}
      <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:12}}>
        <button onClick={()=>setLiked(l=>!l)} style={{display:"flex",alignItems:"center",gap:4,padding:"7px 12px",borderRadius:10,background:liked?"#fce7f3":C.faint,border:"none",color:liked?"#db2777":C.muted,fontSize:12,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.15s"}}>
          {liked?"♥":"♡"} {item.likes+(liked?1:0)}
        </button>
        <button onClick={()=>onShowShare&&onShowShare(item)} style={{display:"flex",alignItems:"center",gap:4,padding:"7px 12px",borderRadius:10,background:C.faint,border:"none",color:C.muted,fontSize:12,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
          📤 Share
        </button>
        <div style={{flex:1}}/>
        <button onClick={doCopy} style={{display:"flex",alignItems:"center",gap:5,padding:"8px 15px",borderRadius:12,background:copyDone?C.accentLight:C.accentGrad,border:"none",color:copyDone?C.accent:"#fff",fontSize:12,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:copyDone?"none":"0 3px 12px rgba(124,111,205,0.30)",transition:"all 0.18s"}}>
          {copyDone?"✓ Copied!":"📋 Copy · "+item.copies}
        </button>
      </div>

      {/* Comments */}
      <CommentsSection comments={item.comments}/>
    </div>
  );
}

// ─── Markets ──────────────────────────────────────────────
// Each OddsCell shows team/label on top, odds on bottom — fixed height across all columns
function OddsCell({ teamLabel, oddsLabel, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex:1, height:52, borderRadius:10, border:"none", cursor:"pointer",
      background: active ? C.accentGrad : C.cardAlt,
      boxShadow: active ? "0 2px 10px rgba(124,111,205,0.30)" : "none",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      gap:1, transition:"all 0.15s", padding:"0 3px",
    }}>
      <span style={{fontSize:9.5, fontWeight:600, color:active?"rgba(255,255,255,0.8)":C.muted, fontFamily:"'Plus Jakarta Sans',sans-serif", lineHeight:1, textAlign:"center", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:"100%"}}>{teamLabel}</span>
      <span style={{fontSize:13, fontWeight:800, color:active?"#fff":C.text, fontFamily:"'Plus Jakarta Sans',sans-serif", lineHeight:1}}>{oddsLabel}</span>
    </button>
  );
}

function MarketRow({ game }) {
  const [sel, setSel] = useState(null);
  const toggle = k => setSel(sel===k ? null : k);
  const awayShort = game.away.split(" ").pop();
  const homeShort = game.home.split(" ").pop();

  // Parse spread/total/ml into team + odds parts
  const parseSpread = raw => { const m=raw.match(/([+-]?\d+\.?\d*)\s+([+-]\d+)/); return m?[m[1],m[2]]:[raw,""]; };
  const [awaySpreadVal, awaySpreadOdds] = parseSpread(game.spread.away);
  const [homeSpreadVal, homeSpreadOdds] = parseSpread(game.spread.home);
  const parseTotal = raw => { const m=raw.match(/([OU]\s*[\d.]+)\s+([+-]\d+)/); return m?[m[1],m[2]]:[raw,""]; };
  const [overLabel, overOdds] = parseTotal(game.total.over);
  const [underLabel, underOdds] = parseTotal(game.total.under);

  return (
    <div style={{background:C.card, borderRadius:14, border:`1.5px solid ${C.border}`, padding:"10px 12px", marginBottom:8, boxShadow:C.shadow}}>
      {/* Match header — compact */}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8}}>
        <div style={{minWidth:0, flex:1}}>
          <div style={{fontSize:13, fontWeight:700, color:C.text, fontFamily:"'Plus Jakarta Sans',sans-serif", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>
            {game.away} <span style={{color:C.muted, fontWeight:400}}>@</span> {game.home}
          </div>
          <span style={{display:"inline-block", marginTop:3, padding:"2px 7px", borderRadius:99, fontSize:9, fontWeight:700, background:game.live?C.redLight:C.faint, color:game.live?C.red:C.muted, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{game.time}</span>
        </div>
        <div style={{textAlign:"right", flexShrink:0, marginLeft:8}}>
          <div style={{fontSize:9, color:C.muted, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Handle</div>
          <div style={{fontSize:11, fontWeight:700, color:C.accent, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{game.volume}</div>
        </div>
      </div>

      {/* Column headers */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, marginBottom:4}}>
        {["Spread","Total","Moneyline"].map(h=>(
          <div key={h} style={{textAlign:"center", fontSize:8.5, fontWeight:700, textTransform:"uppercase", letterSpacing:0.7, color:C.muted, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{h}</div>
        ))}
      </div>

      {/* Odds grid — top row (away / over / away ML) */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, marginBottom:5}}>
        <OddsCell teamLabel={`${awayShort} ${awaySpreadVal}`} oddsLabel={awaySpreadOdds||game.spread.away} active={sel==="sp-a"} onClick={()=>toggle("sp-a")}/>
        <OddsCell teamLabel={overLabel} oddsLabel={overOdds} active={sel==="tot-o"} onClick={()=>toggle("tot-o")}/>
        <OddsCell teamLabel={awayShort} oddsLabel={game.ml.away} active={sel==="ml-a"} onClick={()=>toggle("ml-a")}/>
      </div>

      {/* Odds grid — bottom row (home / under / home ML) */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6}}>
        <OddsCell teamLabel={`${homeShort} ${homeSpreadVal}`} oddsLabel={homeSpreadOdds||game.spread.home} active={sel==="sp-h"} onClick={()=>toggle("sp-h")}/>
        <OddsCell teamLabel={underLabel} oddsLabel={underOdds} active={sel==="tot-u"} onClick={()=>toggle("tot-u")}/>
        <OddsCell teamLabel={homeShort} oddsLabel={game.ml.home} active={sel==="ml-h"} onClick={()=>toggle("ml-h")}/>
      </div>

      {/* Selection confirm bar */}
      {sel && (
        <div style={{marginTop:8, padding:"8px 12px", borderRadius:10, background:C.accentLight, border:`1.5px solid ${C.accentMid}`, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <span style={{fontSize:11, color:C.accent, fontWeight:600, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Added to slip ✓</span>
          <button style={{padding:"5px 14px", borderRadius:8, border:"none", background:C.accentGrad, color:"#fff", fontWeight:700, fontSize:11, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 2px 8px rgba(124,111,205,0.28)"}}>Place Bet</button>
        </div>
      )}
    </div>
  );
}

function MarketsView() {
  const [active, setActive] = useState("All");
  const sports = ["All", ...MARKETS.map(m=>m.sport)];
  const filtered = active==="All" ? MARKETS : MARKETS.filter(m=>m.sport===active);
  return (
    <div>
      <div style={{display:"flex", gap:6, marginBottom:14, overflowX:"auto", paddingBottom:2}}>
        {sports.map(s=>(
          <button key={s} onClick={()=>setActive(s)} style={{padding:"6px 14px", borderRadius:99, whiteSpace:"nowrap", border:"none", background:active===s?C.accentGrad:C.surface, boxShadow:active===s?"0 2px 10px rgba(124,111,205,0.28)":`0 0 0 1.5px ${C.border}`, color:active===s?"#fff":C.sub, fontSize:11, fontWeight:600, fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"all 0.15s"}}>{s}</button>
        ))}
      </div>
      {filtered.map(sport=>(
        <div key={sport.sport}>
          <div style={{display:"flex", alignItems:"center", gap:7, marginBottom:8, marginTop:6}}>
            <span style={{fontSize:16}}>{sport.icon}</span>
            <span style={{fontSize:13, fontWeight:700, color:C.text, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{sport.sport}</span>
            <div style={{flex:1, height:1, background:C.border}}/>
            <span style={{fontSize:10, color:C.muted, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{sport.games.length} games</span>
          </div>
          {sport.games.map(g=><MarketRow key={g.id} game={g}/>)}
        </div>
      ))}
    </div>
  );
}

// ─── CASINO SECTION ───────────────────────────────────────

// ── Live activity ticker (shared across games) ──────────────
const CASINO_ACTIVITY = [
  { user:"SharpSarah", avatar:"SS", game:"Crash", action:"Cashed out", amount:"$420", mult:"3.82x", time:"8s ago" },
  { user:"ActionKing", avatar:"AK", game:"Slots",  action:"JACKPOT 🎰", amount:"$1,200", mult:"50x",  time:"12s ago" },
  { user:"ParlayCzar", avatar:"PC", game:"Plinko", action:"Hit 10x",    amount:"$300",  mult:"10x",  time:"31s ago" },
  { user:"MarcoML",    avatar:"MM", game:"Crash",  action:"Cashed out", amount:"$88",   mult:"1.76x",time:"45s ago" },
  { user:"BetQueen",   avatar:"BQ", game:"Slots",  action:"Won pair",   amount:"$40",   mult:"2x",   time:"1m ago" },
];

function ActivityTicker() {
  return (
    <div style={{background:"rgba(255,255,255,0.04)", borderRadius:12, padding:"10px 12px", marginBottom:0}}>
      <div style={{fontSize:9, fontWeight:800, letterSpacing:1.2, color:"rgba(255,255,255,0.35)", marginBottom:8, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>🔴 LIVE ACTIVITY</div>
      {CASINO_ACTIVITY.slice(0,4).map((a,i)=>(
        <div key={i} style={{display:"flex", alignItems:"center", gap:8, paddingBottom:i<3?7:0, marginBottom:i<3?7:0, borderBottom:i<3?"1px solid rgba(255,255,255,0.06)":"none"}}>
          <Avatar initials={a.avatar} size={24}/>
          <div style={{flex:1, minWidth:0}}>
            <span style={{fontSize:11, fontWeight:700, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{a.user}</span>
            <span style={{fontSize:10, color:"rgba(255,255,255,0.45)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}> · {a.game} · {a.action}</span>
          </div>
          <div style={{textAlign:"right", flexShrink:0}}>
            <div style={{fontSize:11, fontWeight:800, color:"#f59e0b", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{a.amount}</div>
            <div style={{fontSize:9, color:"rgba(255,255,255,0.4)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{a.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Crash Game ───────────────────────────────────────────────
function CrashGame() {
  const [state, setState] = useState("waiting");
  const [multiplier, setMultiplier] = useState(1.00);
  const [stake, setStake] = useState("10");
  const [cashedOut, setCashedOut] = useState(null);
  const intervalRef = useRef(null);

  const startGame = () => {
    const crash = +(1.4 + Math.random() * 7).toFixed(2);
    setCashedOut(null); setState("running");
    let m = 1.00;
    intervalRef.current = setInterval(()=>{
      m = +(m * 1.016).toFixed(2);
      setMultiplier(m);
      if (m >= crash) {
        clearInterval(intervalRef.current);
        setMultiplier(crash); setState("crashed");
        setTimeout(()=>{ setState("waiting"); setMultiplier(1.00); }, 2800);
      }
    }, 80);
  };
  const cashOut = () => {
    if (state!=="running"||cashedOut) return;
    setCashedOut(multiplier); clearInterval(intervalRef.current);
  };
  useEffect(()=>()=>clearInterval(intervalRef.current),[]);

  const crashed = state==="crashed";
  const running = state==="running";

  return (
    <div>
      {/* Multiplier hero */}
      <div style={{textAlign:"center", padding:"28px 0 20px"}}>
        <div style={{
          fontSize:64, fontWeight:900, letterSpacing:"-3px",
          fontFamily:"'Plus Jakarta Sans',sans-serif",
          color: crashed?"#ef4444": cashedOut?"#f59e0b":"#fff",
          textShadow: crashed?"0 0 40px rgba(239,68,68,0.7)": running?"0 0 30px rgba(245,158,11,0.3)":"none",
          transition:"color 0.2s, text-shadow 0.2s",
          lineHeight:1,
        }}>{multiplier.toFixed(2)}×</div>
        <div style={{fontSize:12, fontWeight:600, color: crashed?"#ef4444": cashedOut?"#f59e0b":"rgba(255,255,255,0.45)", marginTop:6, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
          {crashed?"💥 CRASHED!" : cashedOut?`✅ Cashed at ${cashedOut}×` : running?"🚀 Flying…":"Waiting for next round"}
        </div>
      </div>

      {/* Controls */}
      <div style={{display:"flex", gap:8, marginBottom:14}}>
        <div style={{flex:1, position:"relative"}}>
          <input value={stake} onChange={e=>setStake(e.target.value)} disabled={running} placeholder="Stake $"
            style={{width:"100%", padding:"11px 14px", borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.07)", color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:15, fontWeight:700, outline:"none", boxSizing:"border-box"}}/>
        </div>
        {state==="waiting" &&
          <button onClick={startGame} style={{padding:"11px 22px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#f59e0b,#ef4444)", color:"#fff", fontWeight:800, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 3px 16px rgba(245,158,11,0.45)", whiteSpace:"nowrap"}}>Bet</button>
        }
        {state==="running" && !cashedOut &&
          <button onClick={cashOut} style={{padding:"11px 16px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#10b981,#059669)", color:"#fff", fontWeight:800, fontSize:13, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 3px 14px rgba(16,185,129,0.45)", whiteSpace:"nowrap"}}>
            Cash Out<br/><span style={{fontSize:10}}>@{multiplier.toFixed(2)}×</span>
          </button>
        }
        {(crashed || (running && cashedOut)) &&
          <button disabled style={{padding:"11px 22px", borderRadius:12, border:"none", background:"rgba(255,255,255,0.07)", color:"rgba(255,255,255,0.3)", fontWeight:700, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif", whiteSpace:"nowrap"}}>Wait…</button>
        }
      </div>
    </div>
  );
}

// ── Plinko Game ──────────────────────────────────────────────
function PlinkoGame() {
  const MULTS = [10, 3, 1.5, 1, 0.5, 1, 1.5, 3, 10];
  const [result, setResult] = useState(null);
  const [animLane, setAnimLane] = useState(null);
  const [stake, setStake] = useState("10");

  const drop = () => {
    const lane = Math.floor(Math.random()*MULTS.length);
    setResult(null); setAnimLane(lane);
    setTimeout(()=>{ setResult({lane, mult:MULTS[lane]}); setAnimLane(null); }, 1200);
  };

  return (
    <div>
      {/* Board */}
      <div style={{background:"rgba(0,0,0,0.25)", borderRadius:14, padding:"14px 10px", marginBottom:12}}>
        {[3,4,5,6,7].map(pegs=>(
          <div key={pegs} style={{display:"flex", justifyContent:"center", gap:14, marginBottom:8}}>
            {Array(pegs).fill(0).map((_,i)=>(
              <div key={i} style={{width:7, height:7, borderRadius:"50%", background:"rgba(255,255,255,0.28)"}}/>
            ))}
          </div>
        ))}
        {/* Buckets */}
        <div style={{display:"flex", gap:3, marginTop:6}}>
          {MULTS.map((m,i)=>(
            <div key={i} style={{
              flex:1, textAlign:"center", padding:"5px 2px", borderRadius:7,
              background: result?.lane===i ? "linear-gradient(135deg,#f59e0b,#ef4444)" :
                animLane===i ? "rgba(245,158,11,0.25)" :
                m>=3?"rgba(245,158,11,0.12)":m>=1?"rgba(124,111,205,0.12)":"rgba(255,255,255,0.04)",
              border: result?.lane===i?"1px solid #f59e0b":"1px solid rgba(255,255,255,0.06)",
              transition:"all 0.25s",
            }}>
              <div style={{fontSize:9, fontWeight:800, color:result?.lane===i?"#fff":m>=3?"#f59e0b":m>=1?"#a78bfa":"rgba(255,255,255,0.3)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{m}×</div>
            </div>
          ))}
        </div>
      </div>
      {result && (
        <div style={{textAlign:"center", marginBottom:12, padding:"8px", borderRadius:10, background:result.mult>=3?"rgba(245,158,11,0.12)":"rgba(124,111,205,0.1)"}}>
          <span style={{fontSize:18, fontWeight:900, color:result.mult>=3?"#f59e0b":"#a78bfa", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{result.mult}×</span>
          <span style={{fontSize:11, color:"rgba(255,255,255,0.5)", marginLeft:8, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{result.mult>=3?"🎉 Big win!":result.mult>=1?"Not bad!":"Better luck next drop"}</span>
        </div>
      )}
      <div style={{display:"flex", gap:8}}>
        <input value={stake} onChange={e=>setStake(e.target.value)} placeholder="Stake $"
          style={{flex:1, padding:"11px 14px", borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.07)", color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:14, fontWeight:700, outline:"none"}}/>
        <button onClick={drop} style={{padding:"11px 22px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#7c6fcd,#a78bfa)", color:"#fff", fontWeight:800, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 3px 14px rgba(124,111,205,0.4)"}}>Drop</button>
      </div>
    </div>
  );
}

// ── Social Slots ──────────────────────────────────────────────
function SlotsGame() {
  const SYMBOLS = ["🍒","🍋","🍊","💎","⭐","7️⃣","🔔","🍀"];
  const [reels, setReels] = useState([["🍒","💎","🍋"],["🍊","⭐","7️⃣"],["🔔","🍒","🍀"]]);
  const [spinning, setSpinning] = useState(false);
  const [win, setWin] = useState(null);
  const [stake, setStake] = useState("5");

  const spin = () => {
    if (spinning) return;
    setSpinning(true); setWin(null);
    let count = 0;
    const iv = setInterval(()=>{
      setReels([0,1,2].map(()=>[...SYMBOLS].sort(()=>Math.random()-0.5).slice(0,3)));
      if (++count >= 14) {
        clearInterval(iv);
        setSpinning(false);
        setReels(prev=>{
          const mid = prev.map(r=>r[1]);
          if (new Set(mid).size===1) setWin({type:"jackpot", mult:50, sym:mid[0]});
          else if (mid[0]===mid[1]||mid[1]===mid[2]) setWin({type:"pair", mult:2});
          return prev;
        });
      }
    }, 75);
  };

  return (
    <div>
      {/* Reels */}
      <div style={{background:"rgba(0,0,0,0.3)", borderRadius:16, padding:"14px", marginBottom:10, border:"1px solid rgba(245,158,11,0.15)"}}>
        <div style={{display:"flex", gap:8}}>
          {reels.map((reel,ri)=>(
            <div key={ri} style={{flex:1, background:"rgba(255,255,255,0.04)", borderRadius:12, overflow:"hidden", border:"1px solid rgba(255,255,255,0.08)"}}>
              {reel.map((sym,si)=>(
                <div key={si} style={{
                  fontSize:26, textAlign:"center", padding:"9px 0", lineHeight:1,
                  background:si===1&&!spinning?"rgba(245,158,11,0.08)":"transparent",
                  borderTop:si===1?"1px solid rgba(245,158,11,0.25)":"none",
                  borderBottom:si===1?"1px solid rgba(245,158,11,0.25)":"none",
                  transition:"filter 0.08s",
                  filter:spinning?"blur(2px)":"none",
                }}>{sym}</div>
              ))}
            </div>
          ))}
        </div>
        {win && (
          <div style={{textAlign:"center", marginTop:10, fontSize:14, fontWeight:800, color:win.type==="jackpot"?"#f59e0b":"#a78bfa", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
            {win.type==="jackpot"?`🎉 JACKPOT! ${win.mult}×`:`🎊 Pair! ${win.mult}×`}
          </div>
        )}
      </div>
      <div style={{display:"flex", gap:8}}>
        <input value={stake} onChange={e=>setStake(e.target.value)} disabled={spinning} placeholder="Stake $"
          style={{flex:1, padding:"11px 14px", borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.07)", color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:14, fontWeight:700, outline:"none"}}/>
        <button onClick={spin} disabled={spinning} style={{padding:"11px 22px", borderRadius:12, border:"none", background:spinning?"rgba(255,255,255,0.08)":"linear-gradient(135deg,#f59e0b,#d97706)", color:spinning?"rgba(255,255,255,0.3)":"#fff", fontWeight:800, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:spinning?"none":"0 3px 14px rgba(245,158,11,0.4)"}}>
          {spinning?"…":"Spin 🎰"}
        </button>
      </div>
    </div>
  );
}

// ── Roulette game card (simplified) ──────────────────────────
function RouletteGame() {
  const NUMBERS = Array.from({length:37},(_,i)=>i);
  const RED_NUMS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const [result, setResult] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [bet, setBet] = useState("red");
  const [stake, setStake] = useState("10");

  const spin = () => {
    if (spinning) return;
    setSpinning(true); setResult(null);
    setTimeout(()=>{
      const num = Math.floor(Math.random()*37);
      const color = num===0?"green":RED_NUMS.has(num)?"red":"black";
      const won = bet==="red"&&color==="red" || bet==="black"&&color==="black" || bet==="green"&&color==="green" || (bet==="even"&&num>0&&num%2===0) || (bet==="odd"&&num%2===1);
      setResult({num, color, won});
      setSpinning(false);
    }, 1200);
  };

  return (
    <div>
      {/* Wheel result display */}
      <div style={{display:"flex", alignItems:"center", justifyContent:"center", gap:14, padding:"20px 0 16px"}}>
        <div style={{
          width:72, height:72, borderRadius:"50%",
          background: result ? (result.color==="red"?"#ef4444":result.color==="black"?"#1f1f1f":"#059669") : "rgba(255,255,255,0.06)",
          border: result ? "3px solid rgba(255,255,255,0.3)" : "3px solid rgba(255,255,255,0.1)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:26, fontWeight:900, color:"#fff",
          fontFamily:"'Plus Jakarta Sans',sans-serif",
          boxShadow: result ? (result.won?"0 0 24px rgba(16,185,129,0.6)":"0 0 16px rgba(0,0,0,0.5)") : "none",
          transition:"all 0.4s",
        }}>{spinning?"🎡":result?result.num:"?"}</div>
        <div>
          {result ? (
            <>
              <div style={{fontSize:16, fontWeight:800, color:result.won?"#10b981":"#ef4444", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{result.won?"✅ You won!":"❌ No luck"}</div>
              <div style={{fontSize:11, color:"rgba(255,255,255,0.5)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{result.color.toUpperCase()} · {result.num}</div>
            </>
          ) : (
            <div style={{fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Place your bet below</div>
          )}
        </div>
      </div>
      {/* Bet type selector */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:5, marginBottom:10}}>
        {[["red","🔴"],["black","⚫"],["even","2️⃣"],["odd","1️⃣"]].map(([b,icon])=>(
          <button key={b} onClick={()=>setBet(b)} style={{padding:"8px 4px", borderRadius:10, border:"none", background:bet===b?"rgba(255,255,255,0.18)":"rgba(255,255,255,0.05)", color:bet===b?"#fff":"rgba(255,255,255,0.45)", fontSize:11, fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:bet===b?"0 0 0 1.5px rgba(255,255,255,0.3)":"none"}}>
            {icon} {b.charAt(0).toUpperCase()+b.slice(1)}
          </button>
        ))}
      </div>
      <div style={{display:"flex", gap:8}}>
        <input value={stake} onChange={e=>setStake(e.target.value)} disabled={spinning} placeholder="Stake $"
          style={{flex:1, padding:"11px 14px", borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.07)", color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:14, fontWeight:700, outline:"none"}}/>
        <button onClick={spin} disabled={spinning} style={{padding:"11px 22px", borderRadius:12, border:"none", background:spinning?"rgba(255,255,255,0.08)":"linear-gradient(135deg,#ef4444,#dc2626)", color:spinning?"rgba(255,255,255,0.3)":"#fff", fontWeight:800, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:spinning?"none":"0 3px 14px rgba(239,68,68,0.4)"}}>
          {spinning?"…":"Spin 🎡"}
        </button>
      </div>
    </div>
  );
}

// ── Game card (lobby tile) ────────────────────────────────────
function GameCard({ game, active, onSelect }) {
  return (
    <button onClick={()=>onSelect(game.id)} style={{
      borderRadius:16, border:"none", padding:0, cursor:"pointer",
      background:"#160830",
      boxShadow: active ? `0 0 0 2px ${game.accent}, 0 6px 20px rgba(0,0,0,0.45)` : "0 2px 10px rgba(0,0,0,0.35)",
      transition:"all 0.18s", overflow:"hidden", textAlign:"left",
    }}>
      {/* Game banner */}
      <div style={{height:76, background:game.gradient, display:"flex", alignItems:"center", justifyContent:"center", position:"relative"}}>
        <span style={{fontSize:34}}>{game.icon}</span>
        {game.live && (
          <div style={{position:"absolute", top:7, right:7, padding:"2px 7px", borderRadius:99, background:"rgba(220,38,38,0.9)", fontSize:8, fontWeight:800, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:"0.3px"}}>🔴 LIVE</div>
        )}
      </div>
      {/* Info — solid dark background so white text is always readable */}
      <div style={{padding:"9px 11px 11px", background:"#1e0d3a"}}>
        <div style={{fontSize:13, fontWeight:800, color:"#ffffff", fontFamily:"'Plus Jakarta Sans',sans-serif", marginBottom:3}}>{game.name}</div>
        <div style={{fontSize:10, color:"rgba(255,255,255,0.55)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{game.players} playing</div>
        {active && <div style={{marginTop:6, fontSize:9, fontWeight:700, color:game.accent, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>▶ Playing now</div>}
      </div>
    </button>
  );
}

// ── Casino view ───────────────────────────────────────────────
function CasinoView() {
  const [activeGame, setActiveGame] = useState("crash");

  const GAMES = [
    { id:"crash",    name:"Crash",    icon:"🚀", players:"142", live:true,  accent:"#f59e0b", gradient:"linear-gradient(135deg,#7c2d12,#c2410c)" },
    { id:"plinko",   name:"Plinko",   icon:"🔵", players:"89",  live:false, accent:"#a78bfa", gradient:"linear-gradient(135deg,#1e1b4b,#4c1d95)" },
    { id:"slots",    name:"Slots",    icon:"🎰", players:"214", live:false, accent:"#f59e0b", gradient:"linear-gradient(135deg,#713f12,#a16207)" },
    { id:"roulette", name:"Roulette", icon:"🎡", players:"67",  live:true,  accent:"#ef4444", gradient:"linear-gradient(135deg,#7f1d1d,#b91c1c)" },
  ];

  const current = GAMES.find(g=>g.id===activeGame);

  return (
    <div>
      {/* Casino hero header */}
      <div style={{background:"linear-gradient(135deg,#1a0533 0%,#2d0a5e 60%,#1a0533 100%)", borderRadius:20, padding:"18px 16px 16px", marginBottom:14, border:"1.5px solid #5b21b6", boxShadow:"0 4px 28px rgba(91,33,182,0.35)"}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14}}>
          <div>
            <div style={{fontSize:18, fontWeight:900, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:"-0.3px"}}>🎰 Social Casino</div>
            <div style={{fontSize:11, color:"rgba(255,255,255,0.45)", marginTop:2, fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Play together · Share wins · Climb the board</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:14, fontWeight:900, color:"#f59e0b", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>$12.4K</div>
            <div style={{fontSize:9, color:"rgba(255,255,255,0.35)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>prize pool</div>
          </div>
        </div>
        {/* Stats row */}
        <div style={{display:"flex", gap:8}}>
          {[["👥 512","Online"],["🏆 SharpSarah","Top Winner"],["⚡ 47","Active Tables"]].map(([v,l])=>(
            <div key={l} style={{flex:1, background:"rgba(255,255,255,0.06)", borderRadius:10, padding:"7px 8px", textAlign:"center", border:"1px solid rgba(255,255,255,0.06)"}}>
              <div style={{fontSize:11, fontWeight:700, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</div>
              <div style={{fontSize:8, color:"rgba(255,255,255,0.35)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Game lobby grid */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14}}>
        {GAMES.map(g=><GameCard key={g.id} game={g} active={activeGame===g.id} onSelect={setActiveGame}/>)}
      </div>

      {/* Active game panel */}
      <div style={{background:"linear-gradient(160deg,#1a0533,#2d0a5e)", borderRadius:20, padding:"16px", border:`1.5px solid ${current.accent}44`, boxShadow:`0 4px 24px rgba(0,0,0,0.35), 0 0 0 1px ${current.accent}22`, marginBottom:14}}>
        {/* Game header */}
        <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:14, paddingBottom:12, borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
          <div style={{width:40, height:40, borderRadius:12, background:current.gradient, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20}}>{current.icon}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:15, fontWeight:800, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{current.name}</div>
            <div style={{fontSize:10, color:"rgba(255,255,255,0.4)", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{current.players} players · {current.live?"Live now":"Available 24/7"}</div>
          </div>
          {current.live && <div style={{padding:"3px 9px", borderRadius:99, background:"rgba(239,68,68,0.2)", border:"1px solid rgba(239,68,68,0.35)", fontSize:9, fontWeight:800, color:"#ef4444", fontFamily:"'Plus Jakarta Sans',sans-serif"}}>🔴 LIVE</div>}
        </div>

        {activeGame==="crash"    && <CrashGame/>}
        {activeGame==="plinko"   && <PlinkoGame/>}
        {activeGame==="slots"    && <SlotsGame/>}
        {activeGame==="roulette" && <RouletteGame/>}
      </div>

      {/* Live activity feed */}
      <div style={{background:"linear-gradient(135deg,#1a0533,#2d0a5e)", borderRadius:18, padding:"14px", border:"1.5px solid rgba(91,33,182,0.5)", boxShadow:"0 2px 16px rgba(91,33,182,0.2)"}}>
        <ActivityTicker/>
      </div>
    </div>
  );
}

// ─── Bet slip ─────────────────────────────────────────────
function BetSlip({ open, onClose }) {
  return (
    <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,height:open?296:0,overflow:"hidden",background:C.surface,borderTop:`2px solid ${C.accentMid}`,boxShadow:"0 -6px 32px rgba(124,111,205,0.12)",transition:"height 0.3s cubic-bezier(0.4,0,0.2,1)",zIndex:100,padding:open?"18px 20px":"0 20px",boxSizing:"border-box"}}>
      {open && <>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <span style={{fontSize:16,fontWeight:700,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>🎟 Bet Slip</span>
          <button onClick={onClose} style={{width:28,height:28,borderRadius:99,border:"none",background:C.faint,color:C.muted,fontSize:14}}>✕</button>
        </div>
        <div style={{background:C.cardAlt,borderRadius:14,padding:"12px 14px",marginBottom:14,border:`1.5px solid ${C.border}`}}>
          <div style={{fontSize:12,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:600,marginBottom:8}}>Lakers -3.5 · -110</div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <input placeholder="Stake $" style={{flex:1,padding:"9px 12px",borderRadius:10,background:C.surface,border:`1.5px solid ${C.border}`,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:13,outline:"none"}}/>
            <span style={{fontSize:13,fontWeight:700,color:C.green,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Win: $0</span>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button style={{flex:1,padding:"13px",borderRadius:14,border:"none",background:C.accentGrad,color:"#fff",fontWeight:700,fontSize:14,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 3px 14px rgba(124,111,205,0.32)"}}>Place Bet</button>
          <button style={{padding:"13px 16px",borderRadius:14,background:C.faint,border:`1.5px solid ${C.border}`,color:C.sub,fontWeight:600,fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Share 📤</button>
        </div>
      </>}
    </div>
  );
}


// ─── ACHIEVEMENTS DATA ────────────────────────────────────
const PLAYER_STATS = {
  followers: 342,
  copies: 87,
  wins: 18,
  betsPlaced: 30,
  winStreak: 5,
  roi: 14.2,
  totalEarned: 4820,
  casinoWins: 3,
  reactionsReceived: 614,
  commentsPosted: 41,
};

const ACHIEVEMENTS = [
  // ── Follower badges ───────────────────────────────────────
  {
    id:"f1", category:"Following", icon:"👥", name:"First Fan",
    desc:"Get your first follower", requirement:"1 follower",
    threshold:1, stat:"followers", earned:true,
    rarity:"common", color:"#6366f1", bg:"#eef2ff",
  },
  {
    id:"f2", category:"Following", icon:"🌟", name:"Rising Star",
    desc:"Reach 100 followers", requirement:"100 followers",
    threshold:100, stat:"followers", earned:true,
    rarity:"uncommon", color:"#7c6fcd", bg:"#f0eefb",
  },
  {
    id:"f3", category:"Following", icon:"💎", name:"Diamond Tipster",
    desc:"Reach 500 followers", requirement:"500 followers",
    threshold:500, stat:"followers", earned:false,
    rarity:"rare", color:"#0ea5e9", bg:"#e0f2fe",
    progress:342, max:500,
  },
  {
    id:"f4", category:"Following", icon:"👑", name:"Betting Royalty",
    desc:"Amass 1,000 followers", requirement:"1,000 followers",
    threshold:1000, stat:"followers", earned:false,
    rarity:"legendary", color:"#f59e0b", bg:"#fef3c7",
    progress:342, max:1000,
  },
  // ── Copy badges ───────────────────────────────────────────
  {
    id:"c1", category:"Copies", icon:"📋", name:"Copyworthy",
    desc:"Have your first bet copied", requirement:"1 copy",
    threshold:1, stat:"copies", earned:true,
    rarity:"common", color:"#059669", bg:"#ecfdf5",
  },
  {
    id:"c2", category:"Copies", icon:"🔁", name:"Trendsetter",
    desc:"50 bets copied by others", requirement:"50 copies",
    threshold:50, stat:"copies", earned:true,
    rarity:"uncommon", color:"#7c6fcd", bg:"#f0eefb",
  },
  {
    id:"c3", category:"Copies", icon:"🧲", name:"Sharp Magnet",
    desc:"250 bets copied by others", requirement:"250 copies",
    threshold:250, stat:"copies", earned:false,
    rarity:"rare", color:"#0ea5e9", bg:"#e0f2fe",
    progress:87, max:250,
  },
  {
    id:"c4", category:"Copies", icon:"🏆", name:"The Oracle",
    desc:"1,000 bets copied — you're the gold standard",
    requirement:"1,000 copies",
    threshold:1000, stat:"copies", earned:false,
    rarity:"legendary", color:"#f59e0b", bg:"#fef3c7",
    progress:87, max:1000,
  },
  // ── Win streak badges ─────────────────────────────────────
  {
    id:"w1", category:"Streaks", icon:"🔥", name:"On Fire",
    desc:"Win 3 bets in a row", requirement:"3-win streak",
    threshold:3, stat:"winStreak", earned:true,
    rarity:"common", color:"#ef4444", bg:"#fef2f2",
  },
  {
    id:"w2", category:"Streaks", icon:"⚡", name:"Lightning Rod",
    desc:"Win 5 bets in a row", requirement:"5-win streak",
    threshold:5, stat:"winStreak", earned:true,
    rarity:"uncommon", color:"#f59e0b", bg:"#fef3c7",
  },
  {
    id:"w3", category:"Streaks", icon:"🌊", name:"Unstoppable",
    desc:"Win 10 bets in a row", requirement:"10-win streak",
    threshold:10, stat:"winStreak", earned:false,
    rarity:"rare", color:"#0ea5e9", bg:"#e0f2fe",
    progress:5, max:10,
  },
  // ── ROI / Profit badges ───────────────────────────────────
  {
    id:"r1", category:"Performance", icon:"📈", name:"In The Green",
    desc:"Achieve positive ROI", requirement:"+ROI",
    threshold:0, stat:"roi", earned:true,
    rarity:"common", color:"#059669", bg:"#ecfdf5",
  },
  {
    id:"r2", category:"Performance", icon:"💰", name:"Sharp Money",
    desc:"Sustain +10% ROI", requirement:"+10% ROI",
    threshold:10, stat:"roi", earned:true,
    rarity:"uncommon", color:"#7c6fcd", bg:"#f0eefb",
  },
  {
    id:"r3", category:"Performance", icon:"🎰", name:"Casino Shark",
    desc:"Win 5 casino games", requirement:"5 casino wins",
    threshold:5, stat:"casinoWins", earned:false,
    rarity:"rare", color:"#a855f7", bg:"#faf5ff",
    progress:3, max:5,
  },
  // ── Social badges ─────────────────────────────────────────
  {
    id:"s1", category:"Social", icon:"💬", name:"Big Mouth",
    desc:"Post 25 comments", requirement:"25 comments",
    threshold:25, stat:"commentsPosted", earned:true,
    rarity:"common", color:"#6366f1", bg:"#eef2ff",
  },
  {
    id:"s2", category:"Social", icon:"🎉", name:"Crowd Pleaser",
    desc:"Receive 500 reactions on your bets",
    requirement:"500 reactions received",
    threshold:500, stat:"reactionsReceived", earned:true,
    rarity:"uncommon", color:"#ec4899", bg:"#fdf2f8",
  },
  {
    id:"s3", category:"Social", icon:"🌍", name:"Legend",
    desc:"Earn every uncommon badge",
    requirement:"All uncommon badges",
    threshold:4, stat:"uncommonCount", earned:false,
    rarity:"legendary", color:"#f59e0b", bg:"#fef3c7",
    progress:3, max:4,
  },
];

const RARITY_CONFIG = {
  common:    { label:"Common",    color:"#6b7280", bg:"#f3f4f6", glow:"none" },
  uncommon:  { label:"Uncommon",  color:"#7c6fcd", bg:"#f0eefb", glow:"0 0 12px rgba(124,111,205,0.35)" },
  rare:      { label:"Rare",      color:"#0ea5e9", bg:"#e0f2fe", glow:"0 0 14px rgba(14,165,233,0.40)" },
  legendary: { label:"Legendary", color:"#f59e0b", bg:"#fef3c7", glow:"0 0 18px rgba(245,158,11,0.50)" },
};

// ─── Badge card ───────────────────────────────────────────
function BadgeCard({ badge, onPress }) {
  const rc = RARITY_CONFIG[badge.rarity];
  const locked = !badge.earned;
  return (
    <button onClick={()=>onPress(badge)} style={{
      background: locked ? C.cardAlt : badge.bg,
      border:`1.5px solid ${locked ? C.border : badge.color+"44"}`,
      borderRadius:16, padding:"14px 12px", textAlign:"center",
      opacity: locked ? 0.72 : 1,
      boxShadow: locked ? "none" : rc.glow,
      cursor:"pointer", transition:"all 0.18s", position:"relative",
    }}>
      {/* Rarity pip */}
      <div style={{
        position:"absolute",top:8,right:8,
        padding:"2px 6px",borderRadius:99,
        background:locked?C.faint:rc.bg,
        fontSize:7,fontWeight:800,
        color:locked?C.muted:rc.color,
        fontFamily:"'Plus Jakarta Sans',sans-serif",
        letterSpacing:"0.5px",textTransform:"uppercase",
      }}>{rc.label}</div>

      {/* Icon */}
      <div style={{
        fontSize:32, marginBottom:6,
        filter: locked ? "grayscale(1) opacity(0.45)" : "none",
        transition:"filter 0.2s",
      }}>{badge.icon}</div>

      {/* Name */}
      <div style={{
        fontSize:11,fontWeight:800,color:locked?C.muted:C.text,
        fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:3,
        lineHeight:1.2,
      }}>{badge.name}</div>

      {/* Requirement */}
      <div style={{fontSize:9,color:locked?C.muted:badge.color,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:locked&&badge.progress!=null?6:0}}>
        {badge.requirement}
      </div>

      {/* Progress bar for locked badges with progress */}
      {locked && badge.progress != null && (
        <div style={{marginTop:4}}>
          <div style={{width:"100%",height:4,background:C.border,borderRadius:99,overflow:"hidden"}}>
            <div style={{width:`${Math.min(100,(badge.progress/badge.max)*100)}%`,height:"100%",borderRadius:99,background:badge.color,transition:"width 0.4s"}}/>
          </div>
          <div style={{fontSize:8,color:C.muted,marginTop:3,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
            {badge.progress}/{badge.max}
          </div>
        </div>
      )}

      {/* Earned checkmark */}
      {badge.earned && (
        <div style={{
          position:"absolute",top:-5,left:-5,
          width:20,height:20,borderRadius:"50%",
          background:badge.color,border:`2px solid ${C.surface}`,
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:10,color:"#fff",fontWeight:800,boxShadow:rc.glow,
        }}>✓</div>
      )}
    </button>
  );
}

// ─── Badge detail modal ───────────────────────────────────
function BadgeModal({ badge, onClose }) {
  if (!badge) return null;
  const rc = RARITY_CONFIG[badge.rarity];
  return (
    <div style={{position:"fixed",inset:0,zIndex:400,background:"rgba(26,21,53,0.7)",display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:C.surface,borderRadius:"22px 22px 0 0",padding:"28px 22px 36px",width:"100%",maxWidth:480,boxShadow:"0 -8px 40px rgba(124,111,205,0.15)"}} onClick={e=>e.stopPropagation()}>
        <div style={{width:36,height:4,borderRadius:99,background:C.border,margin:"0 auto 22px"}}/>
        {/* Badge hero */}
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{
            width:90,height:90,borderRadius:"50%",
            background: badge.earned ? badge.bg : C.cardAlt,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:44,margin:"0 auto",
            boxShadow: badge.earned ? rc.glow : "none",
            border:`2px solid ${badge.earned?badge.color+"44":C.border}`,
          }}>{badge.icon}</div>
          <div style={{marginTop:12,fontSize:20,fontWeight:800,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{badge.name}</div>
          <div style={{
            display:"inline-block",marginTop:6,padding:"3px 12px",borderRadius:99,
            background:rc.bg,color:rc.color,
            fontSize:10,fontWeight:800,fontFamily:"'Plus Jakarta Sans',sans-serif",
            letterSpacing:"0.5px",textTransform:"uppercase",
          }}>{rc.label}</div>
        </div>
        {/* Details */}
        <div style={{background:C.cardAlt,borderRadius:14,padding:"16px",marginBottom:16}}>
          <div style={{fontSize:13,color:C.sub,fontFamily:"'Plus Jakarta Sans',sans-serif",lineHeight:1.6,marginBottom:badge.progress!=null?12:0}}>{badge.desc}</div>
          {!badge.earned && badge.progress != null && (
            <>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <span style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Progress</span>
                <span style={{fontSize:12,fontWeight:700,color:badge.color,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{badge.progress} / {badge.max}</span>
              </div>
              <div style={{width:"100%",height:8,background:C.border,borderRadius:99,overflow:"hidden"}}>
                <div style={{width:`${Math.min(100,(badge.progress/badge.max)*100)}%`,height:"100%",borderRadius:99,background:badge.color,boxShadow:`0 0 8px ${badge.color}66`}}/>
              </div>
              <div style={{fontSize:10,color:C.muted,marginTop:6,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
                {badge.max - badge.progress} more {badge.requirement.toLowerCase().replace(/^\d+ /,"")} to unlock
              </div>
            </>
          )}
        </div>
        {badge.earned ? (
          <div style={{textAlign:"center",padding:"12px",borderRadius:12,background:badge.bg,border:`1px solid ${badge.color}33`}}>
            <span style={{fontSize:13,fontWeight:700,color:badge.color,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>✓ Unlocked! This badge is displayed on your profile.</span>
          </div>
        ) : (
          <button onClick={onClose} style={{width:"100%",padding:"13px",borderRadius:14,background:C.accentGrad,border:"none",color:"#fff",fontWeight:700,fontSize:14,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 3px 14px rgba(124,111,205,0.32)"}}>Keep going — you've got this! 💪</button>
        )}
      </div>
    </div>
  );
}

// ─── XP / Level system ────────────────────────────────────
function XPBar({ xp, level, nextXP }) {
  const pct = Math.min(100,(xp/nextXP)*100);
  return (
    <div style={{marginTop:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:26,height:26,borderRadius:8,background:C.accentGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#fff",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{level}</div>
          <span style={{fontSize:12,fontWeight:700,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Level {level} Bettor</span>
        </div>
        <span style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{xp} / {nextXP} XP</span>
      </div>
      <div style={{width:"100%",height:8,background:C.border,borderRadius:99,overflow:"hidden"}}>
        <div style={{width:`${pct}%`,height:"100%",borderRadius:99,background:C.accentGrad,boxShadow:"0 0 8px rgba(124,111,205,0.4)",transition:"width 0.6s ease"}}/>
      </div>
      <div style={{fontSize:10,color:C.muted,marginTop:4,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{nextXP-xp} XP to Level {level+1}</div>
    </div>
  );
}

// ─── Profile view ─────────────────────────────────────────
function ProfileView() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [activeSection, setActiveSection] = useState("badges"); // badges | bets

  const earned = ACHIEVEMENTS.filter(a=>a.earned).length;
  const total  = ACHIEVEMENTS.length;
  const categories = ["All", ...Array.from(new Set(ACHIEVEMENTS.map(a=>a.category)))];
  const filtered = activeCategory==="All" ? ACHIEVEMENTS : ACHIEVEMENTS.filter(a=>a.category===activeCategory);
  // Sort: earned first, then by rarity weight
  const rarityW = { legendary:0, rare:1, uncommon:2, common:3 };
  const sorted = [...filtered].sort((a,b)=>{
    if(a.earned !== b.earned) return a.earned ? -1 : 1;
    return rarityW[a.rarity] - rarityW[b.rarity];
  });

  return (
    <div>
      {/* ── Hero card ── */}
      <div style={{borderRadius:22,padding:"24px 20px 20px",background:"linear-gradient(135deg,#f0eefb,#e8e4f9)",border:`1.5px solid ${C.accentMid}`,marginBottom:14}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
          <div style={{position:"relative"}}>
            <Avatar initials="ME" size={62}/>
            {/* Level badge on avatar */}
            <div style={{position:"absolute",bottom:-4,right:-4,width:22,height:22,borderRadius:7,background:C.accentGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:"#fff",border:`2px solid ${C.surface}`,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>7</div>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:18,fontWeight:800,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>YourUsername</div>
            <div style={{fontSize:11,color:C.muted,marginTop:1,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Joined May 2026 · {earned}/{total} badges</div>
            {/* Top earned badges row */}
            <div style={{display:"flex",gap:5,marginTop:8,flexWrap:"wrap"}}>
              {ACHIEVEMENTS.filter(a=>a.earned).slice(0,5).map(a=>(
                <div key={a.id} title={a.name} style={{
                  width:28,height:28,borderRadius:8,
                  background:a.bg,border:`1.5px solid ${a.color}44`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:15,boxShadow:RARITY_CONFIG[a.rarity].glow,
                }}>{a.icon}</div>
              ))}
              {earned > 5 && <div style={{width:28,height:28,borderRadius:8,background:C.faint,border:`1.5px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>+{earned-5}</div>}
            </div>
          </div>
        </div>
        {/* XP bar */}
        <XPBar xp={2340} level={7} nextXP={3000}/>
      </div>

      {/* ── Stat row ── */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[["18-12","Record",C.green],["342","Followers","#2563eb"],["+14.2%","ROI",C.accent],["87","Copies",C.gold]].map(([v,l,col])=>(
          <div key={l} style={{background:C.card,borderRadius:14,border:`1.5px solid ${C.border}`,padding:"11px 8px",textAlign:"center",boxShadow:C.shadow}}>
            <div style={{fontSize:14,fontWeight:800,color:col,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</div>
            <div style={{fontSize:9,color:C.muted,marginTop:3,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{l}</div>
          </div>
        ))}
      </div>

      {/* ── Section tabs ── */}
      <div style={{display:"flex",gap:8,marginBottom:14}}>
        {[["badges","🏅 Achievements"],["bets","📋 Recent Bets"]].map(([id,lbl])=>(
          <button key={id} onClick={()=>setActiveSection(id)} style={{
            flex:1,padding:"9px",borderRadius:12,border:"none",
            background:activeSection===id?C.accentGrad:C.card,
            boxShadow:activeSection===id?"0 3px 12px rgba(124,111,205,0.28)":`0 0 0 1.5px ${C.border}`,
            color:activeSection===id?"#fff":C.sub,
            fontSize:12,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",
            transition:"all 0.16s",
          }}>{lbl}</button>
        ))}
      </div>

      {activeSection==="badges" && <>
        {/* ── Achievement summary banner ── */}
        <div style={{background:C.card,borderRadius:16,border:`1.5px solid ${C.border}`,padding:"14px 16px",marginBottom:14,boxShadow:C.shadow}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{fontSize:13,fontWeight:700,color:C.text,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>🏅 Achievements</span>
            <span style={{fontSize:11,color:C.accent,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{earned} / {total} unlocked</span>
          </div>
          {/* Overall progress */}
          <div style={{width:"100%",height:6,background:C.border,borderRadius:99,overflow:"hidden",marginBottom:10}}>
            <div style={{width:`${(earned/total)*100}%`,height:"100%",borderRadius:99,background:C.accentGrad}}/>
          </div>
          {/* Rarity breakdown */}
          <div style={{display:"flex",gap:8}}>
            {Object.entries(RARITY_CONFIG).map(([key,rc])=>{
              const count = ACHIEVEMENTS.filter(a=>a.rarity===key&&a.earned).length;
              const total2 = ACHIEVEMENTS.filter(a=>a.rarity===key).length;
              return (
                <div key={key} style={{flex:1,textAlign:"center",padding:"6px 4px",borderRadius:9,background:rc.bg,border:`1px solid ${rc.color}33`}}>
                  <div style={{fontSize:12,fontWeight:800,color:rc.color,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{count}/{total2}</div>
                  <div style={{fontSize:8,color:rc.color,fontFamily:"'Plus Jakarta Sans',sans-serif",opacity:0.8}}>{rc.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Category filter ── */}
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4,marginBottom:14}}>
          {categories.map(cat=>(
            <button key={cat} onClick={()=>setActiveCategory(cat)} style={{
              padding:"6px 13px",borderRadius:99,whiteSpace:"nowrap",border:"none",flexShrink:0,
              background:activeCategory===cat?C.accentGrad:C.surface,
              boxShadow:activeCategory===cat?"0 2px 8px rgba(124,111,205,0.28)":`0 0 0 1.5px ${C.border}`,
              color:activeCategory===cat?"#fff":C.sub,
              fontSize:11,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",
              transition:"all 0.15s",
            }}>{cat}</button>
          ))}
        </div>

        {/* ── Badge grid ── */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:8}}>
          {sorted.map(badge=>(
            <BadgeCard key={badge.id} badge={badge} onPress={setSelectedBadge}/>
          ))}
        </div>

        {/* Locked hint */}
        <div style={{textAlign:"center",padding:"12px",marginTop:4}}>
          <span style={{fontSize:11,color:C.muted,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Tap any badge to see how to unlock it</span>
        </div>
      </>}

      {activeSection==="bets" && (
        <div style={{background:C.card,borderRadius:18,border:`1.5px solid ${C.border}`,padding:"16px",boxShadow:C.shadow}}>
          <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:12,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Recent Bets</div>
          {[["Lakers -3.5","won","NBA","−110"],["Chiefs Over 49.5","pending","NFL","−105"],["Yankees ML","won","MLB","−145"],["Arsenal +1.5","pending","EPL","−130"]].map(([b,s,league,odds])=>(
            <div key={b} style={{padding:"11px 0",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:13,color:C.text,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{b}</div>
                <div style={{fontSize:11,color:C.muted,marginTop:2,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{league} · {odds}</div>
              </div>
              <StatusPill status={s}/>
            </div>
          ))}
        </div>
      )}

      <BadgeModal badge={selectedBadge} onClose={()=>setSelectedBadge(null)}/>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("feed");
  const [slipOpen, setSlipOpen] = useState(false);
  const [toast, setToast] = useState({ visible:false, msg:"" });
  const [storyModal, setStoryModal] = useState(null);
  const [shareModal, setShareModal] = useState(null);

  const showToast = msg => {
    setToast({ visible:true, msg });
    setTimeout(()=>setToast(t=>({...t,visible:false})), 2200);
  };
  const handleCopy = () => { showToast("Bet copied to your slip! 📋"); setTimeout(()=>setSlipOpen(true),380); };
  const handleShare = (note) => showToast("Posted to your feed! 🚀");

  const navItems = [
    { id:"feed",    label:"Feed",    emoji:"🏠" },
    { id:"markets", label:"Markets", emoji:"📊" },
    { id:"casino",  label:"Casino",  emoji:"🎰" },
    { id:"profile", label:"Profile", emoji:"👤" },
  ];

  return (
    <div style={{minHeight:"100vh",background:C.bg,maxWidth:480,margin:"0 auto",position:"relative",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; }
        ::-webkit-scrollbar { width:0; height:0; }
        input::placeholder { color: #a09dbb; }
        button { cursor:pointer; }
        textarea::placeholder { color: #a09dbb; }
      `}</style>

      {/* Header */}
      <div style={{position:"sticky",top:0,zIndex:50,background:"rgba(248,249,255,0.88)",backdropFilter:"blur(16px)",borderBottom:`1.5px solid ${C.border}`,padding:"13px 18px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:32,height:32,borderRadius:10,background:C.accentGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:"0 2px 10px rgba(124,111,205,0.30)"}}>🎯</div>
          <span style={{fontSize:19,fontWeight:800,color:C.text}}>Bet<span style={{color:C.accent}}>Social</span></span>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <div style={{padding:"6px 13px",borderRadius:99,background:C.greenLight,color:C.green,fontSize:12,fontWeight:700}}>💰 $1,240</div>
          <button onClick={()=>setSlipOpen(o=>!o)} style={{padding:"6px 13px",borderRadius:99,border:"none",background:slipOpen?C.accentGrad:C.accentLight,color:slipOpen?"#fff":C.accent,fontSize:12,fontWeight:700,boxShadow:slipOpen?"0 2px 10px rgba(124,111,205,0.28)":"none"}}>🎟 Slip (1)</button>
        </div>
      </div>

      {/* Content */}
      <div style={{padding:"16px 14px 96px"}}>

        {tab==="feed" && <>
          <StoriesBar onView={setStoryModal}/>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <span style={{fontSize:12,color:C.muted}}>For You · <span style={{color:C.accent,fontWeight:600}}>Algorithm Feed</span></span>
            <button style={{fontSize:12,padding:"5px 14px",borderRadius:99,border:"none",background:C.surface,boxShadow:`0 0 0 1.5px ${C.border}`,color:C.sub,fontWeight:600}}>Following</button>
          </div>
          <WhoToFollow/>
          {FEED.map(item=><FeedCard key={item.id} item={item} onCopy={handleCopy} onShowShare={()=>setShareModal(item)}/>)}
        </>}

        {tab==="markets" && <>
          <div style={{marginBottom:16}}>
            <input placeholder="🔍  Search teams, leagues, markets…" style={{width:"100%",padding:"12px 16px",borderRadius:14,border:"none",background:C.surface,boxShadow:`0 0 0 1.5px ${C.border}, ${C.shadow}`,color:C.text,fontSize:13,outline:"none"}}/>
          </div>
          <MarketsView/>
        </>}

        {tab==="casino" && <CasinoView/>}

        {tab==="profile" && <ProfileView/>}
      </div>

      {/* Bottom nav */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:"rgba(255,255,255,0.95)",backdropFilter:"blur(14px)",borderTop:`1.5px solid ${C.border}`,display:"flex",paddingBottom:6,zIndex:50}}>
        {navItems.map(n=>(
          <button key={n.id} onClick={()=>{setTab(n.id);setSlipOpen(false);}} style={{flex:1,padding:"10px 0 6px",border:"none",background:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:2,color:tab===n.id?C.accent:C.muted,transition:"color 0.14s"}}>
            <span style={{fontSize:19}}>{n.emoji}</span>
            <span style={{fontSize:9,fontWeight:tab===n.id?700:500,letterSpacing:0.2,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{n.label}</span>
            {tab===n.id&&<div style={{width:18,height:3,borderRadius:99,background:C.accentGrad,marginTop:1}}/>}
          </button>
        ))}
      </div>

      <BetSlip open={slipOpen} onClose={()=>setSlipOpen(false)}/>
      <Toast message={toast.msg} visible={toast.visible}/>
      <StoryModal story={storyModal} onClose={()=>setStoryModal(null)}/>
      {shareModal && <ShareModal onClose={()=>setShareModal(null)} onShare={handleShare}/>}
    </div>
  );
}
