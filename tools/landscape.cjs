// Four 182 × 58 strips in one PNG per period. All positions are whole art pixels.
// The popup scales each pixel to a 2 × 2 square and moves the layers independently.
const sharp = require('sharp');
const path = require('node:path');
const fs = require('node:fs');
const directory = path.resolve(__dirname, '../extension/assets/scenes');
fs.mkdirSync(directory, { recursive: true });

// Each palette follows the same order: sky + disc + clouds, ridges,
// trees + lake, foreground + sail. The silhouettes stay fixed as the light moves.
const scenes = {
  dawn: {
    sun: [117, 24, 8],
    palette: [
      'a7a5ed','ffd1be','ffe5a7','fffad1','fff0c8','ffc6b2','e6aac0',
      'e6a3b2','fff0ce','bf95bf','9984b4','8182af','6a6fa1','634d88',
      '827bac','f4ada0','50638b','364776','253358','838fce','bcb6df',
      'ffe7b0','354e73','bc7b9a','ffbc95','fff6e2','ff8055'
    ]
  },
  morning: {
    sun: [127, 14, 7],
    palette: [
      '98cbff','d1edff','fff6d8','fffecc','ffffff','e7f4ff','b4dbff',
      'b5d7ee','f3faff','8ab7ea','649cd9','5499c2','417ba7','396c98',
      '4ba490','7cbe75','2b887c','115969','103951','55bcec','90d9f9',
      'eefdf5','0f444c','5ca865','95cc67','ffffff','f67347'
    ]
  },
  noon: {
    sun: [132, 9, 7],
    palette: [
      '51b9fa','a7efff','fffacb','ffffdf','ffffff','e3fbff','9dd9fc',
      '88d7e8','f8ffff','6bbbd6','4190bd','278fa4','1c7194','22608a',
      '3bac7c','a6dc62','1a8268','0e645d','073953','15b5d3','6ee7e6',
      'e4ffff','0b514d','71b53e','d5e75a','ffffff','ff6234'
    ]
  },
  afternoon: {
    sun: [134, 16, 8],
    palette: [
      '8fc6e5','ffdf92','ffad64','ffffce','fffbd4','ffda8b','f2af79',
      'f9b17c','ffefb5','ca938a','977e93','768093','586c84','6c526a',
      '728956','f1bd4d','3d7360','26556a','153855','55a5b7','9dc6bf',
      'fff1a7','204e54','d58c40','ffe074','fffbe1','f44f27'
    ]
  },
  sunset: {
    sun: [125, 24, 8],
    palette: [
      '493982','91468a','ff955c','ffef9f','ffbea1','ff887a','cc6285',
      'd26383','ffb277','b25683','874e86','72457d','553e76','412f6e',
      '754379','ec7671','47386a','382953','211e46','87518c','d87995',
      'ffbd7c','2c2a57','b95073','ff9350','ffebbe','ff8343'
    ]
  },
  night: {
    sun: [127, 14, 7],
    palette: [
      '151c4e','535bb1','fe9d9a','fff4c9','8c81cd','5d61aa','414f93',
      'c980a2','b990bd','7568ac','55529b','484686','3c3b79','303572',
      '2e3b71','333479','1d295c','111d40','0a1333','505db0','8184c7',
      'f8a69e','171f49','a89fe0','efadb8','f8eaca','ffe8ae'
    ]
  }
};

function paint(period, { sun, palette }) {
  const width = 182, height = 58;
  const data = Buffer.alloc(width * height * 4 * 4);
  const [sx,sy,radius] = sun;
  const night = period === 'night';
  const sunset = period === 'sunset';
  const colors = palette.map(hex => parseInt(hex,16));
  let strip = 0;
  let seed = 9246;
  function noise(n) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  const mix = (a,b,f) => {
    let c=0;
    for(const n of [0,8,16]) c|=Math.round(((a>>>n)&255)*(1-f) + ((b>>>n)&255)*f)<<n;
    return c;
  };
  function px(x,y,c) {
    if (x>=0 && x<width && y>=0 && y<height) {
      data.writeUInt32BE(c*256+255, ((strip*height+y)*width+x)*4);
    }
  }
  function line(x,y,w,c) {
    for(let i=0;i<w;i++) px(x+i,y,colors[c]);
  }
  function disk(x,y,r,c) {
    for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++) {
      if (i*i+j*j < r*r+.7*r) px(x+i,y+j,colors[c]);
    }
  }
  for(let y=0;y<height;y++) {
    const sky = y<26 ? mix(colors[0],colors[1],y/26) : mix(colors[1],colors[2],Math.min(1,(y-26)/14));
    for(let x=0;x<width;x++) {
      const distance = Math.hypot(x-sx,y-sy);
      const t=Math.max(0,1-distance/(sy>20 ? 38 : 27));
      // The sunset reaches across the horizon, leaving room for white type.
      const glow = sunset ? Math.max(0,1-Math.hypot((x-sx)*.8,y-sy)/25) : 0;
      const light = mix(sky,colors[2],glow);
      px(x,y,mix(light,colors[3],t*t*.6));
    }
  }
  if(night || sunset) {
    for (let n=0;n<(night ? 53 : 20);n++) {
      const x=noise(width), y=noise(night ? 21 : 11);
      if (x>95 || y<5) line(x,y,1,noise(3)===0?3:23);
    }
  }
  disk(sx,sy,radius,3);
  if(night) disk(sx+3,sy-2,radius-1,9);
  strip = 1;
  // Cloud bases and individual sunlit puffs.
  function cloud(x,y,length,h) {
    line(x-4,y,length+8,5);
    if (x>115 || x<0) line(x-10,y+2,9,4);
    for(let i=0;i<length;i++){
      const tall = Math.round(h*(.5-.5*Math.cos(i*2*Math.PI/length)) +
        Math.sin(i*15/length)*h*.21 + Math.cos(i*27/length)*h*.12);
      for(let j=1;j<=tall;j++) {
        const shade=j>tall-2 || j>h*.55 ? 4 : j<2 ? 6 : 5;
        line(x+i,y-j,1,shade);
      }
    }
    line(x+length,y-2,7,4);
    line(x+length+9,y-2,2,4);
  }
  cloud(151,12,31,period === 'noon' ? 6 : 9);
  if (sy>20) {
    cloud(113,28,17,3); cloud(136,19,24,4);
    line(111,26,10,4); line(129,22,12,4);
  } else {
    cloud(night ? 113 : 95,25,night ? 16 : 24,5); cloud(124,21,19,3);
  }
  cloud(-5,35,22,3); cloud(67,36,29,4);
  strip = 2;
  seed = 9246; // Keep ridges and trees independent of the number of stars.
  // Polygon ridges with a broken, shaded lee side.
  function ridge(points,light,shade,rough,detail) {
    const heights=[];
    for (let i=1;i<points.length;i++) {
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x++) {
        const h=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)) + noise(rough+1);
        heights[x]=h;
        for(let y=h;y<height;y++) {
          const lit = y1<y0 ? (y<h+detail+noise(4)) : (y===h && !noise(4));
          px(x,y,colors[lit ? light : shade]);
        }
      }
    }
    return heights;
  }
  ridge([[0,37],[44,39],[62,34],[73,35],[83,31],[90,33],[105,26],[111,29],
    [117,26],[126,32],[137,23],[150,31],[182,17]],8,7,1,1);
  ridge([[0,38],[42,40],[59,36],[72,39],[94,32],[105,35],[116,31],[123,30],
    [129,25],[134,26],[144,16],[149,20],[151,19],[161,27],[171,22],[182,27]],9,10,1,4);
  for(let i=0;i<8;i++){
    line(144-i,17+i,Math.max(1,2+noise(4)-Math.round(i/2)),8);
    if(i<5) line(144+i,17+i,1,7);
    if(i<4) line(151-i,20+i,2,8);
  }
  ridge([[0,36],[12,38],[19,37],[30,40],[50,41],[70,38],[77,39],[88,36],
    [105,38],[123,35],[138,30],[153,32],[176,21],[182,24]],11,12,1,2);
  // Lake and reflection of the sun.
  for(let y=40;y<height;y++){
    for(let x=0;x<width;x++) px(x,y,mix(colors[20],colors[19],Math.min(1,(y-40)/13)));
    for(let i=0;i<8;i++) line(noise(width-4),y,1+noise(8),noise(3)?20:21);
    line(sx-3+noise(7)-noise(6),y,noise(6)+1,noise(2)?21:20);
  }
  function pine(x,y,h,base,sun) {
    for(let j=0;j<h;j++) {
      const spread = Math.max(0, Math.floor((j-j%3)*.22));
      for(let k=-spread;k<=spread;k++) {
        if(Math.abs(k)===spread && spread>0 && !noise(3)) continue;
        px(x+k,y-h+j,colors[k<0 && !noise(3) ? sun : base]);
      }
    }
  }
  function shore(x0,x1,points,base,light,tall) {
    const upper=ridge(points,light,base,1,1);
    for(let x=x0;x<x1;x++) {
      if(noise(3)) pine(x,upper[x]+1,1+noise(tall),base,light);
      if(!noise(3)) line(x,upper[x]+noise(2),noise(4)+1,light);
    }
  }
  shore(0,105,[[0,38],[20,40],[39,39],[65,44],[91,41],[105,43]],14,15,4);
  shore(133,182,[[133,41],[145,38],[154,37],[182,28]],14,15,4);
  // Break the shoreline where it meets the water.
  line(0,43,106,20); line(84,44,18,19);line(132,41,20,20);
  for(let y=44;y<height;y++) {
    const edge=Math.max(65,98-(y-44)*5);
    line(edge,y,105-edge,noise(4)?19:20);
    line(edge-3,y,5,20);
  }
  for(let y=42;y<height;y++) line(133,y,Math.min(18,9+(y-42)*3),noise(3)?19:20);
  shore(0,74,[[0,38],[18,44],[35,43],[45,46],[63,47],[74,50]],16,14,6);
  shore(139,182,[[139,46],[150,43],[165,38],[182,34]],16,14,7);
  for(let y=47;y<height;y++){
    line(139,y,(y-46)*2+noise(4),noise(3)?19:20);
  }
  line(136,46,19,20);line(46,50,37,20);line(62,51,12,19);
  // A low sun leaves a longer, warmer ribbon of light between the banks.
  if (sy>=16) {
    const center = Math.min(sx,131);
    for (const [offset,y,w] of [[-2,40,5],[0,41,3],[-4,43,8],[-1,44,2],
      [-3,46,5],[1,47,5],[-5,49,6],[1,51,4],[-1,52,2],[-7,54,9],[-3,56,4]]) {
      line(center+offset,y,w,21);
    }
  }
  // The near bank and silhouettes frame the valley.
  ridge([[0,45],[8,43],[25,48],[39,49],[49,53],[60,53],[80,57],[91,59]],24,23,1,1);
  ridge([[124,59],[136,55],[146,54],[157,47],[171,46],[182,40]],23,22,1,1);
  for(let i=0;i<26;i++){
    const x=noise(50), y=49+Math.floor(x*.16)+noise(5);
    line(x,y,1+noise(4),noise(2)?24:15);
  }
  for(const [x,y,h] of [[2,54,24],[9,54,16],[16,57,15],[23,58,11],[31,58,8],
      [152,57,11],[158,56,19],[162,54,15],[171,51,25],[179,49,32],[182,56,20]]){
    pine(x,y,h,22,16);
  }
  ridge([[0,49],[7,51],[14,52],[21,56],[39,59]],17,18,1,0);
  ridge([[138,59],[151,55],[162,52],[174,47],[182,47]],17,18,1,0);
  for(const [x,y,h] of [[1,57,19],[12,56,12],[167,59,25],[176,54,20],[181,55,31]]){
    pine(x,y,h,18,17);
  }
  // The boat and two wing positions have their own transparent strip. There
  // is uninterrupted open water underneath, even when the hull rises.
  strip = 3;
  line(107,49,10,18);line(108,50,7,18);line(110,51,4,20);
  for(let j=0;j<8;j++) {
    line(112-Math.floor(j*.57),41+j,1+Math.floor(j*.57),25);
    if(j>=3) line(114,41+j,Math.ceil((j-2)*.5),26);
  }
  line(112,40,3,26);
  for(const [x,y] of [[95,11],[104,8],[110,12]]) {
    line(x,y,1,13);line(x+1,y+1,2,13);line(x+3,y,1,13);
    line(x,y+12,4,13);
  }
  return sharp(data,{raw:{width,height:height*4,channels:4}})
    .png({palette:true,colours:256,dither:0}).toFile(path.join(directory,period+'.png'));
}
Promise.all(Object.entries(scenes).map(([period, scene]) => paint(period, scene)));
