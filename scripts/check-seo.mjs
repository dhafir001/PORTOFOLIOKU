// Check the static release by default. --live checks the planned production
// domain with normal, unauthenticated GETs after the owner publishes the site.
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'

const live=process.argv[2]==='--live'
const root=process.argv[2]||'dist'
const domain='https://mdhafirhawari.my.id/'
const blocked=/\b(noindex|none)\b/i
const check=(test,help)=>{if(!test)throw new Error(help)}
async function resource(path){
 if(!live)return readFile(join(root,path||'index.html'))
 const r=await fetch(domain+path,{signal:AbortSignal.timeout(12000),redirect:'manual'})
 check(r.status===200,(path||'Beranda')+' mendapat HTTP '+r.status+'. Periksa DNS, HTTPS, pengalihan dan lokasi berkas hosting.')
 if(!path){
   check(r.headers.get('content-type')?.includes('text/html'),'Beranda harus dikirim sebagai HTML.')
   check(!blocked.test(r.headers.get('x-robots-tag')||''),'Header X-Robots-Tag memblokir indeks. Periksa pengaturan privasi hosting.')
 }
 return Buffer.from(await r.arrayBuffer())
}
function attribute(tag,key){
 const pattern=new RegExp('\\s'+key+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i')
 return tag?.match(pattern)?.[1]??''
}
async function inspect(){
 const html=(await resource('')).toString()
 const links=html.match(/<link\b[^>]*>/gi)||[]
 const scripts=html.match(/<script\b[^>]*>/gi)||[]
 const entry=attribute(scripts.find(s=>attribute(s,'type')==='module'),'src')
 const style=attribute(links.find(l=>attribute(l,'rel')==='stylesheet'),'href')
 check(!html.includes('/src/main.tsx')&&/^\.\/assets\/[\w.-]+\.js$/.test(entry)&&/^\.\/assets\/[\w.-]+\.css$/.test(style),
   'Beranda harus memuat JS dan CSS hasil build Vite dengan jalur relatif. Periksa sumber GitHub Pages dan folder dist.')
 for(const file of [entry,style]){
   const data=await resource(file.slice(2))
   check(data.length>0&&!/^\s*</.test(data.subarray(0,128).toString()),file+' kosong atau mengembalikan HTML.')
 }
 console.log('[OK] JS dan CSS produksi dapat dimuat dari subfolder')
 const meta=html.match(/<meta\b[^>]*>/gi)||[]
 const canonicals=links.filter(l=>attribute(l,'rel')==='canonical')
 const base=attribute(canonicals[0],'href')
 check(canonicals.length===1&&/^https:\/\/.+\/$/.test(base),'Perlu satu alamat canonical HTTPS lengkap.')
 if(live)check(base===domain,'Canonical mengarah ke '+base+'. Unggah hasil build untuk '+domain)
 for(const tag of meta){
   if(/^(googlebot|robots)$/i.test(attribute(tag,'name')))check(!blocked.test(attribute(tag,'content')),'Hapus noindex atau none dari meta robots.')
 }
 check(/<title[^>]*>[^<]*Dhafir Hawari[^<]*mdhafirhawari/i.test(html),'Periksa judul beranda dan nama profil.')
 check(/<h1\b[^>]*>.*Dhafir.*Hawari.*<\/h1>/i.test(html)&&html.includes('Universitas Samudra')&&html.includes('TamaNest'),'Profil dan proyek belum tersedia di HTML awal.')
 const graph=JSON.parse(html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i)?.[1]||'{}')['@graph']
 const profile=graph?.find(t=>t['@type']==='ProfilePage')
 const owner=profile?.mainEntity
 check(profile?.url===base&&owner?.url===base&&owner.name==='M. Dhafir Hawari'&&['Dhafir','Hawari','mdhafirhawari'].every(s=>owner.alternateName.includes(s)),'Periksa nama dan URL data terstruktur profil.')
 console.log('[OK] Beranda, nama, profil, robots meta dan canonical',base)
 const robots=(await resource('robots.txt')).toString()
 check(/^User-agent:\s*\*/im.test(robots)&&robots.includes('Sitemap: '+base+'sitemap.xml'),'Periksa robots.txt dan lokasi sitemap.')
 const rules=robots.split(/\r?\n/).map(s=>s.split('#')[0].trim())
 check(!rules.some(s=>/^disallow:\s*\S/i.test(s)),'robots.txt berbeda dari versi proyek. Pastikan beranda dan ikon dapat diakses Googlebot.')
 const xml=(await resource('sitemap.xml')).toString()
 check(xml.includes('<loc>'+base.replace(/&/g,'&amp;')+'</loc>'),'Alamat beranda di sitemap tidak cocok dengan canonical.')
 console.log('[OK] robots.txt dan sitemap.xml')
 const manifest=JSON.parse(await resource('site.webmanifest'))
 for(const [file,size] of [['icon-32.png',32],['icon-96.png',96],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]){
   const png=await resource(file)
   check(png.length>24&&png.readUInt32BE(0)===0x89504e47&&png.readUInt32BE(16)===size&&png.readUInt32BE(20)===size,'Periksa berkas '+file)
   const icons=size<192?links.map(l=>attribute(l,'href')):manifest.icons.map(i=>i.src)
   check(icons.some(src=>src&&new URL(src,base).href===base+file),'Ikon belum tertaut ke beranda atau manifest. Periksa '+file)
 }
 const ico=await resource('favicon.ico')
 check(ico.length>54&&ico.readUInt16LE(2)===1&&ico.readUInt16LE(4)===3,'Periksa favicon.ico di hosting.')
 console.log('[OK] Favicon PNG, ICO dan ikon HP')
 if(live)console.log('Pemeriksaan teknis selesai. Status indeks aktual ada di Google Search Console.\nhttps://search.google.com/search-console\nInspeksi URL '+base+'\nSitemap '+base+'sitemap.xml')
}
inspect().catch(e=>{
 console.error('[PERIKSA]',e.cause?.message||e.message)
 if(live)console.error('Pastikan domain aktif, sertifikat HTTPS valid dan isi ZIP hosting sudah terpasang di folder utama situs.')
 process.exitCode=1
})
