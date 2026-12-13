"""Input: Archcast's 2006 Ellis photograph and Poly Haven 1K diffuse JPGs.
See README for URLs and licenses. Derivative photo textures CC BY-SA 3.0.
"""
from PIL import Image,ImageOps,ImageEnhance
from pathlib import Path
import sys
source=Path(sys.argv[1])
out=Path("app/public/ellis")
im=Image.open(source/"ellis47674799.jpg").crop((1200,0,2048,825))
def rectify(coords,size):
 return im.transform(size,Image.Transform.QUAD,coords,Image.Resampling.BICUBIC)
def save(image,key):
 image.save(out/(key+".jpg"),quality=91,optimize=True)
# Rectify the middle floor to avoid pedestrians, reflections in the upper
# windows and the incomplete roofline. Repeat this bay on adjacent floors.
bay=rectify((76,150,83,393,813,449,803,221),(768,256))
save(bay,"bay")
save(rectify((1,674,1,786,846,805,846,708),(848,108)),"awning")
save(rectify((156,202,160,343,230,350,226,211),(112,196)),"window")
wall=rectify((265,169,270,361,329,367,326,176),(72,208))
def mirror(img):
 w,h=img.size
 tile=Image.new("RGB",(w*2,h*2))
 tile.paste(img);tile.paste(ImageOps.mirror(img),(w,0))
 tile.paste(ImageOps.flip(tile.crop((0,0,2*w,h))),(0,h))
 return tile
save(mirror(wall),"brick")
for key in ["asphalt_02","white_plaster_02","concrete_wall_004"]:
 raw=Image.open(source/(key+".jpg")).convert("L")
 raw=ImageOps.autocontrast(raw,cutoff=1)
 low,high={"white_plaster_02":(156,205),"asphalt_02":(100,243),"concrete_wall_004":(105,229)}[key]
 raw=ImageOps.colorize(raw,(low,)*3,(high,)*3)
 save(raw.resize((768,768)),key)
