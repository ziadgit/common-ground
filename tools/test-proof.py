"""Exercise Droid's independent checker on known outcomes and compare exact fractions."""
import json, runpy, tempfile
from pathlib import Path
from PIL import Image
checker=runpy.run_path(str(Path(__file__).with_name('check-proof.py')))
assert checker['main']()==0
report=json.loads((checker['ROOT']/checker['PROOF_PATH']).read_text())
for row in report['revisions']:
    assert row['verdict']=={'before':'obstructed','after':'clear','wide':'obstructed'}[row['case']]
    assert row['bounds']==row['ink_bbox']
    assert len(row['cameras'])==3
    for info in row['cameras'].values():assert info['browser_delta']==0
with tempfile.TemporaryDirectory() as td:
    check=checker['check_case']
    check.__globals__['ROOT']=Path(td)
    target=Path(td)/'evidence/jazz/fixture.png'
    target.parent.mkdir(parents=True)
    spec={'bounds':[400,900,420,920],'revision':'fixture'}
    masks={name:Image.new('L',(800,1200),255) for name in checker['CAMERAS']}
    def result():return check('fixture',spec,masks,[])
    assert result()['verdict']=='rejected'
    Image.new('RGBA',(40,20)).save(target)
    assert result()['verdict']=='rejected'
    img=Image.new('RGBA',(800,1200))
    img.save(target)
    assert result()['verdict']=='rejected'
    img.paste((255,255,255,120),tuple(spec['bounds']))
    img.save(target)
    assert all(m['ratio']==1 for m in result()['cameras'].values())
    for mask in masks.values():mask.paste(0,(0,0,800,1200))
    assert result()['verdict']=='clear'
    spec['bounds'][0]=-10
    assert result()['verdict']=='rejected'
    assert len(checker['load_masks']()[1])==3
print('All 9 raw ratios exactly match. Covered, clear, missing, empty, wrong size and bounds passed.')
