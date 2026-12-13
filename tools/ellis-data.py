"""Refresh the subset from DataSF Building Footprints (PDDL). Axes follow Ellis and Larkin.
Intersection from Street Centerlines 3psu-pn9h. Origin is the shared node.
"""
import json,urllib.request
url='https://data.sf.gov/resource/ynuv-fyni.json?$where=within_box(shape,37.7857,-122.4204,37.7825,-122.4159)'
def pt(lon,lat):
 e=(lon+122.41770675)*88090;n=(lat-37.784235739)*111000
 return [round(.988*n-.156*e,2),round(-.988*e-.156*n,2)]
rows=[]
for b in json.load(urllib.request.urlopen(url)):
 for polygon in b['shape']['coordinates']:
  p=[pt(*u) for u in polygon[0][:-1]]
  x,y=zip(*p)
  if min(map(abs,x))>95 or min(map(abs,y))>105:continue
  h=float(b.get('hgt_median_m',0))
  if h<2:continue
  if min(map(abs,x))<24 and min(map(abs,y))<56:print(len(rows),round(h,1),[round(v,1) for v in [min(x),max(x),min(y),max(y)]], b.get("mblr"))
  rows.append([round(h,2),p])

json.dump(rows,open('tools/ellis.json','w'),separators=(',',':'))
