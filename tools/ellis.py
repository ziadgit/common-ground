"""Build Ellis & Larkin from DataSF. Local x north along Larkin, y west along Ellis."""
import bpy, random, json, pathlib, math, os, sys
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(27)
parts={}
def face(name,pts):
    vs,fs=parts.setdefault(name,([],[]))
    fs.append(tuple(range(len(vs),len(vs)+len(pts))))
    vs.extend(pts)
def box(name,x,y,z,w,d,h,angle=0):
    points=[]
    for dz in (-h/2,h/2):
        for dx,dy in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)):
            points.append((x+dx*math.cos(angle)+dz*math.sin(angle),y+dy,z+dz*math.cos(angle)-dx*math.sin(angle)))
    for f in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):
        face(name,[points[i] for i in f])
colors=dict(street='424b5b',walk='aea99f',curb='ddd0b8',ink='23303e',paper='f7e8c9',stripe='d9b25e',glass='314960',warm='ffb975',steel='364153',red='d25136',aqua='2b9292',white='fcf4e8',tan='c69975',clay='9f6454',stone='e3d7bf',grey='8190a0',blue='6e869e',traffic='f99932',green='86c9a0',tree='416859',shadow='313a49')
box('street',0,0,-.22,240,240,.4)
for x in [-54,56]:
 for y in [-55,58]:
  box('walk',x,y,.04,97,101,.18)
  box('curb',x,y,-.01,97.45,101.4,.19)
for x in [-5.2,7.35]:
 for y in [-4.3,7.3]:
  box('red',x,y,.16,.28,4,.07)
for i in range(-5,7):
 for y in [-6,9]:box('paper',i+.5,y,0,.55,3.2,.02)
for i in range(-4,7):
 for x in [-7,9]:box('paper',x,i+.65,0,2.9,.52,.02)
for i in range(-96,98,6):
 if abs(i)>10:
  for k in [-.1,.1]:box('stripe',1+k,i,0,.075,6,.02)
  box('paper',i,1,0,3,.12,.02)
  for j in [-3.9,6]:box('paper',j,i,0,.09,5.92,.02)
# Streetscape details follow the approximate street grid. Only massing is from the city.
def facade(x,y,length,h,front,corner=False):
 def item(mat,u,d,z,w,t,a):
  if front:box(mat,x+u,y-front*d,z,w,t,a)
  else:box(mat,x+(1 if x<0 else -1)*d,y+u,z,t,w,a)
 for z,w in [(h,.4),(h-.42,.14),(3.75,.22)]:
  item('stone',0,.12,z,length+.08,.51,w)
 count=max(2,round(length/2.6))
 pitch=length/count
 levels=max(1,round((h-4)/3.25))
 for j in range(count):
  u=(j+.5)*pitch-length/2
  item('ink',u,.12,1.72,pitch-.22,.2,3.15)
  item('glass',u,.25,1.7,pitch-.45,.08,2.66)
  item('steel',u,.34,1.6,.08,.1,2.9)
  item(('red' if j<3 else 'aqua') if corner else 'ink',u,.39,3.05,pitch,.75,.68)
  if corner:
   item('paper',u,.78,3.06,pitch*.71,.025,.12)
  for k in range(levels):
   z=4+(k+.48)*(h-4)/levels
   item('stone',u,.16,z,1.78,.21,2.29)
   item(random.choice(['glass']*6+['warm','ink']),u,.29,z,1.52,.08,2.06)
   item('steel',u,.35,z,.065,.05,2.08)
   item('steel',u,.35,z+.32,1.6,.06,.065)
   item('stone',u,.26,z-1.1,1.98,.5,.14)
for h,p in json.load(open('tools/ellis.json')):
 x,y=zip(*p);a,b=min(x),max(x);c,d=min(y),max(y)
 corner=abs(c-11.39)<.1 and abs(b+8.27)<.1
 host=abs(c-38.5)<.3 and abs(b+8)<.2
 color='tan' if corner else 'white' if host else random.choice(['grey','stone','clay','tan','blue'])
 for u,v in zip(p,p[1:]+p[:1]):
  face(color,[(*u,0),(*v,0),(*v,h),(*u,h)])
 roof=[Vector((*q,h)) for q in p]
 for tri in tessellate_polygon([roof]):face('grey',[tuple(roof[i]) for i in tri])
 if abs(b-a)>5 and abs(c-d)>5:
  box('steel',(a+b)/2,(c+d)/2,h+.36,2.5,2,.7)
 if abs(b)<11 or abs(a)<14:
  facade(b if b<0 else a,(c+d)/2,d-c,h,0,corner)
 if abs(c)<14 or abs(d)<10:facade((a+b)/2,c if c>0 else d,b-a,h,1 if c>0 else -1,corner)
# Estimated panel center on the east wall. Face dimensions per operator.
X,Y,Z=-12.8,37.98,18.2
W,H=24.5*.3048,12.25*.3048
box('ink',X,Y+.15,Z,W+.22,.26,H+.22)
for i in range(-3,4,2):
 box('steel',X+i,Y+.36,Z,.12,.41,H+1.6)
 box('steel',X+i,Y-.32,Z-2.14,.095,1.42,.12)
 box('warm',X+i,Y-1,Z-2.03,.68,.23,.11)
for x,y in [(7.7,8.1),(-5.7,8.2),(-5.7,-5),(7.7,-5)]:
 box('steel',x,y,4.34,.15,.15,8.6)
 box('steel',x,y-.89,8.57,.13,1.9,.14)
 box('warm',x,y-1.91,8.51,.54,.84,.13)
 box('ink',x,y-.2,4.4,.43,.32,1.24)
 for i in range(3):box(('green','ink','ink')[i],x,y-.39,4+i*.4,.27,.04,.26)
def crown(x,y,z,r):
 for i in range(9):
  a=i*math.pi*2/9;b=(i+1)*math.pi*2/9
  def pt(t,k,d):return (x+r*k*math.cos(t),y+r*k*math.sin(t),z+r*d)
  for lo,hi,q,e in [(-1,-.34,.1,.85),(-.34,.37,.85,1),(.37,1,1,.12)]:
   face("tree",[pt(a,q,lo),pt(b,q,lo),pt(b,e,hi),pt(a,e,hi)])
for y in range(17,90,11):
 for x in [-6.4,8.5]:
  box('steel',x,y,1.48,.22,.22,2.95)
  for j in range(5):crown(x+math.sin(j*1.21)*.56,y+math.cos(j*1.21)*.75,3.55+random.random(),random.uniform(.82,1.21))
for x in [-3.9,5.9]:
 for y in range(15,87,7):
  box('shadow',x,y,.12,2.03,4.8,.2)
  box(random.choice(['white','red','blue','grey']),x,y,.59,1.91,4.45,.8)
  box('glass',x,y,1.25,1.73,2.66,.64)
  box('stone',x,y,1.56,1.77,2.73,.07)
  box('paper',x,y-2.255,.48,.5,.03,.21)
  box('ink',x,y-2.27,.3,1.9,.05,.09)
  for s in [-1,1]:
   for t in [-1,1]:
    box('ink',x+s*.92,y+t*1.38,.34,.24,.69,.63)
    box('grey',x+s*1.05,y+t*1.38,.34,.02,.4,.39)
   box('steel',x+s*.86,y,1.23,.06,.12,.54)
  for j in [-.68,.68]:box('red',x+j,y-2.24,.7,.39,.05,.18)
for x in range(-72,80,9):
 h=random.uniform(12,43)
 box('blue',x,108,h/2,9,11,h)
 for z in range(3,int(h),3):
  for u in range(-3,4,2):box('glass',x+u,102.4,z,1.2,.2,1.76)
for name,(vs,fs) in parts.items():
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs)
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 mat=bpy.data.materials.new(name);mat.use_backface_culling=False
 mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(colors[name]))+(1,)
 m.materials.append(mat)
for name,xyz in [('PanelCenter',(X,Y,Z)),('EllisLarkin',(0,0,0))]:
 o=bpy.data.objects.new(name,None);o.location=xyz;bpy.context.collection.objects.link(o)
bpy.ops.export_scene.gltf(filepath=str(pathlib.Path('app/public/ellis.glb').resolve()),export_format='GLB')
sys.stdout.flush()
if pathlib.Path(sys.executable).name.startswith('python'):os._exit(0)
