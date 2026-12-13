import bpy, pathlib, sys, os, struct
root=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root/'tools/site.blend'))
path=root/'app/public/site/shelter.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_cameras=False,export_lights=False)
blob=path.read_bytes()
assert struct.unpack('<4sII',blob[:12])==(b'glTF',2,len(blob))
sys.stdout.flush()
if pathlib.Path(sys.executable).name.startswith('python'):os._exit(0)
