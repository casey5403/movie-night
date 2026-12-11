module.exports = async (req,res) => {
  if(req.method !== 'GET') return res.status(405).json({error:'GET only'});
  const token=process.env.TMDB_READ_TOKEN;
  if(!token) return res.status(503).json({error:'TMDB token is not configured in Vercel.'});
  const kind=req.query.kind==='tv'?'tv':'movie';
  const id=String(req.query.id||''); const q=String(req.query.q||'').trim().slice(0,150);
  if(id && !/^\d{1,12}$/.test(id)) return res.status(400).json({error:'Invalid ID'});
  if(!id && !q) return res.status(400).json({error:'Enter a title'});
  const url=new URL('https://api.themoviedb.org/3/'+(id?`${kind}/${id}`:`search/${kind}`));
  url.searchParams.set('language','en-US'); if(id)url.searchParams.set('append_to_response',req.query.extras==='1'?'credits,videos,watch/providers':'credits'); if(!id){url.searchParams.set('query',q);url.searchParams.set('include_adult','false');}
  try{const r=await fetch(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});if(!r.ok)return res.status(r.status===429?429:502).json({error:'TMDB request failed ('+r.status+')'});const d=await r.json();res.setHeader('Cache-Control','public, s-maxage=300');return res.json(id?d:{results:(d.results||[]).slice(0,8)});}catch{return res.status(502).json({error:'Could not reach TMDB'});}
};
