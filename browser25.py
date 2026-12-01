from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler);Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://rift.test/**',lambda route: route.fulfill(path=__import__('pathlib').Path(route.request.url.split('rift.test/')[1] or 'index.html'),content_type={'mjs':'text/javascript','css':'text/css','html':'text/html'}[(__import__('pathlib').Path(route.request.url.split('rift.test/')[1] or 'index.html').suffix[1:]) ]));page.goto('https://rift.test/');page.wait_for_selector('#cards article');
 for u in ['elemental','multiverse','beasts']:
  page.select_option('#world',u);assert page.locator('#cards article').count()==100;page.fill('#search','zzzzzz');assert page.locator('#cards article').count()==0;page.fill('#search','');print(u,'enciclopedia OK')
  for n in [1,2,5]:
   page.select_option('#players',str(n));assert page.locator('#heroes select').count()==n;page.click('#new');assert page.locator('#board article').count()==5;assert page.locator('#hand article').count()==(6 if n==1 else 4);assert page.locator('#enemies article').count()==3;page.get_by_role('button',name='Reclutar',exact=True).click();assert 'skills' in page.locator('#status').inner_text();assert not page.locator('#error').inner_text();old=page.locator('#status').inner_text();page.reload();page.click('#load');assert page.locator('#status').inner_text()==old;print(u,n,'preparación, reclutamiento, recuperación OK')
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors;print('móvil sin desbordamiento y sin errores JS');b.close()
server.shutdown()
