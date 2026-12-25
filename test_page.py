"""The real page in a real browser, inside another site's frame. python -X utf8 test_page.py"""
import functools,http.server,os,sys,threading
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.startswith('/host'):
            w,h=s.path.split('?')[1].split('x');b=f'<!DOCTYPE html><body style="margin:0;height:3000px"><iframe style="border:0;display:block" width={w} height={h} src="http://127.0.0.1:{PORT}/index.html"></iframe>'.encode()
            s.send_response(200);s.send_header('content-type','text/html');s.end_headers();s.wfile.write(b)
        else:super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=here+'/docs'));PORT=srv.server_port
threading.Thread(target=srv.serve_forever,daemon=True).start()
threading.Timer(170,lambda:(print('STOPPED: too slow'),sys.stdout.flush(),os._exit(3))).start()
bad=[]
def ok(name,v):
    print('ok  ' if v else 'FAIL',name);v or bad.append(name)
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True,args=['--disable-gpu'])
    for w,h,touch in[(960,540,0),(640,360,0),(390,600,1)]:
        c=b.new_context(viewport={'width':max(w,400),'height':h},has_touch=bool(touch));pg=c.new_page();errs=[];out=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('request',lambda r:out.append(r.url) if f':{PORT}/' not in r.url else 0)
        pg.goto(f'http://localhost:{PORT}/host?{w}x{h}');pg.wait_for_timeout(700);f=pg.frames[1];n=f'{w}x{h} '
        ok(n+'waits on the title, silent',f.evaluate("mode==='title'&&!AC"))
        f.get_by_role('button',name='Play',exact=True).click();pg.wait_for_timeout(600)
        ok(n+'Play starts the game and the sound',f.evaluate("mode==='play'&&AC.state==='running'&&beat>0"))
        pts=[(w*.3,h*.4),(w*.5,h*.3),(w*.6,h*.6)]
        if touch:
            d=c.new_cdp_session(pg);t=lambda k,q:d.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1]}]if q else[]})
            t('touchStart',pts[0]);[t('touchMove',q) for q in pts[1:]];pg.wait_for_timeout(100);n2=f.evaluate('trail.length');t('touchEnd',None)
        else:
            pg.mouse.move(*pts[0]);pg.mouse.down();[pg.mouse.move(*q,steps=6) for q in pts[1:]];pg.wait_for_timeout(100);n2=f.evaluate('trail.length');pg.mouse.up()
        ok(n+'drawing makes a line',n2>1);ok(n+'the host page did not scroll',pg.evaluate('scrollY')==0)
        for name,js in[('pause','pause()'),('treats',"AC.resume();closePanel();wave=3;panelPick()"),('won',"closePanel();wave=15;panelWon()"),('end',"closePanel();score=700;mode='over';panelOver(true)")]:
            f.evaluate(js);pg.wait_for_timeout(800 if name=='treats' else 80)
            r=f.evaluate("(()=>{const x=document.getElementById('box'),r=x.getBoundingClientRect(),q=[...x.querySelectorAll('button')];q.at(-1).scrollIntoView({block:'nearest'});const l=q.at(-1).getBoundingClientRect();return{n:q.length,box:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,last:l.bottom<=innerHeight+1,wide:q.every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)}})()")
            ok(n+name+' panel fits '+str(r['n'])+' buttons',r['n'] and r['box'] and r['last'] and r['wide'])
        f.get_by_role('button',name='Challenge a friend').evaluate('b=>b.click()');ok(n+'the restart button stays (Safari gives a clicked button no focus)',f.get_by_role('button',name='Bake a new cake').count()==1);link=f.locator('input').input_value()
        ok(n+'challenge link',link.startswith(f'http://127.0.0.1:{PORT}/index.html#beat=')and link.split('.')[-2]=='700')
        q=c.new_page();q.goto(link);q.wait_for_timeout(300);ok(n+'the link opens the challenge',q.get_by_role('button',name='Take the challenge').count()==1 and q.evaluate('dare.score')==700)
        ok(n+'no errors, no outside requests '+str(errs+out),not errs and not out);c.close()
    c=b.new_context();c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})");pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{PORT}/index.html');pg.get_by_role('button',name='Play',exact=True).click();pg.wait_for_timeout(300);pg.evaluate('gameOver()');pg.wait_for_timeout(1100)
    ok('plays with storage blocked '+str(errs),pg.evaluate("mode==='over'")and not errs);b.close()
print('FAILED '+str(bad) if bad else 'page ok');sys.stdout.flush();os._exit(bool(bad))
