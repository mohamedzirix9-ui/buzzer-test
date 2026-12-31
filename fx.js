/* الأفاتار وحركات الفوز والخسارة والترتيب والتتويج */
(function () {
'use strict';
const INK='#2b1d2e';
const ANI={blackcat:['#4a4453','#8d8699'],whitecat:['#f7f3ee','#ffffff'],greycat:['#9aa3b4','#e7ebf2'],polarbear:['#eef4fa','#ffffff'],brownbear:['#8a5a36','#d9b08c'],snowfox:['#dfe9f5','#ffffff'],blackdog:['#4b4038','#b79a7d'],goldendog:['#e8ab4b','#ffe4b0'],whiterabbit:['#fbfbff','#ffd9e2'],brownrabbit:['#b98a5e','#f0d9bd'],reddragon:['#d9534f','#ffd9a0'],bluedragon:['#4a86d9','#cfe6ff'],blackpanther:['#33313c','#77738a'],pinkbear:['#f29ab4','#ffdbe6'], // لون الفرو، اللون الفاتح
 cat:['#f4a24c','#ffe3bd'],dog:['#c98a55','#f7dfc2'],rabbit:['#f3eef5','#ffd3df'],panda:['#ffffff','#ffffff'],hamster:['#e9b872','#fff1d8'],fox:['#ea6a32','#fff3e4'],
 lion:['#f2b84b','#ffe9bd'],tiger:['#f08a24','#fff1dc'],bear:['#9a6a45','#e8cba6'],koala:['#a9b0bd','#eef1f6'],monkey:['#8b5a3c','#f3d3ae'],penguin:['#2f3552','#ffffff'],frog:['#6cc24a','#d6f3b8'],owl:['#a67c52','#f6e3c4'],
 pig:['#f7a8b8','#ffd0da'],cow:['#f7f5f2','#f6c3c3'],sheep:['#4b4150','#e9d7cc'],chick:['#ffd93d','#fff0a8'],mouse:['#b8b2bd','#f6c9d6'],raccoon:['#8d8f99','#e9eaee'],wolf:['#76808f','#e6e9ef'],deer:['#b9793f','#f6dfbd'],
 giraffe:['#f5c24a','#fbe3b0'],zebra:['#fbfbfd','#d9d6de'],camel:['#cfa06a','#ecd2aa'],elephant:['#9fb0c4','#c9d4e2'],unicorn:['#ffffff','#ffe0ef'],dragon:['#3fb58a','#c9f0d8'],eagle:['#6e4a33','#ffffff'],hedgehog:['#e2bd93','#f8e6cc'],
 husky:['#5c6475','#ffffff'],redpanda:['#c4532f','#fbe9d8'],octopus:['#9b6fd6','#d9c4f5'],whale:['#4f8fd0','#cfe6fb']};
const E=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const L=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pair=f=>[1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${f}</g>`).join('');
const spikes=(n,r,col,len)=>{let p='';for(let i=0;i<=n*2;i++){const t=Math.PI*(.82+1.36*i/(n*2)),q=i%2?r+len:r;p+=(i?'L':'M')+(100+q*Math.cos(t)).toFixed(1)+' '+(104+q*.9*Math.sin(t)).toFixed(1)}return P(p+'Z',col)};
function ears(a,c,l){
 if(a=='pig')return pair(P('M44 74L40 28L82 50Z',c)+P('M50 64L48 40L70 52Z','#e87b96'));
 if(a=='cow')return pair(P('M62 52Q48 30 58 16Q62 36 80 46Z','#e8cf9a')+E(34,74,24,13,c,'transform="rotate(-20 34 74)"')+E(34,74,13,7,'#f6c3c3','transform="rotate(-20 34 74)"'));
 if(a=='sheep')return [[52,62],[72,44],[100,38],[128,44],[148,62],[40,86],[160,86]].map(([x,y])=>E(x,y,23,22,'#fdfaf5','stroke="#e4dccf" stroke-width="2"')).join('')+pair(E(30,108,20,10,c,'transform="rotate(28 30 108)"'));
 if(a=='chick')return L('M100 44Q96 18 82 20M100 44Q104 14 118 18M100 44V16','#f2a91c',6);
 if(a=='mouse')return pair(E(44,54,32,32,c)+E(44,54,20,20,l));
 if(a=='raccoon'||a=='wolf'||a=='husky'||a=='redpanda')return pair(P('M40 84L38 22L86 52Z',c)+P('M49 70L48 40L72 54Z',a=='redpanda'?'#fff':l=='#ffffff'?'#f2b8c6':'#3b3540'));
 if(a=='deer')return pair(L('M70 50Q62 28 46 20M62 32Q62 18 68 10M55 26Q40 30 32 22','#8a5a2e',7)+E(38,76,24,13,c,'transform="rotate(28 38 76)"')+E(38,76,13,6,l,'transform="rotate(28 38 76)"'));
 if(a=='giraffe')return pair(L('M76 54L70 18','#c58a2a',8)+E(70,16,10,10,'#8a5a2e')+E(36,76,24,12,c,'transform="rotate(24 36 76)"'));
 if(a=='zebra')return pair(P('M46 70Q36 24 56 16Q78 30 80 54Z',c,'stroke="#2b2430" stroke-width="3"')+L('M54 30L68 36M52 44L72 50','#2b2430',6))+L('M84 40L90 12M100 40V8M116 40L110 12','#2b2430',8);
 if(a=='camel')return pair(E(44,56,13,22,c,'transform="rotate(-35 44 56)"')+E(44,56,6,13,'#8a5f38','transform="rotate(-35 44 56)"'))+L('M88 44q6-16 12 0q6-16 12 0','#a9773f',6);
 if(a=='elephant')return pair(E(30,100,36,48,c,'stroke="#8598b0" stroke-width="3"')+E(32,100,23,34,'#e9b9c6'));
 if(a=='unicorn')return pair(P('M48 72L48 24L84 50Z',c,'stroke="#e6c9dc" stroke-width="3"'))+P('M88 46L100 -6L112 46Z','#ffd34d','stroke="#d79a14" stroke-width="2"')+L('M92 34l16-6M95 22l11-4','#d79a14',3)+['#ff7aa8','#ffb347','#ffe36b','#6fd6a0','#62b8ff','#b58cff'].map((k,i)=>E(48-i*5,66+i*17,17,14,k)).join('');
 if(a=='dragon')return pair(P('M58 58Q38 28 44 8Q62 26 82 44Z','#ffd166')+P('M40 92L8 70L20 96L4 112L38 116Z','#2f9973'))+spikes(5,66,'#2f9973',16);
 if(a=='hedgehog')return spikes(11,70,'#6e4c36',24);
 if(a=='octopus'||a=='whale')return a=='whale'?L('M100 42Q96 20 76 18M100 42Q104 20 124 18','#8fd0ff',7)+pair(E(30,128,22,12,c,'transform="rotate(35 30 128)"')):[36,58,142,164].map((x,i)=>L(`M${x} 130q${i<2?-24:24} 24 ${i<2?-8:8} 50`,c,13)).join('');
 if(a=='eagle')return E(100,88,76,62,'#fff');
 if(a=='lion'){let m='';for(let i=0;i<18;i++){const t=i*Math.PI/9;m+=E((100+72*Math.cos(t)).toFixed(1),(100+66*Math.sin(t)).toFixed(1),20,20,'#b9651f')}return m+E(100,100,76,68,'#b9651f')+E(48,50,17,17,c)+E(48,50,8,8,l)+E(152,50,17,17,c)+E(152,50,8,8,l)}
 if(a=='tiger')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${E(50,56,22,22,c)}${E(50,56,11,11,'#3b2430')}</g>`).join('');
 if(a=='koala')return [34,166].map(x=>E(x,70,33,33,c)+E(x,72,19,19,'#f4c6d2')).join('');
 if(a=='monkey')return [30,170].map(x=>E(x,100,23,25,c)+E(x,100,13,15,l)).join('');
 if(a=='penguin')return P('M84 46Q92 18 100 40Q108 16 118 46Z',c);
 if(a=='frog')return [60,140].map(x=>E(x,52,26,26,c,'stroke="rgba(60,30,50,.18)" stroke-width="3"')+E(x,48,11,11,'#fff')+E(x,48,5,6,INK)).join('');
 if(a=='owl')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M40 76L34 24L84 48Z','#7d5a38')}</g>`).join('');
 if(a=='cat'||a=='fox'){const d=a=='fox'?'#3b2430':c;return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M42 82Q34 26 46 20Q66 28 88 52Z',d)}${P('M50 70Q46 38 52 34Q64 40 76 54Z','#ff9fb0')}</g>`).join('')}
 if(a=='dog')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M52 54Q14 46 18 98Q22 124 42 112Q50 84 66 64Z','#8a5530')}</g>`).join('');
 if(a=='rabbit')return E(72,34,15,42,c,'transform="rotate(-10 72 34)"')+E(72,36,7,30,l,'transform="rotate(-10 72 36)"')+E(128,34,15,42,c,'transform="rotate(10 128 34)"')+E(128,36,7,30,l,'transform="rotate(10 128 36)"');
 if(a=='panda')return E(52,54,22,22,INK)+E(148,54,22,22,INK);
 return E(52,58,19,19,c)+E(52,58,10,10,'#ff9fb0')+E(148,58,19,19,c)+E(148,58,10,10,'#ff9fb0');
}
function clothes(k){
 const body='M62 156Q100 138 138 156Q150 190 144 214Q100 226 56 214Q50 190 62 156Z';
 const robe='M66 154Q100 138 134 154L152 226Q100 238 48 226Z',neck=(c,w=5)=>L('M84 150Q100 164 116 150',c,w);
 const star=(x,y,r,c)=>{let p='';for(let i=0;i<10;i++){const g=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;p+=(i?'L':'M')+(x+q*Math.cos(g)).toFixed(1)+' '+(y+q*Math.sin(g)).toFixed(1)}return P(p+'Z',c)};
 const kit=(main,trim,num,stripes)=>P(body,main)+(stripes?L('M80 150v66M100 156v66M120 150v66',stripes,9):'')+neck(trim)+`<text x="100" y="200" font-size="28" font-weight="900" text-anchor="middle" fill="${trim}" stroke="${main}" stroke-width="5" paint-order="stroke" font-family="sans-serif">${num}</text>`;
 if(k=='kit_red')return kit('#d4252f','#fff',7);
 if(k=='kit_green')return kit('#0d8a4b','#fff',9);
 if(k=='kit_yellow')return kit('#f9cf1d','#10612f',11);
 if(k=='kit_blue')return kit('#1d3f91','#ffd166',8);
 if(k=='kit_stripes')return kit('#f5f7ff','#10214f',10,'#69b7ee');
 if(k=='kit_black')return kit('#22222c','#ffd166',1);
 if(k=='jabador')return P(robe,'#f4efe4','stroke="#d8cdb4" stroke-width="3"')+L('M100 154v74','#b8892f',5)+L('M84 150L100 170L116 150','#b8892f',5)+[180,196,212].map(y=>L(`M90 ${y}h20`,'#b8892f',3)).join('');
 if(k=='burnous')return P('M70 150Q24 188 30 232L76 224ZM130 150Q176 188 170 232L124 224Z','#f3ead8','stroke="#cbbb98" stroke-width="3"')+P(robe,'#fbf6ea','stroke="#cbbb98" stroke-width="3"')+L('M84 152L100 184L116 152','#8a6a3a',5)+L('M100 184v18','#8a6a3a',4)+E(100,208,6,9,'#8a6a3a');
 if(k=='kandora')return P(robe,'#ffffff','stroke="#cfd3e0" stroke-width="3"')+L('M100 152v36','#cfd3e0',3)+L('M100 188l-4 22M100 188l4 22','#9aa0b5',3);
 if(k=='bisht')return P(robe,'#fff')+P('M66 154L40 228H86L96 156ZM134 154L160 228H114L104 156Z','#3a2b24')+L('M96 156L86 228M104 156L114 228','#d9a93c',5);
 if(k=='tux')return P(body,'#17171f')+P('M82 148L100 214L118 148Z','#fff')+P('M100 160L82 151v18ZM100 160l18-9v18Z','#17171f')+[180,192].map(y=>E(100,y,3,3,'#17171f')).join('')+E(126,176,6,6,'#d8333f');
 if(k=='doctor')return P(robe,'#fbfdff','stroke="#cdd5e2" stroke-width="3"')+P('M84 150L100 184L116 150Z','#5fb7c9')+L('M84 154q-4 40 16 40t16-40','#444b63',4)+E(100,196,7,7,'#9aa3bd')+L('M126 190v18M117 199h18','#e23b4e',5);
 if(k=='labcoat')return P(robe,'#f4f6fb','stroke="#c6cbdd" stroke-width="3"')+L('M84 150L100 180L116 150M100 180v46','#c6cbdd',4)+P('M112 190h22v20h-22Z','#dfe3f0')+L('M118 190v-9M126 190v-12','#2f6fd0',4);
 if(k=='police')return P(body,'#1f3566')+neck('#cfd8ee',4)+star(122,176,11,'#ffd166')+P('M58 198h84v10H58Z','#15203f')+E(100,203,6,6,'#ffd166');
 if(k=='fire')return P(body,'#c4412b')+L('M62 186h76M60 208h80','#ffe36b',8)+L('M100 150v72','#8f2a1b',4);
 if(k=='pirate')return P(body,'#f4efe6')+[166,182,198,212].map(y=>L(`M58 ${y}q42 8 84 0`,'#c33a3a',7)).join('')+P('M66 154L58 220L86 222L94 158ZM134 154L142 220L114 222L106 158Z','#4a2d22')+P('M58 198h84v11H58Z','#2a1a14')+P('M92 195h16v17H92Z','#ffd166');
 if(k=='ninja')return P(body,'#23232e')+L('M82 150L120 196M118 150L80 196','#3d3d52',8)+P('M60 196h80v12H60Z','#c33a3a')+P('M126 204l14 22h-10l-10-18Z','#c33a3a');
 if(k=='knight')return P(body,'#aab4c8','stroke="#76819a" stroke-width="3"')+L('M70 172q30 14 60 0M64 196q36 14 72 0','#76819a',3)+P('M84 166h32v22q-4 16-16 22q-12-6-16-22Z','#2456c9','stroke="#ffd166" stroke-width="3"')+star(100,186,9,'#ffd166');
 if(k=='wizard')return P(robe,'#4a2f8f')+L('M100 154v74','#c9a7ff',4)+star(76,190,8,'#ffd166')+star(126,206,9,'#ffd166')+star(82,218,5,'#fff')+star(122,176,5,'#fff')+L('M84 150L100 166L116 150','#c9a7ff',5);
 if(k=='overalls')return P(body,'#f2b33d')+P('M78 182h44v34H78Z','#2f62b5')+P('M56 204h88l0 12Q100 228 56 216Z','#2f62b5')+L('M80 184L70 152M120 184L130 152','#2f62b5',8)+E(82,188,4,4,'#ffd166')+E(118,188,4,4,'#ffd166')+P('M88 196h24v12H88Z','#3f78cf');
 if(k=='raincoat')return P(robe,'#ffcf1f')+L('M100 154v74','#c99a00',4)+[176,194,212].map(y=>E(90,y,4,4,'#7a5a00')).join('')+P('M82 148L70 170L96 166ZM118 148l12 22-26-4Z','#f0b800');
 if(k=='heart')return P(body,'#fff')+neck('#ff5d86')+P('M100 204C70 186 82 164 100 178C118 164 130 186 100 204Z','#ff3d6e');
 if(k=='varsity')return P(body,'#8c1f33')+P('M62 156Q50 188 56 214L76 219L76 156ZM138 156q12 32 6 58l-20 5V156Z','#f3ead8')+neck('#f3ead8',6)+`<text x="100" y="198" font-size="32" font-weight="900" text-anchor="middle" fill="#ffd166" font-family="serif">A</text>`;
 if(k=='vest')return P(body,'#f4f4f8')+neck('#c9ccd8',4)+P('M64 156L84 150L98 188L96 220L56 214Q50 190 64 156ZM136 156l-20-6-14 38 2 32 40-6q6-24-8-58Z','#2e7d5b')+E(108,194,3.5,3.5,'#ffd166')+E(108,208,3.5,3.5,'#ffd166');
 if(k=='cowboy')return P(body,'#3f74b5')+P('M66 156L60 216L84 220L90 160ZM134 156l6 60-24 4-6-60Z','#8a5a30')+P('M78 148L100 180L122 148Z','#d8333f')+star(120,186,10,'#ffd166');
 if(k=='winter')return P(body,'#1f7a68')+L('M62 180l10-8l10 8l10-8l10 8l10-8l10 8l10-8l8 8','#fff',4)+[70,90,110,130].map(x=>E(x,196,4,4,'#ff6b6b')).join('')+L('M60 208q40 12 80 0','#fff',5)+P('M74 148q26 20 52 0l2 14q-28 22-56 0Z','#d8333f')+P('M112 166h16v34h-16Z','#d8333f');
 if(k=='gold')return P(body,'#e8b21e')+L('M68 162q14 20 2 50M132 162q-14 20-2 50','#fff3b0',6)+neck('#fff3b0',6)+star(100,192,18,'#fff7d0')+E(78,206,3,3,'#fff')+E(124,174,3,3,'#fff');
 if(k=='cyber')return P(body,'#141a33')+L('M70 170h22l8 12l8-12h22M100 182v18M78 206h44','#31f5ff',4)+E(100,204,9,9,'#ff3df0')+neck('#31f5ff',4);
 if(k=='jersey')return P(body,'#2f6fd0')+L('M86 150Q100 164 114 150','#fff',5)+`<text x="100" y="200" font-size="28" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">10</text>`;
 if(k=='hoodie')return P(body,'#8a5cc4')+P('M70 152Q100 182 130 152Q100 140 70 152Z','#6b41a3')+L('M90 170v20M110 170v20','#fff',3)+P('M76 196h48l8 18H68Z','#6b41a3');
 if(k=='djellaba')return P('M66 154Q100 138 134 154L150 226Q100 236 50 226Z','#2f8a78')+L('M100 154V226','#f4d58a',4)+L('M84 150L100 172L116 150','#f4d58a',5)+[182,198,214].map(y=>E(100,y,3.5,3.5,'#f4d58a')).join('');
 if(k=='suit')return P(body,'#27314f')+P('M84 148L100 188L116 148Z','#fff')+P('M100 160L84 152v18ZM100 160l16-8v18Z','#d8443c')+E(100,161,4,4,'#a82f2a');
 const dots=(ys,col)=>ys.map(y=>E(100,y,3.5,3.5,col)).join('');
 const tee=(c,n='#fff')=>P(body,c)+L('M84 150Q100 166 116 150',n,5);
 const blazer=(c,sh,tie)=>P(body,c)+P('M82 148L100 190L118 148Z',sh)+P('M82 148L72 172L98 192ZM118 148l10 24-26 20Z',c,'stroke="rgba(255,255,255,.35)" stroke-width="2.5"')+(tie?P('M96 156h8l4 28-8 8-8-8Z',tie):'')+L('M122 184h12','#fff',3)+dots([200],'#d9d9e3');
 const dress=(c,a)=>P('M74 152Q100 140 126 152L124 182L158 230Q100 242 42 230L76 182Z',c)+L('M84 150Q100 170 116 150',a,4)+L('M78 182q22 9 44 0',a,7);
 const gown=(c,a,belt)=>P('M66 154Q100 138 134 154L156 230Q100 242 44 230Z',c)+L('M84 150L100 176L116 150M100 176V234',a,4)+(belt?P('M62 186h76v14H62Z',belt)+E(100,193,9,9,a):'')+L('M52 224q48 14 96 0',a,3);
 const C2={red:'#c62f3e',green:'#1f8a5b',blue:'#2463c4',purple:'#6b46b8',orange:'#e06c1b',pink:'#d8578a',teal:'#14857f',black:'#22222b',yellow:'#e0a81a',sky:'#3a9bd6',maroon:'#7c1f3a',olive:'#66762b'};
 { const m=/^(tee|hoodie|blazer|dress|djellaba|sweat)_c_(\w+)$/.exec(k); if(m&&C2[m[2]]){const c=C2[m[2]];
  if(m[1]=='tee')return tee(c);
  if(m[1]=='blazer')return blazer(c,'#fff');
  if(m[1]=='dress')return dress(c,'#ffe2a8');
  if(m[1]=='djellaba')return gown(c,'#f6ead0');
  if(m[1]=='sweat')return P(body,c)+L('M84 150Q100 168 116 150','#fff',6)+L('M60 186q40 9 80 0M58 204q42 9 84 0','rgba(255,255,255,.5)',5);
  return P(body,c)+P('M74 150q26 30 52 0q-8 40-26 40t-26-40Z','rgba(0,0,0,.18)')+L('M92 172v22M108 172v22','#fff',3)+P('M70 196h60l-8 18H78Z','rgba(0,0,0,.16)');
 }}
 if(k=='tee_white')return tee('#f4f5f9','#c5cad8');
 if(k=='tee_navy')return tee('#26365f');
 if(k=='polo')return P(body,'#1f8a70')+P('M80 148L100 168L86 178ZM120 148l-20 20 14 10Z','#f4f5f9')+L('M100 168v30','#f4f5f9',3)+dots([176,190],'#14503f');
 if(k=='blazer_navy')return blazer('#22305a','#fff','#b8323c');
 if(k=='blazer_beige')return blazer('#c9a97e','#fff');
 if(k=='blazer_grey')return blazer('#4b5160','#e7ecf7','#2f8a78');
 if(k=='blazer_rose')return blazer('#c25b7c','#fff');
 if(k=='turtle')return P(body,'#2c2c36')+P('M82 140h36v18q-18 8-36 0Z','#3a3a47')+L('M82 148q18 7 36 0','#23232c',2.5);
 if(k=='denim')return P(body,'#4a76ab')+P('M84 148L100 214L116 148Z','#f4f5f9')+P('M84 148L68 170L94 172ZM116 148l16 22-26 2Z','#6a94c4')+L('M70 186h20v14H70ZM110 186h20v14h-20Z','#d9a441',2);
 if(k=='bomber')return P(body,'#3d5a3a')+L('M100 154v66','#d9d9d9',3)+L('M80 150q20 16 40 0','#20301f',9)+L('M60 214q40 10 80 0','#20301f',9);
 if(k=='leather')return P(body,'#201c22')+P('M84 148L100 190L116 148Z','#b8323c')+P('M84 148L66 180L94 186ZM116 148l18 32-28 6Z','#34303a')+L('M108 186l8 30','#c9c9d2',3);
 if(k=='sweater')return P(body,'#b8552f')+[174,192,208].map(y=>L(`M60 ${y}q40 9 80 0`,'#f3e3c3',5)).join('')+L('M84 150Q100 166 116 150','#f3e3c3',6);
 if(k=='waistcoat')return P(body,'#f4f5f9')+P('M70 156L100 196L130 156L142 168L138 216L100 224L62 216L58 168Z','#5a3b2a')+dots([204,214],'#e2b07a')+P('M96 156h8l3 26-7 7-7-7Z','#22305a');
 if(k=='blouse')return P(body,'#f6f1ea')+P('M84 148Q100 176 116 148Z','#e9dccd')+L('M78 158q22 30 44 0','#c9a35a',3)+E(100,186,5,5,'#c9a35a');
 if(k=='blouse_pink')return P(body,'#e98aa8')+L('M82 150q18 22 36 0','#fff',5)+P('M100 172l-14-7v16zM100 172l14-7v16z','#fff')+E(100,173,4,4,'#c25b7c');
 if(k=='cardigan')return P(body,'#8f6fb5')+P('M84 148L100 200L116 148Z','#f6f1ea')+L('M84 150L100 202L116 150','#6d5092',5)+dots([208,218],'#f6f1ea');
 if(k=='dress_red')return dress('#b8283f','#ffd166');
 if(k=='dress_green')return dress('#1f7560','#e9d9a8');
 if(k=='dress_navy')return dress('#22305a','#e7ecf7');
 if(k=='abaya')return gown('#1d1c24','#c9a35a');
 if(k=='takchita')return gown('#8e2350','#f4d58a','#e8b21e');
 if(k=='kaftan_blue')return gown('#1f4f8f','#e7ecf7','#c9ced9');
 if(k=='kaftan_emerald')return gown('#14644f','#f4d58a','#e8b21e');
 if(k=='djellaba_rose')return gown('#c9708c','#fff');
 if(k=='kaftan')return P('M66 154Q100 138 134 154L156 228Q100 240 44 228Z','#a3275f')+L('M84 150L100 176L116 150','#ffd166',5)+L('M100 176V232','#ffd166',3)+P('M60 188h80v13H60Z','#ffc933')+E(100,194,9,9,'#2f8a78')+L('M50 222q50 12 100 0','#ffd166',4);
 if(k=='hero')return P('M70 150Q30 180 26 232Q60 214 80 226L96 170ZM130 150Q170 180 174 232Q140 214 120 226L104 170Z','#d8333f')+P(body,'#2456c9')+P('M100 162l24 14-24 30-24-30Z','#ffd166','stroke="#b9791a" stroke-width="3"')+E(100,180,6,6,'#d8333f')+L('M70 206q30 8 60 0','#ffd166',7);
 if(k=='sailor')return P(body,'#fdfdfd')+P('M68 152L100 188L132 152L142 172L100 198L58 172Z','#1f3a6e')+L('M66 168L100 192L134 168','#fff',2.5)+P('M92 186h16l6 24-14-8-14 8Z','#d8333f');
 if(k=='chef')return P(body,'#ffffff','stroke="#c9ccd8" stroke-width="3"')+L('M84 150L100 170L116 150','#c9ccd8',4)+[178,194,208].map(y=>E(86,y,4,4,'#3a3f55')+E(114,y,4,4,'#3a3f55')).join('')+P('M86 150l14 12 14-12-4 20-10-8-10 8Z','#d8333f');
 if(k=='astro')return P(body,'#eef1f7','stroke="#b9c0d0" stroke-width="3"')+L('M70 154Q100 176 130 154','#f08a24',8)+P('M78 180h44v24H78Z','#2f3660')+E(88,192,5,5,'#ff5d6c')+E(102,192,5,5,'#ffd166')+E(115,192,4,4,'#4ade80')+E(68,190,9,9,'#2456c9');
 if(k=='morocco')return P(body,'#c1272d')+L('M84 150Q100 164 116 150','#0a6b3b',6)+P('M100 170l7 22-19-14h24l-19 14Z','none','stroke="#0a6b3b" stroke-width="4" stroke-linejoin="round"')+L('M62 210q38 10 76 0','#0a6b3b',6);
 if(k=='karate')return P(body,'#fbfbf6','stroke="#cfcfc4" stroke-width="3"')+L('M82 150L116 196M118 150L84 196','#cfcfc4',5)+P('M62 194h76v11H62Z','#1c1c1c')+P('M92 202l-8 22h9l7-18 7 18h9l-8-22Z','#1c1c1c');
 if(k=='jacket')return P(body,'#6d3b25')+P('M82 148L100 214L118 148Z','#f4f4f4')+P('M82 148L70 176L92 172ZM118 148l12 28-22-4Z','#8a4e32')+L('M100 172v40','#c9c9c9',3)+dots([180,196],'#999');
 if(k=='princess')return P('M76 156Q100 144 124 156L120 178L164 228Q100 244 36 228L80 178Z','#e85aa0')+P('M80 176h40v9H80Z','#ffd166')+[[70,214],[100,206],[130,214],[86,226],[116,226]].map(([x,y])=>E(x,y,3.5,3.5,'#fff')).join('')+E(100,166,7,7,'#ffd166');
 return P(body,'#e85d5d')+L('M86 150Q100 162 114 150','#fff',4)+P('M100 176l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1Z','#ffd166');
}
function runT(i,t){const p=t*2*Math.PI+i*Math.PI,s=Math.sin(p);return [Math.cos(p)*14+(i?6:-6),-Math.max(0,s)*42+Math.max(0,-s)*8,s*38*(i?-1:1)]}
function shoes(k,run){return [72,128].map((x,i)=>{const one=(()=>{
 const low=(c,sole,lace)=>E(x,227,22,12,c)+P(`M${x-22} 229q22 12 44 0v4q-22 12-44 0Z`,sole)+L(`M${x-7} 220l14 6M${x+7} 220l-14 6`,lace,2.5);
 if(k=='golden')return low('#f2b824','#fff3b0','#fff')+E(x+10,218,3,3,'#fff');
 if(k=='neon')return low('#141a33','#31f5ff','#ff3df0');
 if(k=='football')return low('#1f9d57','#e9ffe9','#fff')+[-12,0,12].map(d=>E(x+d,241,3,3,'#333')).join('');
 if(k=='skates')return low('#e85aa0','#fff','#fff')+[-11,11].map(d=>E(x+d,240,6,6,'#3a3f55')+E(x+d,240,2,2,'#fff')).join('');
 if(k=='rainboots')return P(`M${x-17} 206h34v22q0 8-8 8h-18q-8 0-8-8Z`,'#ffcf1f')+L(`M${x-15} 210h30`,'#c99a00',4)+E(x,234,19,4,'#c99a00');
 if(k=='sandals')return E(x,232,21,7,'#8a5a30')+L(`M${x-14} 229l14-10 14 10M${x-16} 222h32`,'#c98a50',4);
 if(k=='boots')return P(`M${x-17} 208h34v20q0 8-8 8h-18q-8 0-8-8Z`,'#7a4a2b')+L(`M${x-14} 214h28`,'#e2b07a',3)+E(x,234,19,4,'#4a2a17');
 if(k=='babouche')return P(`M${x-22} 232q0-16 22-16t22 16q-22 8-44 0Z`,'#f2b632')+P(`M${x+(i?14:-14)} 224q${i?16:-16}-2 ${i?14:-14}-14q${i?-2:2} 10 ${i?-12:12} 10Z`,'#f2b632')+L(`M${x-10} 221q10 6 20 0`,'#b97f12',2.5);
 return E(x,227,22,12,'#e8453c')+P(`M${x-22} 229q22 12 44 0v4q-22 12-44 0Z`,'#fff')+L(`M${x-7} 220l14 6M${x+7} 220l-14 6`,'#fff',2.5);
})();if(run===undefined)return one;const [dx,dy,a]=runT(i,run);return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${a.toFixed(1)} ${x} 227)">${one}</g>`}).join('')}
function hat(k){
 if(k=='wizard')return P('M58 60L104-6L142 60Q100 44 58 60Z','#4a2f8f')+E(100,58,62,10,'#3a2373')+E(90,36,4,4,'#ffd166')+E(112,30,3,3,'#fff')+E(104,8,4,4,'#ffd166');
 if(k=='pirate')return P('M46 56Q60 6 100 8T154 56Q100 36 46 56Z','#1c1c26')+L('M46 56Q100 36 154 56','#ffd166',4)+E(100,28,9,9,'#fff')+L('M88 40l24-8M88 32l24 8','#fff',3);
 if(k=='cowboy')return E(100,52,84,14,'#8a5a30')+P('M62 52Q56 4 84 14Q100 24 116 14Q144 4 138 52Z','#a66d3a')+L('M62 44q38-10 76 0','#4a2a17',6);
 if(k=='helmet')return P('M44 76Q40 8 100 8T156 76Q100 52 44 76Z','#d8333f')+L('M100 8V56','#fff',9)+L('M48 74q52-24 104 0','#8f1f29',5);
 if(k=='headphones')return L('M36 100Q34 24 100 24T164 100','#2a2f45',10)+[36,164].map(x=>E(x,104,15,23,'#31c6d4','stroke="#2a2f45" stroke-width="5"')).join('');
 if(k=='flowers')return [[56,56,'#ff7aa8'],[76,42,'#ffd166'],[100,36,'#ff5d6c'],[124,42,'#b58cff'],[144,56,'#62b8ff']].map(([x,y,c])=>[0,1,2,3,4].map(i=>E(x+9*Math.cos(i*1.257),y+9*Math.sin(i*1.257),7,7,c)).join('')+E(x,y,5,5,'#fff3a0')).join('');
 if(k=='turban')return P('M50 62Q46 6 100 8T150 62Q100 40 50 62Z','#2f62b5')+L('M54 50Q92 40 128 14M66 58Q108 50 144 30','#6d9ae0',7)+E(100,44,8,11,'#ffd166');
 if(k=='party')return P('M76 52L104-8L128 52Q100 40 76 52Z','#ff5d86')+L('M86 34l28 8M94 16l18 6','#ffd166',5)+E(104,-4,9,9,'#31c6d4');
 if(k=='chef')return [[74,28,22],[100,16,27],[128,28,22]].map(([x,y,r])=>E(x,y,r,r,'#fff','stroke="#d5d8e4" stroke-width="2"')).join('')+P('M66 34h68v22Q100 46 66 56Z','#fff','stroke="#d5d8e4" stroke-width="2"');
 if(k=='bow')return P('M100 44L62 22Q52 44 62 62ZM100 44l38-22q10 22 0 40Z','#ff4f8b')+E(100,44,12,12,'#d93a72');
 if(k=='tiara')return P('M70 54L78 32L90 46L100 20L110 46L122 32L130 54Q100 44 70 54Z','#e8edf8','stroke="#9aa6c4" stroke-width="3"')+E(100,40,5,7,'#ff5d9e')+E(82,47,3,3,'#62b8ff')+E(118,47,3,3,'#62b8ff');
 if(k=='headband')return P('M36 68Q100 40 164 68L160 84Q100 58 40 84Z','#d8333f')+E(100,64,10,10,'#fff')+P('M162 72l30-6-8 14 12 10-32 0Z','#d8333f');
 if(k=='viking')return P('M54 62Q56 16 100 16T146 62Q100 46 54 62Z','#8b94a8')+P('M58 46Q22 42 20 4Q36 30 66 30ZM142 46q36-4 38-42q-16 26-46 26Z','#f3e3c3')+L('M100 16v36M56 58q44-14 88 0','#5f687c',6);
 if(k=='halo')return E(100,14,44,11,'none','stroke="#ffd84d" stroke-width="8"')+E(100,14,44,11,'none','stroke="#fff6c0" stroke-width="3"');
 if(k=='antenna')return L('M80 50Q70 26 56 18M120 50q10-24 24-32','#3b4470',5)+E(54,16,10,10,'#31f5ff')+E(146,16,10,10,'#ff3df0');
 if(k=='cap')return P('M54 62Q56 20 100 20T146 62Q100 46 54 62Z','#2f6fd0')+P('M96 56Q150 40 178 62Q150 66 140 62Q120 54 96 56Z','#1f4f9c')+E(100,22,7,6,'#1f4f9c');
 if(k=='fez')return P('M68 56L76 8Q100 2 124 8L132 56Q100 44 68 56Z','#c1272d')+L('M100 8Q134 8 138 42','#1c1c1c',3)+P('M132 38h12l2 20h-16Z','#1c1c1c');
 if(k=='crown')return P('M58 58L52 14L78 36L100 4L122 36L148 14L142 58Q100 46 58 58Z','#ffc933','stroke="#c98a10" stroke-width="3"')+E(100,40,7,7,'#e8453c')+E(74,45,5,5,'#2f9bd0')+E(126,45,5,5,'#2f9bd0');
 if(k=='grad')return P('M66 58v-18h68v18Q100 46 66 58Z','#232946')+P('M36 32L100 8L164 32L100 56Z','#2f3660')+L('M100 32L150 40V66','#ffc933',4)+E(150,70,6,9,'#ffc933');
 if(k=='beanie')return P('M52 64Q52 16 100 16T148 64Z','#2f9e6e')+P('M50 54Q100 38 150 54V68Q100 52 50 68Z','#23805a')+E(100,14,13,13,'#fff');
 if(k=='straw')return E(100,52,82,15,'#e9bd63')+P('M62 52Q60 12 100 12T138 52Q100 42 62 52Z','#f2cf7d')+P('M63 40Q100 28 137 40L138 50Q100 40 62 50Z','#d8443c');
 return ''}
function glasses(k){
 if(k=='square')return [72,128].map(x=>`<rect x="${x-21}" y="87" width="42" height="33" rx="7" fill="rgba(180,225,255,.2)" stroke="#23305c" stroke-width="5"/>`).join('')+L('M93 100h14','#23305c',5);
 if(k=='heart')return [72,128].map(x=>P(`M${x} 126C${x-36} 104 ${x-20} 76 ${x} 92C${x+20} 76 ${x+36} 104 ${x} 126Z`,'rgba(255,80,130,.3)','stroke="#e8305f" stroke-width="4"')).join('')+L('M90 100h20','#e8305f',4);
 if(k=='visor')return P('M40 92Q100 80 160 92L154 114Q100 124 46 114Z','rgba(49,245,255,.5)','stroke="#1b2550" stroke-width="5"')+L('M56 100h34','#fff',4);
 if(k=='monocle')return E(128,104,20,20,'rgba(255,240,180,.25)','stroke="#c99a1c" stroke-width="5"')+L('M146 114q10 30-8 52','#c99a1c',2.5);
 if(k=='goggles')return L('M32 96h136','#6b4226',9)+[72,128].map(x=>E(x,100,23,23,'rgba(150,215,255,.3)','stroke="#b07a3c" stroke-width="7"')).join('');
 if(k=='threed')return P('M50 88h44v30H50Z','rgba(230,50,60,.5)','stroke="#fff" stroke-width="5"')+P('M106 88h44v30h-44Z','rgba(40,120,240,.5)','stroke="#fff" stroke-width="5"')+L('M94 100h12','#fff',5);
 if(k=='round')return [72,128].map(x=>E(x,103,19,19,'rgba(180,225,255,.22)','stroke="#3a2a40" stroke-width="4"')).join('')+L('M91 101q9-7 18 0','#3a2a40',4);
 if(k=='sun')return P('M48 90h46q0 34-23 34T48 90ZM106 90h46q0 34-23 34t-23-34Z','#1d1a2b')+L('M92 94h16M48 92L32 88M152 92l16-4','#1d1a2b',5)+L('M57 98l12-3M115 98l12-3','#fff',3);
 if(k=='star')return [72,128].map(x=>{let p='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?12:25;p+=(i?'L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(104+r*Math.sin(a)).toFixed(1)}return P(p+'Z','rgba(255,120,180,.35)','stroke="#e0447f" stroke-width="4" stroke-linejoin="round"')}).join('')+L('M94 102h12','#e0447f',4);
 return ''}
const l2=()=>'#f6c3c3';
const BEAK={penguin:1,owl:1,chick:1,eagle:1};
function eyes(a,mood){
 const P2=[72,128],w=a=='panda'?'#fff':INK,eye=(x,r=1,dy=0)=>E(x,104+dy,10*r,12*r,INK,a=='panda'||a=='sheep'?'stroke="#fff" stroke-width="3"':'')+E(x+4*r,99+dy,4*r,4.5*r,'#fff')+E(x-3*r,109+dy,2*r,2*r,'#fff');
 const brows=(d)=>L(d,'#3b2430',6),arc=P2.map(x=>L(`M${x-11} 108q11-17 22 0`,a=='sheep'?'#fff':w,6)).join('');
 const star=(x)=>{let p='';for(let i=0;i<10;i++){const g=i*Math.PI/5-Math.PI/2,r=i%2?6:15;p+=(i?'L':'M')+(x+r*Math.cos(g)).toFixed(1)+' '+(104+r*Math.sin(g)).toFixed(1)}return P(p+'Z','#ffcc22','stroke="#8a5a00" stroke-width="2.5"')};
 const heart=(x)=>P(`M${x} 116C${x-24} 100 ${x-14} 84 ${x} 97C${x+14} 84 ${x+24} 100 ${x} 116Z`,'#ff3d6e');
 if(mood=='happy')return arc;
 if(mood=='proud')return arc+brows('M60 84q12-8 24-2M140 84q-12-8-24-2');
 if(mood=='sleep')return P2.map(x=>L(`M${x-11} 104q11 11 22 0`,a=='sheep'?'#fff':w,5)).join('');
 if(mood=='love')return P2.map(heart).join('');
 if(mood=='star')return P2.map(star).join('');
 if(mood=='cool')return P2.map(x=>L(`M${x-11} 102h22`,a=='sheep'?'#fff':w,5)+E(x,108,6,5,INK)).join('')+brows('M58 92h28M142 80l-28 8');
 if(mood=='angry')return P2.map(x=>eye(x,.85,3)).join('')+brows('M56 80l30 16M144 80l-30 16');
 if(mood=='determined')return P2.map(x=>eye(x)).join('')+brows('M58 84l28 7M142 84l-28 7');
 if(mood=='shock')return P2.map(x=>E(x,103,14,16,'#fff','stroke="'+INK+'" stroke-width="3"')+E(x,104,4,5,INK)).join('')+brows('M58 76q14-9 28 0M142 76q-14-9-28 0');
 if(mood=='nervous')return P2.map((x,i)=>eye(x,.8,i?2:0)).join('')+brows('M58 86l26-8M142 86l-26-8')+P('M158 66q-12 18 0 21q12-3 0-21Z','#7ccfff');
 if(mood=='cry')return arc.replace(/q11-17/g,'q11 12')+brows('M58 90l24-10M142 90l-24-10')+P2.map(x=>P(`M${x-8} 112q-4 26 1 48q9 6 14 0q4-24-1-48Z`,'#7ccfff','opacity=".85"')).join('');
 if(mood=='sad')return P2.map(x=>eye(x)).join('')+L('M58 88l24-8M142 88l-24-8','#5a3b4e',4.5)+P('M62 118q-10 17 0 19q10-2 0-19Z','#5bc0f0');
 return P2.map(x=>eye(x)).join('');
}
function mouth(mood){
 const grin=P('M84 131q16 4 32 0q-4 22-16 22t-16-22Z','#7a2440')+P('M91 147q9-8 18 0q-9 9-18 0Z','#ff7f9c');
 if(mood=='happy'||mood=='star'||mood=='love')return grin;
 if(mood=='sad')return L('M86 144q14-13 28 0',INK,4.5);
 if(mood=='cry')return P('M84 148q16-24 32 0q-16 8-32 0Z','#7a2440');
 if(mood=='shock')return E(100,143,11,13,'#7a2440');
 if(mood=='angry')return P('M82 134q18-9 36 0l-3 14q-15-5-30 0Z','#fff','stroke="'+INK+'" stroke-width="3"')+L('M84 141h32M94 134v12M106 134v12',INK,2);
 if(mood=='nervous')return L('M82 141l7-6l8 7l7-7l8 7l6-5',INK,4);
 if(mood=='cool')return L('M88 138q14 9 30-6',INK,4.5);
 if(mood=='proud')return P('M84 132q16 8 32 0q-4 17-16 17t-16-17Z','#fff','stroke="'+INK+'" stroke-width="3"');
 if(mood=='determined')return L('M86 138q14 7 28 0',INK,5);
 return L('M86 133q7 11 14 0q7 11 14 0',INK,4);
}
function face(a,mood){
 let s='';
 if(a=='chick'||a=='eagle'){} 
 if(a=='cow')s+=E(64,88,20,24,'#3b3240','transform="rotate(20 64 88)"')+E(146,132,16,18,'#3b3240')+E(100,134,38,23,l2('cow'));
 if(a=='sheep')s+=E(100,110,46,48,ANI.sheep[0]);
 if(a=='raccoon')s+=E(70,104,28,19,'#3b3540','transform="rotate(14 70 104)"')+E(130,104,28,19,'#3b3540','transform="rotate(-14 130 104)"')+E(100,134,30,21,'#f4f5f7');
 if(a=='wolf'||a=='husky')s+=P('M40 110Q70 92 92 108L100 76L108 108Q130 92 160 110Q158 158 100 162Q42 158 40 110Z',ANI[a][1]);
 if(a=='redpanda')s+=E(62,86,20,11,'#fbe9d8','transform="rotate(-18 62 86)"')+E(138,86,20,11,'#fbe9d8','transform="rotate(18 138 86)"')+E(100,134,38,24,'#fbe9d8')+L('M62 114q-8 22 6 34M138 114q8 22-6 34','#7a2e18',8);
 if(a=='deer')s+=E(100,132,30,22,ANI.deer[1])+[[78,62],[100,54],[122,62]].map(([x,y])=>E(x,y,5,5,'#fbe9cf')).join('');
 if(a=='giraffe')s+=[[62,66,11],[138,68,12],[46,108,8],[154,112,9],[100,56,8]].map(([x,y,r])=>E(x,y,r,r,'#b97724')).join('')+E(100,136,36,22,ANI.giraffe[1]);
 if(a=='zebra')s+=L('M42 84l24 8M38 108h20M158 84l-24 8M162 108h-20M84 48l8 24M116 48l-8 24','#2b2430',8)+E(100,138,32,20,'#6b6473');
 if(a=='camel'||a=='hedgehog')s+=E(100,134,34,24,ANI[a][1]);
 if(a=='unicorn'||a=='pig'||a=='dragon'||a=='mouse')s+=a=='dragon'?E(100,134,36,23,ANI.dragon[1]):'';
 if(a=='penguin'||a=='owl')s+=E(76,108,30,34,ANI[a][1])+E(124,108,30,34,ANI[a][1])+E(100,130,40,26,ANI[a][1]);
 if(a=='monkey')s+=E(77,104,28,28,ANI[a][1])+E(123,104,28,28,ANI[a][1])+E(100,134,40,26,ANI[a][1]);
 if(a=='tiger')s+=L('M100 42v24M84 46v14M116 46v14M34 96h20M36 110h14M166 96h-20M164 110h-14','#3b2430',7)+E(100,134,32,20,ANI[a][1]);
 if(a=='lion'||a=='bear'||a=='koala')s+=E(100,130,30,21,ANI[a][1]);
 if(a=='panda')s+=E(72,104,19,23,INK,'transform="rotate(28 72 104)"')+E(128,104,19,23,INK,'transform="rotate(-28 128 104)"');
 s+=eyes(a,mood);
 s+=E(55,126,11,7,'#ff7f9c','opacity=".55"')+E(145,126,11,7,'#ff7f9c','opacity=".55"');
 if(a=='dog')s+=E(100,128,28,20,ANI.dog[1]);
 const glad=mood=='happy'||mood=='star'||mood=='love'||mood=='shock'||mood=='angry';
 if(BEAK[a]){const col=a=='eagle'?'#ffc21c':'#ffa928';s+=glad?P('M82 120Q100 112 118 120L100 132Z',col)+P('M86 130Q100 156 114 130Q100 140 86 130Z','#e2801a'):P('M84 120Q100 112 116 120L100 140Z',col,'stroke="#d9800f" stroke-width="2"');return s}
 if(a=='pig')s+=E(100,122,21,15,'#ee7f9b')+E(93,122,4,6,'#8f3650')+E(107,122,4,6,'#8f3650');
 else if(a=='cow')s+=E(88,126,4,5,'#a85a66')+E(112,126,4,5,'#a85a66');
 else if(a=='elephant')s+=L('M100 112q-2 34 16 42q12 4 14-10',ANI.elephant[0],17)+P('M78 134q-8 14-18 16q6-14 8-20ZM122 134q8 14 18 16q-6-14-8-20Z','#fff');
 else if(a=='koala')s+=E(100,115,12,14,INK)+E(96,109,4,4,'#fff','opacity=".5"');else if(a=='frog'||a=='dragon'||a=='whale')s+=E(92,118,3,3,INK)+E(108,118,3,3,INK);else s+=P('M92 118q8-6 16 0q-2 9-8 9t-8-9Z',a=='rabbit'||a=='mouse'||a=='unicorn'?'#f0708f':INK);
 if(a!='elephant')s+=mouth(mood);
 if(a=='rabbit'&&mood=='idle')s+=P('M94 141h12v9h-12Z','#fff','stroke="#c9bccf" stroke-width="1.5"');
 if(a=='cat'||a=='hamster'||a=='rabbit'||a=='tiger'||a=='lion'||a=='mouse'||a=='raccoon')s+=L('M46 118l-26-5M46 128l-25 4M154 118l26-5M154 128l25 4','rgba(70,40,60,.45)',2.5);
 return s}
// أوضاع اليدين: تتحرك مع الزمن
function arms(pose,armc,t){
 const st='stroke="rgba(60,30,50,.18)" stroke-width="3"',w=Math.sin(t*9),v=Math.abs(Math.sin(t*7));
 const hand=(x,y,rx,ry,r)=>E(x,y,rx,ry,armc,`transform="rotate(${r.toFixed(1)} ${x} ${y})" ${st}`);
 const side=(f)=>f(56,-1)+f(144,1),down=(x,s)=>hand(x,184,13,24,-38*s),up=(x,s)=>hand(100+s*74,146-v*6,13,30,s*(42+w*9));
 if(pose=='run')return ['',side((x,s)=>{const k=Math.sin(t*2*Math.PI)*s;return hand(100+s*(66+k*6),172-k*22,13,27,-s*(40+k*30))})];
 if(pose=='up')return ['',side(up)];
 if(pose=='cheer')return ['',side((x,s)=>hand(100+s*(66+v*10),118+v*16,13,30,s*(22+w*18)))];
 if(pose=='wave')return [down(56,-1),hand(174,142,13,30,30+w*26)];
 if(pose=='clap')return ['',hand(100-12-v*20,190,14,21,62)+hand(112+v*20,190,14,21,-62)];
 if(pose=='cover')return ['',hand(64,140+w*2,15,23,38)+hand(136,140-w*2,15,23,-38)];
 if(pose=='hips')return [side((x,s)=>hand(100+s*62,180,12,24,s*58))+side((x,s)=>hand(100+s*56,200,12,18,-s*55)),''];
 if(pose=='point')return [down(56,-1),hand(182,160,12,32,86+w*5)];
 if(pose=='facepalm')return [down(56,-1),hand(128,112+w*1.5,17,25,-34)];
 if(pose=='flex')return ['',side((x,s)=>hand(100+s*72,172,12,24,s*80)+hand(100+s*(90-v*5),146-v*4,14,22,-s*10))];
 return [side(down),''];
}
const ALIAS={blackcat:'cat',whitecat:'cat',greycat:'cat',polarbear:'bear',brownbear:'bear',snowfox:'fox',blackdog:'dog',goldendog:'dog',whiterabbit:'rabbit',brownrabbit:'rabbit',reddragon:'dragon',bluedragon:'dragon',blackpanther:'cat',pinkbear:'bear'};
function avatar(o,mood='idle',size=200,pose,t=0){
 if(o.k)return Human.draw(o,mood,size,pose,t,{clothes,hat,glasses,shoes,runT});
 const [c,l]=ANI[o.a];if(ALIAS[o.a])o={...o,a:ALIAS[o.a]};const armc=o.a=='panda'?INK:o.a=='penguin'?'#252a45':o.a=='cow'||o.a=='zebra'?'#e9e5ee':c;
 const hands=arms(pose||(mood=='happy'?'up':'down'),armc,t);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -8 212 252" width="${size}" height="${size*1.19}">`;
 if(o.a=='lion')s+=L('M140 204q48 6 36-44',c,9)+E(176,156,13,16,'#b9651f');
 if(o.a=='tiger'||o.a=='monkey')s+=L('M140 204q52 4 36-40q-8-18 10-22',c,13);
 if(o.a=='cow'||o.a=='giraffe'||o.a=='zebra'||o.a=='elephant'||o.a=='camel'||o.a=='pig')s+=L('M140 204q40 6 36-34',o.a=='zebra'?'#2b2430':c,7)+E(176,168,8,12,o.a=='pig'?c:'#5a4038');
 if(o.a=='raccoon'||o.a=='redpanda')s+=P('M136 196q50 8 40-40q-4-14 8-18q26 36-2 66q-22 20-48 8Z',c)+L('M172 168l24-2M170 190l22 8','#3b2a30',9);
 if(o.a=='dragon')s+=P('M58 160L8 128L18 170L4 176L54 196ZM142 160L192 128L182 170L196 176L146 196Z','#2f9973')+P('M140 204q44 10 46-20l12 4l-8-22l-16 16l8 2q-2 14-42 2Z',c);
 if(o.a=='whale')s+=P('M140 206q34 6 40-30q-14 2-20-8q14-2 22-14q6 12 18 12q-6 14-18 14q0 44-42 40Z',c);
 if(o.a=='fox'||o.a=='cat'||o.a=='dog'||o.a=='wolf'||o.a=='husky')s+=P('M136 196q50 8 40-40q-4-14 8-18q26 36-2 66q-22 20-48 8Z',c)+(o.a=='fox'||o.a=='husky'?P('M176 156q-4-14 8-18q12 16 11 32q-10-2-19-14Z','#fff'):'');
 const run=pose=='run'?t:undefined;
 if(run!==undefined)s+=[72,128].map((x,i)=>{const [dx,dy]=runT(i,run);return L(`M${i?116:84} 196L${x+dx} ${224+dy}`,armc,20)}).join('');
 s+=hands[0]+shoes(o.s,run)+clothes(o.c)+ears(o.a,c,l);
 if(o.a!='sheep')s+=E(100,100,68,60,o.a=='eagle'?'#fff':c,'stroke="rgba(60,30,50,.18)" stroke-width="3"');
 if(o.a=='fox')s+=P('M34 108Q60 112 100 140Q140 112 166 108Q160 156 100 160Q40 156 34 108Z',l);
 if(o.a=='cat')s+=L('M88 46v14M100 42v18M112 46v14',c=='#f4a24c'?'#d97f2b':'rgba(30,20,40,.2)',6)+E(100,134,30,19,l);
 if(o.a=='hamster')s+=E(64,128,30,24,l)+E(136,128,30,24,l)+E(100,136,30,20,l);
 return s+face(o.a,mood)+glasses(o.g)+hat(o.h)+hands[1]+'</svg>'}

const PARTS = { a: ['cat', 'dog', 'rabbit', 'panda', 'hamster', 'fox', 'lion', 'tiger', 'bear', 'koala', 'monkey', 'penguin', 'frog', 'owl', 'pig', 'cow', 'sheep', 'chick', 'mouse', 'raccoon', 'wolf', 'husky', 'redpanda', 'deer', 'giraffe', 'zebra', 'camel', 'elephant', 'unicorn', 'dragon', 'eagle', 'hedgehog', 'octopus', 'whale', 'blackcat', 'whitecat', 'greycat', 'polarbear', 'brownbear', 'snowfox', 'blackdog', 'goldendog', 'whiterabbit', 'brownrabbit', 'reddragon', 'bluedragon', 'blackpanther', 'pinkbear'],
  h: ['none', 'cap', 'fez', 'crown', 'grad', 'beanie', 'straw', 'wizard', 'pirate', 'cowboy', 'helmet', 'headphones', 'flowers', 'turban', 'party', 'chef', 'bow', 'tiara', 'headband', 'viking', 'halo', 'antenna'],
  g: ['none', 'round', 'sun', 'star', 'square', 'heart', 'visor', 'monocle', 'goggles', 'threed'],
  c: ['shirt', 'jersey', 'kit_red', 'kit_green', 'kit_yellow', 'kit_blue', 'kit_stripes', 'kit_black', 'hoodie', 'varsity', 'jacket', 'vest', 'winter', 'overalls', 'raincoat', 'heart', 'djellaba', 'jabador', 'burnous', 'kaftan', 'kandora', 'bisht', 'morocco', 'suit', 'tux', 'doctor', 'labcoat', 'police', 'fire', 'chef', 'sailor', 'astro', 'pirate', 'cowboy', 'ninja', 'karate', 'knight', 'wizard', 'hero', 'princess', 'gold', 'cyber'],
  s: ['sneakers', 'babouche', 'boots', 'golden', 'neon', 'football', 'skates', 'rainboots', 'sandals'] };
const def = (n) => { const i = Math.max(0, (Number(n) || 1) - 1); return { a: PARTS.a[i % PARTS.a.length], h: PARTS.h[(i + 1) % PARTS.h.length], g: PARTS.g[i % PARTS.g.length], c: PARTS.c[i % PARTS.c.length], s: PARTS.s[i % PARTS.s.length] }; };
// k: نوع الأفاتار: بدونه حيوان، m رجل، f امرأة
const partsFor = (k) => (k === 'm' || k === 'f' ? Human.PARTS[k] : PARTS);
// القيم القادمة من القاعدة تُفحص قبل رسمها
const clean = (o, n) => { const k = o && (o.k === 'm' || o.k === 'f') ? o.k : '', d = k ? Human.def(k, n) : def(n), list = partsFor(k); Object.keys(list).forEach((x) => { if (o && list[x].includes(o[x])) d[x] = o[x]; }); return d; };
const svg = (o, mood, size, n, pose, t) => avatar(clean(o, n), mood || 'idle', size, pose, t);
const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const col = (c) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : '#0284c7');
const T = (k) => esc(C.t(k));

const clamp = (x) => Math.max(0, Math.min(1, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const box = (x, y, w, h, html, st) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st || ''}">${html}</div>`;
const txt = (x, y, w, s, size, color, extra) => box(x, y, w, size * 1.5, s, `font-size:${size}px;font-weight:900;text-align:center;color:${color || '#3b1526'};${extra || ''}`);
const card = 'background:#fffaf2;border-radius:20px;box-shadow:0 8px 22px rgba(30,10,40,.3);color:#3b1526;';
function confetti(w, h, t, n, sd, ox, oy) {
  seed = sd; let s = ''; const K = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ff8fab', '#fff'];
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, v = 180 + rnd() * 380, r = rnd() * 360, k = t - rnd() * .25; if (k < 0) continue;
    const x = ox + Math.cos(a) * v * (1 - Math.exp(-2.2 * k)) * .7, y = oy + Math.sin(a) * v * (1 - Math.exp(-2.2 * k)) * .6 - 60 * Math.exp(-k) + 110 * k * k;
    if (y < h && x > -10 && x < w) s += box(x, y, 9, i % 3 ? 14 : 9, '', `background:${K[i % 6]};border-radius:${i % 3 ? 2 : 9}px;transform:rotate(${r + k * 400}deg)`);
  }
  return s;
}
const rays = (cx, cy, r, rot, color) => box(cx - r, cy - r, 2 * r, 2 * r, '', `border-radius:50%;background:repeating-conic-gradient(from ${rot}deg,${color} 0 10deg,transparent 10deg 30deg);-webkit-mask:radial-gradient(closest-side,#000 30%,transparent)`);
const who = (tm, mood, size) => svg(tm.av, mood, size, tm.n);
const mv = (m, e) => (Moves.valid(m) ? m : Moves.fallback(e));
const fig = (m, t, tm, x, y, size, o) => box(x, y, size, size * 1.19, Moves.figure(m, t, tm.av, tm.n, size, o));
// شارة الإحساس فوق الأفاتار
function chip(y, m, t, x, w, fs) {
  const i = Moves.info(m, C.lang), f = fs || 19;
  return box(x === undefined ? 0 : x, y, w || 360, f * 2.1, `<span style="display:inline-block;background:${i.color};color:#fff;border-radius:99px;padding:0 ${f * .7}px;line-height:${f * 1.9}px;border:2px solid #fff;white-space:nowrap">${i.icon} ${esc(i.name)}</span>`, `text-align:center;font-size:${f}px;font-weight:900;transform:scale(${back(seg(t, .3, .8))})`);
}

// كل مشهد دالة في الزمن، بمقاس ثابت ثم يُكبّر ليناسب الشاشة
const SCENES = {
  win: { w: 360, h: 640, bg: 'linear-gradient(#34d399,#047857)', draw(t, d) {
    const w = 360, h = 640, m = mv(d.move, d.champion ? 'glory' : 'joy');
    return rays(180, 300, 320, t * 45, 'rgba(255,240,150,.8)') + txt(0, 30, w, T('wellDone'), 46, '#fff', `text-shadow:0 3px 0 #0b6b45;transform:scale(${back(seg(t, 0, .5))})`)
      + chip(108, m, t) + fig(m, t, d.me, 75, 185, 210)
      + txt(0, 448, w, esc(d.me.name), 30, '#fff') + (d.pts ? txt(0, 496, w, '+' + Number(d.pts), 54, '#ffe36b', 'text-shadow:0 3px 0 #7a4a00;direction:ltr') : '')
      + txt(0, 580, w, T(d.champion ? 'champion' : 'youRight') + (d.champion ? ' 🏆' : ' ✓'), 24, '#fff') + confetti(w, h, t % 2.4, 60, 11, 180, 250);
  } },
  lose: { w: 360, h: 640, bg: 'linear-gradient(#475569,#1e293b)', draw(t, d) {
    const w = 360, m = mv(d.move, 'sad');
    return txt(0, 30, w, T('hardLuck'), 38, '#dbe4f5') + chip(100, m, t) + fig(m, t, d.me, 75, 190, 210)
      + txt(0, 478, w, esc(d.me.name), 28, '#fff') + txt(0, 530, w, T(d.champion ? 'champion' : d.none ? 'youNone' : d.left ? 'leftPage' : 'youWrong') + (d.champion ? ': ' + esc(d.champion) : ' ✗'), 24, '#fff') + txt(0, 576, w, T('nextRound') + ' 💪', 20, '#c9d4ea');
  } },
  place: { w: 360, h: 640, bg: 'linear-gradient(#4c2a85,#150d2e)', draw(t, d) {
    const w = 360, up = d.rank < d.was, m = mv(d.move, up ? 'proud' : 'sad'), k = back(seg(t, .2, .8));
    return (d.rank === 1 ? rays(180, 310, 320, t * 30, 'rgba(255,220,90,.7)') : '') + txt(0, 30, w, (d.rank === 1 ? '👑 ' : up ? '▲ ' : '▼ ') + T(d.rank === 1 ? 'toFirst' : up ? 'wentUp' : 'wentDown'), 30, up ? '#ffe36b' : '#ffb4bd', `transform:scale(${k})`)
      + chip(98, m, t) + fig(m, t, d.me, 75, 180, 210) + txt(0, 440, w, esc(d.me.name), 28, '#fff')
      + box(125, 490, 110, 110, '#' + d.rank, `border-radius:50%;background:${d.rank === 1 ? '#f5b700' : up ? '#0e9f6e' : '#d6334c'};color:#fff;font-size:52px;font-weight:900;text-align:center;line-height:104px;border:4px solid #fff;transform:scale(${k});direction:ltr`);
  } },
  start: { w: 360, h: 640, bg: 'linear-gradient(#7c3aed,#1e1b4b)', draw(t, d) {
    const w = 360, m = mv(d.move, 'eager');
    return rays(180, 310, 330, t * 30, 'rgba(255,255,255,.18)') + txt(0, 30, w, T('matchStart'), 34, '#fff', `transform:scale(${back(seg(t, 0, .5))})`)
      + chip(98, m, t) + fig(m, t, d.me, 75, 180, 210) + txt(0, 450, w, esc(d.me.name), 30, '#fff') + txt(0, 520, w, T('goodLuck'), 26, '#ffe36b');
  } },
  tvstart: { w: 960, h: 540, bg: 'rgba(25,8,45,.88)', draw(t, d) {
    const L = d.teams.slice(0, 10), n = L.length, slot = Math.min(230, 940 / n), sz = Math.min(170, slot * .78), left = (960 - slot * n) / 2;
    let s = rays(480, 290, 470, t * 25, 'rgba(180,140,255,.3)') + txt(0, 30, 960, T('matchStart'), 52, '#fff', `transform:scale(${back(seg(t, 0, .5))})`);
    L.forEach((tm, i) => { const x = left + slot * i + (slot - sz) / 2, k = back(seg(t, .15 + i * .15, .7 + i * .15)), m = mv(tm.move, 'eager');
      if (t > .15 + i * .15) s += (n > 6 ? '' : chip(140, m, t, x - 25, sz + 50)) + fig(m, t, tm, x, 215 + (1 - k) * 300, sz, { aura: true }) + box(x - 8, 215 + sz * 1.19 + 14, sz + 16, 46, esc(tm.name), card + `text-align:center;line-height:46px;font-weight:900;font-size:${n > 6 ? 14 : 22}px;overflow:hidden`); });
    return s;
  } },
  tvwin: { w: 960, h: 540, bg: 'rgba(25,8,45,.86)', draw(t, d) {
    const W = 960, wn = d.winners.slice(0, 10), ls = d.losers.slice(0, 10); let s = '';
    if (wn.length) {
      s += rays(480, 230, 460, t * 30, 'rgba(255,225,120,.55)');
      const size = Math.min(wn.length > 3 ? 125 : 180, 930 / wn.length - 14), gap = size + (wn.length > 6 ? 12 : 30);
      wn.forEach((tm, i) => { const x = 480 - (wn.length * gap) / 2 + i * gap + 15, m = mv(tm.move, 'joy'); s += fig(m, t + i * .2, tm, x, 130, size) + (wn.length > 5 ? '' : chip(72, m, t, x - 30, size + 60)); });
      s += box(130, 370, 700, 70, '🏅 ' + wn.map((x) => esc(x.name)).join(' · '), card + `text-align:center;line-height:70px;font-size:34px;font-weight:900;overflow:hidden;transform:scale(${back(seg(t, .1, .7))})`);
      [[180, 90, .2], [760, 100, .9]].forEach((m, i) => { if (t > m[2]) s += confetti(W, 540, t - m[2], 36, 20 + i, m[0], m[1]); });
    } else s += txt(0, 70, W, T(ls.length === 1 ? 'youWrong' : 'nobody'), 52, '#fff');
    ls.forEach((tm, i) => { const sz = wn.length ? 74 : Math.min(150, 940 / ls.length - 8), m = mv(tm.move, 'sad'), step = Math.min(190, 940 / ls.length), x = wn.length ? 30 + i * Math.min(105, 900 / ls.length) : 480 - (ls.length * step) / 2 + i * step + 4; s += fig(m, t + i * .3, tm, x, wn.length ? 425 : 210, sz, { quiet: !!wn.length }) + (wn.length || ls.length > 5 ? '' : chip(160, m, t, x - 20, sz + 40)); });
    return s;
  } },
  rank: { w: 960, h: 540, bg: 'rgba(25,8,45,.8)', draw(t, d) {
    const W = 960, H = 540, L = d.teams, n = L.length;
    const order = (key) => L.map((_, i) => i).sort((a, b) => L[b][key] - L[a][key] || a - b), r0 = order('before'), r1 = order('score');
    const max = Math.max(1, ...L.map((x) => Math.max(x.score, x.before))), grow = ease(seg(t, .8, 2.4)), move = ease(seg(t, 2.4, 3.5));
    const slot = Math.min(220, 900 / n), bw = slot * .68, left = (W - slot * n) / 2 + (slot - bw) / 2, asz = Math.min(115, bw);
    const rtl = document.documentElement.dir === 'rtl', xp = (p) => left + (rtl ? n - 1 - p : p) * slot;
    let s = box(230, 14, 500, 56, T('ranking'), card + 'text-align:center;line-height:56px;font-size:28px;font-weight:900'); const top = [];
    L.forEach((tm, i) => {
      const p0 = r0.indexOf(i), p1 = r1.indexOf(i), x = lerp(xp(p0), xp(p1), move), val = lerp(tm.before, tm.score, grow);
      const h = 46 + (Math.max(0, val) / max) * 165, up = p0 - p1, hop = up > 0 ? Math.sin(move * Math.PI) * 70 : 0, jump = t > 3.6 && up > 0 ? Math.abs(Math.sin((t - 3.6) * 6)) * 24 : 0;
      const y = H - 52 - h, mood = t > 2.6 ? (up > 0 ? 'happy' : up < 0 ? 'sad' : 'idle') : 'idle';
      top[i] = { x: x + bw / 2, y: y - asz * 1.45 - hop - jump };
      if (up > 0 && t > 2.4 && t < 5.6) s += rays(x + bw / 2, y - 80, 150, t * 60, 'rgba(255,235,140,.75)');
      const shown = Math.abs(val - tm.score) < .05 ? tm.score : Math.round(val);
      s += box(x, y, bw, h, `<div style="font-size:30px;padding-top:2px">${shown}</div>`, `background:linear-gradient(180deg,${col(tm.color)},#2a1030);border-radius:18px 18px 0 0;color:#fff;text-align:center;font-weight:900;border:3px solid #fffaf2;border-bottom:0`)
        + box(x - 4, H - 50, bw + 8, 44, `<span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere">${esc(tm.name)}</span>`, card + `border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15;font-size:${n > 7 ? 11 : n > 4 || tm.name.length > 12 ? 15 : 19}px;font-weight:900;overflow:hidden`)
        + (t > 2.6 && tm.move ? fig(mv(tm.move), t - 2.6, tm, x + (bw - asz) / 2, y - asz * 1.17 - hop, asz, { amp: .45 }) + (t > 3.6 && n <= 6 && !(i === r1[0] && L[r1[0]].score > 0) ? chip(y - asz * 1.17 - hop - 26, mv(tm.move), t, x - 16, bw + 32, 13) : '') : box(x + (bw - asz) / 2, y - asz * 1.17 - hop - jump, asz, asz * 1.2, who(tm, mood, asz)));
      if (t > 3.3 && up) s += box(x + bw - 30, y - 34, 56, 34, (up > 0 ? '▲ ' : '▼ ') + Math.abs(up), `background:${up > 0 ? '#0e9f6e' : '#d6334c'};color:#fff;font-weight:900;font-size:19px;border-radius:99px;text-align:center;line-height:30px;transform:scale(${back(seg(t, 3.3, 3.8))});border:2px solid #fff;direction:ltr`);
    });
    const lead = L[r1[0]], solo = n > 1 && lead.score > L[r1[1]].score && lead.score > 0;
    if (solo) {
      const a = top[r0[0]], b = top[r1[0]], k = ease(seg(t, 3.5, 4.5)), moved = r0[0] !== r1[0];
      s += box(lerp(a.x, b.x, k) - 30, lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * (moved ? 110 : 0), 60, 50, '👑', `font-size:44px;transform:rotate(${moved ? k * 360 : 0}deg);filter:drop-shadow(0 0 14px #ffd84d)`);
      if (t > 4.5) s += (moved ? confetti(W, H, t - 4.5, 60, 7, b.x, b.y + 40) : '') + box(230, 86, 500, 48, (moved ? '🚀 ' : '👑 ') + esc(lead.name) + ' ' + T('leads'), `background:#c2502c;color:#fff;border-radius:99px;font-size:25px;font-weight:900;text-align:center;line-height:42px;overflow:hidden;transform:scale(${back(seg(t, 4.5, 5))});border:3px solid #fff`);
    }
    return s;
  } },
  champ: { w: 960, h: 540, bg: 'rgba(25,8,45,.82)', draw(t, d) {
    const H = 540, rank = d.teams.slice().sort((a, b) => b.score - a.score || (d.winners.includes(b.n) ? 1 : 0) - (d.winners.includes(a.n) ? 1 : 0));
    const P = [[2, 610, 120, '3', '#b97a44', .6], [1, 200, 165, '2', '#b9c3d3', 1.4], [0, 405, 235, '1', '#ffc933', 2.6]];
    let s = t > 3.6 ? rays(480, 200, 460, t * 25, 'rgba(255,225,120,.5)') : '';
    P.forEach(([i, x, h, num, color, dl]) => {
      const tm = rank[i]; if (!tm) return;
      const first = tm.score === rank[0].score, y = H - h * back(seg(t, dl, dl + .6)), drop = ease(seg(t, dl + .5, dl + 1.1));
      if (t <= dl) return;
      s += box(x, y, 150, h, `<div style="font-size:60px;padding-top:10px">${first ? '1' : num}</div>`, `background:linear-gradient(${color},#5a3355);border-radius:16px 16px 0 0;text-align:center;font-weight:900;color:#fff;border:3px solid #fff;border-bottom:0`)
        + box(x - 10, H - 56, 170, 52, `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tm.name)}</div><div dir="ltr">${tm.score}</div>`, card + `text-align:center;line-height:23px;padding:3px 6px;box-sizing:border-box;font-weight:900;font-size:${tm.name.length > 14 ? 14 : 18}px;overflow:hidden;opacity:${seg(t, dl + .3, dl + .7)}`);
      if (t > dl + .5) { const sz = i === 0 ? 130 : 118; s += fig(mv(tm.move, first ? 'glory' : 'sport'), t - dl, tm, x + (150 - sz) / 2, lerp(-200, H - h - sz * 1.15, drop), sz, { amp: i === 0 ? 1 : .6 }); }
    });
    if (t > 3.5) s += box(450, lerp(-80, H - 235 - 205, ease(seg(t, 3.5, 4.1))) - Math.abs(Math.sin((t - 2.6) * 5)) * 30, 60, 50, '👑', 'font-size:52px;filter:drop-shadow(0 0 16px #ffd84d)');
    if (t > 3.8) {
      s += box(160, 16, 640, 70, '🏆 ' + rank.filter((x) => d.winners.includes(x.n)).map((x) => esc(x.name)).join(' · '), card + `text-align:center;line-height:70px;font-size:32px;font-weight:900;overflow:hidden;transform:scale(${back(seg(t, 3.8, 4.4))})`);
      [[150, 130, 3.8], [820, 140, 4.1], [300, 220, 4.6], [690, 200, 5], [480, 120, 4.3]].forEach(([fx, fy, dl], i) => { if (t > dl) s += confetti(960, H, ((t - dl) % 3.2), 45, 40 + i, fx, fy); });
    }
    const small = rank.length > 6, z = small ? 68 : 100;
    rank.slice(3, 10).forEach((tm, k) => { const x = small ? [20, 872, 108, 784, 20, 872, 108][k] : [30, 830, 790][k], y = small ? H - (k < 4 ? 140 : 270) : [H - 190, H - 190, H - 370][k]; if (t > 3.2 + k * .3) s += fig(mv(tm.move, 'sport'), t, tm, x, y, z, { amp: .5 }) + box(x - (small ? 8 : 10), y + z * 1.24, small ? 84 : 120, 30, esc(tm.name) + ' · ' + tm.score, card + 'text-align:center;line-height:30px;font-weight:900;font-size:15px;overflow:hidden'); });
    return s;
  } },
  banner: { w: 360, h: 300, bg: 'transparent', draw(t, d) {
    const w = d.winners[0];
    return (w ? rays(180, 120, 170, t * 40, 'rgba(255,215,90,.8)') : '') + box(20, 20, 320, 260, '', card + `transform:scale(${back(seg(t, 0, .5))})`)
      + (w ? box(120, 36 - Math.abs(Math.sin(t * 5.2)) * 22, 120, 145, who(w, 'happy', 120)) + txt(20, 186, 320, d.winners.map((x) => esc(x.name)).join(' · '), 26, col(w.color), 'overflow:hidden') + txt(20, 232, 320, T('youRight') + ' 🎉', 20, '#0e9f6e') + confetti(360, 300, t % 2.4, 30, 3, 180, 100)
        : box(120, 40, 120, 145, d.losers[0] ? who(d.losers[0], 'sad', 120) : '') + txt(20, 190, 320, d.losers.map((x) => esc(x.name)).join(' · '), 24, '#3b1526', 'overflow:hidden') + txt(20, 232, 320, T(d.losers.length ? 'youWrong' : 'nobody') + ' ✗', 20, '#d6334c'));
  } }
};

let el = null, stage = null, job = null, timer = null, forced = null;
function frame(t) {
  if (!job) return;
  const sc = SCENES[job.kind], hb = job.opts.bottom || 0, s = Math.min(innerWidth / sc.w, (innerHeight - hb) / sc.h, job.opts.max || 9);
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  stage.innerHTML = sc.draw(t, job.data);
}
function loop(now) {
  if (!job) return;
  if (forced === null) {
    const t = (now - job.start) / 1000;
    if (job.opts.duration && t > job.opts.duration) { const next = job.opts.next; stop(); if (next) next(); return; }
    if (now - job.last > 30) { job.last = now; frame(t); }
  }
  job.raf = requestAnimationFrame(loop);
}
let voice = null, muted = false;
const SOUND = { win: ['fx_win', .55], lose: ['fx_lose', .9], tvwin: ['fx_tv', .5], rank: ['fx_rank', 0], champ: ['fx_champ', 0], start: ['fx_win', .3], tvstart: ['fx_tv', .2] };
function stop() {
  if (voice) { try { voice.stop(); } catch (e) {} voice = null; }
  if (job) cancelAnimationFrame(job.raf);
  job = null; clearTimeout(timer);
  if (el) el.remove();
  el = stage = null;
}
function play(kind, data, opts) {
  stop();
  const sc = SCENES[kind];
  el = document.createElement('div'); el.id = 'fx'; el.className = 'fx-' + kind;
  el.style.background = sc.bg;
  if (opts && opts.bottom) el.style.bottom = opts.bottom + 'px';
  stage = document.createElement('div'); stage.className = 'fx-stage';
  stage.style.width = sc.w + 'px'; stage.style.height = sc.h + 'px';
  el.appendChild(stage); document.body.appendChild(el);
  job = { kind, data, opts: opts || {}, start: performance.now(), last: 0 };
  frame(0);
  // الصوت يتبع إعداد الأصوات في هاتف التحكم
  if (!muted && SOUND[kind] && window.Sounds && C.audioReady && C.audioReady()) voice = Sounds.play(C.audio(), SOUND[kind][0], 1, SOUND[kind][1]);
  job.raf = requestAnimationFrame(loop);
}
window.Fx = { mute: (m) => { muted = !!m; }, svg, clean, def, parts: PARTS, partsFor, esc, play, stop, kind: () => (job ? job.kind : ''), frame: (t) => { forced = t; frame(t); } };
})();
