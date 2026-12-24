/* Sonido sintetizado localmente. El contexto solo se crea al activar el control. */
window.TarotSound = (() => {
  let enabled=false, context;
  function activate(value) {
    enabled=value;
    if (!value) return Promise.resolve(false);
    const AudioContext=window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) { enabled=false; return Promise.resolve(false); }
    try {
      context ||= new AudioContext();
      return context.resume().then(()=>enabled).catch(()=>{enabled=false;return false;});
    } catch (_) { enabled=false; return Promise.resolve(false); }
  }
  function play(kind) {
    if (!enabled || !context || context.state!=="running") return;
    const t=context.currentTime;
    function tone(freq, start, duration, volume) {
      const osc=context.createOscillator(), gain=context.createGain();
      osc.type="sine"; osc.frequency.value=freq;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(gain); gain.connect(context.destination);
      osc.start(start); osc.stop(start+duration+.01);
    }
    function rustle(start,duration,volume) {
      const buffer=context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate);
      const samples=buffer.getChannelData(0);
      for (let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/samples.length);
      const noise=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
      noise.buffer=buffer; filter.type="bandpass"; filter.frequency.value=1300; filter.Q.value=.7;
      gain.gain.value=volume; noise.connect(filter); filter.connect(gain); gain.connect(context.destination);
      noise.start(start); noise.stop(start+duration);
    }
    if (kind==="shuffle") for (let i=0;i<5;i++) rustle(t+i*.085,.12,.065);
    if (kind==="select") rustle(t,.13,.07);
    if (kind==="reveal") { rustle(t,.16,.045); tone(523.25,t+.07,.35,.025); tone(783.99,t+.15,.4,.018); }
    if (kind==="transition") { tone(392,t,.45,.018); tone(587.33,t+.09,.5,.015); }
  }
  return {activate,play};
})();
