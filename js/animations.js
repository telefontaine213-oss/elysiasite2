// Simple background animation (optional placeholder)
(function(){
  const c = document.getElementById('bg-canvas');
  if(!c) return;
  const ctx = c.getContext('2d');
  function resize(){ c.width = window.innerWidth; c.height = window.innerHeight; }
  window.addEventListener('resize', resize); resize();
  let t=0;
  function draw(){
    t+=0.004;
    ctx.clearRect(0,0,c.width,c.height);
    for(let i=0;i<60;i++){
      const x = (Math.sin(t+i)*0.5+0.5)*c.width;
      const y = (Math.cos(t*1.3+i)*0.5+0.5)*c.height;
      ctx.beginPath();
      ctx.arc(x,y,1.5,0,Math.PI*2);
      ctx.fillStyle = 'rgba(166, 139, 250, .35)';
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
