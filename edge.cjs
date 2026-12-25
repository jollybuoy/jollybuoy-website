// A CSS-only cutout for the studio lighting. Coordinates describe the original
// device photography. Never reprocess a frame or read pixels during animation.
const {deflateSync}=require('node:zlib')
const {max,min,round}=Math
function int(n){const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(code,parts){
 const bytes=Buffer.concat([Buffer.from(code),parts]);let crc=-1
 for(const val of bytes){crc^=val;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return Buffer.concat([int(parts.length),bytes,int(~crc)])
}
function matte(w,h,area){
 const planes=Buffer.alloc((2*w+1)*h)
 for(let j=0;j<h;j++) for(let i=0;i<w;i++){
   const offset=j*(2*w+1)+i*2+1
   planes[offset]=255
   planes[offset+1]=round(255*min(1,max(0,area(i+.5,j+.5))))
 }
 const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
   chunk('IHDR',Buffer.concat([int(w),int(h),Buffer.from([8,4,0,0,0])])),
   chunk('IDAT',deflateSync(planes,{level:9})),chunk('IEND',Buffer.alloc(0))])
 return 'url("data:image/png;base64,'+png.toString('base64')+'")'
}
function ease(a,b,v){const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// Outside the metal edge, soften the original light trails and skyline toward
// transparent. The upper beacon and the near chamfer need a narrower feather.
function widthAt(rows,y){
 let n=1
 while(n<rows.length-1&&rows[n][0]<y)n++
 const a=rows[n-1],b=rows[n],t=max(0,min(1,(y-a[0])/(b[0]-a[0])))
 return a.slice(1).map((v,i)=>v+(b[i+1]-v)*t)
}
const phoneBounds=[
 [0,694,753,42],[82,385,830,100],[145,283,946,92],
 [220,180,956,88],[310,98,959,81],[386,62,961,100],
 [470,58,927,100],[537,76,885,102],[612,49,830,108],
 [670,28,793,102],[726,24,756,105],[787,50,716,116],
 [814,82,704,115],[861,145,665,112],[897,215,613,103],
 [931,316,550,94],[944,377,457,84],[1000,401,412,80]
]
const bands=Array.from({length:1000},(_,y)=>widthAt(phoneBounds,y+.5))
const handset=matte(1000,1000,(x,y)=>{
 const [a,b,soft]=bands[Math.floor(y)]
 const edges=ease(1,min(a,soft),x)*ease(1,min(1000-b,soft),1000-x)
 const beacon=ease(80,14,Math.abs(x-724))
 const vertical=ease(2,87-65*beacon,y)*ease(997,940,y)
 return vertical*edges*ease(-soft,0,x-a)*ease(-soft,0,b-x)
})
// The black surrounds are separate from the live, projected web content.
// Follow the original lid, hinge and front edge without altering the screen.
const outline='M15 38 Q13 4 55 9.7 L888 128.6 Q907 131 908.6 153 L945 709.5 L963 709 L1506 788.5 Q1521 790 1521 798 L1521 806 Q1521 815 1503 819 L689 990 Q642 1000 601 989 L104 852 Q71 844 69 810 Z'
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024" preserveAspectRatio="none"><path fill="white" d="'+outline+'"/></svg>'
const notebook='url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'")'
module.exports={handset,notebook,outline}
