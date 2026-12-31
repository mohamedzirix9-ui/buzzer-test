/* الأفاتارات البشرية (رجال / نساء): رسم أصلي خاص بالموقع، مع حركات اليدين الخاصة بها */
(function () {
'use strict';
const E=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const L=(d,c,w=4,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const n1=(x)=>x.toFixed(1);

const SKIN={s1:['#ffdcc4','#eab496'],s2:['#f4c29c','#dc9d75'],s3:['#dda275','#bd8055'],s4:['#bb7f52','#9c6239'],s5:['#8f5c39','#744427'],s6:['#63402a','#4c2e1d']};
const HAIR={black:'#1e1714',dark:'#472a1b',brown:'#83532b',blond:'#dcab4a',red:'#b4432a',grey:'#a4a4ad',blue:'#2f5fb3',plum:'#7b3a78'};
const IRIS={brown:'#5a331c',dark:'#241510',hazel:'#8a6a22',green:'#3d7a45',blue:'#2f6fb5',grey:'#66707f'};
const VEIL={rose:'#d9708f',navy:'#25345f',white:'#f3efe8',black:'#1d1c22',emerald:'#1f7560',sand:'#c9a77d',plum:'#6e3562',red:'#a82a37',sky:'#6aa6cf'};

const SPORT=['jersey','kit_red','kit_green','kit_yellow','kit_blue','kit_stripes','kit_black','morocco','hoodie','varsity','karate'];
const JOB=['doctor','labcoat','police','fire','chef','astro','sailor'];
const FUN=['knight','wizard','hero','ninja','pirate','cowboy'];
const COMMON=['jacket','winter','raincoat','vest'];
const M_C=['tee_white','tee_navy','polo','blazer_navy','blazer_beige','blazer_grey','turtle','denim','bomber','leather','sweater','waistcoat','suit','tux','djellaba','jabador','burnous','kandora','bisht','overalls','shirt',...COMMON,...SPORT,...JOB,...FUN,'gold','cyber','heart'];
const F_C=['blouse','blouse_pink','dress_red','dress_green','dress_navy','blazer_navy','blazer_rose','blazer_beige','turtle','cardigan','denim','leather','sweater','tee_white','abaya','takchita','kaftan','kaftan_blue','kaftan_emerald','djellaba','djellaba_rose','princess','overalls','heart','shirt',...COMMON,...SPORT,...JOB,...FUN,'gold','cyber'];
const COLS=['red','green','blue','purple','orange','pink','teal','black','yellow','sky','maroon','olive'];
const colored=(t,a)=>a.map((c)=>t+'_c_'+c);
M_C.push(...colored('tee',COLS),...colored('hoodie',COLS.slice(0,8)),...colored('blazer',['green','purple','maroon','teal','black']),...colored('sweat',['blue','green','maroon','olive']),...colored('djellaba',['green','blue','maroon','olive','black']));
F_C.push(...colored('dress',COLS),...colored('tee',COLS.slice(0,8)),...colored('hoodie',['pink','purple','teal','sky','black']),...colored('blazer',['green','purple','maroon','teal','black']),...colored('sweat',['pink','purple','teal']),...colored('djellaba',['pink','purple','teal','green','sky']));
const HATS=['none','cap','beanie','crown','grad','fez','turban','straw','cowboy','headphones','headband','helmet','chef','wizard','pirate','viking','party','halo','flowers','antenna'];
const GL=['none','round','square','sun','visor','monocle','goggles','heart','star','threed'];
const SH=['sneakers','boots','babouche','football','golden','neon','sandals','rainboots','skates'];
const POSE=['down','wave','thumbs','peace','heart','selfie','cross','hips','mic','salute','think','shrug','dab','flex','ok'];

const PARTS={
 m:{hr:['short','fade','side','curly','afro','buzz','spiky','quiff','long','manbun','dreads','bald','mohawk','waves','curtain','flattop'],hc:Object.keys(HAIR),sk:Object.keys(SKIN),ey:Object.keys(IRIS),bd:['none','stubble','mustache','goatee','beard','full'],c:M_C,h:HATS,g:GL,s:SH,p:POSE},
 f:{hr:['long','straight','wavy','bob','ponytail','bun','curly','braids','pixie','pigtails','hijab','hijab_wrap','bangs','spacebuns','highpony','sidebraid'],hc:Object.keys(HAIR),hj:Object.keys(VEIL),sk:Object.keys(SKIN),ey:Object.keys(IRIS),er:['none','studs','hoops','drops','pearls'],c:F_C,h:['none','crown','tiara','flowers','bow','cap','beanie','grad','headphones','headband','straw','party','halo','chef','wizard','helmet','cowboy','antenna'],g:GL,s:SH,p:POSE}
};
const def=(k,n)=>{const i=Math.max(0,(Number(n)||1)-1),o={k};Object.keys(PARTS[k]).forEach((key)=>{o[key]=PARTS[k][key][0];});
 o.sk=PARTS[k].sk[[1,2,0,3,2,1,4,2,0,3][i%10]];o.hc=['black','dark','brown','black','blond','red'][i%6];o.hr=PARTS[k].hr[i%8];
 o.c=k==='m'?['blazer_navy','tee_white','polo','djellaba','denim','hoodie'][i%6]:['blouse','dress_red','blazer_rose','kaftan','denim','abaya'][i%6];if(k==='f')o.er='studs';return o;};

// ---------- الشعر ----------
function hairBack(st,c){
 if(st==='long'||st==='straight')return P('M46 86Q36 30 100 26T154 86L160 172Q134 186 128 150H72Q66 186 40 172Z',c);
 if(st==='wavy')return P('M46 88Q36 28 100 26T154 88q14 20 2 34q16 18 0 34q8 22-18 24q-16-8-12-34H74q4 26-12 34q-26-2-18-24q-16-16 0-34q-12-14 2-34Z',c);
 if(st==='curly')return [[50,70,24],[46,102,24],[52,134,22],[70,50,24],[100,42,27],[130,50,24],[150,70,24],[154,102,24],[148,134,22]].map(([x,y,r])=>E(x,y,r,r,c)).join('');
 if(st==='bob')return P('M46 92Q38 28 100 28T154 92Q160 134 146 142Q132 148 128 134H72Q68 148 54 142Q40 134 46 92Z',c);
 if(st==='ponytail')return P('M138 52Q188 48 182 112Q178 146 196 164Q162 172 154 128Q150 92 130 74Z',c);
 if(st==='bun'||st==='manbun')return E(100,30,st==='bun'?27:19,st==='bun'?22:16,c);
 if(st==='braids')return [50,150].map(x=>[96,116,136,156].map((y,i)=>E(x+(x<100?-1:1)*(i*1.5),y,11-i*.6,13,c)).join('')+E(x+(x<100?-6:6),172,6,5,'#e8426a')).join('');
 if(st==='pigtails')return [34,166].map(x=>E(x,104,20,32,c,`transform="rotate(${x<100?24:-24} ${x} 104)"`)+E(x+(x<100?14:-14),78,7,7,'#e8426a')).join('');
 if(st==='afro')return E(100,72,70,62,c);
 if(st==='bangs')return P('M46 86Q36 30 100 26T154 86L158 160Q136 172 128 146H72Q64 172 42 160Z',c);
 if(st==='spacebuns')return E(54,44,22,22,c)+E(146,44,22,22,c);
 if(st==='highpony')return P('M110 34Q168 -2 180 60Q186 112 160 140Q170 84 138 62Z',c)+E(122,36,10,8,'#e8426a');
 if(st==='sidebraid')return [[146,112],[152,132],[156,152],[158,172],[158,190]].map(([x,y],i)=>E(x,y,14-i,13,c)).join('')+E(158,204,7,6,'#2f9bd0');
 if(st==='dreads')return [52,62,138,148].map((x,i)=>L(`M${x} 70q${x<100?-12:12} 34 ${x<100?-4:4} 74`,c,11)).join('');
 return '';
}
function hairFront(st,c){
 const cap=P('M50 92Q42 34 100 34T150 92Q146 66 130 58Q104 70 70 60Q54 70 50 92Z',c);
 if(st==='mohawk')return P('M54 78Q52 40 100 38T146 78Q134 56 100 55T54 78Z',c,'opacity=".55"')+P('M84 58Q76 6 104 8Q134 12 116 58Q100 50 84 58Z',c);
 if(st==='waves')return cap+[48,58].map((y,i)=>L(`M${66+i*4} ${y}q9-7 17 0t17 0t17 0t17 0`,'#fff',2,'opacity=".3"')).join('');
 if(st==='curtain')return P('M48 108Q36 30 100 34Q164 30 152 108Q146 70 102 48Q100 78 58 92Z',c)+P('M100 46Q140 60 152 108Q128 80 100 72Z',c);
 if(st==='flattop')return P('M52 82L50 26Q100 14 150 26L148 82Q134 54 100 54T52 82Z',c);
 if(st==='bangs')return P('M48 100Q40 30 100 30T152 100L146 74Q122 80 100 76Q78 80 54 74Z',c);
 if(st==='spacebuns'||st==='highpony')return P('M50 90Q42 34 100 34T150 90Q142 60 100 56T50 90Z',c);
 if(st==='sidebraid')return P('M48 98Q40 30 104 32Q158 36 152 104Q138 60 108 54Q90 80 48 98Z',c);
 if(st==='bald')return E(84,54,13,7,'#fff','opacity=".25" transform="rotate(-20 84 54)"');
 if(st==='buzz')return P('M52 80Q50 39 100 38T148 80Q134 56 100 55T52 80Z',c,'opacity=".8"');
 if(st==='fade')return P('M54 76Q50 32 104 30Q146 32 146 74Q136 54 104 54Q70 54 54 76Z',c)+L('M53 80v14M147 80v14',c,5,'opacity=".45"');
 if(st==='short'||st==='manbun')return cap;
 if(st==='side')return P('M49 94Q38 30 104 32Q156 34 151 94Q146 62 122 52Q104 76 58 70Q50 78 49 94Z',c)+L('M118 40q-12 16-40 24','#fff',2,'opacity=".25"');
 if(st==='quiff')return P('M52 84Q44 44 74 34Q92 6 134 18Q120 24 124 32Q152 42 148 86Q140 56 104 56Q70 58 52 84Z',c);
 if(st==='spiky')return P('M50 86L44 52L64 56L62 28L86 40L100 14L114 40L138 26L136 54L158 50L150 86Q136 58 100 58T50 86Z',c);
 if(st==='curly')return [[62,62,15],[78,48,17],[100,42,18],[122,48,17],[138,62,15]].map(([x,y,r])=>E(x,y,r,r,c)).join('');
 if(st==='afro')return P('M50 86Q52 42 100 42T150 86Q130 58 100 58T50 86Z',c);
 if(st==='dreads')return cap+[64,82,100,118,136].map((x,i)=>L(`M${x} 46q-4 12 ${i<2?-6:6} 22`,c,10)).join('');
 if(st==='long'||st==='straight')return P(st==='straight'?'M48 100Q40 32 100 32T152 100Q144 62 100 58Q56 62 48 100Z':'M48 104Q40 30 104 32Q154 36 152 104Q142 66 118 52Q100 80 48 104Z',c);
 if(st==='bob')return P('M50 90Q44 32 100 32T150 90Q146 66 138 62Q100 74 62 62Q52 72 50 90Z',c);
 if(st==='pixie')return P('M48 100Q36 30 104 32Q156 36 152 90Q132 52 112 56Q96 76 62 72Q54 82 48 100Z',c);
 return cap;
}
function veil(st,col){
 const dk='rgba(0,0,0,.18)';
 const back=st==='hijab_wrap'?P('M44 90Q40 24 100 22T156 90Q158 134 168 176Q140 196 100 192T32 176Q42 134 44 90Z',col):P('M42 92Q38 22 100 22T162 92Q164 150 176 196Q140 184 100 188T24 196Q36 150 42 92Z',col);
 // فتحة الوجه تترك الملامح ظاهرة
 const face='M100 46Q140 46 146 90Q148 130 100 146Q52 130 54 90Q60 46 100 46Z';
 const front=`<path d="M100 26Q156 28 158 94Q158 150 100 160Q42 150 42 94Q44 28 100 26Z ${face}" fill="${col}" fill-rule="evenodd"/>`+L(face,dk,4)
  +(st==='hijab_wrap'?L('M52 130Q100 172 152 122M60 144Q108 176 148 138',dk,4)+E(146,118,5,5,'#ffd166'):L('M70 152Q100 170 130 152',dk,4));
 return [back,front];
}
// ---------- الوجه ----------
function face(o,mood,sk){
 const f=o.k==='f',ink='#2a1a16',iris=IRIS[o.ey]||IRIS.brown,brow=o.hr==='bald'||f&&o.hr.startsWith('hijab')?'#3a261c':HAIR[o.hc]||'#3a261c';
 const X=[76,124];let s='';
 const open=(x,r,dy)=>E(x,101+dy,11*r,8.5*r,'#fff')+E(x,101.5+dy,6.2*r,6.8*r,iris)+E(x,101.5+dy,3*r,3.4*r,'#0c0806')+E(x+2.4*r,99+dy,2.1*r,2.1*r,'#fff')
  +L(`M${x-12*r} ${99+dy}Q${x} ${88+dy} ${x+12*r} ${99+dy}`,ink,f?3.4:2.4)+(f?L(x<100?`M${x-11} ${98+dy}l-5-4M${x-7} ${94+dy}l-3-5`:`M${x+11} ${98+dy}l5-4M${x+7} ${94+dy}l3-5`,ink,2):'');
 const arc=(x)=>L(`M${x-11} 104q11-13 22 0`,ink,4),shut=(x)=>L(`M${x-11} 100q11 9 22 0`,ink,3.5);
 const star=(x)=>{let p='';for(let i=0;i<10;i++){const g=i*Math.PI/5-Math.PI/2,r=i%2?5:12;p+=(i?'L':'M')+n1(x+r*Math.cos(g))+' '+n1(101+r*Math.sin(g));}return P(p+'Z','#ffb703','stroke="#b9791a" stroke-width="1.5"');};
 const heart=(x)=>P(`M${x} 111C${x-18} 99 ${x-11} 87 ${x} 96C${x+11} 87 ${x+18} 99 ${x} 111Z`,'#e8305f');
 if(mood==='happy'||mood==='proud')s+=X.map(arc).join('');
 else if(mood==='sleep')s+=X.map(shut).join('');
 else if(mood==='cry')s+=X.map(shut).join('')+X.map(x=>P(`M${x-6} 106q-3 20 1 36q7 4 10 0q3-18-1-36Z`,'#7ccfff','opacity=".8"')).join('');
 else if(mood==='star')s+=X.map(star).join('');
 else if(mood==='love')s+=X.map(heart).join('');
 else if(mood==='cool')s+=X.map(x=>open(x,.95,0)+P(`M${x-13} 91h26v9q-13 4-26 0Z`,sk[0])+L(`M${x-12} 99q12 3 24 0`,ink,3)).join('');
 else if(mood==='shock')s+=X.map(x=>open(x,1.2,0)).join('');
 else s+=X.map(x=>open(x,1,0)).join('');
 const br={angry:'M62 80l26 11M138 80l-26 11',determined:'M63 84l25 6M137 84l-25 6',sad:'M63 88l24-9M137 88l-24-9',cry:'M63 90l24-11M137 90l-24-11',nervous:'M63 87l24-8M137 87l-24-8',shock:'M62 78q14-9 27 0M138 78q-14-9-27 0',cool:'M63 85h25M137 79l-25 7'}[mood]||(mood==='proud'||mood==='happy'?'M63 84q13-8 26-1M137 84q-13-8-26-1':'M63 86q13-6 26-1M137 86q-13-6-26-1');
 s+=L(br,brow,f?3.6:5.2);
 s+=L('M100 104q-6 14-1 17q4 2 8 0',sk[1],3.2);
 s+=E(66,118,10,6,'#ff6f7d',`opacity="${f?.34:.2}"`)+E(134,118,10,6,'#ff6f7d',`opacity="${f?.34:.2}"`);
 const lip=f?'#b9405a':'#8c4038',deep='#6d1f30';
 if(mood==='happy'||mood==='star'||mood==='love')s+=P('M83 126q17 5 34 0q-4 17-17 17t-17-17Z',deep)+P('M85 128q15 4 30 0l-2 5q-13 3-26 0Z','#fff')+P('M90 139q10-7 20 0q-10 7-20 0Z','#f07a8c');
 else if(mood==='proud')s+=P('M84 128q16 5 32 0q-5 12-16 12t-16-12Z','#fff',`stroke="${lip}" stroke-width="3"`);
 else if(mood==='sad')s+=L('M88 136q12-10 24 0',lip,4);
 else if(mood==='cry')s+=P('M86 139q14-20 28 0q-14 7-28 0Z',deep);
 else if(mood==='shock')s+=E(100,134,9,11,deep);
 else if(mood==='angry')s+=P('M85 130q15-7 30 0l-3 10q-12-4-24 0Z','#fff',`stroke="${lip}" stroke-width="3"`);
 else if(mood==='nervous')s+=L('M86 134l7-4l7 5l7-5l7 4',lip,3.4);
 else if(mood==='cool')s+=L('M89 132q13 7 26-5',lip,4);
 else if(mood==='determined')s+=L('M88 132q12 5 24 0',lip,4.5);
 else s+=f?P('M87 130q7-6 13-1q6-5 13 1q-13 13-26 0Z',lip):L('M86 130q14 10 28 0',lip,4);
 if(mood==='nervous')s+=P('M152 62q-11 16 0 19q11-3 0-19Z','#7ccfff');
 return s;
}
function beard(k,c){
 if(k==='stubble')return P('M56 104Q60 146 100 146T144 104Q138 124 118 122Q100 114 82 122Q62 124 56 104Z',c,'opacity=".28"');
 if(k==='mustache')return P('M100 122q-12-9-24 2q-4 6-12 4q10 12 24 6q8-3 12-6q4 3 12 6q14 6 24-6q-8 2-12-4q-12-11-24-2Z',c);
 if(k==='goatee')return P('M84 141q16 9 32 0q-2 16-16 16t-16-16Z',c)+L('M84 125q16-7 32 0',c,4.5);
 const jaw=(y)=>`M53 96Q52 ${y-6} 100 ${y}Q148 ${y-6} 147 96Q140 122 122 120Q100 112 78 120Q60 122 53 96ZM84 127q16-5 32 0q-4 18-16 18t-16-18Z`;
 if(k==='beard')return `<path d="${jaw(154)}" fill="${c}" fill-rule="evenodd"/>`;
 if(k==='full')return `<path d="${jaw(176)}" fill="${c}" fill-rule="evenodd"/>`;
 return '';
}
function earrings(k){return [52,148].map(x=>k==='studs'?E(x,112,3.6,3.6,'#ffd166'):k==='pearls'?E(x,113,5,5,'#fbf6ee','stroke="#c9bfae" stroke-width="1"'):k==='hoops'?E(x,120,8,10,'none','stroke="#e8b21e" stroke-width="3"'):k==='drops'?L(`M${x} 110v12`,'#c9a13a',2)+P(`M${x} 120q-9 13 0 17q9-4 0-17Z`,'#2f9bd0'):'').join('');}

// ---------- اليدان: لكل حركة موضع الكفين وشكلهما ----------
function hands(pose,t){
 const w=Math.sin(t*9),v=Math.abs(Math.sin(t*7));
 const DL=[46,206,'open'],DR=[154,206,'open'];
 const H={
  down:[DL,DR],
  up:[[36,96-v*6,'open'],[164,96-v*6,'open']],
  cheer:[[40-v*6,70+v*14,'fist'],[160+v*6,70+v*14,'fist']],
  wave:[DL,[170+w*9,104,'open']],
  clap:[[88-v*16,184,'open'],[112+v*16,184,'open']],
  cover:[[76,118+w*2,'open'],[124,118-w*2,'open']],
  hips:[[60,196,'fist'],[140,196,'fist']],
  point:[DL,[184+w*4,152,'point']],
  facepalm:[DL,[110,92+w*1.5,'open']],
  flex:[[28,140-v*5,'fist'],[172,140-v*5,'fist']],
  thumbs:[DL,[160,150-v*5,'thumb']],
  peace:[DL,[162,128+w*3,'peace']],
  heart:[[86,180-v*3,'heartL'],[114,180-v*3,'heartR']],
  selfie:[[60,196,'fist'],[180,92+w*2,'phone']],
  cross:[[128,188,'fist'],[72,188,'fist']],
  mic:[DL,[118,152+w*2,'mic']],
  salute:[DL,[140,82+w,'open']],
  think:[[120,194,'fist'],[112,146+w*1.5,'point']],
  shrug:[[24,160-v*8,'open'],[176,160-v*8,'open']],
  dab:[[24,70,'open'],[96,108,'fist']],
  ok:[DL,[158,142-v*4,'ok']],
  trophy:[[78,196-v*6,'fist'],[122,196-v*6,'trophy']],
  coffee:[DL,[124,162+w,'coffee']],
  pray:[[92,176+w,'open'],[108,176+w,'open']],
  book:[[72,188,'open'],[128,188,'book']]
 };
 return H[pose]||H.down;
}
function hand(x,y,type,sk,side){
 const st=`stroke="${sk[1]}" stroke-width="2.5"`,palm=E(x,y,12,12.5,sk[0],st);
 const fing=(dx,dy,len)=>L(`M${x+dx} ${y+dy}l${dx*.3} ${-len}`,sk[1],9)+L(`M${x+dx} ${y+dy}l${dx*.3} ${-len}`,sk[0],6);
 if(type==='fist')return palm+L(`M${x-6} ${y-3}h12M${x-6} ${y+3}h12`,sk[1],2);
 if(type==='thumb')return fing(-5*side,-6,14)+palm+L(`M${x-6} ${y}h12M${x-6} ${y+5}h11`,sk[1],2);
 if(type==='peace')return fing(-6,-6,19)+fing(5,-7,19)+palm;
 if(type==='point')return L(`M${x} ${y-4}l${side*20} -6`,sk[1],9)+L(`M${x} ${y-4}l${side*20} -6`,sk[0],6)+palm;
 if(type==='ok')return [2,10,16].map(d=>fing(d-6,-7,13)).join('')+palm+E(x-6,y-4,6,6,'none',`stroke="${sk[1]}" stroke-width="3"`);
 if(type==='heartL')return palm+P(`M100 ${y+2}C58 ${y-22} 78 ${y-52} 100 ${y-28}C122 ${y-52} 142 ${y-22} 100 ${y+2}Z`,'#ff3d6e','opacity=".92"');
 if(type==='heartR')return palm;
 if(type==='phone')return `<rect x="${x-14}" y="${y-38}" width="28" height="46" rx="5" fill="#1c2033" stroke="#e7e9f2" stroke-width="2"/>`+E(x,y-30,4,4,'#7ccfff')+palm;
 if(type==='mic')return L(`M${x} ${y}l-10 -12`,'#2b2f3d',8)+E(x-13,y-17,10,11,'#c9ced9','stroke="#4a5068" stroke-width="2"')+palm;
 if(type==='trophy')return P(`M80 ${y-48}h40q0 30-20 32q-20-2-20-32Z`,'#ffc933','stroke="#b9791a" stroke-width="2.5"')+L(`M80 ${y-42}q-14 2 2 16M120 ${y-42}q14 2-2 16`,'#b9791a',4)+P(`M94 ${y-18}h12v10h10v8H84v-8h10Z`,'#e8a91a')+palm;
 if(type==='coffee')return P(`M${x-16} ${y-26}h28v24q-14 8-28 0Z`,'#fff','stroke="#8b93a8" stroke-width="2"')+L(`M${x+12} ${y-20}q12 2 0 14`,'#8b93a8',3)+L(`M${x-8} ${y-32}q6-7 0-13M${x+3} ${y-32}q6-7 0-13`,'#dfe3ee',2.5)+palm;
 if(type==='book')return P(`M60 ${y-30}q20-8 40 2q20-10 40-2v34q-20-8-40 2q-20-10-40-2Z`,'#fdf8ec','stroke="#2456a8" stroke-width="4"')+L(`M100 ${y-28}v34`,'#2456a8',2)+palm;
 return palm+L(`M${x-4} ${y-9}v6M${x+2} ${y-10}v6`,sk[1],1.8);
}
function arms(pose,t,sleeve,sk){
 const [a,b]=hands(pose,t),out=[];
 [[a,-1,68],[b,1,132]].forEach(([h,side,sx])=>{
  const [x,y,type]=h,sy=170,mx=(sx+x)/2+side*(y<150?20:14),my=(sy+y)/2+(y<150?16:4);
  const d=`M${sx} ${sy}Q${n1(mx)} ${n1(my)} ${n1(x)} ${n1(y)}`;
  out.push(L(d,'rgba(30,15,30,.28)',22)+L(d,sleeve,18)+hand(+n1(x),+n1(y),type,sk,side));
 });
 return out.join('');
}

// kit: دوال اللباس والقبعات والنظارات والأحذية من fx.js
function draw(o,mood,size,pose,t,kit){
 const sk=SKIN[o.sk]||SKIN.s2,hc=HAIR[o.hc]||HAIR.black,f=o.k==='f',hj=f&&String(o.hr).startsWith('hijab');
 const wear=kit.clothes(o.c),sleeve=(/fill="(#[0-9a-fA-F]{3,8})"/.exec(wear)||[0,'#2456c9'])[1];
 const p=pose==='run'?'down':pose&&pose!=='down'?pose:(mood==='happy'&&pose===undefined?'up':o.p||'down');
 const v=hj?veil(o.hr,VEIL[o.hj]||VEIL.rose):null;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -8 212 252" width="${size}" height="${size*1.19}">`;
 s+=hj?v[0]:hairBack(o.hr,hc);
 const run=pose==='run'?t:undefined;
 s+=run===undefined?P('M74 200h52l4 30h-22l-8-20l-8 20H70Z','#2b3350'):[72,128].map((x,i)=>{const [dx,dy]=kit.runT(i,run);return L(`M${i?114:86} 200L${x+dx} ${224+dy}`,'#2b3350',22)}).join('');
 s+=kit.shoes(o.s,run)+wear;
 s+=P('M87 130h26v24q-13 13-26 0Z',sk[0])+L('M88 142q12 9 24 0',sk[1],3);
 s+=E(53,100,9,12,sk[0],`stroke="${sk[1]}" stroke-width="2"`)+E(147,100,9,12,sk[0],`stroke="${sk[1]}" stroke-width="2"`);
 s+=P(f?'M100 40Q149 40 149 92Q148 124 122 141Q100 156 78 141Q52 124 51 92Q51 40 100 40Z':'M100 40Q150 40 149 94Q149 128 126 142Q100 156 74 142Q51 128 51 94Q50 40 100 40Z',sk[0]);
 s+=face(o,mood,sk);
 if(!f)s+=beard(o.bd,hc);
 s+=hj?v[1]:hairFront(o.hr,hc);
 if(f&&!hj)s+=earrings(o.er);
 s+=kit.glasses(o.g)+(o.h&&o.h!=='none'?kit.hat(o.h):'');
 if(pose==='run')return s+[[68,-1],[132,1]].map(([sx,d])=>{const k=Math.sin(t*2*Math.PI)*d,x=100+d*(62+k*6),y=190-k*30,q=`M${sx} 170Q${sx+d*26} ${182-k*8} ${x} ${y}`;return L(q,'rgba(30,15,30,.28)',22)+L(q,sleeve,18)+E(x,y,11,11,sk[0])}).join('')+'</svg>';
 return s+arms(p,t,sleeve,sk)+'</svg>';
}

// حركات خاصة بالأفاتار البشري حسب الإحساس (نفس ترتيب الأحاسيس في moves.js)
const ACT={
 joy:['up','thumbs','cheer','clap','peace','dab','heart','wave'], fired:['flex','cheer','point','dab','up'], proud:['trophy','cross','hips','salute','thumbs'],
 cool:['cross','peace','coffee','point','ok','selfie'], comeback:['cheer','dab','flex','up','point'], relief:['heart','pray','clap','up','ok'],
 nervous:['think','cover','pray','shrug','facepalm'], shock:['cover','up','shrug','facepalm'], sad:['down','facepalm','cover','shrug'],
 angry:['hips','cross','flex','point','cheer'], despair:['facepalm','cover','down','shrug'], determined:['flex','salute','point','cross','book'],
 eager:['wave','cheer','mic','clap','heart'], calm:['coffee','book','down','pray','cross'], focus:['think','book','point','coffee'],
  clutch:['cheer','dab','trophy','flex','heart'], underdog:['cheer','up','selfie','peace','wave'], lightning:['point','flex','ok','thumbs','peace'],
  dominate:['cross','coffee','hips','selfie','ok'], steal:['ok','peace','point','selfie','thumbs'], panic:['cover','facepalm','pray','think','shrug'],
  oops:['facepalm','shrug','cover','think','pray'], hope:['pray','flex','heart','up','thumbs'], ready:['pray','think','clap','cover','book'], caught:['cover','shrug','facepalm','down','think'],
 glory:['trophy','cheer','up','dab','selfie','heart'], sport:['clap','thumbs','wave','salute','heart']
};
// شخصيات جاهزة: لباس وشعر وملحقات متناسقة
const PRE={
 m:[['short','blazer_navy'],['quiff','tee_white','beard'],['fade','kit_red'],['side','doctor','none',{g:'round'}],['curly','chef','mustache',{h:'chef'}],['buzz','astro'],['short','police','none',{h:'cap'}],['spiky','hoodie_c_red','none',{h:'headphones'}],['afro','varsity','none',{g:'sun'}],['side','djellaba','beard',{h:'fez'}],['short','jabador'],['fade','burnous','full',{h:'turban'}],['waves','turtle','goatee'],['curtain','denim'],['mohawk','leather','stubble',{g:'sun'}],['long','knight'],['long','wizard','full',{h:'wizard',hc:'grey'}],['dreads','pirate','goatee',{h:'pirate'}],['short','tux','none'],['flattop','morocco'],['manbun','sailor','beard'],['bald','waistcoat','full',{g:'round'}],['quiff','hero'],['spiky','ninja','none',{h:'headband'}],['fade','labcoat','none',{g:'square'}],['side','sweater','none',{h:'grad'}]],
 f:[['long','blouse'],['hijab','kaftan_blue','rose'],['bob','blazer_rose',0,{g:'round'}],['ponytail','kit_green'],['bun','doctor'],['curly','chef',0,{h:'chef'}],['pixie','astro'],['hijab_wrap','abaya','black'],['wavy','dress_red',0,{er:'drops'}],['hijab','takchita','plum',{h:'tiara'}],['braids','varsity',0,{h:'headphones'}],['bangs','cardigan',0,{g:'round'}],['spacebuns','hoodie_c_pink'],['highpony','karate',0,{h:'headband'}],['sidebraid','dress_green',0,{h:'flowers'}],['long','princess',0,{h:'crown',er:'pearls'}],['wavy','wizard',0,{h:'wizard'}],['hijab','labcoat','white',{g:'square'}],['straight','blazer_navy',0,{er:'pearls'}],['pigtails','overalls',0,{h:'bow'}],['bun','kaftan_emerald',0,{er:'hoops'}],['hijab_wrap','djellaba_rose','sand'],['bob','police',0,{h:'cap'}],['curly','denim',0,{er:'hoops',g:'sun'}],['hijab','doctor','sky'],['ponytail','sweater',0,{h:'grad'}]]
};
let cache={};
const presets=(k)=>cache[k]||(cache[k]=PRE[k].map(([hr,c,x,more],i)=>{const o=Object.assign(def(k,i+1),{hr,c,h:'none',g:'none'},k==='m'?{bd:x||'none'}:(x?{hj:x}:{}),more||{});if(k==='f'&&!o.hj)o.hj='rose';return o;}));
window.Human={presets,PARTS,def,draw,ACT,colors:{sk:SKIN,hc:HAIR,hj:VEIL,ey:IRIS}};
})();
