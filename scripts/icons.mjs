// Tiny, hand-drawn port of the traveller's face and red scarf for tab sizes.
// Regenerate with node scripts/icons.mjs (Node 22.13+). No image libraries needed.
import {writeFileSync} from 'node:fs'
import {crc32,deflateSync} from 'node:zlib'

function traveller(side){
 const unit=side===16?16:32
 const pixels=Buffer.alloc(side*side*4)
 const paint=(x,y,w,h,color)=>{
   const scale=side/unit
   for(let j=Math.round(y*scale);j<Math.round((y+h)*scale);j++){
     for(let i=Math.round(x*scale);i<Math.round((x+w)*scale);i++){
       if(i>=0&&i<side&&j>=0&&j<side)pixels.writeUInt32BE(parseInt(color+'ff',16),(j*side+i)*4)
     }
   }
 }
 const ink='130e28',hair='272041',shine='564073',gold='ffd45d',cream='fff9cf',
       skin='ffb571',warm='dc6a48',blush='f67a53',scarf='fc304b',wine='921f45',teal='54f9eb'
 if(side===16){
   const palette={'.':'542586',a:gold,b:ink,c:hair,d:shine,e:skin,f:warm,g:cream,h:scarf,i:wine,j:teal}
   const rows=[
    '....aaaaaaa.....',
    '..aabbbbbbbaaa..',
    '.abbccdddcccbba.',
    '.abcdccccccdcba.',
    'abbccccccccccbaa',
    'abccbeecceeeccba',
    'abcbfeeeeeeefbba',
    '.bbegbeeeegbebba',
    '.bfegbeeeegbefb.',
    '.bfebbeeeebbefb.',
    '..bfeeeeeeeefb..',
    '..bfffeebeeffbha',
    '...bbffffffbbhhb',
    '.j.bhhhhhhhhhib.',
    '..abhiiiiiiihba.',
    '.abbccggggcccbba'
   ]
   rows.forEach((row,y)=>[...row].forEach((c,x)=>paint(x,y,1,1,palette[c])))
   return pixels
 }
 const block=(x,y,w,h,c,d=1)=>{
   paint(x+d,y,w-d*2,h,c);paint(x,y+d,w,h-2*d,c)
 }
 const star=(x,y,c)=>{paint(x-1,y,3,1,c);paint(x,y-1,1,3,c)}
 paint(0,0,32,32,'251859')
 for(const [y,col] of [[6,'352275'],[12,'5c3194'],[19,'9345a5'],[26,'f26d6d']])paint(0,y,32,32-y,col)
 star(2,5,cream);star(29,16,teal);star(2,23,gold);paint(28,2,2,2,gold)
 block(4,26,23,10,ink,3);paint(7,28,17,5,'474378');paint(12,29,6,4,cream)
 paint(9,29,2,4,'b26b52');paint(19,29,2,4,'b26b52')
 // Scarf trails behind the right cheek.
 paint(21,24,12,4,ink);paint(26,22,6,5,ink);paint(29,20,3,6,ink)
 paint(23,25,6,2,wine);paint(27,23,5,3,scarf);paint(30,21,2,3,'ff8143');paint(29,23,1,3,gold)
 block(5,8,21,18,ink,3);block(3,14,25,8,ink,2)
 block(4,15,23,6,warm);block(6,9,19,16,warm,2);block(7,10,16,14,skin,2)
 paint(7,13,1,7,'ffda8b');paint(9,23,11,1,'ffcd82')
 for(const x of [9,18]){
   paint(x-1,14,5,1,ink);paint(x-1,16,5,4,cream)
   paint(x,15,3,5,ink);paint(x+1,16,1,1,'ffffff');paint(x+1,19,2,1,'70415b')
   paint(x-1,20,4,1,blush)
 }
 paint(13,22,4,1,'892e3e');paint(17,21,1,1,'892e3e')
 const fringe=[[12,17],[8,22],[6,24],[6,26],[4,26],[4,27],[3,26],[3,27],[4,27],[4,27],[4,26]]
 fringe.forEach(([a,b],j)=>paint(a-1,j+1,b-a+3,2,gold))
 fringe.forEach(([a,b],j)=>paint(a,j+2,b-a+1,1,ink))
 block(5,6,21,6,hair,2);paint(9,4,11,7,hair)
 paint(4,10,3,6,ink);paint(6,11,3,2,ink);paint(23,10,3,8,ink)
 paint(12,11,4,2,ink);paint(14,12,2,2,ink)
 paint(7,7,7,1,shine);paint(9,6,6,1,shine);paint(18,8,4,1,shine)
 paint(6,9,2,1,shine);paint(20,4,3,1,gold);paint(23,5,2,1,gold)
 block(6,24,19,6,ink);block(7,25,17,4,wine);paint(8,25,15,2,scarf)
 paint(10,27,8,1,scarf);paint(8,25,6,1,'ff965b');paint(22,26,1,2,gold)
 return pixels
}
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,bytes){
 const data=Buffer.concat([Buffer.from(type),bytes])
 return Buffer.concat([u32(bytes.length),data,u32(crc32(data))])
}
function png(n){
 const data=traveller(n),rows=[]
 for(let y=0;y<n;y++)rows.push(Buffer.from([0]),data.subarray(y*n*4,(y+1)*n*4))
 return Buffer.concat([
   Buffer.from('89504e470d0a1a0a','hex'),
   chunk('IHDR',Buffer.concat([u32(n),u32(n),Buffer.from([8,6,0,0,0])])),
   chunk('IDAT',deflateSync(Buffer.concat(rows),{level:9})),chunk('IEND',Buffer.alloc(0))])
}
// Uncompressed bottom-up BGRA plus the padded AND mask for legacy ICO readers.
function ico(sizes){
 const dir=Buffer.alloc(6+16*sizes.length),parts=[dir]
 dir.writeUInt16LE(1,2);dir.writeUInt16LE(sizes.length,4)
 let offset=dir.length
 sizes.forEach((n,i)=>{
   const src=traveller(n),bmp=Buffer.alloc(40+4*n*n+4*Math.ceil(n/32)*n)
   bmp.writeUInt32LE(40);bmp.writeUInt32LE(n,4);bmp.writeUInt32LE(n*2,8)
   bmp.writeUInt16LE(1,12);bmp.writeUInt16LE(32,14)
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const from=4*(x+y*n),to=40+4*(x+(n-1-y)*n)
     bmp[to]=src[from+2];bmp[to+1]=src[from+1];bmp[to+2]=src[from];bmp[to+3]=255
   }
   const entry=6+i*16
   dir[entry]=dir[entry+1]=n;dir.writeUInt16LE(1,entry+4);dir.writeUInt16LE(32,entry+6)
   dir.writeUInt32LE(bmp.length,entry+8);dir.writeUInt32LE(offset,entry+12)
   parts.push(bmp);offset+=bmp.length
 })
 return Buffer.concat(parts)
}
function save(name,bytes){writeFileSync(new URL('../public/'+name,import.meta.url),bytes)}
for(const n of [32,96,192,512])save('icon-'+n+'.png',png(n))
save('apple-touch-icon.png',png(180))
save('favicon.ico',ico([16,32,48]))
