// Experimental page-level integration. Firefox Android does not provide tabCapture.
// Cross-origin media may be silenced by Web Audio unless the media server permits CORS.
(() => {
  if (window.__audioEqStudioInstalled) return;
  window.__audioEqStudioInstalled = true;

  let ctx = null, source = null, filters = [], compressor = null, gain = null;
  let connectedElement = null;
  let settings = {bands:[0,0,0,0,0,0,0,0,0,0],volume:1,clarity:true};
  const freqs = [60,170,310,600,1000,3000,6000,10000,14000,16000];

  function findAudio() {
    const list = [...document.querySelectorAll("audio, video")];
    return list.find(el => !el.paused && el.readyState >= 2) ||
           list.find(el => el.readyState >= 1) || list[0] || null;
  }
  function apply() {
    if (!ctx || !filters.length) return;
    filters.forEach((f,i)=>f.gain.setTargetAtTime(Number(settings.bands[i]||0),ctx.currentTime,.02));
    gain.gain.setTargetAtTime(Number(settings.volume||0),ctx.currentTime,.02);
    compressor.threshold.setTargetAtTime(settings.clarity?-5:0,ctx.currentTime,.02);
    compressor.ratio.setTargetAtTime(settings.clarity?8:1,ctx.currentTime,.02);
  }
  async function connect() {
    const media = findAudio();
    if (!media) return {ok:false,title:"ไม่พบตัวเล่นเสียง",message:"กดเล่นเพลงบน YouTube Music ก่อน แล้วลองอีกครั้ง"};
    if (connectedElement === media && ctx) {
      await ctx.resume();
      return {ok:true,title:"เชื่อมต่อแล้ว (ทดลอง)",message:"ถ้าเสียงหายหรือไม่เปลี่ยน แสดงว่าสตรีมอาจถูกจำกัดโดย CORS"};
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = ctx || new AudioCtx();
      // createMediaElementSource can only be called once per media element.
      source = ctx.createMediaElementSource(media);
      filters = freqs.map(freq=>{
        const f=ctx.createBiquadFilter();f.type="peaking";f.frequency.value=freq;f.Q.value=1.05;return f;
      });
      compressor=ctx.createDynamicsCompressor();
      compressor.knee.value=10;compressor.attack.value=.004;compressor.release.value=.16;
      gain=ctx.createGain();
      let node=source;filters.forEach(f=>{node.connect(f);node=f;});
      node.connect(compressor).connect(gain).connect(ctx.destination);
      connectedElement=media;
      await ctx.resume();apply();
      return {ok:true,title:"ส่งเสียงเข้า EQ แล้ว",message:"โหมดทดลอง: CORS อาจทำให้เสียงเงียบหรือไม่สามารถประมวลผลได้"};
    } catch(err) {
      return {ok:false,title:"เบราว์เซอร์ปฏิเสธการเชื่อมต่อ",message:String(err.message||err)};
    }
  }
  browser.runtime.onMessage.addListener(message=>{
    if(message.type==="EQ_UPDATE"){settings=message.settings||settings;apply();return Promise.resolve({ok:true});}
    if(message.type==="EQ_CONNECT"){settings=message.settings||settings;return connect();}
  });
})();
