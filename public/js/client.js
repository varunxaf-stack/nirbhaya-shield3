// client.js - in-browser audio capture, feature extraction and SOS flow
// Uses Meyda for MFCC/spectral features, Web Speech API for keyword matching

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const sosBtn = document.getElementById('sosBtn');
const statusIndicator = document.getElementById('statusIndicator');
const logEl = document.getElementById('log');
const confidenceEl = document.getElementById('confidence');
const contactInput = document.getElementById('contactInput');
const thresholdInput = document.getElementById('thresholdInput');
const langSelect = document.getElementById('langSelect');

let audioCtx = null;
let mediaStream = null;
let meydaAnalyzer = null;
let analyser = null;
let mediaRecorder = null;
let recordingChunks = [];
let listening = false;
let distressWindow = [];
let lastSOS = 0;

// simple logger
function log(msg){
  const li = document.createElement('li');
  li.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logEl.prepend(li);
}

function setStatus(s){
  statusIndicator.classList.remove('listening','alert');
  if(s==='listening') statusIndicator.classList.add('listening');
  if(s==='alert') statusIndicator.classList.add('alert','panic-anim');
  statusIndicator.textContent = s.charAt(0).toUpperCase() + s.slice(1);
}

async function startListening(){
  if(listening) return;
  try{
    audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const src = audioCtx.createMediaStreamSource(mediaStream);

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);

    // Meyda analyzer for MFCC & spectral features
    meydaAnalyzer = Meyda.createMeydaAnalyzer({
      audioContext: audioCtx,
      source: src,
      bufferSize: 2048,
      featureExtractors: ['rms','spectralCentroid','mfcc'],
      callback: features => handleFeatures(features)
    });
    meydaAnalyzer.start();

    // Setup MediaRecorder for background evidence capture
    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.ondataavailable = e => recordingChunks.push(e.data);

    listening = true;
    setStatus('listening');
    log('Microphone access granted, listening started.');

    startSpeechRecognition();
  }catch(err){
    console.error(err);
    log('Microphone denied or error: ' + err.message);
  }
}

function stopListening(){
  if(!listening) return;
  try{
    meydaAnalyzer.stop();
  }catch(e){}
  try{ mediaStream.getTracks().forEach(t=>t.stop()); }catch(e){}
  try{ audioCtx.close(); }catch(e){}
  listening=false;
  setStatus('stopped');
  log('Stopped listening.');
}

// Heuristic thresholds for scream detection
const RMS_THRESHOLD = 0.25; // loudness
const CENTROID_THRESHOLD = 2000; // spectral centroid (Hz)
let falseAlarmCounter = 0;

function handleFeatures(features){
  if(!features) return;
  const { rms, spectralCentroid, mfcc } = features;
  const conf = Math.min(1, Math.abs(rms) * 3);
  confidenceEl.textContent = `Confidence: ${conf.toFixed(2)}`;

  const now = Date.now();
  // Scream heuristic: loud + high centroid
  const screamDetected = (rms > RMS_THRESHOLD && spectralCentroid > CENTROID_THRESHOLD);

  // Use MFCCs to optionally feed a model (placeholder)
  // (You can send `mfcc` to a TensorFlow.js model if available.)

  if(screamDetected){
    distressWindow.push({type:'scream', t:now, confidence:conf});
    log('Scream-like audio detected (heuristic).');
  }

  // prune window to last 4 seconds
  distressWindow = distressWindow.filter(x => now - x.t < 4000);

  // If two events in short window or high confidence, escalate
  const eventsCount = distressWindow.length;
  const threshold = parseFloat(thresholdInput.value) || 0.6;
  const avgConf = distressWindow.reduce((s,v)=>s+v.confidence,0)/(eventsCount||1);

  if(eventsCount >= 2 && avgConf >= threshold){
    log('Heuristic confidence surpasses threshold -> triggering SOS flow.');
    triggerSOS('scream_heuristic', Math.min(1, avgConf));
    distressWindow = [];
  }
}

// Web Speech API for distress keyword detection (English + Hindi)
let recognizer = null;
function startSpeechRecognition(){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRecognition){ log('SpeechRecognition not supported in this browser.'); return; }
  recognizer = new SpeechRecognition();
  recognizer.lang = langSelect.value || 'en-IN';
  recognizer.continuous = true;
  recognizer.interimResults = false;

  recognizer.onresult = e => {
    for(let i = e.resultIndex; i < e.results.length; i++){
      const text = e.results[i][0].transcript.trim().toLowerCase();
      log('Heard: ' + text);
      if(detectDistressWords(text)){
        log('Distress keyword detected: ' + text);
        triggerSOS('keyword:'+text, 0.9);
      }
    }
  };
  recognizer.onerror = e => { console.warn('Speech error', e); };
  recognizer.onend = () => {
    // restart so it continues in background
    if(listening) {
      setTimeout(()=> recognizer.start(), 300);
    }
  };
  recognizer.start();
}

function detectDistressWords(text){
  const words = ['help','save me','emergency','bachao','madad','bachaoo'];
  for(const w of words){ if(text.includes(w)) return true; }
  return false;
}

async function triggerSOS(reason, conf){
  // prevent frequent triggers (cooldown)
  const now = Date.now();
  if(now - lastSOS < 15000) { log('SOS cooldown active, ignoring repeated trigger.'); return; }
  lastSOS = now;

  setStatus('alert');
  sosBtn.classList.add('panic-anim');

  // start background recorder if not started
  if(mediaRecorder && mediaRecorder.state === 'inactive'){
    recordingChunks = [];
    mediaRecorder.start();
    log('Background recording started for evidence.');
  }

  // fetch geolocation (best-effort)
  const geo = await getLocation().catch(err => null);
  const contact = contactInput.value || '+911234567890';
  const contacts = [ { type: 'sms', value: contact } ];

  const payload = {
    userId: 'demo-user-1',
    timestamp: new Date().toISOString(),
    reason,
    confidence: conf,
    location: geo,
    contacts
  };

  // send to backend
  try{
    await fetch('/api/sos', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
    log('SOS sent to server (simulated alerts).');
  }catch(e){ log('Failed to send SOS: ' + e.message); }

  // auto-stop recording after 15s and upload as evidence
  setTimeout(async ()=>{
    try{ if(mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop(); }catch(e){}
    // combine chunks
    if(recordingChunks.length){
      const blob = new Blob(recordingChunks, { type:'audio/webm' });
      const base64 = await blobToBase64(blob);
      try{
        await fetch('/api/upload-audio', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ userId:'demo-user-1', audioBase64: base64, timestamp: new Date().toISOString() }) });
        log('Uploaded audio evidence to server.');
      }catch(e){ log('Failed to upload audio: '+e.message); }
    }
    sosBtn.classList.remove('panic-anim');
    setStatus('listening');
  },15000);
}

function blobToBase64(blob){
  return new Promise((resolve,reject)=>{
    const fr = new FileReader();
    fr.onload = ()=> resolve(fr.result.split(',')[1]);
    fr.onerror = reject;
    fr.readAsDataURL(blob);
  });
}

function getLocation(){
  return new Promise((resolve, reject) => {
    if(!navigator.geolocation) return reject(new Error('Geolocation unsupported'));
    navigator.geolocation.getCurrentPosition(pos => {
      resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy });
    }, err => reject(err), { enableHighAccuracy:true, timeout:8000 });
  });
}

// manual SOS button override
sosBtn.addEventListener('click', ()=> triggerSOS('manual_override', 1.0));
startBtn.addEventListener('click', startListening);
stopBtn.addEventListener('click', stopListening);

// expose basic status for dev
window._safetyApp = { triggerSOS, startListening, stopListening };

// Notes:
// - This demo uses heuristics for scream detection (RMS + spectral centroid) and keyword spotting
//   using the Web Speech API. For robust on-device classification, train a TF.js model on
//   MFCC tensors (Meyda provides MFCC) and call model.predict(mfccTensor) here.
// - To make detection work in background tabs on some browsers, Web APIs may be limited.
// - Replace /api/sos and /api/upload-audio with real backend + provider integrations in production.

