# Renders og/*.jpg (1200x630 sharing images). Serve dist/ on :8766 first
# (python3 a static server with clean URLs), then run: python3 tools/og-images.py
import asyncio
from playwright.async_api import async_playwright
B = 'http://localhost:8766/'
CASES = [
  # slug, title html, sub, bg, ink, accent, font, weight, img, img-bg, fit
  ('kaykav-lms', 'KayKav<br>Academy', 'Learning platform &middot; 2026', '#295898', '#fff', '#fdc97a', 'Delight', 600, 'kk/img/shot-home-m.webp', '#295898', 'cover'),
  ('film-school', 'The Film <i>&amp;</i><br>Content School<br>Africa', 'Website &middot; Focus &middot; Recaps', '#0d0d0c', '#f1f0ea', '#fce94f', 'Delight', 700, 'img/fcsa/site-track-film.webp', '#000', 'cover'),
  ('legacy', 'Legacy', 'Voice-first AI biographer &middot; 2026', '#0b0a09', '#f3ecdf', '#f8c878', 'DM Serif Display', 400, 'img/legacy/cover.webp', '#0b0a09', 'cover'),
  ('printivo', 'Printivo', 'Web-to-print redesign &middot; Bounce rate 10.72%', '#fffaf2', '#1d2333', '#e2655b', 'DM Serif Display', 400, 'img/pv-hero.webp', '#ebdcc6', 'cover'),
  ('speedy-transfer', 'Speedy<br>Transfer', 'Remittance app &middot; 3 weeks', '#fbeee6', '#1c2a2e', '#2c6a74', 'Encode Sans', 700, 'img/st-hero.webp', '#ebdcc6', 'cover'),
  ('gova-pay', 'Gova Pay', 'Mobile wallet &middot; 7 flows', '#0d0c12', '#f2f0f8', '#a98bff', 'Delight', 600, 'img/gp-hero.webp', '#886b5e', 'cover'),
  ('esoko', 'Esoko', 'USSD service &amp; agent app &middot; Ghana', '#f3ecdf', '#1f1a13', '#e8661f', 'DM Serif Display', 400, 'img/esoko/interview.webp', '#6b4a2f', 'cover'),
  ('traderex', 'Traderex', 'Aggregator &amp; field agent apps &middot; Ghana', '#f1ead6', '#17211a', '#e5ad2b', 'Encode Sans', 800, 'img/traderex/women.webp', '#17301f', 'cover'),
  ('eprod', 'eProd', 'Farm ERP, desktop &amp; field app &middot; Kenya', '#eef0ee', '#13202a', '#8cc63f', 'DM Serif Display', 400, 'img/eprod/interview.webp', '#13202a', 'cover'),
  ('farmspeak', 'FarmSpeak', 'Offline poultry farm app &middot; Nigeria', '#f5f0e4', '#132417', '#f3b531', 'Bricolage Grotesque', 800, 'img/farmspeak/egg-team.webp', '#0d4a22', 'cover'),
  ('jokalante', 'Jokalante', 'Voice &amp; SMS platform redesign &middot; Senegal', '#f6f0ea', '#1f1629', '#d0188f', 'Delight', 800, 'img/jokalante/interview-laptop.webp', '#3a2a3d', 'cover'),
  ('education', 'Education', 'Two schools &middot; design and build &middot; 2026', '#f4eedf', '#1c1a14', '#e85002', 'Newsreader', 300, 'kk/img/shot-home-m.webp', '#295898', 'cover'),
  ('fintech', 'Fintech', 'Two mobile money apps &middot; Speedy Transfer &amp; Gova Pay', '#f4eedf', '#1c1a14', '#e85002', 'Newsreader', 300, 'img/gp-hero.webp', '#886b5e', 'cover'),
  ('agritech', 'Agri<i>tech</i>', 'Six startups &middot; four countries &middot; 2023 to 2024', '#f4eedf', '#1c1a14', '#e85002', 'Newsreader', 300, 'img/winich/team.webp', '#7a4a2c', 'cover'),
  ('winich', 'Winich<br>Farms', 'Agent app &amp; field research &middot; Nigeria', '#f5f0e3', '#17231c', '#1c6b2e', 'Fraunces', 800, 'img/winich/hero.webp', '#7a4a2c', 'cover'),
]
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300;1,6..72,300&family=DM+Serif+Display&family=Instrument+Serif:ital@0;1&family=Encode+Sans:wght@700;800&family=Inter:wght@600&family=Playfair+Display:ital@1&family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Fraunces:opsz,wght@9..144,800&display=swap"><style>@font-face{font-family:Delight;src:url(%sfonts/delight.woff2) format("woff2");font-weight:100 900}@font-face{font-family:Fat;src:url(%sfonts/fat.woff2) format("woff2");font-weight:900}</style>' % (B, B)
def card(c):
    slug, t, sub, bg, ink, acc, font, w, img, ibg, fit = c
    return FONTS + f'''<style>
*{{margin:0;box-sizing:border-box}} body{{width:1200px;height:630px;background:{bg};color:{ink};font-family:Delight,sans-serif;overflow:hidden;position:relative}}
.l{{position:absolute;left:64px;top:56px;bottom:56px;width:560px;display:flex;flex-direction:column;justify-content:space-between}}
.k{{font-size:20px;font-weight:600;letter-spacing:.02em}} .k b{{display:inline-block;width:12px;height:12px;background:{acc};margin-right:10px;vertical-align:1px}}
h1{{font-family:"{font}",Delight,sans-serif;font-weight:{w};font-size:{ {'film-school':78}.get(slug,96) }px;line-height:.9;letter-spacing:{'-.05em' if font not in ('DM Serif Display','Fraunces','Newsreader') else '-.02em'}}}
h1 i{{font-family:{'"Newsreader",serif;font-style:italic;font-weight:300' if font=='Newsreader' else '"Playfair Display",serif;font-weight:400'}}}
.s{{font-size:22px;opacity:.78}} .s span{{display:block;margin-top:8px;font-size:18px;opacity:.8}}
.r{{position:absolute;right:0;top:0;bottom:0;width:520px;background:{ibg} url({B}{img}) {'center top' if slug == 'kaykav-lms' else ('84% 45%' if slug == 'film-school' else 'center')}/{fit} no-repeat}}
</style><div class="l"><p class="k"><b></b>Case study</p><h1>{t}</h1><p class="s">{sub}<span>Mudia Imasuen &middot; mudiadesignfolio.vercel.app</span></p></div><div class="r"></div>'''
HOME = FONTS + '''<style>*{margin:0}body{width:1200px;height:630px;background:#000;color:#fff;font-family:Delight,sans-serif;overflow:hidden;position:relative}
.g{position:absolute;left:-10%;right:-10%;top:30%;height:120%;background:radial-gradient(60% 45% at 50% 40%,#d9c3ab 0,#f16001 22%,#c10801 45%,#000 75%)}
.t{position:absolute;left:60px;top:54px;font-size:22px;font-weight:500;letter-spacing:.04em}
.w{position:absolute;left:44px;right:44px;bottom:28px;font-weight:300;font-size:330px;line-height:.8;letter-spacing:-.06em}
.d{position:absolute;right:60px;top:54px;text-align:right;font-size:20px;line-height:1.4;opacity:.85}</style>
<div class="g"></div><p class="t">[ Filmmaker &amp; designer ]</p><p class="d">Kaduna, Nigeria<br>12 case studies</p><p class="w">mudia</p>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 630}); await pg.goto(B + 'og-render')  # any same-origin HTML page; an image URL leaves Chromium on an image document and every card renders blank
        for c in CASES + [('home',)]:
            await pg.set_content(HOME if c[0] == 'home' else card(c), wait_until='networkidle')
            await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'og/{c[0]}.jpg', type='jpeg', quality=86)
        await b.close()
asyncio.run(main())
