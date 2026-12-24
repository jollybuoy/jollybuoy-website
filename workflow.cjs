const icons = {
  inbox:'<rect x="2.5" y="4.7" width="19" height="14.6" rx="3"/><path d="m3 7 9 6 9-6"/>',
  user:'<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0m3-12v6m-3-3h6"/>',
  people:'<circle cx="8.5" cy="8" r="3.7"/><path d="M2 20a6.5 6.5 0 0 1 13 0m0-15a3.5 3.5 0 0 1 0 7m1 2q5 0 6 6"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  badge:'<rect x="2" y="5" width="20" height="15" rx="3"/><circle cx="8" cy="11" r="2"/><path d="M5 16q3-4 6 0m3-6h5m-5 4h3"/>',
  laptop:'<path d="M4 16V6q0-2 2-2h12q2 0 2 2v10M2 16h20q0 4-4 4H6q-4 0-4-4Z"/><path d="m9 10 2 2 4-4"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  bars:'<path d="M4 3v17h17M8 7v9m5-6v6m5-3v3"/>',
  sheet:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h3"/>',
  bell:'<path d="M4 18h16l-2-4v-4a6 6 0 0 0-12 0v4Zm6 2q2 3 4 0M12 2v2"/>',
  ok:'<path d="m5 12 4.5 5L19 7"/>'
}
const drawings = k => '<svg viewBox="0 0 24 24" width="29" height="29" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
const demos = [
  ['Follow-up', 'A customer asks for a quote after hours.', 'Sales has a reminder to call Maya tomorrow at 9 AM.',[
    ['inbox','Website form','Maya requests a quote'],
    ['user','Customer record','Contact details saved'],
    ['people','Sales team','Alex takes the lead'],
    ['cal','Follow-up','Call scheduled']
  ]],
  ['Onboarding','A new designer joins the team on Monday.', 'Sam’s account, project access and laptop are ready for day one.',[
    ['badge','New hire','Sam joins Design'],
    ['user','Account','Work email created'],
    ['lock','Access','Design folder shared'],
    ['laptop','Device','Laptop configured']
  ]],
  ['Inventory','One more sale brings stock below the reorder point.', 'The buyer can review a draft order for 24 more units.',[
    ['box','New sale','4 units remaining'],
    ['bars','Stock check','Minimum of 5 units'],
    ['sheet','Reorder draft','24 units requested'],
    ['bell','Buyer alert','Ready for review']
  ]]
]
module.exports = `<section class="workflow wrap" id="workflow" aria-labelledby="wf-title">
<div class="wf-heading"><h2 id="wf-title">Try an <em>automation.</em></h2>
<div class="wf-options" role="group" aria-label="Automation examples">${demos.map(([name],i)=>`<button type="button" aria-pressed="${i===0}" aria-controls="wf-${i}">${name}</button>`).join('')}</div></div>
<div class="wf-board">
${demos.map(([name,prompt,result,nodes],i)=>`<div class="wf-case" id="wf-${i}" data-prompt="${prompt}" data-result="${result}" ${i?'hidden':''}>
<ol aria-label="${name} workflow">${nodes.map(([icon,label,hint])=>`<li><span class="wf-symbol">${drawings(icon)}<i>${drawings('ok')}</i></span><div><strong>${label}</strong><span class="wf-note">${hint}</span></div></li>`).join('')}</ol>
</div>`).join('')}
<div class="wf-bottom"><div><span class="wf-label">Simulation</span><p role="status" aria-live="polite" aria-atomic="true">${demos[0][1]}</p></div>
<button class="btn primary wf-run" type="button">Run demo</button></div></div></section>`
