"""Run with python tools/check.py [URL or path]. Requires Playwright and Chromium."""
import json
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'index.html'
if '://' not in url:
    url = Path(url).resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = browser.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:160]) if m.type=='error' and not m.location['url'].endswith('/favicon.ico') else None)
    p.on('response', lambda r: errors.append(r.url[:120]) if r.status>=400 else None)
    if url.startswith('file:') and Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').name.startswith('DND-'):
        source = Path(sys.argv[1])
        url = 'http://offline.test/DND_LIST/'
        def offline(route):
            if route.request.url == url:
                route.fulfill(path=source,content_type='text/html')
            else:
                errors.append(route.request.url)
                route.abort()
        p.route('**/*', offline)
    p.goto(url)
    ev = p.evaluate
    print('start', p.locator('input').count(), errors)
    assert ev('mod(18)===4 && mod(9)===-1 && prof(5)===3 && prof(17)===6')
    speeds = ev("""()=>[false,true].map(attuned=>__v45SpeedTotal({...c(),speed:30,
      magicItems:[{equipped:true,attunementRequired:true,attuned,
      effects:[{type:'speed',amount:10},{type:'speedMult',amount:2}]}]}))""")
    print('speed', speeds)
    assert speeds==[30,80]
    tabs = p.locator('#tab-nav button').evaluate_all('els=>els.map(e=>e.dataset.tab)')
    assert len(tabs)==7
    for tab in tabs[1:]+tabs[:1]:
        btn = p.locator(f'#tab-nav button[data-tab="{tab}"]')
        btn.click(timeout=4000)
        assert btn.get_attribute('aria-selected')=='true',tab
    print('tabs',tabs)
    for race in ['Калаштар','Табакси']:
        p.locator('select[aria-label="Раса"]').select_option(value=race, timeout=3000)
        print('race',ev('c().race'))
        assert ev('c().race').startswith(race)
        art=p.locator('#extRacePanel img.ext-art')
        assert art.count()>0
        art.first.scroll_into_view_if_needed()
        art.evaluate_all('els=>Promise.all(els.map(e=>e.decode()))')
        print('images',art.count())
    ev("set('name','Ария')")
    with p.expect_download() as download:
        ev('exportData()')
    data=json.loads(download.value.path().read_text())
    assert data['character']['name']=='Ария'
    ev("set('name','Second')")
    p.locator('#importFile').set_input_files(download.value.path())
    p.wait_for_function("c().name==='Ария'",timeout=5000)
    p.reload()
    assert ev("c().name==='Ария' && c().race.startsWith('Табакси')")
    before=ev('localStorage.getItem(KEY)')
    p.once('dialog', lambda d:d.accept())
    with p.expect_event('dialog',timeout=4000) as dialog:
        p.locator('#importFile').set_input_files(dict(name='bad.json',mimeType='application/json',
            buffer=b'{"character":{"ability":[10,10,10,10,10,10],"skills":null}}'))
    assert 'Импорт' in dialog.value.message
    assert ev('localStorage.getItem(KEY)')==before
    if '--all-races' in sys.argv:
        result = ev('''async () => {
            const paths = new Set(), missing = [], races = Object.keys(RACES);
            for (const race of races) {
                changeRace(race);
                const images = document.querySelectorAll('#extRacePanel img');
                if (!images.length) missing.push(race);
                for (const image of images) paths.add(image.getAttribute('src'));
            }
            for (const path of paths) {
                const image = new Image();
                image.src = path;
                await image.decode();
            }
            return [races.length, paths.size, missing];
        }''')
        print('races, unique images, no image',result)
    assert not errors,errors[:5]
    print('OK',url)
    browser.close()
