(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CreativeNaming=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
const catalog=[
  {
    "name": "Instagram Feed",
    "group": "Social Media",
    "category": "SM",
    "platform": "IG",
    "sizes": [
      "1080x1440px",
      "1080x1350px",
      "1080x1080px"
    ]
  },
  {
    "name": "Instagram Carousel",
    "group": "Social Media",
    "category": "SM",
    "platform": "IG",
    "sizes": [
      "1080x1440px",
      "1080x1350px",
      "1080x1080px"
    ]
  },
  {
    "name": "Instagram Story",
    "group": "Social Media",
    "category": "SM",
    "platform": "IG",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Instagram Reels",
    "group": "Social Media",
    "category": "SM",
    "platform": "IG",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Instagram Reels Cover",
    "group": "Social Media",
    "category": "SM",
    "platform": "IG",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Facebook Feed",
    "group": "Social Media",
    "category": "SM",
    "platform": "FB",
    "sizes": [
      "1080x1080px",
      "1080x1350px",
      "1200x630px"
    ]
  },
  {
    "name": "Facebook Story",
    "group": "Social Media",
    "category": "SM",
    "platform": "FB",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Facebook Reels",
    "group": "Social Media",
    "category": "SM",
    "platform": "FB",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "TikTok Video",
    "group": "Social Media",
    "category": "SM",
    "platform": "TT",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "TikTok Photo Carousel",
    "group": "Social Media",
    "category": "SM",
    "platform": "TT",
    "sizes": [
      "1080x1920px",
      "1080x1440px"
    ]
  },
  {
    "name": "YouTube Thumbnail",
    "group": "Social Media",
    "category": "SM",
    "platform": "YT",
    "sizes": [
      "1280x720px",
      "1920x1080px"
    ]
  },
  {
    "name": "YouTube Shorts",
    "group": "Social Media",
    "category": "SM",
    "platform": "YT",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "YouTube Video",
    "group": "Social Media",
    "category": "SM",
    "platform": "YT",
    "sizes": [
      "1920x1080px",
      "3840x2160px"
    ]
  },
  {
    "name": "LinkedIn Post",
    "group": "Social Media",
    "category": "SM",
    "platform": "LI",
    "sizes": [
      "1200x627px",
      "1080x1080px",
      "1080x1350px"
    ]
  },
  {
    "name": "X Post",
    "group": "Social Media",
    "category": "SM",
    "platform": "X",
    "sizes": [
      "1600x900px",
      "1080x1080px"
    ]
  },
  {
    "name": "Instagram Feed Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "IG",
    "sizes": [
      "1080x1350px",
      "1080x1080px"
    ]
  },
  {
    "name": "Instagram Carousel Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "IG",
    "sizes": [
      "1080x1080px"
    ]
  },
  {
    "name": "Instagram Story Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "IG",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Instagram Reels Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "IG",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Facebook Feed Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "FB",
    "sizes": [
      "1080x1080px",
      "1080x1350px",
      "1200x628px"
    ]
  },
  {
    "name": "Facebook Story Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "FB",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "Meta Multi-placement Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "META",
    "sizes": [
      "1080x1080px",
      "1080x1350px",
      "1080x1920px"
    ]
  },
  {
    "name": "TikTok In-Feed Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "TT",
    "sizes": [
      "1080x1920px"
    ]
  },
  {
    "name": "YouTube Video Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "YT",
    "sizes": [
      "1920x1080px",
      "1080x1920px",
      "1080x1080px"
    ]
  },
  {
    "name": "Google Display Rectangle",
    "group": "Ads",
    "category": "ADS",
    "platform": "GDN",
    "sizes": [
      "300x250px",
      "336x280px"
    ]
  },
  {
    "name": "Google Display Horizontal",
    "group": "Ads",
    "category": "ADS",
    "platform": "GDN",
    "sizes": [
      "728x90px",
      "970x250px",
      "970x90px"
    ]
  },
  {
    "name": "Google Display Vertical",
    "group": "Ads",
    "category": "ADS",
    "platform": "GDN",
    "sizes": [
      "300x600px",
      "160x600px"
    ]
  },
  {
    "name": "Google Display Mobile",
    "group": "Ads",
    "category": "ADS",
    "platform": "GDN",
    "sizes": [
      "320x50px",
      "320x100px"
    ]
  },
  {
    "name": "Google Performance Max Image",
    "group": "Ads",
    "category": "ADS",
    "platform": "PMAX",
    "sizes": [
      "1200x628px",
      "1200x1200px",
      "960x1200px"
    ]
  },
  {
    "name": "LinkedIn Single Image Ads",
    "group": "Ads",
    "category": "ADS",
    "platform": "LI",
    "sizes": [
      "1200x627px",
      "1080x1080px"
    ]
  },
  {
    "name": "Home Banner",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "HOME",
    "sizes": [
      "800x400px",
      "1200x600px"
    ]
  },
  {
    "name": "Promo Center Banner",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "PROMO",
    "sizes": [
      "800x400px",
      "1200x600px"
    ]
  },
  {
    "name": "Promo Card",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "CARD",
    "sizes": [
      "600x400px",
      "900x600px"
    ]
  },
  {
    "name": "Popup Banner",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "POPUP",
    "sizes": [
      "900x1200px",
      "1080x1080px"
    ]
  },
  {
    "name": "Full Screen Promo",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "FULL",
    "sizes": [
      "1080x1920px",
      "1080x2340px"
    ]
  },
  {
    "name": "Inbox Banner",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "INBOX",
    "sizes": [
      "800x400px",
      "1200x600px"
    ]
  },
  {
    "name": "Announcement Strip",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "STRIP",
    "sizes": [
      "1080x180px",
      "720x120px"
    ]
  },
  {
    "name": "Onboarding Illustration",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "ONBOARD",
    "sizes": [
      "1080x1080px",
      "720x720px"
    ]
  },
  {
    "name": "Splash Artwork",
    "group": "In-App Banner",
    "category": "APP",
    "platform": "SPLASH",
    "sizes": [
      "1080x1920px",
      "1080x2400px"
    ]
  },
  {
    "name": "Hero Desktop",
    "group": "Landing Page",
    "category": "LP",
    "platform": "HERO-D",
    "sizes": [
      "1920x800px",
      "1920x900px",
      "1440x600px"
    ]
  },
  {
    "name": "Hero Tablet",
    "group": "Landing Page",
    "category": "LP",
    "platform": "HERO-T",
    "sizes": [
      "1536x1024px",
      "1024x768px"
    ]
  },
  {
    "name": "Hero Mobile",
    "group": "Landing Page",
    "category": "LP",
    "platform": "HERO-M",
    "sizes": [
      "780x960px",
      "750x900px",
      "1080x1350px"
    ]
  },
  {
    "name": "Section Banner Desktop",
    "group": "Landing Page",
    "category": "LP",
    "platform": "BODY-D",
    "sizes": [
      "1440x480px",
      "1200x400px"
    ]
  },
  {
    "name": "Section Banner Mobile",
    "group": "Landing Page",
    "category": "LP",
    "platform": "BODY-M",
    "sizes": [
      "780x520px",
      "750x500px"
    ]
  },
  {
    "name": "CTA Banner Desktop",
    "group": "Landing Page",
    "category": "LP",
    "platform": "CTA-D",
    "sizes": [
      "1440x320px",
      "1200x300px"
    ]
  },
  {
    "name": "CTA Banner Mobile",
    "group": "Landing Page",
    "category": "LP",
    "platform": "CTA-M",
    "sizes": [
      "780x400px",
      "750x400px"
    ]
  },
  {
    "name": "Feature Card",
    "group": "Landing Page",
    "category": "LP",
    "platform": "CARD",
    "sizes": [
      "800x600px",
      "600x600px"
    ]
  },
  {
    "name": "Background Desktop",
    "group": "Landing Page",
    "category": "LP",
    "platform": "BG-D",
    "sizes": [
      "1920x1080px",
      "1920x1200px"
    ]
  },
  {
    "name": "Background Mobile",
    "group": "Landing Page",
    "category": "LP",
    "platform": "BG-M",
    "sizes": [
      "1080x1920px",
      "780x1688px"
    ]
  },
  {
    "name": "Social Share Preview",
    "group": "Landing Page",
    "category": "LP",
    "platform": "OG",
    "sizes": [
      "1200x630px"
    ]
  },
  {
    "name": "Full Page Desktop",
    "group": "Landing Page",
    "category": "LP",
    "platform": "DESIGN-D",
    "sizes": [
      "1440x3200px",
      "1920x4000px"
    ]
  },
  {
    "name": "Full Page Mobile",
    "group": "Landing Page",
    "category": "LP",
    "platform": "DESIGN-M",
    "sizes": [
      "390x4800px",
      "375x4600px"
    ]
  }
];
function templates(){return catalog.map(function(row){const slug=row.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),aliases=[row.name.toLowerCase(),row.name.toLowerCase().replace(/instagram/g,'ig').replace(/facebook/g,'fb').replace(/youtube/g,'yt')];if(row.name==='TikTok Video')aliases.push('tiktok','tik tok');if(row.name==='YouTube Thumbnail')aliases.push('thumbnail','yt thumbnail');return {id:'creative-'+slug,catalogKey:slug,catalog:'creative-v1',group:row.group,name:row.name,active:true,aliases,separator:'_',wordSeparator:'space',maxLength:240,rules:{terms:aliases,platform:row.platform},fields:[{id:'date',label:'Tanggal',type:'date',required:true},{id:'category',label:'Kategori',type:'fixed',value:row.category,editable:false,required:true},{id:'platform',label:'Platform / slot',type:'select',options:[{id:row.platform,code:row.platform,label:row.platform,active:true}],default:row.platform,editable:false,required:true},{id:'size',label:'Ukuran',type:'dimensions',options:row.sizes.map(s=>({id:s,code:s,label:s,active:true})),default:row.sizes[0],allowCustom:true,required:true},{id:'title',label:'Nama project',type:'title',required:true},{id:'variant',label:'Pembeda (opsional)',type:'variant'}]};});}
return {catalog,templates};
});
