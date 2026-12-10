import os
import pathlib
HERE=pathlib.Path(__file__).resolve().parent
F=str(HERE/'out/frags'); OUT=str(HERE.parent.parent/'kk/live')
BOOT="try{var l=localStorage.getItem('kk-look');if(l==='blue'||l==='shell')document.documentElement.dataset.look=l}catch(e){}"
AFTER="""(function(){
function look(l){if(l==='blue'||l==='shell')document.documentElement.dataset.look=l}
addEventListener('storage',function(e){if(e.key==='kk-look')look(e.newValue)});
addEventListener('message',function(e){if(e.data&&e.data.kkLook){look(e.data.kkLook);try{localStorage.setItem('kk-look',e.data.kkLook)}catch(_){}}});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a){e.preventDefault()}},true);
setTimeout(function(){var c=document.querySelector('aside [aria-current]');var s=c&&c.closest('aside');if(s){s.scrollTop=c.offsetTop-s.clientHeight/3}},60);
})();"""
for n in ['lesson-video','lesson-quiz','my-courses','admin-overview','admin-orders']:
    frag=open(f'{F}/{n}.frag.html').read()
    doc=f'''<!DOCTYPE html><html lang="en" data-look="blue" class="__variable_b0dc65"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><script>{BOOT}</script><link rel="stylesheet" href="../lms.css"><title>KayKav Academy LMS: {n} (portfolio mock)</title></head><body class="flex min-h-screen flex-col antialiased" data-mock="{n}"><div id="root" class="contents">{frag}</div><script src="mocks.js" defer></script><script>{AFTER}</script></body></html>'''
    open(f'{OUT}/{n}.html','w').write(doc)
print('ok')
