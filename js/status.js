// Lightweight server status without backend using public APIs with CORS.
// Java:    https://api.mcsrvstat.us/3/{host:port}
// Bedrock: https://api.mcsrvstat.us/bedrock/3/{host:port}
// Fallback: https://api.mcstatus.io/v2/status/{java|bedrock}/{host:port}
// Heads:   <img src="https://mc-heads.net/avatar/{name}/28">
(function(){
  const cfg = window.ELYSIA_CFG || {};
  const el = sel => document.querySelector(sel);
  const headsImg = name => `https://mc-heads.net/avatar/${encodeURIComponent(name)}/28`;

  async function fetchJSON(url, {timeout=8000}={}){
    const ctrl = new AbortController();
    const to = setTimeout(()=>ctrl.abort(), timeout);
    try{
      const res = await fetch(url, {signal: ctrl.signal});
      if(!res.ok) throw new Error(res.statusText);
      return await res.json();
    } finally { clearTimeout(to); }
  }

  function setStatus(kind, online, playersText, latencyText, names){
    const onlineEl = el(`#${kind}-online`);
    const playersEl = el(`#${kind}-players`);
    const latencyEl = el(`#${kind}-latency`);
    const headsEl = el(`#${kind}-heads`);
    if(!onlineEl) return;
    onlineEl.textContent = online ? '• En ligne' : '• Hors ligne';
    onlineEl.style.background = online ? 'linear-gradient(135deg,#34d399,#59ff87)' : 'rgba(255,255,255,.08)';
    onlineEl.style.color = online ? '#02160c' : '';
    if(playersEl) playersEl.textContent = playersText || '—';
    if(latencyEl) latencyEl.textContent = latencyText || '—';
    if(headsEl){
      headsEl.innerHTML = '';
      (names||[]).slice(0,20).forEach(n=>{
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.alt = n; img.title = n;
        img.src = headsImg(n);
        headsEl.appendChild(img);
      });
    }
  }

  async function queryJava(address){
    // Primary: mcsrvstat.us
    try{
      const data = await fetchJSON(`https://api.mcsrvstat.us/3/${address}`);
      if(data && data.online){
        const players = data.players && data.players.online != null ? `${data.players.online}/${data.players.max}` : '—';
        const latency = (typeof data.latency === 'number')
          ? `${data.latency} ms`
          : (data.debug && data.debug.ping ? 'OK' : '—'); // debug.ping is boolean
        const names = (data.players && data.players.list) || [];
        return {online:true, players, latency, names};
      }
    }catch(e){/* continue */}
    // Fallback: mcstatus.io
    try{
      const data = await fetchJSON(`https://api.mcstatus.io/v2/status/java/${address}`);
      const online = !!(data && data.online);
      const players = online && data.players ? `${data.players.online}/${data.players.max}` : '—';
      const latency = online && data.latency ? `${data.latency} ms` : '—';
      const names = online && data.players && data.players.list ? data.players.list.map(p=>p.name_clean) : [];
      return {online, players, latency, names};
    }catch(e){}
    return {online:false};
  }

  async function queryBedrock(address){
    // mcsrvstat.us bedrock
    try{
      const data = await fetchJSON(`https://api.mcsrvstat.us/bedrock/3/${address}`);
      if(data && data.online){
        const players = data.players && data.players.online != null ? `${data.players.online}/${data.players.max}` : '—';
        const latency = '—'; // no reliable latency for bedrock via these public APIs
        const names = (data.players && data.players.list) || [];
        return {online:true, players, latency, names};
      }
    }catch(e){}
    // mcstatus.io bedrock
    try{
      const data = await fetchJSON(`https://api.mcstatus.io/v2/status/bedrock/${address}`);
      const online = !!(data && data.online);
      const players = online && data.players ? `${data.players.online}/${data.players.max}` : '—';
      const latency = '—';
      const names = [];
      return {online, players, latency, names};
    }catch(e){}
    return {online:false};
  }

  async function refresh(kind){
    const address = kind === 'java' ? cfg.java : cfg.bedrock;
    setStatus(kind, false, '—', '—', []);
    try{
      const res = kind === 'java' ? await queryJava(address) : await queryBedrock(address);
      setStatus(kind, !!res.online, res.players, res.latency, res.names);
    }catch(e){
      setStatus(kind, false);
    }
  }

  // Expose to global for buttons
  window.refreshStatus = refresh;

  document.addEventListener('DOMContentLoaded', () => {
    // Initial + auto refresh
    refresh('java'); refresh('bedrock');
    setInterval(()=>{ refresh('java'); refresh('bedrock'); }, 30000);
  });
})();
