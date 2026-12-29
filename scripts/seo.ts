import type {HtmlTagDescriptor,Plugin} from 'vite'

function publishedAddress(value?:string){
 if(!value?.trim())return ''
 const url=new URL(value.trim())
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||
    ['localhost','127.0.0.1','[::1]'].includes(url.hostname)){
   throw new Error('SITE_URL harus berupa alamat HTTPS publik tanpa parameter dan fragmen.')
 }
 url.pathname=url.pathname.replace(/\/+$/,'')+'/'
 return url.href
}

export function portfolioSeo(value?:string):Plugin{
 const url=publishedAddress(value)
 const image=(url||'./')+'portrait.png'
 const name='M. Dhafir Hawari'
 const data={
   '@context':'https://schema.org',
   '@graph':[
     {'@type':'WebSite','@id':url+'#website',name,alternateName:['Dhafir Hawari','mdhafirhawari'],
       inLanguage:'id',url:url||undefined,author:{'@id':url+'#dhafir'}},
     {'@type':'ProfilePage','@id':url+'#page',name:'Portofolio 3D M. Dhafir Hawari',
       inLanguage:'id',url:url||undefined,isPartOf:{'@id':url+'#website'},
       mainEntity:{
         '@type':'Person','@id':url+'#dhafir',name,alternateName:['Dhafir Hawari','Dhafir','Hawari','mdhafirhawari'],
         description:'Lulusan Teknik Sipil Universitas Samudra dari Peureulak, Aceh Timur, yang mengembangkan perangkat lunak dan game 3D.',
         url:url||undefined,image,sameAs:['https://github.com/x90d-dev'],
         alumniOf:{'@type':'CollegeOrUniversity',name:'Universitas Samudra'},
         knowsAbout:['Teknik sipil','Keselamatan pejalan kaki','K3','Pengembangan perangkat lunak','Kecerdasan buatan','Game 3D']
       }
     }
   ]
 }
 return {
   name:'portfolio-seo',
   transformIndexHtml(){
     const tags:HtmlTagDescriptor[]=[
       {tag:'script',attrs:{type:'application/ld+json'},children:JSON.stringify(data).replace(/</g,'\\u003c')}
     ]
     if(url)tags.push(
       {tag:'link',attrs:{rel:'canonical',href:url}},
       {tag:'meta',attrs:{property:'og:url',content:url}},
       {tag:'meta',attrs:{property:'og:image',content:image}},
       {tag:'meta',attrs:{property:'og:image:alt',content:'Potret pixel art M. Dhafir Hawari'}},
       {tag:'meta',attrs:{property:'og:image:width',content:'1254'}},
       {tag:'meta',attrs:{property:'og:image:height',content:'1254'}},
       {tag:'meta',attrs:{name:'twitter:image',content:image}}
     )
     // Keep the charset and viewport declarations at the start of the head.
     for(const tag of tags)tag.injectTo='head'
     return tags
   },
   generateBundle(){
     const sitemap=url?'Sitemap: '+url+'sitemap.xml\n':''
     this.emitFile({type:'asset',fileName:'robots.txt',source:'User-agent: *\nAllow: /\n'+sitemap})
     if(!url)return
     this.emitFile({type:'asset',fileName:'sitemap.xml',source:[
       '<?xml version="1.0" encoding="UTF-8"?>',
       '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
       '  <url><loc>'+url.replace(/&/g,'&amp;')+'</loc></url>',
       '</urlset>',''
     ].join('\n')})
   }
 }
}
