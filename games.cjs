// Each game has a matching cover in games/.
// Add a title here and its cover to extend the collection.
const titles = [
  {
    id:'cricket-clash', title:'Cricket Clash 2027', genre:'Sports',
    poster:'A batter in blue lifts a shot into the evening sky above the stadium',
    summary:'Pick your shot, time the swing and clear the ropes.'
  },
  {
    id:'bike-kick', title:'Bike Kick', genre:'Motorcycle racing',
    poster:'An orange racing bike banks through a rain-slick street in Tokyo',
    summary:'Find a gap in traffic, take on rival riders and race through city streets.'
  }
]
const svg=(shape)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`
const arrow=svg('<path d="M5 19 18 6M6 6h12v12"/>')
const artwork=`<div class="world" data-card="games" hidden>
       <div class="world-art">
        <img src="@/assets/games/studio.webp" width="1402" height="1122" fetchpriority="high" alt="Cricket Clash 2027 and Bike Kick spring from a phone under stadium lights">
        <svg viewBox="0 0 1402 1122" aria-hidden="true" class="world-fx">
         <path class="sweep" pathLength="1000" d="M760 196Q1010 95 1197 105C1350 113 1357 207 1231 274M35 773C19 867 177 874 358 907S817 1012 967 963"/>
         <g class="light-flash"><circle cx="797" cy="520" r="5"/><circle cx="1071" cy="474" r="4"/><circle cx="1144" cy="59" r="2.7"/></g>
        </svg>
       </div>
     </div>`
function opening(exhibit,hero){
 return `<section class="opening studio-opening" aria-label="Studio highlights">
  <div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>
  ${exhibit.showcase(artwork)}
  ${hero}
 </section>`
}
function gallery(){
 return `<section class="wrap studio-games" id="games" aria-labelledby="games-title">
  <div class="games-heading"><div><div class="eyebrow">Game development</div><h2 id="games-title">Our <em>games.</em></h2></div>
  <a class="game-enquiry" href="@/contact/index.html?project=game">Discuss a game idea ${arrow}</a></div>
  <div class="game-grid">${titles.map(g=>`<article class="game-project" id="${g.id}">
    <div class="game-cover">
      <img src="@/assets/games/${g.id}.webp" loading="lazy" decoding="async" alt="${g.poster}">
      <div class="game-credit"><span>${g.genre}</span><h3>${g.title}</h3>
      </div>
    </div>
    <p class="game-summary">${g.summary}</p>
  </article>`).join('')}</div>
</section>`
}
module.exports={opening,gallery}
