# Writes public/demo/{ops,blueprint,together}/index.html from one template.
# Run from the repo root: python3 scripts/make_demo_pages.py .
# Each folder also holds wide.mp4 / tall.mp4 (16:9 and 9:16, 1080p) and
# poster.jpg / poster-tall.jpg; public/demo/demo.js picks the shape.
import sys, re, html, json
ROOT = sys.argv[1]
CAL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1-8azd5gDvrV_6Sy8_ws2wgYkiepiDuq7YQabFb65XXQYsLctpI8sQRlugPxlohYtwS0MLixrK'
PAGES = {
  'ops': dict(
    title='RealStack Ops Demo', name='RealStack Ops', secs=48,
    h1='RealStack Ops in 48 seconds',
    sub='The mortgage CRM built by a loan officer. Your live pipeline on one screen, status updates in one click, every condition with an owner, refi alerts on past clients, and follow-up on autopilot.',
    og='RealStack Ops: your whole book on one screen. The mortgage CRM built by a loan officer.',
    ctas=[('See pricing', '/#pricing', True), ('Book a demo', CAL, False)],
    note='Founding member offer: Ops + Blueprint for $99/mo, locked in for as long as you stay subscribed. Through March 31, 2027, while spots last. Try it free for 14 days.'),
  'blueprint': dict(
    title='Mortgage Blueprint Demo', name='Mortgage Blueprint', secs=59,
    h1='Mortgage Blueprint in 59 seconds',
    sub='The real payment, every dollar to close, what you qualify for, what you can actually afford, the tax savings nobody tells you about, and PricePoint to learn your market. Know before you buy.',
    og='Mortgage Blueprint: know before you buy. Payment, cash to close, qualification, affordability and tax savings.',
    ctas=[('Download on the App Store', 'https://apps.apple.com/us/app/mortgage-blueprint/id6773117288', True), ('Try it in your browser', 'https://blueprint.realstack.app', False)],
    note='Free for homebuyers. iPhone and web.'),
  'together': dict(
    title='RealStack Demo', name='Blueprint + Ops', secs=43,
    h1='RealStack in 43 seconds',
    sub='Mortgage Blueprint for your clients, RealStack Ops for you. One stack from first scenario to funded loan.',
    og='Mortgage Blueprint for your clients, RealStack Ops for you. One stack from first scenario to funded loan.',
    ctas=[('See pricing', '/#pricing', True), ('Book a demo', CAL, False)],
    note=None),
}
NAV = [('ops', 'RealStack Ops'), ('blueprint', 'Mortgage Blueprint'), ('together', 'Together')]

CSS = """
      :root {
        /* White look (2026-11-18), same tokens as src/App.css */
        --bg-base: #FFFFFF; --accent: #3B6BF5; --accent-light: #2B5BE6; --accent-deep: #2B4FCE;
        --text-primary: #0B2545; --text-secondary: #46566B; --text-muted: #667085;
        --border: #DFE5EE; --border-hover: #C9D3E0;
        --navy: #0B2545;
        --rainbow: conic-gradient(from 210deg, #3DF59A, #18D8E8, #6B7BFF, #F08AE0, #F7A54A, #F5E14A, #3DF59A);
        --pastel: linear-gradient(135deg, #DDF5F2 0%, #E5EEFF 55%, #EEE7FB 100%);
        --shadow-card: 0 1px 2px rgba(16,24,40,0.04);
        --font: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        --mono: 'Geist Mono', 'SF Mono', monospace;
      }
      *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        font-family: var(--font); color: var(--text-primary); line-height: 1.6;
        background: radial-gradient(1200px 600px at 50% -10%, rgba(59,107,245,0.08), transparent 70%), var(--bg-base);
        min-height: 100vh; -webkit-font-smoothing: antialiased; display: flex; flex-direction: column;
      }
      a { color: inherit; text-decoration: none; }
      header { max-width: 1100px; width: 100%; margin: 0 auto; padding: 24px 16px; }
      .logo { font-weight: 800; font-size: 1.25rem; letter-spacing: -0.04em; }
      .logo span { color: var(--accent-light); }
      main { flex: 1; max-width: 1100px; width: 100%; margin: 0 auto; padding: 16px 16px 64px; text-align: center; }
      .overline { font-family: var(--mono); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent-light); }
      h1 { font-size: clamp(2rem, 5vw, 3.25rem); line-height: 1.1; letter-spacing: -0.04em; margin: 12px 0; }
      .sub { color: var(--text-secondary); font-size: 1.05rem; max-width: 620px; margin: 0 auto 32px; }
      .player {
        margin: 0 auto; border-radius: 16px; overflow: hidden; border: 1px solid var(--border-hover);
        box-shadow: 0 24px 60px rgba(11,37,69,0.18), 0 2px 6px rgba(11,37,69,0.06);
        background: #0d1524; aspect-ratio: 16 / 9; max-width: 1000px;
      }
      .player.tall { aspect-ratio: 9 / 16; max-width: 380px; }
      video { display: block; width: 100%; height: 100%; object-fit: cover; }
      .ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 32px; }
      .btn { display: inline-block; padding: 12px 28px; border-radius: 9999px; font-weight: 600; font-size: 0.95rem; }
      /* Main action: black pill with the rainbow edge (same as the home page) */
      .btn-primary { color: #fff; border: 1.5px solid transparent; background: linear-gradient(#111111, #111111) padding-box, var(--rainbow) border-box; box-shadow: 0 6px 18px rgba(17,17,17,0.16); }
      .btn-primary:hover { background: linear-gradient(#2B2B2B, #2B2B2B) padding-box, var(--rainbow) border-box; }
      .btn-secondary { border: 1px solid var(--border-hover); color: var(--text-primary); background: #fff; }
      .btn-secondary:hover { border-color: var(--accent); color: var(--accent-light); }
      .note { color: var(--text-muted); font-size: 0.85rem; margin-top: 16px; }
      .more { margin-top: 48px; }
      .more .overline { color: var(--text-muted); }
      .more nav { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
      .more a { padding: 7px 16px; border-radius: 9999px; border: 1px solid var(--border); color: var(--text-secondary); font-size: 0.85rem; font-weight: 600; }
      .more a:hover { color: var(--text-primary); border-color: var(--border-hover); }
      .more a[aria-current] { color: var(--text-primary); border-color: var(--accent); background: rgba(59,107,245,0.08); }
      footer { padding: 24px 16px; text-align: center; color: var(--text-muted); font-size: 0.8rem; }
      a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }"""

# The cache-buster on every film and poster URL. One source: FILM_VERSION in
# src/App.jsx (the home reel). Change it there when a film is replaced, then
# re-run this script; the two can never drift.
def film_version():
    src = open(f'{ROOT}/src/App.jsx', encoding='utf-8').read()
    m = re.search(r"^const FILM_VERSION = '(\d{8})'", src, re.M)
    if not m:
        sys.exit("make_demo_pages.py: could not find \"const FILM_VERSION = 'YYYYMMDD'\" in src/App.jsx")
    return m.group(1)
FILM_VERSION = film_version()

def page(key, p):
    e = html.escape
    url = f'https://www.realstack.app/demo/{key}'
    base = f'/demo/{key}'
    ctas = '\n        '.join(
        f'<a class="btn {"btn-primary" if pri else "btn-secondary"}" href="{e(href)}"'
        + ('' if href.startswith('/') else ' target="_blank" rel="noopener noreferrer"') + f'>{e(label)}</a>'
        for label, href, pri in p['ctas'])
    note = f'\n      <p class="note">{e(p["note"])}</p>' if p['note'] else ''
    nav = '\n          '.join(
        f'<a href="/demo/{k}"' + (' aria-current="page"' if k == key else '') + f'>{e(n)}</a>' for k, n in NAV)
    # Video rich results. uploadDate is the day the films were last re-rendered (FILM_VERSION).
    video_ld = json.dumps({
        '@context': 'https://schema.org', '@type': 'VideoObject',
        'name': p['h1'], 'description': p['og'],
        'thumbnailUrl': [f'{url}/poster.jpg?v={FILM_VERSION}'],
        'uploadDate': f'{FILM_VERSION[:4]}-{FILM_VERSION[4:6]}-{FILM_VERSION[6:]}',
        'duration': f'PT{p["secs"]}S',
        'contentUrl': f'{url}/wide.mp4?v={FILM_VERSION}',
        'embedUrl': url,
        'publisher': {'@type': 'Organization', 'name': 'RealStack',
                      'logo': {'@type': 'ImageObject', 'url': 'https://www.realstack.app/favicon.svg'}},
    }, ensure_ascii=False).replace('</', '<\\/')
    return f'''<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="{e(p['og'])}" />
    <meta name="theme-color" content="#FFFFFF" />
    <meta property="og:title" content="{e(p['h1'])}" />
    <meta property="og:description" content="{e(p['og'])}" />
    <meta property="og:type" content="video.other" />
    <meta property="og:url" content="{url}" />
    <meta property="og:image" content="{url}/poster.jpg?v={FILM_VERSION}" />
    <meta property="og:image:width" content="1920" />
    <meta property="og:image:height" content="1080" />
    <meta property="og:video" content="{url}/wide.mp4?v={FILM_VERSION}" />
    <meta property="og:video:type" content="video/mp4" />
    <meta property="og:video:width" content="1920" />
    <meta property="og:video:height" content="1080" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{e(p['h1'])}" />
    <meta name="twitter:description" content="{e(p['og'])}" />
    <meta name="twitter:image" content="{url}/poster.jpg?v={FILM_VERSION}" />
    <link rel="canonical" href="{url}" />
    <title>{e(p['title'])}</title>
    <script type="application/ld+json">{video_ld}</script>
    <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/fonts/fonts.css" />
    <!-- Generated by scripts/make_demo_pages.py; edit that, not this file.
         Standalone static page; tokens mirror src/App.css :root. -->
    <style>{CSS}
    </style>
  </head>
  <body>
    <header>
      <a class="logo" href="/">Real<span>Stack</span></a>
    </header>
    <main>
      <p class="overline">Product demo &middot; {e(p['name'])}</p>
      <h1>{e(p['h1'])}</h1>
      <p class="sub">{e(p['sub'])}</p>
      <div class="player" data-film>
        <video src="{base}/wide.mp4?v={FILM_VERSION}" poster="{base}/poster.jpg?v={FILM_VERSION}"
          data-wide="{base}/wide.mp4?v={FILM_VERSION}" data-wide-poster="{base}/poster.jpg?v={FILM_VERSION}"
          data-tall="{base}/tall.mp4?v={FILM_VERSION}" data-tall-poster="{base}/poster-tall.jpg?v={FILM_VERSION}"
          controls muted loop playsinline preload="metadata" aria-label="{e(p['name'])} product film"></video>
      </div>
      <div class="ctas">
        {ctas}
      </div>{note}
      <div class="more">
        <p class="overline">More demos</p>
        <nav aria-label="Product demos">
          {nav}
        </nav>
      </div>
    </main>
    <footer>RealStack &middot; Built by Chris Granger, NMLS 952015</footer>
    <script src="/demo/demo.js"></script>
  </body>
</html>
'''

for k, p in PAGES.items():
    open(f'{ROOT}/public/demo/{k}/index.html', 'w').write(page(k, p))
print('ok')
