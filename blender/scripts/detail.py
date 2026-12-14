# Furniture and architectural changes specific to the reference footage
c=col(B,'奶油沙发 · 拼缝与靠包')
for i,x in enumerate((2.22,3.43,4.64)):
    box(c,'悬浮底脚','darkOak',x,4.67,-5.553,1.1,.83,.11,.026)
    oval(c,'坐垫','ivory',x,4.73,-5.32,1.216,1.036,.44,.302)
    oval(c,'腰靠','ivory',x,4.317,-5.055,1.216,.323,.482,.384).rotation_euler.x=-.12
    oval(c,'头枕','ivory',x,4.24,-4.838,1.211,.347,.351,.46).rotation_euler.x=-.14
    def powr(x):return math.copysign(abs(x)**.302,x)
    curve(c,'滚边','linen',[v(x+.607*powr(cos(a*pi/64)),4.73+.516*powr(sin(a*pi/64)),-5.322) for a in range(128)],.004,True)
for x in [1.61,5.25]:oval(c,'扶手','ivory',x,4.69,-5.18,.245,.971,.601,.41)
for x,z,h,k,tilt in [(2.02,4.73,-4.98,'stripe',.72),(3.49,4.6,-4.898,'linen',.31),(4.75,4.6,-4.9,'duvet',.36)]:
    o=oval(c,'散枕',k,x,z,h,.521,.168,.459,.49)
    o.rotation_euler=(-tilt,random.uniform(-.29,.32),random.uniform(-.24,.24))
c=col(M,'书房玻璃及扶壁')
box(c,'白色扶壁','plaster',4.22,3.562,-1.53,.28,.214,2.625)
box(c,'通高玻璃','railGlass',2.428,3.78,-1.06,4.697,.012,1.679)
for x in (1.62,3.165,4.775):box(c,'接缝','glassEdge',x,3.78,-1.063,.006,.014,1.69)
for x in (1.29,3.63,4.27):
    box(c,'嵌入筒灯','coal',x,3.525,-3.147,.055,.055,.011,.005)
    box(c,'灯芯','whiteLight',x,3.525,-3.154,.039,.039,.004)
c=col(B,'电梯与琴区')
for base,height,z in [(-5.62,2.48,3.26),(-2.84,2.52,2.729)]:
    x=6.581 if base<-4 else 6.444
    box(c,'门套','black',x,z,base+height/2,.797,.112,height,.003)
    for side in (-1,1):box(c,'拉丝门','metal',x+.164*side,z+.058,base+1.104,.324,.012,2.193)
    box(c,'呼梯键','frame',x-.524,z+.015,base+1.148,.075,.05,.169,.009)
    box(c,'指示灯','ember',x-.524,z+.042,base+1.178,.015,.002,.011)
box(c,'竖灯槽','lightline',8.563,2.86,-2.945,.052,.084,5.39)
box(c,'钢琴衬墙','plaster',9.565,2.78,-2.92,1.87,.24,5.4)
box(c,'投影镜头','lens',3.145,3.816,-3.336,.05,.012,.044,.005)
box(c,'谱架','walnut',9.74,5.51,-4.44,.484,.038,.349,.01).rotation_euler.x=-.35
for side in (-1,1):
    box(c,'乐谱','paper',9.74+side*.108,5.536,-4.429,.208,.006,.305).rotation_euler.x=-.35
curve(c,'支架','frame',[v(9.74,5.51,-5.62),v(9.74,5.51,-4.44)],.015)
for j in range(3):
    a=j*2*pi/3
    curve(c,'脚','frame',[v(9.74,5.51,-5.44),v(9.74+.26*cos(a),5.51+.26*sin(a),-5.605)],.012)
def bouquet(c,x,z,h,size,flower='blue',count=5):
    u=random.uniform
    oval(c,'花瓶','glass',x,z,h+.136*size,.159*size,.162*size,.273*size,.44)
    for i in range(count):
        a=i*2.41;end=v(x+cos(a)*.124*size,z+sin(a)*.124*size,h+u(.37,.515)*size)
        mid=v(x+cos(a)*.042*size,z+sin(a)*.042*size,h+.248*size)
        curve(c,'花茎','leaves0',[v(x-.035*size*cos(a),z-.035*size*sin(a),h+.018),mid,end],.0032*size)
        for j in range(2):
            p=mid.lerp(end,.12+j*.32)
            o=oval(c,'叶','leaves1',p.x+.038*cos(a),-p.y+.039*sin(a),p.z,.115*size,.049*size,.012*size,.93)
            o.rotation_euler=(.2,-.55,-a)
        for j in range(13):
            b=j*2.4;r=.062*math.sqrt(j/13)*size
            p=end+Vector((cos(b)*r,sin(b)*r,.039*size*math.sqrt(1-j/13)))
            objk=flower if i%3 else 'porcelainFlower'
            o=oval(c,'花球',objk,p.x,-p.y,p.z,.049*size,.048*size,.037*size,.89)
            o.rotation_euler=(u(-1,1),u(-1,1),b)
c=col(G,'厨房细部')
# Tall refrigerator, twin oven, integrated backsplash and suspended brass tube.
box(c,'嵌入式冷藏柜','screen',.814,4.877,1.18,.057,.514,2.17,.006)
box(c,'拉手','frame',.855,4.649,1.23,.028,.026,1.08,.006)
box(c,'冰箱分缝','coal',.848,4.875,.81,.009,.51,.009)
box(c,'岩板背墙','marble',.105,1.58,1.305,.035,2.88,.79)
box(c,'柜门缝','line',.543,1.539,2.23,.01,2.78,.005)
for z in (1.19,1.84,2.5,3.12,4.23):
    box(c,'抽屉把手','metal',.793,z,.757 if z<4 else .613,.026,.323,.014,.004)
for z in (1.14,1.72,2.316):
    box(c,'水槽柜缝','line',z+.84,1.273,.413,.006,.008,.81)
box(c,'台盆边缘','metal',2.58,.761,.922,.645,.431,.006,.003)
oval(c,'下嵌水槽','wetStone',2.58,.761,.927,.566,.384,.007,.41)
oval(c,'排水','metal',2.58,.761,.932,.073,.073,.003)
for z in (2.16,2.65):
    oval(c,'燃气灶','frame',.48,z,.961,.20,.20,.037,.42)
oval(c,'铸铁珐琅锅','coral',.48,2.652,1.044,.238,.238,.144,.51)
oval(c,'锅盖','coral',.48,2.652,1.119,.26,.26,.034,.8)
oval(c,'锅钮','black',.48,2.652,1.15,.042,.042,.048,.52)
for x in (2.441,2.517):
    curve(c,'透明灯罩','glass',[v(x,1.62,2.181),v(x,3.637,2.181)],.036)
    curve(c,'吊灯','brass',[v(x,1.66,2.173),v(x,3.596,2.173)],.011)
box(c,'顶座','brass',2.48,2.63,2.881,.079,1.64,.034,.006)
bouquet(c,3.464,.835,.922,1,'blue')
bouquet(c,2.48,2.49,.79,.768,'bloom',6)
oval(c,'圆垫','linen',2.56,3.43,.79,.408,.408,.007)
oval(c,'玻璃杯','glass',2.56,3.43,.882,.103,.103,.187,.41)
oval(c,'果汁','bloom',2.942,2.049,.85,.075,.075,.123,.29)
oval(c,'果汁杯','glass',2.942,2.049,.87,.083,.084,.162,.32)
curve(c,'杯匙','brass',[v(2.94,2.049,.811),v(2.903,1.99,1.01)],.004)
# Lowered ceiling margins and slotted air returns
box(c,'吊顶','plaster',2.18,.48,2.767,4.21,.84,.253)
box(c,'吊顶','plaster',5.687,2.753,2.766,2.913,5.456,.258)
for i in range(7):
    box(c,'回风口','coal',4.227,2.37,2.666+i*.017,.009,4.17,.009)
box(c,'厨房吊顶','plaster',.44,3.464,2.805,.829,6.845,.19)
for z in (1.78,3.36,4.98):
    box(c,'灯圈','frame',1.33,z,2.89,.058,.058,.024,.008)
    box(c,'灯珠','whiteLight',1.33,z,2.875,.035,.035,.008)
for i in range(11):
    o=box(c,'百叶帘','linen',2.42,.144,2.385-.029*i,2.69,.044,.005)
    o.rotation_euler.x=.28
def art(c,x,z,h,w,d):
    box(c,'画框','darkOak',x,z,h,w,.039,d,.004)
    box(c,'卡纸','paper',x,z+.023,h,w-.032,.008,d-.032)
    box(c,'版画','art1',x,z+.029,h,w*.664,.005,d*.69)
art(c,4.11,.088,1.694,.361,.511)
art(col(G,'玄关及健身区'),3.09,8.041,1.486,.39,.438)
# Ground-level glass jamb trim, stair enclosure
for h in (0,3.12):
    cc=col(G if not h else U,'梯厅')
    for x in (7.15,8.76,10.452):box(cc,'玻璃夹具','metal',x,2.748,h+.137,.039,.032,.193,.004)
box(col(G,'玄关及健身区'),'玄关上柜','lacquer',4,8.22,2.772,2.443,.58,.218)
c=col(B,'相墙与边柜')
oval(c,'花器','coal',2.38,3.486,-4.663,.208,.184,.235,.76)
for j in range(7):
    a=j*2.4
    pts=[v(2.38,3.486,-4.61),v(2.38+.21*cos(a),3.49+.08*sin(a),-4.471),v(2.38+.45*cos(a),3.48+.165*sin(a),-4.46+random.random()*.25)]
    curve(c,'花枝','darkOak',pts,.005)
    for t in (.34,.63,.89):
        q=pts[1].lerp(pts[2],t);oval(c,'花苞','oak',q.x,-q.y,q.z,.031,.029,.022,.86)
box(c,'小边几','darkOak',5.642,4.65,-5.38,.332,.43,.48,.017)
bouquet(c,5.643,4.652,-5.14,.694,'porcelainFlower',4)
# black accent art and ribbed plaster on the projection wall
c=col(B,'投影墙')
box(c,'吸音板','white',1.14,10.966,-4.225,1.024,.08,2.76)
for i in range(62):
    box(c,'斜向肌理','plaster',1.14,10.91,-5.34+i*.034,.92,.021,.016,.006).rotation_euler.y=-.27
box(c,'落地画','black',1.078,10.63,-4.99,.745,.044,1.196,.012).rotation_euler.x=-.11
for j in range(2):
    oval(c,'构成','oak',1.078,10.55+j*.046,-5.232+j*.501,.462,.026,.461,1)
for i in range(5):box(c,'书','spines'+str(i),3.09,10.754,-5.253+i*.042,.30,.227,.038,.005)
c=col(U,'淋浴区')
box(c,'微水泥墙','bathStone',4.456,1.77,4.51,.04,3.348,2.78)
box(c,'灯槽','lightline',4.419,1.75,5.895,.035,3.31,.037)
box(c,'吊顶','plaster',2.19,1.77,6.011,4.156,3.397,.208)
box(c,'玻璃立边','glassEdge',3.277,2.186,4.31,.013,.012,2.38)
box(c,'收口','metal',3.277,1.19,3.137,.03,2,.023)
box(c,'花洒立柱','metal',4.416,1.215,4.68,.034,.035,1.22,.007)
box(c,'开关','metal',4.417,1.616,4.226,.063,.189,.197,.011)
for i in range(6):box(c,'暖毛巾架','metal',3.65,.154,4.208+.095*i,.573,.041,.023,.008)
box(c,'浴巾','linen',3.57,.196,4.343,.356,.064,.709,.024)
for x in (3.42,3.65):
    box(c,'架柱','metal',x,.126,4.451,.027,.041,.846,.006)
bouquet(c,.411,2.767,3.981,.814,'porcelainFlower',3)
def curtain(c,x,z,w,lo,hi,material):
    vs=[];fs=[];a=210;b=23
    for j in range(b+1):
        t=j/b
        for i in range(a+1):
            q=i/a;angle=q*w*38+.25*sin(q*51+t*2)
            vs.append(v(x+(q-.5)*w,z+.033*sin(angle)+.012*cos(2*angle+t),lo+(hi-lo)*t+.013*(1-t)*sin(angle)))
            n=len(vs)-1
            if j*i:fs.append((n-a-2,n-a-1,n,n-1))
    mesh('落地纱帘',vs,fs,material,c,True)
curtain(c,1.801,.175,2.944,3.174,5.89,'veil')
c=col(U,'主卧细部')
curtain(c,2.242,10.876,4.191,3.156,5.974,'veil')
box(c,'窗帘盒','plaster',2.266,10.566,5.928,4.39,.157,.319)
box(c,'床头木饰面','walnut',4.418,9.011,3.744,.052,3.276,.726)
box(c,'线灯','lightline',4.388,9.011,4.102,.012,3.265,.014)
box(c,'床头吊灯','ember',4,7.84,4.255,.04,.04,.016)
for z in (8.61,9.54):
    oval(c,'软枕','linen',4.006,z,3.855,.384,.805,.362,.541).rotation_euler.y=.56
# A draped duvet with folds around both side edges and a turned-back hem
def duvet(x,z,width,length,k):
    vv=[];ff=[];a=96;b=130
    for j in range(b+1):
        q=j/b*2-1;side=max(0,abs(q)-.799)/.201
        for i in range(a+1):
            t=i/a;end=max(0,.152-t)/.152
            r=.014*sin(q*16+t*3)+.009*cos(q*34+sin(t*8))+.004*sin(q*61+t*10)+.008*cos(20*t+q*9)
            fold=(.023*sin(32*q+2*t)+.011*sin(57*q+3*t))*end
            edge=.03*sin(31*t+q*3)+.013*sin(47*t+q)
            dx=length*(t-.152)+length*.145*end**1.58+fold
            dz=(q/.799*width*.5)-math.copysign(side**1.41*width*.088,q)+edge*side
            h=3.847-.323*side**1.64-.291*end**1.6+.214*end*side+r+.058*math.exp(-((t-.92)*26)**2)
            vv.append(v(x+dx,z+dz,h))
            n=len(vv)-1
            if j*i:ff.append((n-a-2,n-1,n,n-a-1))
    o=mesh('垂边薄被',vv,ff,k,c,True)
    mod=o.modifiers.new('夹棉','SOLIDIFY');mod.thickness=.018
    curve(c,'缝边','linen',vv[-a-1:],.005)
duvet(2.105,9.07,1.841,1.92,'duvet')
c=col(U,'衣帽间')
box(c,'黑色磁吸灯轨','frame',1.649,4.051,6.09,3.053,.019,.022)
box(c,'长凳','ivory',1.516,5.17,3.34,.92,1.23,.44,.109)
for x in (1.18,2.98):
    box(c,'吊灯','coal',x,4.051,5.99,.052,.052,.209,.016)
    box(c,'灯珠','whiteLight',x,4.051,5.881,.043,.043,.012)
# Refreshment table, foliage and rug edge seen across the double-height room.
c=col(B,'茶几与花艺')
box(c,'矮几台面','black',1.72,6.22,-5.104,.47,.49,.039,.006)
box(c,'矮几底座','black',1.72,6.22,-5.35,.155,.344,.484,.005)
box(c,'矮几底盘','black',1.72,6.22,-5.584,.425,.436,.025,.005)
oval(c,'烟玻花瓶','glass',1.72,6.22,-4.91,.212,.211,.356,.58)
for i in range(14):
    a=i*2.394
    p=v(1.72,6.22,-4.82);q=p+v(.31*cos(a),.32*sin(a),random.uniform(.29,.77))
    curve(c,'枝','stem',[v(1.69+.02*cos(a),6.22,-5.082),p,q],.0035)
    for j in range(6):
        t=p.lerp(q,.23+j*.147)
        o=oval(c,'叶','leaves'+str((i+j)%3),t.x+.044*cos(a+j),-t.y+.05*sin(a+j),t.z,.154,.066,.009,.88)
        o.rotation_euler=(.38,-.37,-a-j)
for i in range(3):
    m=.045+i*.009
    curve(c,'地毯收边','rug',[v(x,z,-5.595) for x,z in [(1.34+m,5.18+m),(1.34+m,9.54-m),(6.84-m,9.54-m),(6.84-m,5.18+m)]],.0025,True)
c=col(G,'梯厅')
for z,h,theta in [(1.4,.735,.591),(2.697,2.285,-.591)]:
    box(c,'踏步收口','plaster',8.28,z,h,2.831,.07,.296,.006).rotation_euler.y=-theta

box(c,'过道门','frame',10.485,.935,2.651,.054,1.23,2.18)
box(c,'磨砂门','frosted',10.442,.935,2.651,.026,1.141,2.081)
c=col(N,'邻宅细部')
for x in (-3.82,3.85,12.07):
    box(c,'雨棚','roof',x,-7.379,5.68,7.19,.391,.144)
    box(c,'横向腰线','roofRib',x,-7.43,3.287,7.219,.418,.265)
    for i in (-1,1):
        box(c,'立面窗','frame',x+1.727*i,-7.32,4.481,2.263,.169,1.938)
        box(c,'立面玻璃','windowDark',x+1.727*i,-7.226,4.48,2.148,.062,1.805)
        for offset in (-.63,.63):box(c,'窗框','frame',x+i*1.727+offset,-7.189,4.481,.041,.061,1.91)
    for i in range(7):
        box(c,'格架','frame',x-1.48+.484*i,-7.39,6.642,.079,1.86,.084)
    for i in (-1,1):box(c,'立柱','roof',x+1.49*i,-7.051,6.08,.136,.136,1.216)
    box(c,'屋顶格架','roof',x,-6.55,6.645,3.336,.111,.102)
# Soft blue daylight above the glass inset and a recessed door for the service lobby
c=col(M,'书房玻璃及扶壁')
box(c,'白色窗槛','plaster',2.04,3.688,-2.729,4.04,.161,.225,.009)
for i in range(7):box(c,'筒灯','coal',1.03+i*.61,1.588,-.237,.057,.057,.042,.007)
c=col(B,'电梯与琴区')
curve(c,'琴凳横撑','black',[v(8.855,4.896,-5.482),v(9.431,4.896,-5.482)],.019)
for i in (-1,1):
    curve(c,'吉他支脚','black',[v(9.29,5.844,-5.346),v(9.29+i*.199,5.916,-5.589)],.021)
    curve(c,'吉他支脚','black',[v(9.29,5.844,-5.346),v(9.29+i*.153,5.752,-5.589)],.018)
box(col(G,'玄关及健身区'),'玄关摆件','coal',3.11,8.061,1.45,.329,.018,.396)
