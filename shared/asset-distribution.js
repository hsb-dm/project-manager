(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AssetDistribution=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const whole=n=>Number.isFinite(+n)?Math.max(0,Math.round(+n)):0;
  function isAuto(t){return !!(t&&t.meta&&t.meta.assetCountAuto&&t.meta.assetCountAuto.at);}
  function state(t){
    const total=whole(t&&t.assetCount),entered={},raw=t&&t.meta&&t.meta.assetSplit||{};
    Object.keys(raw).forEach(id=>{if(/^[-\w.@]{1,80}$/.test(id))entered[id]=whole(raw[id]);});
    const assigned=Object.values(entered).reduce((a,n)=>a+n,0),conflict=assigned>total;
    const by={};if(!conflict)Object.keys(entered).forEach(id=>{if(entered[id])by[id]=entered[id];});
    return {total,entered,by,assigned,distributed:conflict?0:assigned,unassigned:conflict?total:total-assigned,conflict};
  }
  function suggest(t,ids){
    const s=state(t),split=s.conflict?{}:{...s.entered};ids=[...new Set(ids.filter(Boolean))];
    let left=s.conflict?s.total:s.unassigned;const weights={};
    (t.versions||[]).forEach(v=>{if(ids.includes(v.by))weights[v.by]=(weights[v.by]||0)+1;});
    let sum=ids.reduce((n,id)=>n+(weights[id]||0),0),basis=sum?'uploads':'equal';if(!sum){ids.forEach(id=>weights[id]=1);sum=ids.length;}
    const shares=ids.map(id=>({id,exact:sum?left*(weights[id]||0)/sum:0}));shares.forEach(x=>{x.n=Math.floor(x.exact);});
    let rest=left-shares.reduce((n,x)=>n+x.n,0);shares.slice().sort((a,b)=>(b.exact-b.n)-(a.exact-a.n)||a.id.localeCompare(b.id)).forEach(x=>{if(rest>0){x.n++;rest--;}});
    shares.forEach(x=>split[x.id]=(split[x.id]||0)+x.n);
    return {split,basis,reason:basis==='uploads'?'Saran untuk sisa asset berdasarkan jumlah versi yang diunggah. Unggahan adalah petunjuk; tinjau kontribusi sebenarnya.':'Saran membagi sisa asset secara merata. Sesuaikan dengan kontribusi sebenarnya sebelum diterapkan.'};
  }
  return {isAuto,state,suggest};
});
