"""Exercise native-feed UI using bounded synthetic streams, without X credentials."""
import json
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
source=(root/'bookmarklet.txt').read_text().removeprefix('javascript:')
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1100,'height':800},accept_downloads=True)
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.route('https://x.com/**',lambda route:route.fulfill(content_type='text/html',body='<title>Simulated X page</title><main>Space test</main>'))
    page.goto('https://x.com/i/spaces/1abcdefghijkL')
    setup='''() => {
      navigator.mediaDevices.getUserMedia=async()=>{throw new Error('No test mic')};
      window.feedCalls=[];window.historyMode='ok';window.historyPage=0;window.failLive=false;
      const now=Date.now()+1000;
      window.makeEvent=(key,message='😂',user='123',at=now,type=2)=>({chatType:type,userId:user,message,ts:String(at)+'000000',legacyUuid:key});
      window.events=[makeEvent('a'),makeEvent('a'),makeEvent('b','🔥','456'),makeEvent('old','😂','456',now-600000),makeEvent('text','not emoji'),makeEvent('cap','<img src=x onerror="window.injected=true">','123',now,45)];
      window.feedStreams=[];
      window.fetch=async(url,options)=>{
        const parsed=new URL(url);feedCalls.push({url:String(url),credentials:options.credentials});
        if(parsed.searchParams.has('replay')){
          if(historyMode==='403')return new Response('',{status:403});
          const rows=historyPage++===0?[makeEvent('old','😂','456',now-600000),makeEvent('older','👍','789',now-800000)]:[];
          return new Response(rows.map(e=>JSON.stringify(e)).join('\\n'),{headers:{'Content-Type':'application/x-ndjson'}});
        }
        if(failLive)return new Response('',{status:403});
        if(!window.dated){const dated=String(Date.now()+50)+'000000';for(const e of events)if(['a','b','cap'].includes(e.legacyUuid))e.ts=dated;window.dated=true;}
        let streamController;
        const stream=new ReadableStream({start(controller){streamController=controller;const bytes=new TextEncoder().encode(events.map(e=>JSON.stringify(e)).join('\\n')+'\\n');controller.enqueue(bytes.slice(0,123));controller.enqueue(bytes.slice(123));}});
        feedStreams.push(streamController);
        options.signal.addEventListener('abort',()=>{try{streamController.error(new DOMException('Aborted','AbortError'));}catch(e){}});
        return new Response(stream,{headers:{'Content-Type':'application/x-ndjson'}});
      };
    }'''
    page.evaluate(setup)
    page.evaluate(source)
    assert page.evaluate('feedCalls.length')==0
    expect(page.locator('#xsm-panel-mixer')).to_be_visible()
    page.locator('#xsm-tab-live').click()
    expect(page.locator('#xsm-live-space')).to_have_value('1abcdefghijkL')
    page.locator('#xsm-live-connect').click()
    expect(page.locator('#xsm-live-status')).to_contain_text('Connected')
    expect(page.locator('#xsm-live-captions')).to_contain_text('<img src=x')
    assert page.locator('#xsm-live-captions img').count()==0
    assert not page.evaluate('!!window.injected')
    page.locator('#xsm-live-view-reactions').click()
    expect(page.locator('#xsm-live-total')).to_have_text('3 reactions · 2 reactors')
    page.locator('#xsm-live-emojis button').filter(has_text='😂').click()
    expect(page.locator('#xsm-live-total')).to_have_text('2 reactions · 2 reactors')
    page.locator('#xsm-live-users button').filter(has_text='456').click()
    expect(page.locator('#xsm-live-total')).to_have_text('1 reactions · 1 reactors')
    page.locator('#xsm-live-reset-filter').click()
    page.locator('#xsm-live-window').select_option('recent')
    expect(page.locator('#xsm-live-total')).to_have_text('2 reactions · 2 reactors')
    page.locator('#xsm-live-window').select_option('all')
    # One recovered event overlaps the live stream, one is new. Pagination ends on empty response.
    page.locator('#xsm-live-history').click()
    expect(page.locator('#xsm-live-history-status')).to_contain_text('pagination finished')
    expect(page.locator('#xsm-live-total')).to_have_text('4 reactions · 3 reactors')
    expect(page.locator('#xsm-live-coverage')).to_contain_text('2 recovered/backfilled')
    assert page.evaluate("feedCalls.every(c=>c.credentials==='omit' && new URL(c.url).hostname==='api.x.com')")
    # Stream EOF reconnects with a cursor and deduplicates events.
    page.evaluate('feedStreams.at(-1).close()')
    page.wait_for_function('feedStreams.length===2')
    expect(page.locator('#xsm-live-total')).to_have_text('4 reactions · 3 reactors')
    assert page.evaluate("new URL(feedCalls.at(-1).url).searchParams.has('cursor')")
    page.locator('#xsm-live-stop').click()
    count=page.evaluate('feedCalls.length')
    page.wait_for_timeout(1200)
    assert page.evaluate('feedCalls.length')==count
    page.locator('#xsm-live-user-search').fill('789')
    expect(page.locator('#xsm-live-total')).to_have_text('1 reactions · 1 reactors')
    page.locator('#xsm-live-reset-filter').click()
    # Account labels render as text, survive export/restore, and do not change counts.
    page.locator('#xsm-live-users button').filter(has_text='789').click()
    expect(page.locator('#xsm-live-name-editor')).to_be_visible()
    page.locator('#xsm-live-name').fill('Eric <img src=x>')
    page.locator('#xsm-live-save-name').click()
    expect(page.locator('#xsm-live-users button')).to_contain_text('Eric <img src=x>')
    expect(page.locator('#xsm-live-filter')).to_contain_text('Eric <img src=x>')
    assert page.locator('#xsm-live-users img').count()==0
    assert page.locator('#xsm-live-users a').get_attribute('href')=='https://x.com/i/user/789'
    page.locator('#xsm-live-reset-filter').click()
    # Export includes coverage, event provenance, and counts.
    with page.expect_download() as info:page.locator('#xsm-live-export').click()
    with tempfile.TemporaryDirectory() as directory:
        path=Path(directory)/'report.json';info.value.save_as(path);report=json.loads(path.read_text())
        assert report['counts']['total']==4 and report['replayPaginationFinished'] is True
        assert 'unverified' in report['coverage']
        assert dict(report['names'])['789']['name']=='Eric <img src=x>'
    # Notes stay local, talking points can be checked/reordered, and export is plain text.
    page.locator('#xsm-tab-notes').click()
    page.locator('#xsm-notes-text').fill('Ask about the launch. <script>literal text</script>')
    page.locator('#xsm-notes-point').fill('Introduce the speakers');page.locator('#xsm-notes-form button').click()
    page.locator('#xsm-notes-point').fill('Audience questions');page.locator('#xsm-notes-point').press('Enter')
    expect(page.locator('#xsm-notes-next')).to_have_text('Up next: Introduce the speakers')
    page.locator('#xsm-notes-points input').first.check()
    expect(page.locator('#xsm-notes-next')).to_have_text('Up next: Audience questions')
    page.get_by_role('button',name='Move talking point up: Audience questions',exact=True).click()
    expect(page.locator('#xsm-notes-points label').first).to_have_text('Audience questions')
    page.locator('#xsm-notes-time').click()
    assert '[' in page.locator('#xsm-notes-text').input_value()
    with page.expect_download() as info:page.locator('#xsm-notes-export').click()
    with tempfile.TemporaryDirectory() as directory:
        path=Path(directory)/'notes.txt';info.value.save_as(path);note=path.read_text()
        assert '[x] Introduce the speakers' in note and '[ ] Audience questions' in note and '<script>literal text</script>' in note
    page.locator('#xsm-tab-live').click()
    # Persistence is opt-in and never reconnects automatically after reload.
    assert page.evaluate("localStorage.getItem('xsm_live_v1')") is None
    page.locator('#xsm-live-remember').check()
    page.wait_for_function("!!localStorage.getItem('xsm_live_v1')")
    page.reload();page.evaluate(setup);page.evaluate(source);page.locator('#xsm-tab-live').click()
    expect(page.locator('#xsm-live-status')).to_contain_text('Saved collection restored')
    page.locator('#xsm-tab-notes').click()
    assert 'Ask about the launch.' in page.locator('#xsm-notes-text').input_value()
    expect(page.locator('#xsm-notes-next')).to_have_text('Up next: Audience questions')
    page.locator('#xsm-tab-live').click()
    assert page.evaluate('feedCalls.length')==0
    page.locator('#xsm-live-view-reactions').click()
    expect(page.locator('#xsm-live-total')).to_have_text('4 reactions · 3 reactors')
    expect(page.locator('#xsm-live-users')).to_contain_text('Eric <img src=x>')
    page.locator('#xsm-live-remember').uncheck()
    assert page.evaluate("localStorage.getItem('xsm_live_v1')") is None
    # Manual fallback remains available for a different Space.
    page.locator('#xsm-live-this-tab').uncheck()
    page.locator('#xsm-live-space').fill('https://x.com/i/spaces/1ZYXwvutsrqP')
    page.evaluate('failLive=true')
    page.locator('#xsm-live-connect').click()
    expect(page.locator('#xsm-live-status')).to_contain_text('HTTP 403')
    expect(page.locator('#xsm-live-total')).to_have_text('0 reactions · 0 reactors')
    page.evaluate("historyMode='403'")
    page.locator('#xsm-live-history').click()
    expect(page.locator('#xsm-live-history-status')).to_contain_text('Replay unavailable')
    page.locator('#xsm-live-space').fill('https://evil.example/i/spaces/1abcdefghijkL')
    page.locator('#xsm-live-connect').click()
    expect(page.locator('#xsm-live-status')).to_contain_text('Enter an X Space')
    # All sections minimize together, tabs retain keyboard navigation, and fit a small viewport.
    page.set_viewport_size({'width':390,'height':700})
    page.locator('#xsm-minimize').click()
    expect(page.locator('#xsm-live')).not_to_be_visible()
    page.locator('#xsm-minimize').click()
    page.locator('#xsm-tab-live').focus();page.keyboard.press('Home')
    expect(page.locator('#xsm-tab-mixer')).to_be_focused()
    assert page.evaluate('''() => {const r=__xSpacesMixer.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}''')
    page.locator('#xsm-tab-live').click()
    assert page.evaluate('''() => {const r=__xSpacesMixer.getBoundingClientRect();return r.bottom<=innerHeight+1;}''')
    page.screenshot(path='/tmp/xsm-live-panel.png')
    # Competition uses an independent collection: resets retain captions and dedup.
    contest=browser.new_page(accept_downloads=True)
    contest.on('pageerror',lambda error:errors.append(str(error)))
    contest.route('https://x.com/**',lambda route:route.fulfill(content_type='text/html',body='<title>Competition</title>'))
    contest.goto('https://x.com/i/spaces/1abcdefghijkL');contest.evaluate(setup)
    contest.evaluate('events=[]');contest.evaluate(source)
    contest.locator('#xsm-tab-live').click();contest.locator('#xsm-live-connect').click()
    expect(contest.locator('#xsm-live-status')).to_contain_text('Connected')
    contest.locator('#xsm-live-view-reactions').click()
    contest.locator('#xsm-live-target').select_option('❤')
    contest.locator('#xsm-live-round-reset').click()
    expect(contest.locator('#xsm-live-total')).to_have_text('0 reactions · 0 reactors')
    contest.evaluate('''() => {
      window.roundEvents=[makeEvent('r1','❤️','123',Date.now()),makeEvent('r2','❤','456',Date.now()+1),makeEvent('r3','👏🏽','789',Date.now()+2),makeEvent('caption','Round caption','123',Date.now(),45)];
      window.sendRound=rows=>feedStreams.at(-1).enqueue(new TextEncoder().encode(rows.map(JSON.stringify).join('\\n')+'\\n'));
      sendRound(roundEvents);
    }''')
    expect(contest.locator('#xsm-live-total')).to_have_text('2 reactions · 2 reactors')
    expect(contest.locator('#xsm-live-users button').nth(0)).to_contain_text('#1 Account')
    expect(contest.locator('#xsm-live-users button').nth(1)).to_contain_text('#1 Account')
    contest.locator('#xsm-live-target').select_option('👏')
    expect(contest.locator('#xsm-live-total')).to_have_text('1 reactions · 1 reactors')
    contest.locator('#xsm-live-round-end').click()
    contest.evaluate("sendRound([makeEvent('after','👏','789',Date.now()+3)])")
    expect(contest.locator('#xsm-live-round-status')).to_contain_text('Round finished')
    expect(contest.locator('#xsm-live-total')).to_have_text('1 reactions · 1 reactors')
    with contest.expect_download() as download:
        contest.locator('#xsm-live-export').click()
    report=json.loads(Path(download.value.path()).read_text())
    assert report['competition']['target']=='👏' and report['competition']['counts']['total']==1
    contest.locator('#xsm-live-round-reset').click()
    contest.evaluate('sendRound(roundEvents)')
    expect(contest.locator('#xsm-live-total')).to_have_text('0 reactions · 0 reactors')
    contest.locator('#xsm-live-view-captions').click()
    expect(contest.locator('#xsm-live-captions')).to_contain_text('Round caption')
    contest.locator('#xsm-live-view-reactions').click()
    contest.locator('#xsm-live-window').select_option('all')
    expect(contest.locator('#xsm-live-total')).to_have_text('2 reactions · 1 reactors')
    contest.locator('#xsm-live-remember').check();contest.wait_for_timeout(1200)
    contest.reload();contest.evaluate(setup);contest.evaluate(source)
    contest.locator('#xsm-tab-live').click();contest.locator('#xsm-live-view-reactions').click()
    expect(contest.locator('#xsm-live-target')).to_have_value('👏')
    expect(contest.locator('#xsm-live-window')).to_have_value('round')
    expect(contest.locator('#xsm-live-total')).to_have_text('0 reactions · 0 reactors')
    contest.close()
    # SPA detection follows only the current URL or a visible, unambiguous dialog.
    detection=browser.new_page()
    detection.on('pageerror',lambda error: errors.append(str(error)))
    detection.route('https://x.com/**',lambda route:route.fulfill(content_type='text/html',body='<main>Space test</main>'))
    detection.goto('https://x.com/i/spaces/1abcdefghijkL');detection.evaluate(setup)
    detection.evaluate("events[0].displayName='Alice';events[1].displayName='Alice';events.at(-1).displayName='Alice'")
    detection.evaluate(source)
    detection.locator('#xsm-tab-live').click()
    expect(detection.locator('#xsm-live-manual')).to_be_hidden()
    assert detection.evaluate('feedCalls.length')==0
    detection.locator('#xsm-live-connect').click()
    expect(detection.locator('#xsm-live-status')).to_contain_text('Connected')
    expect(detection.locator('#xsm-live-captions')).to_contain_text('Alice')
    detection.locator('#xsm-live-view-reactions').click()
    expect(detection.locator('#xsm-live-users')).to_contain_text('Alice')
    detection.evaluate("history.pushState({},'', '/i/spaces/1ZYXwvutsrqP')")
    expect(detection.locator('#xsm-live-space')).to_have_value('1ZYXwvutsrqP')
    expect(detection.locator('#xsm-live-status')).to_contain_text('Different Space detected')
    expect(detection.locator('#xsm-live-coverage')).to_contain_text('Space 1abcdefghijkL')
    assert detection.evaluate('feedCalls.length')==1
    detection.locator('#xsm-live-connect').click()
    expect(detection.locator('#xsm-live-coverage')).to_contain_text('Space 1ZYXwvutsrqP')
    assert detection.evaluate("new URL(feedCalls.at(-1).url).searchParams.get('broadcastId')")=='1ZYXwvutsrqP'
    detection.locator('#xsm-live-stop').click()
    detection.evaluate("history.pushState({},'', '/home');document.querySelector('main').innerHTML='<a href=\"/i/spaces/1abcdefghijkL\">Timeline Space</a>'")
    expect(detection.locator('#xsm-live-space')).to_have_value('')
    expect(detection.locator('#xsm-live-connect')).to_be_disabled()
    detection.evaluate("document.querySelector('main').insertAdjacentHTML('beforeend','<div role=\"dialog\"><a href=\"/i/spaces/1abcdefghijkL\">Open Space</a></div>')")
    expect(detection.locator('#xsm-live-space')).to_have_value('1abcdefghijkL')
    detection.evaluate("document.querySelector('[role=dialog]').insertAdjacentHTML('beforeend','<a href=\"/i/spaces/1ZYXwvutsrqP\">Other Space</a>')")
    expect(detection.locator('#xsm-live-space')).to_have_value('')
    detection.evaluate("document.querySelector('[role=dialog]').hidden=true")
    expect(detection.locator('#xsm-live-connect')).to_be_disabled()
    detection.locator('#xsm-live-this-tab').uncheck()
    detection.locator('#xsm-live-space').fill('1abcdefghijkL')
    detection.evaluate("history.pushState({},'', '/i/spaces/1ZYXwvutsrqP')")
    detection.wait_for_timeout(1600)
    expect(detection.locator('#xsm-live-space')).to_have_value('1abcdefghijkL')
    detection.close()
    # CORS origin restriction is explained on an installer / unrelated site.
    other=browser.new_page()
    other.route('https://example.com/**',lambda route:route.fulfill(content_type='text/html',body='<title>Installer test</title>'))
    other.goto('https://example.com/');other.evaluate("() => {navigator.mediaDevices.getUserMedia=async()=>{throw new Error('No mic')};}")
    other.evaluate(source);other.locator('#xsm-tab-live').click()
    expect(other.locator('#xsm-live-connect')).to_be_disabled()
    expect(other.locator('#xsm-live-status')).to_contain_text('Open this bookmarklet on x.com')
    if '--probe' in sys.argv:
        probe=browser.new_page()
        probe.route('https://x.com/i/spaces/1EmbRNndojPvQo',lambda route:route.fulfill(content_type='text/html',body='<title>Public replay feed probe</title>'))
        probe.goto('https://x.com/i/spaces/1EmbRNndojPvQo')
        result=probe.evaluate('''async()=>{
          const response=await fetch('https://api.x.com/live-chat?broadcastId=1EmbRNndojPvQo&sessionId=184729&replay=1',{credentials:'omit',headers:{Accept:'application/x-ndjson'},signal:AbortSignal.timeout(15000)});
          const lines=(await response.text()).trim().split('\\n').filter(Boolean).map(JSON.parse);
          return {status:response.status,events:lines.length,reactions:lines.filter(e=>e.chatType===2&&e.userId&&e.message).length};
        }''')
        assert result['status']==200 and result['reactions']>0,result
        print('PASS actual public X replay feed via browser CORS, no credentials:',result)
    assert not errors,errors
    browser.close()
    print('PASS competition targets/ties/skin tones/reset/freeze/export/restore, stream parsing, captions/XSS, filters, replay merge, reconnect dedup, export, opt-in restore, origin restriction, space isolation, error states and compact navigation')
