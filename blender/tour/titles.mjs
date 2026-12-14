import fs from 'node:fs';
const route=JSON.parse(fs.readFileSync('blender/tour/route.json'));
let ass=`[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Film,Songti SC,119,&H00F2FCFF,&H00F2FCFF,&HE5161514,&H7313110A,0,0,0,0,100,100,16,0,1,1,3,5,0,0,0,1
Style: Room,PingFang SC,58,&H00F8FDFF,&H00FFFFFF,&HCC1D160F,&H80141610,0,0,0,0,100,100,4,0,1,1,2,4,0,0,0,1
Style: Small,Avenir Next,34,&H00F2FCFF,&H00FFFFFF,&HC9181009,&H7815120A,-1,0,0,0,100,100,6,0,1,1,2,4,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
function time(t){return '0:0'+Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')}
const add=(a,b,style,text)=>{ass+='Dialogue: 0,'+time(a)+','+time(b)+','+style+',,0,0,0,,'+text+'\n'};
const r=String.raw;
add(.38,4.88,'Film',r`{\pos(549,843)\fad(720,670)\blur1.3}采光井下`);
add(.76,4.88,'Small',r`{\an5\pos(542,948)\fad(700,670)\blur.7\fsp7}A   /   ROOM TOUR`);
const label={'一层':'01','后院':'01','地下':'B1','夹层':'M','二层':'02'};
const skip=[0,33,42,51,66,78+33];
for(const {start,end,room,floor} of route.cuts){
 const sec=start/24;if(skip.includes(sec))continue;
 const a=sec+.18,b=Math.min(end/24-.15,a+2.78);
 const title=room==='推门入院'?'后院':room==='下行楼梯'?'通往夹层':room==='主浴室'?'主卫':room;
 add(a,b,'Small',r`{\pos(74,1542)\fad(310,430)\blur.75}`+label[floor]+r`{\fsp1\p1}m 17 -1 l 93 -1 93 1 17 1{\p0}`);
 add(a+.068,b,'Room',r`{\pos(73,1604)\fad(310,430)\blur.74}`+title);
}
fs.writeFileSync('blender/tour/rooms.ass',ass);
