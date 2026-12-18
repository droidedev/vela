// A shared, integer-grid illustration system for VELA's home panorama and framed marks.
// No image inputs. The colour pairs are taken from the popup's tools/landscape.cjs.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const folder = path.join(__dirname, 'dist', 'assets');
const rnd = Math.round;
const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a,b,f) => {
  let v = 0;
  for (const n of [16,8,0]) v |= rnd(((a>>n)&255)*(1-clamp(f)) + ((b>>n)&255)*clamp(f))<<n;
  return v;
};
const pair = {
  top:'98cbff 121b4c', sky:'b4ddff 2d4189', air:'d1edff 535bb1', mist:'fff6d8 fe9d9a',
  sun:'fffecc fff4c9', halo:'fff6d8 b990bd', cloud:'ffffff 8c81cd', milk:'e7f4ff 5d61aa',
  haze:'b4dbff 414f93', bird:'396c98 181f50', snow:'f3faff ffb8b5', ice:'b5d7ee b990bd',
  distant:'8ab7ea 7568ac', peak:'649cd9 55529b', cliff:'5499c2 484686', slope:'417ba7 3c3b79',
  water:'55bcec 505db0', pale:'90d9f9 8184c7', glint:'eefdf5 f8a69e', blue:'3399d3 394a97',
  far:'4ba490 2e3b71', leaf:'7cbe75 5754a2', pine:'2b887c 333479', dark:'115969 1d295c',
  deep:'103951 0a1333', shade:'0f444c 111d40', hill:'5ca865 474794', grass:'95cc67 8c81cd',
  sail:'ffffff fff4cf', flag:'f67347 ff9568', hull:'103951 0b1635',
};
function canvas(w,h,night) {
  const c = Object.fromEntries(Object.entries(pair).map(([k,hex])=>[k,parseInt(hex.split(' ')[+night],16)]));
  const grid = new Int32Array(w*h).fill(-1);
  let seed = 9246;
  const noise = n => ((seed = (Math.imul(seed,1664525) + 1013904223)>>>0) / 4294967296*n)|0;
  const dot = (x,y,color) => {
    if (x>=0 && x<w && y>=0 && y<h) grid[y*w+x]=color;
  };
  const run = (x,y,len,color) => {
    if (y>=0 && y<h && x<w && x+len>0) grid.fill(color,y*w+Math.max(0,x),y*w+Math.min(x+len,w));
  };
  function sky(level,x0,y0,r,detail,haloX=x0) {
    for(let y=0;y<level;y++) {
      const t=rnd(y/level*detail)/detail;
      const pale = night ? .84 : .70;
      let skyColor = t < .44 ? mix(c.top,c.sky,t/.44) : t < pale ? mix(c.sky,c.air,(t-.44)/(pale-.44)) : mix(c.air,c.mist,(t-pale)/(1-pale));
      run(0,y,w,skyColor);
      if (detail>=10) {
        for(let x=Math.max(0,haloX-r*3);x<=Math.min(w-1,haloX+r*3);x++) {
          const g=clamp(1-Math.hypot(x-haloX,y-y0)/(3*r));
          dot(x,y,mix(skyColor,c.halo,rnd(g*g*detail)/detail*(night?.4:.76)));
        }
      }
    }
    if (night) {
      for(let i=0;i<Math.max(5,w*level/109);i++) {
        const x=noise(w),y=noise(level*.75);
        if(Math.hypot(x-x0,y-y0)<1.5*r)continue;
        if(w>100){
          // Reserve the header and the actual copy area for both orientations.
          if(y>h*.019 && y<h*.116)continue;
          if(y>h*.018 && (w<h ? y<h*.55 && x>w*.044 && x<w*.95 : x<w*.63))continue;
        }
        const bright=noise(5)===0;
        dot(x,y,bright?c.sun:c.ice);
        if(w>60&&bright&&!noise(7)) {
          run(x-1,y,3,c.ice);dot(x,y-1,c.ice);dot(x,y+1,c.ice);dot(x,y,c.sun);
        }
      }
    }
    // The full panorama puts this disc in a square layer to keep it round on all screens.
    if(w>100)return;
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      if(x*x+y*y>r*r+r*.4) continue;
      if(night && Math.hypot(x-Math.ceil(r*.53),y+r*.32)<r*.93)continue;
      dot(x0+x,y0+y,c.sun);
    }
  }
  function bird(x,y,size=1) {
    run(x-1,y,2,c.bird);
    for(let i=1;i<=size;i++) {
      const v=size===1?1:2;
      run(x-1-v*i,y-i,v,c.bird);run(x+1+v*(i-1),y-i,v,c.bird);
    }
  }
  // Polygon profiles with crisp, offset ridges.
  function profile(points,amp=0) {
    const top=[];
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x++) {
        const step=x-x0;
        const z=amp ? noise(amp+1)+rnd(Math.sin(x*.45+1)*amp*.55) : 0;
        top[x]=rnd(y0+(y1-y0)*step/(x1-x0))+z;
      }
    }
    return top;
  }
  function ridge(points,light,base,bottom,depth,amp=0) {
    const top = profile(points,amp);
    for(let x=points[0][0];x<points.at(-1)[0];x++){
      const lip=top[x];
      const face=top[Math.max(points[0][0],x-2)]>top[Math.min(points.at(-1)[0]-1,x+2)];
      const size=face?depth+noise(depth*.72):depth>2?noise(2):0;
      for(let y=lip;y<=bottom;y++){
        dot(x,y,y<lip+size?light:base);
      }
    }
    return top;
  }
  function fir(x,y,height,lit,shade){
    for(let j=0;j<height;j++) {
      const spread=Math.floor((j+.8)*.21*(height<=9?1:.70+.40*(j%4)/3));
      run(x-spread,y-height+j+1,spread*2+1,shade);
      if(spread>0 && noise(5))run(x-spread,y-height+j+1,1+noise(spread),lit);
    }
  }
  function svg() {
    const grouped = new Map();
    for(let y=0;y<h;y++)for(let x=0;x<w;) {
      const start = x, val = grid[y*w+x++];
      while(x<w && grid[y*w+x]===val)x++;
      if(val<0)continue;
      grouped.set(val,(grouped.get(val)||'')+'M'+start+' '+y+'h'+(x-start)+'v1H'+start+'Z');
    }
    const parts=[...grouped].map(([color,d])=>'<path fill="#'+color.toString(16).padStart(6,'0')+'" d="'+d+'"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges">\n'+parts.join('\n')+'\n</svg>\n';
  }
  function png(size=w) {
    const data=Buffer.alloc(w*h*4);
    grid.forEach((v,i)=>{if(v>=0){data.writeUIntBE(v,i*4,3);data[i*4+3]=255}});
    return sharp(data,{raw:{width:w,height:h,channels:4}})
      .resize(size,rnd(size*h/w),{kernel:'nearest',fit:'fill'}).png({compressionLevel:9});
  }
  return {c,dot,run,sky,bird,ridge,fir,profile,noise,svg,png};
}

// Each frame is composed on its own pixel grid, including a hand-set horizon and pennant.
const marks = [
  ['01-essencia',16], // Hand-placed below, down to the corner pixels.
  ['02-brisa',24,15,12,6,3,18,8,11,20, [5,3,2,1,1]],
  ['03-reflexo',32,19,18,7,4,25,10,14,26, [6,4,3,2,1,1]],
  ['04-horizonte',48,26,26,11,6,38,13,19,37, [9,6,5,4,3,2,1,1,1]],
  ['05-panorama',64,41,38,15,7,51,19,32,53, [12,9,7,6,5,4,3,2,2,1,1,1]]
];
function logo(index,night) {
  const [,n,sea,sx,sy,r,peak,cap,mast,hull,border] = marks[index];
  const art=canvas(n,n,night);
  const {c,sky,dot,run,bird,ridge,fir,noise}=art;
  const u=t=>rnd(n*t);
  if (index===0) {
    // At 16 px each feature needs a deliberate silhouette.
    const row = {
      B:c.top, A:c.sky, E:c.air, S:c.sun, M:c.peak, N:c.snow, F:c.distant,
      L:c.water, W:c.pale, R:c.flag, X:c.sail, G:c.hill, T:c.pine, D:c.deep,
      H:c.hull
    };
    const pixels = [
      '...BBBBBBBBBB...',
      '.BBBBBBBBBBBBBB.',
      '.BBBBSSSBBBBBBB.',
      'AAAASSSSSAAAAAAA',
      'AAAASSSSSAAANAAA',
      'AAAASSSSSAFNNNAA',
      'EEEEESSSEFMMMMME',
      'EEEEEEEEFMMMMMMM',
      'GFEEFFEFMMMMMMMM',
      'GGGFFFFMMMMMTMTM',
      'TTTTTWWWRRWWTTTT',
      'DGGGLLLXLLLLWTTD',
      'DDTTLLXXLLLLLLTD',
      '.DGGLLHHHHWWWDD.',
      '.DDGGGLLLLLLLDD.',
      '...DDGGGLLDDD...'
    ];
    if(night) {
      pixels[1]='.BBBBBBBBBBBSBB.';
      pixels[2]='.BBBBSSBBBBBBBB.';
      pixels[3]='AAAASSAAAAAAAAAA';
      pixels[4]='AAAASSAAAAAANAAA';
      pixels[5]='AAAASSSAAAFNNNAA';
      pixels[6]='EEEEESSSEFMMMMME';
    }
    pixels.forEach((s,y)=>[...s].forEach((value,x)=>dot(x,y,row[value]??-1)));
    return art;
  }
  sky(sea,sx,sy,r,[3,5,9,12,19][index]);
  if(night && index===1){dot(4,6,c.ice);dot(17,2,c.sun)}
  if (index>0) {
    // Paper-white cumulus strips.
    const cloud = (x,y,w) => {
      run(x,y,w,c.cloud);run(x+2,y-1,w-4,c.milk);
      if(w>7) {run(x+3,y-2,w-7,c.cloud);run(x-2,y+2,4,c.milk)}
      if(w>12){run(x+4,y-3,4,c.cloud);run(x+6,y-4,2,c.cloud)}
    };
    cloud(n-u(.22),u(.19),u(.28));cloud(-2,u(.44),u(.28));
    if(index>=2)cloud(u(.26),sea-u(.14),u(.28));
    if(!night) {
      bird(u(.19),u(.28));
      if(index>=2)bird(u(.32),u(.2));
      if(index===4)bird(u(.40),u(.30));
    }
  }
  // The head of the valley is left of the snow peak, as on the popup.
  if(index>0)ridge([[0,sea-u(.13)],[u(.17),sea-u(.09)],[u(.28),sea-u(.17)],
      [u(.37),sea-u(.11)],[u(.45),sea-u(.15)],[u(.61),sea-u(.08)],[n,sea]],
    c.snow,c.ice,sea,index>2?2:1);
  ridge([[0,sea-1],[u(.22),sea-u(.05)],[u(.32),sea],[u(.5),sea-u(.10)],
      [peak-u(.13),cap+u(.13)],[peak,cap],[peak+u(.12),cap+u(.12)],[n,cap+u(.07)]],
    c.distant,c.peak,sea,Math.max(1,index),index===4?1:0);
  for(let i=0;i<Math.max(2,u(.104));i++){
    run(peak-i,cap+i,Math.max(1,u(.073)-Math.floor(i*.55)),c.snow);
    if(i>0&&i<u(.073))dot(peak+i,cap+i,c.ice);
    if(index>2&&i>1&&i<u(.09))run(peak+u(.16)-i,cap+i+2,2,c.snow);
  }
  if(index>=1)ridge([[0,sea-u(.085)],[u(.35),sea],[u(.64),sea-u(.05)],[u(.77),sea-u(.13)],[u(.83),sea-u(.12)],[n,sea-u(.21)]],
    c.cliff,c.slope,sea,index===4?2:1);
  for(let y=sea;y<n;y++){
    run(0,y,n,y===sea||index>2&&y<=sea+2?c.pale:c.water);
    if(index>0) {
      for(let j=0;j<n/13;j++)run(noise(n),y,1+noise(u(.15)),noise(3)?c.pale:c.blue);
      if(index>=2&&y%2===0)run(sx-noise(2),y,1+noise(u(.1)),c.glint);
    }
  }
  const bank=(left,edge,start,base,shade,light,trees)=>{
    const end=u(edge);
    for(let i=0;i<end;i++){
      const x=left?i:n-1-i, y=base-rnd(start*Math.pow(1-i/end,.84));
      const lip=base-rnd((end-i)*.075);
      for(let j=y;j<=lip;j++)dot(x,j,j===y?light:shade);
      if(trees&&i>1&&i<end-2&&noise(3))fir(x,y+1,1+noise(trees),light,shade);
    }
  };
  if(index>0){
    bank(true,.42,u(.105),sea+u(.05),c.far,c.leaf,index);
    bank(false,.26,u(.15),sea+u(.03),c.far,c.leaf,index);
  }
  bank(false,index===3?.22:.18,u(.21),sea+u(.14),c.pine,c.far,Math.max(0,index-1));
  bank(true,index===3?.26:.34,u(.135),sea+u(.17),c.pine,c.hill,index);
  // A few strokes, just enough for the sail to register at toolbar sizes.
  const sh=[2,3,4,5,7][index], bw=[3,5,6,6,8][index];
  for(let j=0;j<sh;j++){
    const span=rnd(j*.6);
    run(mast-span,hull-sh+j,1+span,c.sail);
    if(j>1)run(mast+1,hull-sh+j,Math.ceil((j-1)*.43),c.flag);
  }
  run(mast,hull-sh-1,Math.ceil(sh*.35),c.flag);
  run(mast-Math.floor(bw/2),hull,bw,c.hull);
  if(index===4)run(mast-3,hull+1,6,c.hull);
  if(index>=1)run(mast-1,hull+(index===4?2:1),Math.ceil(bw*.65),c.pale);
  if(index>=2)run(mast-3,hull+3,4,c.blue);
  const shore=(right,reach,rise,base,top)=>{
    for(let i=0;i<u(reach);i++){
      const x=right?n-1-i:i;
      const y=n-1-rnd((1-i/u(reach))*u(rise))+(index===4?noise(2):0);
      for(let j=y;j<n;j++)dot(x,j,j===y?top:base);
    }
  };
  shore(false,.52,index===3?.13:.21,c.hill,c.grass);
  shore(true,.34,.20,c.dark,c.pine);
  if(index>=1){
    for(const [x,ht] of [[.98,.52],[.925,.38],[.855,.29],[.80,.15],[.015,.35],[.084,.24],[.14,.15]]) {
      const col=Math.min(n-1,u(x));
      fir(col,n-2,rnd(n*ht*(index===3?.78:1)),c.pine,c.shade);
    }
    if(index>=2){
      for(const [x,ht] of [[.952,.44],[.89,.29],[.047,.25]])fir(u(x),n-1,u(ht),c.dark,c.deep);
    }
  }
  shore(false,.265,.145,c.deep,c.dark);
  shore(true,.335,.16,c.deep,c.dark);
  for (const [i,margin] of border.entries()){
    for(const y of [i,n-i-1]){
      run(0,y,margin,-1);run(n-margin,y,margin,-1);
    }
  }
  return art;
}
async function renderLogos(dir) {
  if (!dir) return;
  const lockups=path.join(dir,'assinaturas');
  fs.mkdirSync(lockups,{recursive:true});
  for (const night of [false,true])for(const [i,[name,n]] of marks.entries()) {
    const mark=logo(i,night);
    const out=path.join(dir,name+(night?'-noite':''));
    fs.writeFileSync(out+'.svg',mark.svg());
    await mark.png(960).toFile(out+'.png');
    const signature=path.join(lockups,name+(night?'-noite':''));
    const word=fs.readFileSync(path.join(folder,'wordmark.svg'),'utf8')
      .replace('<svg ','<svg x="232" y="32" width="496" height="128" ')
      .replace('#103951',night?'#f7fafc':'#103951');
    const framed=mark.svg().replace('width="'+n+'" height="'+n+'"','width="192" height="192"');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="728" height="192" viewBox="0 0 728 192">\n'
      +framed+word+'</svg>\n';
    fs.writeFileSync(signature+'.svg',svg);
    await sharp(Buffer.from(svg),{density:144}).png().toFile(signature+'.png');
  }
}
// Wide layouts leave a clear patch of sky on the left for the copy, as in Modo Foco.
// Portrait layouts put the copy higher and compress the ridges into the lower third.
function panorama(w,h,mode,night) {
  const phone=mode==='phone', tablet=mode==='tablet', stacked=phone||tablet;
  const art=canvas(w,h,night);
  const {c,sky,dot,run,bird,ridge,fir,profile,noise}=art;
  const X=f=>rnd(w*f), Y=f=>rnd(h*f);
  const level=Y(phone?.785:tablet?.76:.70);
  const sx=X(stacked?.695:.715), sy=Y(stacked?.618:.293);
  const sr=phone?10:tablet?13:16;
  const boat=X(stacked?.54:.598);
  // Move only the glow with the CSS disc. Keep the star pattern and lake reflections intact.
  sky(level,sx,sy,sr,64,stacked?sx:X(.81));

  function cloud(start,base,span,height) {
    const x=X(start), y=Y(base), len=X(span);
    const top=profile([[0,1],[rnd(len*.12),3],[rnd(len*.20),1],[rnd(len*.32),height*.62],
      [rnd(len*.41),height*.52],[rnd(len*.54),height],[rnd(len*.63),height*.98],
      [rnd(len*.76),height*.34],[rnd(len*.86),height*.43],[len,0]],height<6?0:1);
    for(let i=0;i<len;i++){
      const tall=top[i];
      for(let j=1;j<=tall;j++) {
        const shade=j>=tall-1?c.cloud:j<=2&&tall>4?c.haze:c.milk;
        dot(x+i,y-j,shade);
      }
    }
    run(x-4,y,len+7,c.milk);
    run(x-9,y+2,8,c.cloud);
    run(x+len-3,y-2,10,c.cloud);
    run(x+len+9,y-2,3,c.cloud);
  }
  if(stacked){
    cloud(-.08,.56,.27,7);cloud(.81,.573,.27,8);
    cloud(.19,.686,.35,6);cloud(.5,.67,.23,5);
    if(!night){bird(X(.25),Y(.625));bird(X(.325),Y(.59));bird(X(.4),Y(.632))}
  } else {
    cloud(.836,.254,.215,17);cloud(.969,.32,.13,5);
    cloud(.621,.418,.16,8);cloud(.53,.545,.18,8);
    cloud(-.113,.635,.21,7);cloud(.266,.648,.176,4);
    if(!night){bird(X(.557),Y(.281));bird(X(.597),Y(.245),2);bird(X(.639),Y(.31))}
  }
  // Three planes of blue mountains, with one dominant snowy summit on the right.
  const unit=stacked?(phone?.34:.53):1;
  const translate=points=>points.map(([x,offset])=>[X(x),level-rnd(offset*unit)]);
  ridge(translate([[0,6],[.179,3],[.29,11],[.37,7],[.435,16],[.492,9],[.537,24],
    [.593,46],[.63,36],[.66,42],[.73,28],[.787,41],[.896,23],[.96,50],[1,38]]),
    c.snow,c.ice,level,stacked?2:5,1);
  const peaks=translate([[0,4],[.078,9],[.16,4],[.25,8],[.368,4],[.408,10],[.455,8],
      [.525,18],[.572,12],[.644,29],[.685,25],[.738,45],[.755,43],[.774,56],
      [.805,69],[.837,58],[.849,61],[.901,44],[.946,54],[1,46]]);
  const high = ridge(peaks,c.distant,c.peak,level,stacked?3:8,1);
  for(const [center,extent] of [[.805,.048],[.847,.018],[.536,.014],[.741,.016]]) {
    const xx=X(center), reach=X(extent);
    for(let i=-reach;i<reach;i++){
      const depth=rnd((1-Math.abs(i/reach))*(center===.805?10:4)*unit);
      const x=xx+i,top=high[x];
      for(let j=0;j<depth+noise(3);j++){
        const side=i>0?1:-1;
        const col=x+side*rnd(j*.48);
        if(top+j>=high[col])dot(col,top+j,i<=0||j<2?c.snow:c.ice);
      }
      if(i<0&& !noise(4))run(x,top+depth+2,1+noise(3),c.ice);
    }
  }
  ridge(translate([[0,3],[.1,2],[.24,4],[.316,1],[.40,6],[.467,10],[.548,5],[.61,12],
      [.676,7],[.731,21],[.794,28],[.835,24],[.886,38],[.946,49],[1,62]]),
    c.cliff,c.slope,level,stacked?2:4,1);
  // Long bands of quiet water with a single trail of reflected light.
  for(let y=level;y<h;y++) {
    const t=(y-level)/(h-level);
    run(0,y,w,mix(c.pale,c.water,rnd(Math.min(1,t*2)*6)/6));
    for(let i=0;i<w/23;i++){
      const x=noise(w);
      run(x,y,noise(13)+1,noise(3)?c.pale:mix(c.water,c.blue,.47));
    }
    if(noise(5)) {
      const dx=noise(6+rnd(9*t))-noise(6+rnd(9*t));
      run(sx+dx-4,y,2+noise(10),noise(3)?c.glint:c.pale);
      if(!noise(3))run(sx-dx+7,y,2+noise(7),c.milk);
    }
    if(y>Y(.86)&&!noise(2))run(boat+noise(21)-14,y,3+noise(10),c.pale);
  }
  // The headlands have individual contours above the water and broken horizontal edges below.
  const shore=(right,reach,rise,position,light,base,maxTree) => {
    const end=X(reach), bottom=level+rnd(position*(h-level));
    const start=rnd(rise*(stacked?.60:1));
    for(let i=0;i<end;i++){
      const u=i/end, x=right?w-1-i:i;
      const cy=bottom-rnd(start*Math.pow(1-u,.82)+Math.sin(i*.115)*1.8*(1-u))+noise(2);
      const y=bottom-rnd(3*(1-u))+noise(2);
      for(let j=cy;j<=y;j++)dot(x,j,j<cy+2?light:base);
      if(noise(4))fir(x,cy+1,1+noise(2+maxTree*(1-u)),light,base);
      if(!noise(3))run(x,y+1,1+noise(4),c.pale);
      if(!noise(3))run(x,y+2,noise(4),c.water);
    }
  };
  shore(false,.516,16,.09,c.leaf,c.far,4);
  shore(true,.255,32,.065,c.leaf,c.far,5);
  shore(false,.418,18,.305,c.far,c.pine,9);
  shore(true,.215,45,.29,c.far,c.pine,11);
  shore(false,.375,18,.5,c.leaf,c.hill,5);
  shore(true,.17,35,.5,c.pine,c.shade,8);
  // Sunlit near bank. Big foreground silhouettes enclose the lake like a frame.
  for(const right of [false,true]) {
    const X0=i=>right?w-i-1:i;
    const reach=right?.294:.435;
    const max=X(reach);
    const lip=i=>h-rnd((h-level)*(right?.83:.64)*(1-i/max)**1.17);
    for(let i=0;i<max;i++){
      const y=lip(i)+noise(3);
      for(let j=y;j<h;j++){
        const k=j-y;
        const color=right?k<2?c.leaf:k<7?c.pine:k<14?c.shade:c.deep:
          k<1?c.grass:k<3?c.leaf:k<8?c.hill:k<14?c.pine:k<18?c.dark:c.deep;
        dot(X0(i),j,color);
      }
      if(!noise(4))run(X0(i),y+noise(6),noise(4)+1,right?c.far:c.leaf);
    }
    for(let i=0;i<max*(right?.71:.48);i++) {
      if(!noise(2))continue;
      const ht=rnd((.68-i/max)*(.36+noise(8)*.1)*(right?54:30)*(stacked?.7:1));
      fir(X0(i),lip(i)+4,ht,c.far,c.dark);
    }
    for (const [pos,ht] of (right?[[.01,.44],[.036,.32],[.062,.39],[.094,.25],[.12,.29],[.148,.18],[.18,.13],[.207,.11]] :
      [[.005,.27],[.032,.24],[.066,.18],[.093,.16],[.125,.11],[.156,.09]])){
      const i=X(pos);
      fir(X0(i),Math.min(h-1,lip(i)+13),Y(ht)*(stacked?.55:1)|0,c.pine,c.shade);
    }
    for(const [pos,ht] of (right?[[.012,.56],[.046,.34],[.083,.41],[.115,.26],[.166,.16],[.225,.097]]:
      [[.002,.316],[.04,.18],[.083,.20],[.12,.135],[.165,.09]])){
      fir(X0(X(pos)),h-1,rnd(Y(ht)*(stacked?.54:1)),c.dark,c.deep);
    }
    for(let i=0;i<max;i++) {
      const y=h-rnd((1-i/max)**3*(right?22:14));
      run(X0(i),y,1+noise(2),c.dark);
      for(let k=y+1;k<h;k++)dot(X0(i),k,c.deep);
      if(!noise(5))run(X0(i),y+noise(6),2+noise(2),c.dark);
    }
  }
  return art;
}

function sailboat(){
  const art=canvas(14,15,false);
  const {run,c}=art;
  run(7,0,4,c.flag);run(7,1,2,c.flag);
  for(let i=0;i<10;i++){
    const span=rnd(i*.6);
    run(7-span,i+2,span+1,c.sail);
    if(i>2)run(9,i+2,1+Math.floor((i-3)*.52),c.flag);
  }
  run(0,12,14,c.hull);run(1,13,12,c.hull);run(3,14,8,c.hull);
  return art;
}
function disc(night) {
  const size=33,r=16;
  const art=canvas(size,size,night);
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
    if(x*x+y*y>r*r+r*.4)continue;
    if(night && Math.hypot(x-9,y+5)<r*.93)continue;
    art.dot(x+r,y+r,art.c.sun);
  }
  return art;
}
async function build(){
  for(const night of [true,false]){
    const name=night?'focus-moon.svg':'focus-sun.svg';
    fs.writeFileSync(path.join(folder,name),disc(night).svg());
  }
  await renderLogos(process.argv[2]);
  await sailboat().png().toFile(path.join(folder,'focus-boat.png'));
  for (const [name,w,h] of [['lake',352,216],['wide',512,216],['tablet',242,260],['phone',120,240]]){
    for(const night of [false,true]){
      await panorama(w,h,name,night).png().toFile(path.join(folder,'focus-'+name+(night?'-night':'')+'.png'));
    }
  }
}
build().catch(error=>{console.error(error);process.exitCode=1});
