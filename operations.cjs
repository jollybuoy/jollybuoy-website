
const icon = (path, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const tick=icon('<path d="m5 12.5 4.3 4.3L19 7"/>',17)
const steps=['Test backup','Route traffic','Verify booking']
module.exports=`<div class="ops-demo" data-phase="0" role="group" aria-label="Cloud operations simulation">
<div class="ops-shell">
 <div class="ops-head">
  <div class="ops-title">${icon('<path d="M5.4 16a4.8 4.8 0 0 1-1.1-9.3A7.1 7.1 0 0 1 18 8a4.3 4.3 0 0 1 .6 8.4"/><path d="M4.5 12.9H9l1.8-3.7 2.6 9.4 1.8-5.7H20"/>',28)}<strong>Cloud operations</strong><span>Demo</span></div>
  <span class="ops-status">1 alert</span>
 </div>
 <div class="ops-main">
  <div class="ops-map">
   <div class="ops-stage">
    <canvas class="ops-network" width="1080" height="640" aria-hidden="true"></canvas>
    <div class="ops-server ops-main-node"><span>Main server</span><b>Slow</b></div>
    <div class="ops-server ops-backup-node"><span>Backup</span><b>Standby</b></div>
   </div>
  </div>
  <div class="ops-details">
   <div class="ops-graph">
    <strong>Booking response time</strong>
    <div class="ops-values"><span><b>1.42</b> s</span><small>Target ≤ 0.50 s</small></div>
    <canvas class="ops-chart" role="img" aria-label="Simulated booking times above the target of half a second" width="620" height="148"></canvas>
   </div>
   <div class="ops-action">
    <div class="ops-message" role="status" aria-live="polite" aria-atomic="true">Bookings are slow. Switch to the backup server.</div>
    <button type="button" class="ops-run"><span class="ops-bolt">${icon('<path d="M13.7 2 4 14h7l-.9 8L20 9.8h-7L13.7 2Z"/>')}</span><span class="ops-replay">${icon('<path d="M3 4v6h6M3.7 9.2a8.7 8.7 0 1 1 .6 7"/>')}</span><span class="ops-label">Run recovery</span></button>
   </div>
  </div>
 </div>
 <ol class="ops-steps" aria-label="Recovery steps">${steps.map((s,i)=>`<li><span class="ops-check"><span>${i+1}</span>${tick}</span><span>${s}</span></li>`).join('')}</ol>
</div></div>`

