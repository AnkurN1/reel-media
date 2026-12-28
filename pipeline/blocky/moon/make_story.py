import json
P='projects/moonfull/'
W=json.load(open(P+'words.json'))['words']
def moon(x,y,z,s,eyes,mouth=0,follow=None,night=True):
    f=z+s*0.11
    it=[{"shape":"box","pos":[x,y,z],"size":[s,s,s*0.2],"color":"#a89c74" if night else "#fff3c4","glow":0.0 if night else 0.4}]
    for i,dx in enumerate((-0.22,0.22)):
        o=eyes>i
        it.append({"shape":"box","pos":[x+dx*s,y+0.08*s,f],"size":[s*0.2,s*0.22 if o else s*0.035,0.3],"color":"#2a1c30"})
        if o: it.append({"shape":"box","pos":[x+dx*s-0.04*s,y+0.12*s,f+0.2],"size":[s*0.05,s*0.05,0.2],"color":"#ffffff","glow":0.25 if night else 1.2})
    it.append({"shape":"box","pos":[x,y-0.25*s,f],"size":[s*0.2 if mouth else s*0.3,s*mouth if mouth else s*0.04,0.3],"color":"#5a2a40" if mouth else "#8a6a70"})
    d={"type":"props","items":it}
    if follow is not None: d["follow"]=follow
    return d
def box(p,s,c,glow=0): return {"shape":"box","pos":p,"size":s,"color":c,"glow":glow}
def props(*i): return {"type":"props","items":list(i)}
def cake(x,y,z):
    return props(box([x,y,z],[1.6,0.7,1.2],"#f7a8c4"),box([x,y+0.42,z],[1.7,0.15,1.3],"#fff6ee"),box([x,y+0.75,z],[0.3,0.5,0.3],"#d0283c",0.5))
def table(x,z): return props(box([x,2.0,z],[4,0.3,2.4],"#8a5a34"),box([x-1.6,1.0,z],[0.3,2,0.3],"#6a4226"),box([x+1.6,1.0,z],[0.3,2,0.3],"#6a4226"))
def truck(x,z):
    return props(box([x,3.2,z],[7,3.6,3],"#f4f2ee"),box([x-4.6,2.4,z],[2.2,2.4,3],"#f28aa8"),box([x,3.4,z+1.55],[3,1.6,0.1],"#2b3a67"),
      box([x,5.4,z],[7.2,0.6,3.2],"#f28aa8"),box([x,7.2,z],[1.4,1.6,1.4],"#d9a060"),box([x,8.6,z],[1.8,1.4,1.8],"#f7a8c4",0.3),
      box([x-2.6,1.0,z+1.4],[1.4,1.4,0.6],"#1c1a1a"),box([x+2.4,1.0,z+1.4],[1.4,1.4,0.6],"#1c1a1a"))
def cam(p,t,p1,t1=None,shake=None,fov=50):
    c={"fov":fov,"keys":[{"u":0,"pos":p,"target":t},{"u":1,"pos":p1,"target":t1 or t,"ease":"linear"}]}
    if shake: c["shake"]=shake
    return c
def A(ch,x,z,yaw,faces,clips=None,**kw):
    fl=[{"f":0,"v":faces[0]}]+[{"word":w,"v":v} for w,v in faces[1:]]
    d=dict(character=ch,pos=[x,z],yaw=yaw,faces=fl,**kw)
    if clips: d["clips"]=[{"clip":c,"at":-100} if w is None else {"clip":c,"word":w} for c,w in clips]
    return d
S=[]
def shot(cue,camera,actors=(),vfx=(),night=False,**kw):
    S.append(dict({"id":f"s{len(S)+1}","cue":cue,"set":"fireStreet","setParams":{"houses":{"lit":0.7}},
      "look":"NIGHT_EMBER" if night else "DUSK_MAGENTA","shadow":{"focus":[0,0,-6],"extent":40},
      "camera":camera,"actors":list(actors),"vfx":list(vfx)},**kw))
SKY=(4,15,-45)
CL=cam([0,4.6,9.8],[0,4,0],[0,4.6,8.4])          # close medium on the origin
# 1 the rule
shot(0,cam([3,5.6,17],[0,7,-20],[2,5,12.5],[0,6.5,-20]),[A("pip",0,-1,10,["neutralTalk",(4,"worried")],[("walk",None)],to=[0.6,1])],[moon(*SKY,10,0,night=False)])
shot(8,cam([1,7,0],[3,13,-45],[2,10,-14],None),[],[moon(*SKY,10,0)],night=True,sound="whoosh")
# 2 town life
shot(14,cam([1,4.4,11],[-1.5,3.8,-2],[0.5,4.4,10]),[A("grandma",-4,-2,90,["happyArcs",(20,"deadpan")],[("walk",None)],to=[-2.6,-2])],[])
shot(20,cam([0,4.6,9],[-2,4,-2],[-0.4,4.6,8]),[A("grandma",-2,-2,20,["dotSmile",(21,"smug")],[("wave",21)])],[])
shot(23,cam([0,4.6,10],[0,3.8,0],[0,4.6,8.6]),[A("baker",-1.5,0,10,["happyArcs",(28,"hollowShock")],[("armsUp",29)])],
     [props(box([1.3,6.0,-1],[1.4,1,1],"#1c1a1a"),box([1.0,6.15,-0.45],[0.25,0.25,0.1],"#ff3030",1.0),box([1.6,6.15,-0.45],[0.25,0.25,0.1],"#ff3030",1.0),
       *[box([1.3+sx*1.15,y+0.8,-1],[0.9,0.14,0.14],"#1c1a1a") for sx in(-1,1) for y in(4.8,5.2,5.6)])])
shot(30,cam([0,4.6,13],[-1,3.6,-2],[1.5,4.6,12],[0,3.6,-2]),[A("baker",-3,-2,90,["deadpan",(33,"nervous")],[("walk",None)],to=[0,-2])],[])
shot(35,cam([4,7,18],[-3,3,-12],[1,6,14]),[A("grandma",-4,-6,80,["happyArcs"],[("walk",None)],to=[-3,-6]),A("baker",0,-3,100,["deadpan"],[("walk",None)],to=[1,-3]),
     A("pip",-2,1,10,["neutralTalk",(41,"nervous")],[("shrugOut",41)])],[])
# 3 the mayor
shot(46,cam([0,4.8,11],[0,4,0],[0,4.6,8]),[A("mayor",0,0,0,["smug",(48,"bigHappy")],[("handUpQuick",48)])],[],sound="hit")
shot(49,cam([0,5.6,11],[0,3.2,0],[0,4.6,8]),[A("mayor",0,-1.8,0,["neutralTalk",(53,"bigHappy"),(55,"worried")],[("reachForward",53)])],[table(0,0.3),cake(0,2.7,0.3)])
shot(57,cam([-1,4.4,13],[-2,3.6,-2],[5,4.4,13],[3,3.6,-2]),[A("mayor",-6,-2,90,["grittedAngry"],[("runLeaning",None)],to=[4,-2])],[],sound="whoosh")
# 4 the moon wakes
shot(60,cam([1,8,-6],[4,15,-45],[2,10,-18],None,[{"f0":14,"f1":26,"ampDeg":[0.5,0.5],"mode":"alt","decay":0.75}]),[],[moon(*SKY,10,1)],night=True,sound="hit")
shot(65,cam([3,13,-20],[4,15,-45],[3.6,14.5,-28]),[],[moon(*SKY,10,2)],night=True,sound="hit")
shot(69,cam([0,5,12],[1,8,-20],[0,4.6,11],[1,7,-20]),[A("mayor",-1.6,-2,20,["blank",(73,"hollowShock")])],[moon(3,11,-22,8,2)],night=True,sound="whoosh")
shot(77,cam([-4,5,13],[-1,5,-4],[5,5,13],[3,5,-4]),[A("mayor",-5,-1,90,["grittedAngry",(81,"scream")],[("runLeaning",None)],to=[4,-1])],
     [moon(-9,9,-9,6,2,follow=0)],night=True)
shot(81,cam([0,4.6,11],[0,5,-3],[0,4.6,9.5]),[A("mayor",0,0,0,["hollowShock",(83,"scream")],[("armsUp",83)])],[moon(1.6,8,-8,8,2)],night=True,sound="hit")
shot(85,cam([2,6,16],[-2,3.6,-6],[0,5.4,13],None,[{"f0":0,"f1":40,"ampDeg":[0.25,0.35],"mode":"random"}]),
     [A("grandma",-4,-2,20,["scream"],[("armsUp",None)]),A("baker",0,-4,-10,["scream"],[("armsUp",None)]),A("mayor",3,-1,-20,["scream"],[("armsUp",None)])],[moon(3,11,-22,8,2)],night=True)
shot(87,cam([0,4.6,9],[-1.5,4,-1],[-0.3,4.6,8]),[A("grandma",-1.5,-1,10,["deadpan",(91,"disgust")],[("shrugOut",89)])],[],night=True)
# 5 the fix
shot(94,cam([0,4.6,10],[0,4,0],[0,4.6,7.6]),[A("pip",0,0,0,["neutralTalk",(98,"smug")],[("handUpQuick",99)])],[],night=True)
shot(104,cam([0,4.8,9],[0,4.3,0],[0,4.8,7.6]),[A("pip",0,0,0,["eyesClosedTalk",(105,"scream"),(108,"happyArcs")],[("castUpBoth",105)])],[],night=True,sound="whoosh")
shot(109,cam([3,10,-14],[4,14,-45],[3.5,11,-20]),[],[moon(*SKY,11,0,mouth=0.26)],night=True,sound="hit")
shot(113,cam([2,6,6],[4,10,-45],[2,6,2],[4,17,-45]),[],[moon(*SKY,10,0)],night=True,sound="whoosh")
# 6 twist + CTA
shot(118,CL,[A("mayor",0,0,0,["dotSmile",(121,"worried"),(124,"happyArcs")],[("handUpQuick",120)])],[])
shot(125,cam([0,5.6,23],[0,4.4,-4],[-0.5,5.2,20]),[A("mayor",-3,0,50,["neutralTalk",(128,"bigHappy")],[("armsUp",129)])],[truck(2,-5)],sound="hit")
shot(132,cam([1,5,13],[0,5,-6],[0.5,4.8,11]),[A("pip",-1.6,0,5,["neutralTalk",(135,"bigHappy"),(137,"dotSmile"),(141,"smug")],[("shrugOut",132),("pointUp",137),("wave",141)],talk=True)],
     [moon(3,9,-16,7,1)],night=True)
json.dump({"audio":"audio/moonfull.wav","width":720,"height":1280,"names":[],"sfx":[],"endHoldFrames":30,"scale":1.5,"shots":S},open(P+'story.json','w'),indent=1)
