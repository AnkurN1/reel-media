import json, math
P='projects/excuse/'
def box(p,s,c,glow=0,**r): return dict({"shape":"box","pos":p,"size":s,"color":c,"glow":glow},**r)
def cyl(p,rad,h,c,**r): return dict({"shape":"cyl","pos":p,"size":[rad,h],"color":c},**r)
def props(*groups):
    it=[]
    for g in groups: it+= g if isinstance(g,list) else [g]
    return {"type":"props","items":it}
def dragon(x,z,s=1.0,fat=1.0,c="#3fa34d",belly="#f2d27a",face=1):
    # faces +Z (toward a camera on +Z)
    S=lambda v:v*s
    b=[box([x,S(3.2),z],[S(4.4)*fat,S(3.4)*fat,S(5.2)*fat],c),
       box([x,S(3.0),z+S(2.6)*fat],[S(3.0)*fat,S(2.6)*fat,0.2],belly),
       box([x,S(6.2),z+S(1.4)],[S(2.8),S(2.4),S(2.8)],c),
       box([x,S(5.7),z+S(3.0)],[S(2.0),S(1.2),S(1.2)],c),
       box([x-S(0.55),S(6.0),z+S(3.62)],[S(0.25),S(0.2),0.1],"#1c1a1a"),box([x+S(0.55),S(6.0),z+S(3.62)],[S(0.25),S(0.2),0.1],"#1c1a1a"),
       box([x-S(0.75),S(6.8),z+S(2.85)],[S(0.55),S(0.6),0.1],"#ffffff"),box([x+S(0.75),S(6.8),z+S(2.85)],[S(0.55),S(0.6),0.1],"#ffffff"),
       box([x-S(0.7),S(6.75),z+S(2.92)],[S(0.28),S(0.34),0.1],"#1c1a1a"),box([x+S(0.8),S(6.75),z+S(2.92)],[S(0.28),S(0.34),0.1],"#1c1a1a"),
       box([x-S(0.8),S(7.7),z+S(1.2)],[S(0.4),S(0.9),S(0.4)],"#f2d27a"),box([x+S(0.8),S(7.7),z+S(1.2)],[S(0.4),S(0.9),S(0.4)],"#f2d27a"),
       box([x-S(3.4)*fat,S(4.6),z-S(0.6)],[S(2.6),S(0.3),S(2.4)],"#2f7e3a",rotZ=0.5),box([x+S(3.4)*fat,S(4.6),z-S(0.6)],[S(2.6),S(0.3),S(2.4)],"#2f7e3a",rotZ=-0.5),
       box([x-S(1.2),S(0.8),z+S(1.6)],[S(1.2),S(1.6),S(1.2)],c),box([x+S(1.2),S(0.8),z+S(1.6)],[S(1.2),S(1.6),S(1.2)],c),
       box([x+S(2.6),S(1.6),z-S(3.4)],[S(1.0),S(1.0),S(3.2)],c,rotY=0.6)]
    return b
def sockmonster(x,z):
    return [cyl([x,2.6,z],1.1,5.2,"#f4f2ee"),box([x,4.2,z+1.05],[2.1,0.4,0.1],"#d0283c"),box([x,1.6,z+1.05],[2.1,0.4,0.1],"#d0283c"),
            box([x+1.1,0.5,z+0.6],[1.6,1.0,1.6],"#f4f2ee"),
            box([x-0.4,3.3,z+1.1],[0.35,0.35,0.1],"#1c1a1a"),box([x+0.4,3.3,z+1.1],[0.35,0.35,0.1],"#1c1a1a"),
            box([x-0.4,3.75,z+1.1],[0.5,0.12,0.1],"#1c1a1a",rotZ=-0.4),box([x+0.4,3.75,z+1.1],[0.5,0.12,0.1],"#1c1a1a",rotZ=0.4),
            box([x,2.7,z+1.1],[0.6,0.3,0.1],"#5a2a40")]
def oven(x,z,asleep=False):
    if asleep:
        return [box([x,0.9,z],[3.4,1.8,2.4],"#9aa0a8"),box([x,1.9,z+0.2],[3.6,0.25,2.6],"#5a7ad0"),box([x-1.5,2.05,z],[0.9,0.5,1.8],"#f4f2ee"),
                box([x-1.75,1.3,z+1.25],[0.5,0.1,0.1],"#1c1a1a"),box([x-0.9,1.3,z+1.25],[0.5,0.1,0.1],"#1c1a1a")]
    return [box([x,1.8,z],[2.6,3.6,2.4],"#9aa0a8"),box([x,1.5,z+1.22],[2.0,1.6,0.1],"#2a2a30"),box([x,1.5,z+1.28],[1.6,1.2,0.1],"#e07a30",0.6),
            box([x-0.5,3.0,z+1.22],[0.4,0.4,0.1],"#1c1a1a"),box([x+0.5,3.0,z+1.22],[0.4,0.4,0.1],"#1c1a1a")]
def dishes(x,y,z,n=9):
    return [box([x+(0.15 if i%2 else -0.1),y+i*0.32,z],[1.6,0.22,1.6],"#f4f2ee" if i%3 else "#9ad0e8") for i in range(n)]
def medal(x,z,r=0.5,y=None):
    y=y if y is not None else r+0.1
    return [cyl([x,y,z],r,r*0.25,"#f2c230",rotX=1.5708),cyl([x,y,z+r*0.13],r*0.6,0.05,"#d4a020",rotX=1.5708),
            box([x,y+r*1.5,z],[r*0.5,r*1.6,0.05],"#d0283c")]
def bridge(x,z):
    return [box([x,1.4,z],[26,0.6,4],"#8a6a4a"),box([x-12,0.7,z],[1,1.4,4],"#6a4a34"),box([x+12,0.7,z],[1,1.4,4],"#6a4a34"),
            box([x,2.3,z+1.9],[26,0.3,0.3],"#6a4a34"),box([x,2.3,z-1.9],[26,0.3,0.3],"#6a4a34")]
INT={"lights":{"hemi":{"sky":"#e6ddd2","ground":"#8a7a6a","intensity":1.9},"key":{"color":"#fff0dc","intensity":1.8,"from":[0.5,0.8,0.7],"shadow":True}}}
def cam(p,t,p1,t1=None,shake=None,fov=50):
    c={"fov":fov,"keys":[{"u":0,"pos":p,"target":t},{"u":1,"pos":p1,"target":t1 or t,"ease":"linear"}]}
    if shake: c["shake"]=shake
    return c
def close(x,z,d=8,dx=0.0):  # close-up on actor at (x,z), camera on +Z
    return cam([x+dx,4.7,z+d],[x,4.6,z],[x+dx*0.8,4.7,z+d*0.85],[x,4.6,z])
def med(x,z,d=12,dx=0.0):
    return cam([x+dx,4.3,z+d],[x,3.9,z],[x+dx*0.8,4.3,z+d*0.87],[x,3.9,z])
def A(ch,x,z,yaw,faces,clips=None,**kw):
    fl=[{"f":0,"v":faces[0]}]+[{"word":w,"v":v} for w,v in faces[1:]]
    d=dict(character=ch,pos=[x,z],yaw=yaw,faces=fl,**kw)
    if clips: d["clips"]=[{"clip":c,"at":-100} if w is None else {"clip":c,"word":w} for c,w in clips]
    return d
SC={"plaza":dict(set="tabletPlaza",look="DAY_COOL",shadow={"focus":[0,0,-4],"extent":40}),
    "street":dict(set="fireStreet",setParams={"flames":False},look="DAY_SUN",lookOverrides={"fog":{"color":"#c4d2ec","density":0.0028}},shadow={"focus":[0,0,-6],"extent":40}),
    "kitchen":dict(set="kitchen",setParams={"chairs":[],"table":None},look="INTERIOR_NEUTRAL",lookOverrides=INT,shadow={"focus":[-4,3,-3],"extent":26}),
    "rain":dict(set="waterStreet",look="RAIN_OVERCAST",shadow={"focus":[0,0,-8],"extent":50}),
    "dry":dict(set="waterStreet",look="DAY_SUN",shadow={"focus":[0,0,-8],"extent":50})}
RAIN={"type":"rain","count":900,"box":[34,22,10],"centre":[0,10,-12],"opacity":0.22}
S=[]
def shot(cue,scene,camera,actors=(),vfx=(),**kw):
    d=dict(id=f"s{len(S)+1}",cue=cue,camera=camera,actors=list(actors),vfx=list(vfx)); d.update(SC[scene]); d.update(kw); S.append(d)
# kitchen helpers: actors near (-4,-3), camera around (9,4.5,2.5)
def kcam(tx,tz,d=1.0,ty=4.0):
    return cam([tx+12*d,4.6,tz+5*d],[tx,ty,tz],[tx+10.4*d,4.6,tz+4.3*d],[tx,ty,tz])
# 1 hook: pip in front, dragon behind
shot(0,"plaza",cam([0.5,4.6,13],[0,5.5,-4],[0.3,4.5,10.5],[0,5.2,-4]),
     [A("pip",-1.4,0,10,["neutralTalk",(4,"smug")],talk=[0,8])],[props(dragon(3.5,-9,1.0))],sound="hit")
shot(9,"plaza",close(0,0,dx=-1.5),[A("teacher",0,0,-15,["angryTalk",(13,"angryFrown")],[("pointUp",10)],talk=[9,13])],[])
shot(17,"plaza",close(0,0,dx=1.2),[A("pip",0,0,15,["neutralTalk",(19,"smug")],[("shrugOut",19)],talk=[17,20])],[])
shot(23,"plaza",cam([0,5,10],[0,5,0],[0,6,15],[0,8,-8],fov=52),
     [A("pip",-2.4,1,30,["blank",(26,"bigHappy")],look=[0,-0.05]),A("teacher",2.2,1,-30,["hollowShock",(27,"scream")],[("armsUp",27)],look=[0,-0.05])],
     [props(dragon(0,-9,1.4))],sound="whoosh")
shot(29,"street",med(0,0,dx=2),[A("baker",-1.6,0,25,["worried",(36,"deadpan")],[("reachForward",33)],talk=[29,38])],[props(oven(2.2,-1))])
shot(39,"street",cam([1,3.6,9],[0,1.8,-1],[0.6,3.4,7.6],[0,1.8,-1]),[A("baker",-3.2,-2,30,["blank",(41,"deadpan")])],[props(oven(0.5,-1,True))],
     sfx=[{"type":"pop_soft","word":40}])
shot(43,"kitchen",kcam(-4,-3),[A("dad",-4,-3,70,["worried",(49,"nervous")],[("shrugOut",46)],talk=[43,52])],[props(box([-6.5,1.6,-4.5],[3,3.2,2],"#8a5a34"),dishes(-6.5,3.4,-4.5,10))])
shot(53,"kitchen",kcam(-4,-3,0.7,4.4),[A("dad",-4,-3,70,["hollowShock",(54,"scream")],[("armsUp",54)])],[props(dishes(-6.5,3.4,-4.5,10),box([-6.5,1.6,-4.5],[3,3.2,2],"#8a5a34"))],
     camera_shake=None,sound="hit")
S[-1]["camera"]["shake"]=[{"f0":2,"f1":14,"ampDeg":[0.5,0.5],"mode":"alt","decay":0.75}]
S[-1].pop("camera_shake")
shot(57,"street",cam([2,4.6,15],[-0.5,3.8,-2],[1.5,4.5,13],[-0.5,3.8,-2]),
     [A("grandma",-3,-1,30,["dotSmile",(60,"happyArcs")],[("wave",59)]),A("baker",2,-2,-30,["happyArcs",(61,"dotSmile")],[("wave",60)])],[])
shot(62,"plaza",close(0,0,dx=1),[A("pip",0,0,10,["smug",(66,"bigHappy"),(68,"smug")],[("handUpQuick",64)],talk=[62,69])],[])
shot(70,"kitchen",cam([0,6.5,19],[0,4,-4],[0,6,16.5],[0,4,-4],fov=55),
     [A("pip",0,1,0,["deadpan",(78,"smug")],talk=[70,80])],
     [props(dragon(3.2,-3,0.45),dragon(1.5,-8,0.4),dragon(-2,-8.5,0.38),sockmonster(-3.4,-2.5))])
shot(81,"rain",cam([2,5,14],[0,5,-10],[1.5,4.6,11],[0,4.6,-10]),
     [A("grandma",-2,-2,15,["worried",(86,"nervous")]),A("baker",1.6,-4,-15,["worried"])],[RAIN],sfx=[{"type":"whoosh_air","word":82}])
shot(89,"rain",cam([4,9,22],[-1,1,-14],[3,8,19],[-1,1,-14]),
     [A("mayor",3,0,-20,["hollowShock",(91,"scream")],[("armsUp",92)]),A("teacher",-2,1,15,["worried"],[("armsUp",None)])],
     [RAIN,{"type":"water","pos":[0,0.6,-30],"size":[40,50]},props(bridge(0,-16))],sound="hit")
shot(95,"rain",close(0,0,dx=-1.2),[A("mayor",0,0,-10,["worried",(98,"nervous")],[("shrugOut",97)],talk=[95,100])],[RAIN])
shot(101,"rain",med(0,0,10,dx=1),[A("pip",0,0,10,["neutralTalk",(103,"smug")],[("handUpQuick",103)]),A("mayor",3,-3,-30,["nervous",(104,"blank")])],[RAIN])
shot(106,"rain",close(0,0,dx=1.4),[A("pip",0,0,10,["smug",(110,"neutralTalk"),(112,"smug")],[("shrugOut",108)],talk=[106,119])],[RAIN])
shot(112,"rain",cam([3,6,10],[0,3,-14],[2,5,7],[0,2,-14]),[],
     [RAIN,{"type":"water","pos":[0,0.6,-30],"size":[40,50]},props(dragon(0,-24,1.6))],sfx=[{"type":"riser","at":0,"lead":0.0,"gain":-4}])
shot(120,"dry",cam([1,5,16],[0,4.4,-6],[0.6,5,13],[0,4.4,-6]),
     [A("mayor",-3,0,20,["blank",(121,"bigHappy")],[("armsUp",121)]),A("pip",0.6,1,0,["smug"]),A("grandma",3.4,-1,-20,["bigHappy"],[("cheerLoop",None)])],
     [props(dragon(0,-14,1.1,fat=1.6))],sound="hit")
shot(123,"plaza",med(0,0,10,dx=2),[A("mayor",-1.2,0,40,["dotSmile",(127,"bigHappy")],[("presentPlate",125)]),A("pip",1.8,0.4,-50,["blank",(127,"smug")])],
     [props(medal(0.3,1.5,0.45,3.4))])
shot(129,"plaza",close(0,0,dx=1),[A("pip",0,0,10,["deadpan",(133,"smug")],[("shrugOut",131)],talk=[129,135])],[])
shot(136,"plaza",cam([3,6,22],[0,4,-2],[2,7,18],[0,5,-2],[{"f0":20,"f1":60,"ampDeg":[0.25,0.35],"mode":"random"}]),
     [A("mayor",-5,2.5,60,["grittedAngry"],[("reachForward",None)]),A("teacher",5,2.5,-60,["grittedAngry"],[("reachForward",None)]),
      A("baker",-3,4.5,40,["scream"],[("armsUp",None)]),A("dad",3.2,4.5,-40,["nervous"],[("reachForward",None)])],
     [props(medal(0,-1,5.5))],sound="hit")
shot(145,"plaza",cam([0.5,4.8,12],[0.8,5.2,-4],[0.3,4.7,10],[0.8,5,-4]),
     [A("pip",-1.4,0,10,["neutralTalk",(149,"smug"),(151,"bigHappy"),(155,"dotSmile")],[("pointUp",146),("wave",155)],talk=True)],
     [props(dragon(3.5,-9,1.0,fat=1.5))])
json.dump({"audio":"audio/excuse.wav","width":720,"height":1280,"names":["Pip"],"sfx":[],"endHoldFrames":30,"shots":S},open(P+'story.json','w'),indent=1)
