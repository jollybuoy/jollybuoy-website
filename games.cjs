// Each title has its original cover and a silent recording with the same slug.
// Add a title here and its two files in games/ to extend the collection.
const titles = [
  {
    id:'cricket-clash', title:'Cricket Clash 2027', genre:'Sports', duration:'0:11',
    poster:'A batter in blue lifts a shot into the evening sky above the stadium',
    action:'The batter hits a six. The umpire raises both arms and the batter celebrates.',
    summary:'Pick your shot, time the swing and clear the ropes.'
  },
  {
    id:'bike-kick', title:'Bike Kick', genre:'Motorcycle racing', duration:'0:08',
    poster:'An orange racing bike banks through a rain-slick street in Tokyo',
    action:'The rider weaves around traffic, kicks a rival and races through Tokyo and Paris.',
    summary:'Find a gap in traffic, take on rival riders and race through city streets.'
  }
]
const svg=(shape)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`
const play=svg('<path d="M7 4.8v14.4L19 12Z" stroke-width="1.3" fill="currentColor"/>')
const pause=svg('<path d="M8 5v14m8-14v14" stroke-width="3.5"/>')
const arrow=svg('<path d="M5 19 18 6M6 6h12v12"/>')
const down=svg('<path d="M12 4v15m-6-6 6 6 6-6"/>')
const close=svg('<path d="m6 6 12 12M6 18 18 6"/>')
const categories=[
 ['games','Games','<path d="M7.4 5.5h9.2c2.6 0 3.4 1.7 4 4.3l1.4 6c.6 3.4-2.5 4.9-4.6 2.7L15 16H9l-2.4 2.5C4.5 20.7 1.4 19.2 2 15.8l1.4-6c.6-2.6 1.4-4.3 4-4.3Z"/><path d="M6 11h4M8 9v4m7-1h.1M18 10h.1" />'],
 ['phone','Apps','<rect x="6" y="2" width="12" height="20" rx="2.8"/><path d="M11 18.5h2"/>'],
 ['laptop','Websites','<path d="M4 16V6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6v10M1.5 16.5h21L21 19H3Z"/>']
]
const videoButton=(g,contents)=>`<a class="clip-link" data-watch="${g.id}" href="@/assets/games/${g.id}.mp4" aria-haspopup="dialog" aria-label="Watch ${g.title} gameplay">${contents}</a>`
function opening(exhibit,hero){
  return `<section class="opening studio-opening" data-mode="games" aria-label="Studio highlights">
  <div class="lights" aria-hidden="true"></div>
  <div class="wrap studio-grid">
   <div class="intro-copy">
     ${hero}
     <div class="featured-links">${titles.slice(0,2).map(g=>videoButton(g,`<i>${play}</i>${g.title}`)).join('')}</div>
   </div>
   <div class="visual-column">
    <div class="studio-stage">
     <a class="world" href="#games" aria-label="Explore Cricket Clash 2027 and Bike Kick">
       <div class="world-art">
        <img src="@/assets/games/studio.webp" width="1402" height="1122" fetchpriority="high" alt="Cricket Clash 2027 and Bike Kick spring from a phone under stadium lights">
        <svg viewBox="0 0 1402 1122" aria-hidden="true" class="world-fx">
         <path class="sweep" pathLength="1000" d="M760 196Q1010 95 1197 105C1350 113 1357 207 1231 274M35 773C19 867 177 874 358 907S817 1012 967 963"/>
         <g class="light-flash"><circle cx="797" cy="520" r="5"/><circle cx="1071" cy="474" r="4"/><circle cx="1144" cy="59" r="2.7"/></g>
        </svg>
       </div>
     </a>
     <div class="device-reel" hidden>${exhibit.showcase()}</div>
    </div>
    <div class="studio-controls" role="group" aria-label="Choose a showcase">
     ${categories.map(([id,label,icon])=>`<button type="button" data-mode-pick="${id}" aria-pressed="${id==='games'}">${svg(icon)}${label}</button>`).join('')}
     <button type="button" data-freeze aria-label="Pause motion" title="Pause motion">${pause}${play}</button>
    </div>
   </div>
  </div></section>`
}
function gallery(){
 return `<section class="wrap studio-games" id="games" aria-labelledby="games-title">
  <div class="games-heading"><div><div class="eyebrow">Game development</div><h2 id="games-title">Our <em>games.</em></h2></div>
  <a class="game-enquiry" href="@/contact/index.html?project=game">Discuss a game idea ${arrow}</a></div>
  <div class="game-grid">${titles.map(g=>`<article class="game-project" id="${g.id}">
    <div class="game-cover">
      <img src="@/assets/games/${g.id}.webp" loading="lazy" decoding="async" alt="${g.poster}">
      <div class="game-credit"><span>${g.genre}</span><h3>${g.title}</h3>
       ${videoButton(g,`<i>${play}</i> Watch gameplay <small>${g.duration}</small>`)}
      </div>
    </div>
    <p class="game-summary">${g.summary}</p>
    <span class="sr clip-description">${g.action}</span>
  </article>`).join('')}</div>
  <dialog class="game-cinema" aria-labelledby="film-title" aria-describedby="film-description">
   <div class="cinema-title"><h3 id="film-title"></h3><button type="button" aria-label="Close gameplay" autofocus>${close}</button></div>
   <video playsinline controls muted preload="none" aria-describedby="film-description"></video>
   <p id="film-description"></p><p class="film-error" hidden role="status">Video unavailable. <a class="under">Open the clip directly</a></p>
  </dialog></section>`
}
module.exports={opening,gallery,down}
