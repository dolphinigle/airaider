"""Read-only checks of pilot outputs using the same crop gate as production."""
import json,runpy,sys,hashlib
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1]/'v5/server/unitart'))
import splash_panel
live=runpy.run_path(str(next(here.parent.glob('E-0548-*/resume-recovery.py'))))
live['controls']()
results={}
for name in ['smith','knife','ferry']:
    draft=here/'raw'/name
    assert (draft/'draw.code').exists(),name
    assert not (draft/'sheet.attempt').exists()
    source=json.loads((draft/'source.json').read_text())
    assert source['trial']==hashlib.sha256((draft/'splash-prompt.txt').read_bytes()).hexdigest()
    if (draft/'u-splash.webp').exists():
        report=json.loads((draft/'report.json').read_text())
        proof=live['gate_splash'](splash_panel,draft,inspect_delivery=True)
        passed=live['accepted'](proof) and report['checks']['ok']
        assert len(list(draft.glob('u-face*.webp')))==4
        path=draft/'u-splash.webp'
    else:
        path=next(p for p in [draft/'splash.candidate.png',draft/'splash.png'] if p.exists())
        proof={'error': (draft/'draw.log').read_text().splitlines()[-1].split('.png: ')[-1]}
        passed=False
    results[name]=dict(path=str(path),sha=hashlib.sha256(path.read_bytes()).hexdigest(),proof=proof,passed=passed)
    print(name,passed,proof.get('native_size'),proof.get('crop'),proof.get('card_crop_loss'),proof.get('error'))
(here/'raw/checks.json').write_text(json.dumps(results,indent=2))
