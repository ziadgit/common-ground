"""Run from repo root with Blender 4.2 bpy or blender -b -P build_corner.py."""
import bpy, math, random, pathlib
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(17)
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
# Coordinate convention is metres. The sidewalk viewer faces +Y.
box('road',0,0,-.32,34,21,.6)
box('pavement',0,3,.05,34,12,.16)
for x in range(-16,17):
    box('curb',x,-3,.08,.97,.24,.24)
    if abs(x)>7:box('paper',x,-6,0,.53,4,.02)
    if abs(x)<7:box('amber',x,-9,0,.6,.1,.02)
for x in [-13,13]:
    box('brick',x,4,4.6,7.8,10,9.2)
    for z in [2.85,5.7,9.15]:
        box('steel',x,4,z,8.1,10.3,.17)
    for u in range(-3,4):
        for z in [1.55,4.3,7.3]:
            box('steel',x+u,-1,z,.83,.13,1.86)
            box(random.choice(['glass','glass','light']),x+u,-1.1,z,.73,.06,1.67)
            box('steel',x+u,-1.16,z,.75,.05,.06)
    for u in range(18):
        box('orange' if u%2 else 'paper',x-3.4+.4*u,-1.6,2.65,.4,1.3,.32)
    for u in range(5):
        box('steel',x-2+u,-2.55,.65,.11,.11,1.15)
    box('steel',x*.61,-1.5,2.6,.14,.14,5)
    box('steel',x*.61,-1.95,5.05,.17,1,.14)
    box('light',x*.61,-2.45,4.99,.45,.6,.15)
for x in range(-15,16,3):
    h=random.uniform(5,15)
    box('skyline',x,8,h/2,2.93,2,h)
    for z in range(2,int(h)):
        for u in [-.75,0,.75]:
            box('glass' if random.random()<.7 else 'light',x+u,6.99,z,.45,.03,.55)
for s in [-1,1]:
    x=s*3.85
    box('steel',x,.2,1.8,.36,.52,3.5)
    box('curb',x,.2,.28,.85,.9,.4)
    for j in [-1,1]:box('steel',x+j*.72,.2,2.47,.14,.27,2.07,j*.76)
box('steel',0,.21,6,12.3,.38,5.7)
box('steel',0,-.13,3.21,12.5,.64,.14)
for x in [-4.5,-1.5,1.5,4.5]:
    box('steel',x,-.25,8.92,.06,.85,.1)
    box('light',x,-.68,8.9,.75,.2,.1)
for i in range(48):
    x=-6+i*.25
    for name,a,b in [('Developer',(x,0),(x+.125,-.125)),('Everyday',(x+.125,-.125),(x+.25,0)),('Brand',(x,0),(x+.25,0))]:
        top,bot=(8.7,7.76) if name=='Brand' else (7.76,3.3)
        face(name,[(*a,bot),(*b,bot),(*b,top),(*a,top)])
colors=dict(road='252d40',pavement='526273',curb='98a2ab',steel='182335',orange='fa5729',amber='f19746',paper='fff2d8',brick='525979',light='ffca81',glass='263454',skyline='424d67')
for name,(vs,fs) in parts.items():
    m=bpy.data.meshes.new(name)
    m.from_pydata(vs,[],fs)
    obj=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(colors.get(name,'fff1d6')))+(1,)
    m.materials.append(mat)
    if name not in colors:
        uv=m.uv_layers.new()
        for i,v in enumerate(vs):uv.data[i].uv=((i//4+(i%4 in (1,2)))/48,(v[2]-3.3)/5.4)
for name,xyz in [('PanelCenter',(0,0,6)),('Sidewalk',(0,-8,1.65))]:
    o=bpy.data.objects.new(name,None);o.location=xyz;bpy.context.collection.objects.link(o)
path=pathlib.Path('app/public').resolve()
path.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(path/'corner.glb'),export_format='GLB')
# Blender 4.2's macOS bpy wheel can crash during Python interpreter teardown.
# Verify the file, then exit a standalone invocation before unloading bpy.
if bpy.app.background and __name__=='__main__':
    import os, sys, struct
    blob=(path/'corner.glb').read_bytes()
    assert struct.unpack('<4sII',blob[:12])==(b'glTF',2,len(blob))
    if pathlib.Path(sys.executable).name.startswith('python'):
        sys.stdout.flush()
        os._exit(0)
