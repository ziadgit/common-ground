"""Blender 4.2. Coordinates in metres. Poster occupies x=[-1,1], y=0, z=[1,4]."""
import bpy, math, json, random, os, sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image
root=Path(__file__).resolve().parents[1]
out=root/'app/public/site'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=4
scene.cycles.use_denoising=True
scene.render.resolution_x=1200
scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.world=bpy.data.worlds.new('Blue hour')
scene.world.color=(.095,.16,.32)
random.seed(8)
def mat(name,color,metal=0,light=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF')
    rgb=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    n.inputs['Base Color'].default_value=rgb
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=.34
    n.inputs['Emission Color'].default_value=rgb
    n.inputs['Emission Strength'].default_value=light
    return m
steel=mat('Gunmetal','354763',.68)
trim=mat('Brushed steel','a0afc4',.78)
asphalt=mat('Asphalt','273044')
stone=mat('Sidewalk','7789a4')
wall=mat('Facade','48617d')
dark=mat('Glass','192738',.66)
lamp=mat('Window','ffb470',0,3)
lit=mat('Luminaire','ffeaca',0,6)
def box(name,pos,dims,m,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=bpy.context.object;o.name=name
    for v in o.data.vertices:
        for j in range(3):v.co[j]*=dims[j]
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new('Rolled edges','BEVEL');mod.width=bevel;mod.segments=3
    return o
box('Road',(0,0,-.18),(70,60,.2),asphalt)
for x in range(-9,10):
    for y in range(-2,3):box('Paving slab',(x*1.5,y*1.5,-.06),(1.49,1.49,.12),stone,.01)
    box('Curb',(x*1.5,-3.77,-.03),(1.48,.15,.15),trim,.012)
    box('Road marking',(x*1.5,-4.1,-.073),(.85,.1,.01),lit)
for j in range(-5,6):
    x=j*4.2
    box('Market Street',(x,7,4),(4.15,4,8),wall)
    for u in [-1.35,0,1.35]:
        for z in [1.4,4.2,6.7]:
            box('Sash',(x+u,4.93,z),(1.13,.17,1.85),steel)
            box('Window',(x+u,4.83,z),(.92,.05,1.69),random.choice([lamp,dark,dark]))
            box('Mullion',(x+u,4.78,z),(.05,.06,1.7),steel)
            box('Rail',(x+u,4.78,z),(.94,.06,.05),steel)
    box('Canopy',(x,4.54,2.8),(4.15,1,.18),steel)
    box('Fascia',(x,4,2.7),(4,.03,.04),lamp)
box('Shelter roof',(-1.4,.53,4.38),(5.55,2.08,.23),steel,.055)
box('Light strip',(-1.4,-.51,4.33),(5.39,.05,.049),lit)
for x in [-4,-1.19,1.19]:
    box('Support',(x,.22,2.15),(.15,.21,4.3),trim,.021)
    box('Footing',(x,.22,.11),(.32,.4,.22),steel,.03)
box('Rear glazing',(-2.61,.5,2.47),(2.66,.055,3.36),dark,.015)
for x in [-3.4,-1.9]:box('Bench support',(x,-.15,.31),(.08,.39,.62),trim)
for y in [-.32,-.13,.06]:box('Bench',(-2.65,y,.64),(2.38,.17,.1),steel,.018)
box('Poster frame',(0,.135,2.5),(2.22,.24,3.22),steel,.04)
box('Rim',(0,.025,2.5),(2.035,.04,3.035),trim)
box('Live poster',(0,.001,2.5),(2,.002,3),lit)
pole=-1.35
depth=-2.2
box('Foreground post',(pole,depth+.04,2.425),(.16,.08,4.85),steel,.006)
box('Edge',(pole+.065,depth-.001,2.425),(.015,.003,4.85),trim)
for z in [.28,.36,4.38,4.46]:box('Reflector',(pole,depth-.002,z),(.16,.005,.048),lamp)
def area(pos,target,power,size,color):
    bpy.ops.object.light_add(type='AREA',location=pos)
    o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
area((-3,-4,7),(0,0,1),480,6,(.5,.71,1))
area((0,-.28,2.83),(0,-1,0),148,2,(1,.38,.19))
area((4,0,5),(1,0,1),640,3,(.88,.75,.6))
manifest=[]
for name,x in [('Left',-4.5),('Center',0),('Right',4.5)]:
    bpy.ops.object.camera_add(location=(x,-8,1.65))
    cam=bpy.context.object;cam.name=name;scene.camera=cam
    cam.rotation_euler=(Vector((-.29,0,2.32))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=49 if x else 44
    bpy.context.view_layer.update()
    def corner(u,z):
        v=world_to_camera_view(scene,cam,Vector((u,0,z)))
        return [1200*v.x,900*(1-v.y)]
    def project(u):return 400*(1+x+(u-x)*8/(8+depth))
    edges=[400*(1+x+(pole+u-x)*8/(8+depth+d)) for u in (-.08,.08) for d in (0,.08)]
    limits=[round(min(edges)),round(max(edges))]
    mask=Image.new('L',(800,1200))
    if limits[1]>0 and limits[0]<800:mask.paste(255,(max(0,limits[0]),0,min(800,limits[1]),1200))
    mask.save(out/(name+'-mask.png'))
    manifest.append(dict(name=name,camera=list(cam.location),corners=[corner(-1,4),corner(1,4),corner(1,1),corner(-1,1)],limits=limits))
(out/'cameras.json').write_text(json.dumps(manifest,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools/site.blend'))
for view in manifest:
    scene.camera=bpy.data.objects[view['name']]
    scene.render.filepath=str(out/(view['name']+'.png'))
    bpy.ops.render.render(write_still=True)
    image=Image.open(scene.render.filepath)
    image.load()
    image.info.clear()
    image.save(scene.render.filepath)
sys.stdout.flush()
if Path(sys.executable).name.startswith('python'):os._exit(0)
