import { useLayoutEffect, useRef } from 'react'
import { initFlow } from './flowScene.js'
import './Flow.css'

/* "Follow one borrower through the whole stack": one pinned film frame. An isometric house is
   built on a floating lot across eight stops while each stop's copy and product scene ride
   beside it. This file is only the markup; flowScene.js builds the house and drives it.

   One made-up borrower (Maya Ellison) is in every scene, so the numbers have to stay
   consistent from stop to stop: a realtor's referral, buying around $850,000 -> her Blueprint,
   raised to a $925,000 plan -> finds a home listed at $949,000 -> 20% down, $759,200 loan at
   6.250% -> funded -> a year later 5.625% saves $355/mo.

   Inside the scene cards: .fx / .fx-pop / .fx-w / .fx-wipe / .fx-open animate in when their stop
   turns on (delay in --d), [data-count] numbers count from data-from to data-to, and anything
   with class x is hidden on phones. */
export default function Flow({ onTrial }) {
  const root = useRef(null)
  useLayoutEffect(() => initFlow(root.current), [])

  return (
    <section id="flow" className="flow" ref={root}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <symbol id="i-check" viewBox="0 0 24 24"><polyline points="19 7 10 16.5 5.5 12" /></symbol>
        <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></symbol>
        <symbol id="i-pause" viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></symbol>
        <symbol id="i-layers" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></symbol>
        <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></symbol>
        <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></symbol>
        <symbol id="i-calc" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="8" y2="11" /><line x1="12" y1="11" x2="12" y2="11" /><line x1="16" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="8" y2="15" /><line x1="12" y1="15" x2="12" y2="15" /><line x1="16" y1="15" x2="16" y2="18" /><line x1="8" y1="18" x2="12" y2="18" /></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22 6 12 13 2 6" /></symbol>
        <symbol id="i-gift" viewBox="0 0 24 24"><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></symbol>
        <symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></symbol>
        <symbol id="i-users" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></symbol>
        <symbol id="i-lock" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></symbol>
      </svg>

      <div className="wrap">
        <div className="section-center flow-head">
          <div className="section-label">HOW IT FLOWS</div>
          <h2 className="section-title">Follow one borrower through the whole stack.</h2>
          <p className="section-desc">From the first lead to the refinance years later, one file moves through every product. Scroll, or press play, and watch it get built.</p>
          <div className="acts">
            <button type="button" className="fbtn fbtn-main" data-play=""><svg className="i-play" aria-hidden="true"><use href="#i-play" /></svg><svg className="i-pause" aria-hidden="true"><use href="#i-pause" /></svg><span data-play-label="">Watch it build</span></button>
            <span className="hint">8 stops &middot; about 40 seconds</span>
          </div>
        </div>

    <div className="track" id="track">
          <div className="stage" id="stage">
            <div className="scene" id="scene" role="img" aria-label="An isometric house built in eight stages on a floating lot, from an empty lot at dawn to a finished home with the lights on, as one borrower's file moves through RealStack from the first lead to a refinance a year after closing.">
              <div className="stars" id="stars" aria-hidden="true"></div>
              <div className="sun" aria-hidden="true"></div>
              <div className="moon" aria-hidden="true"></div>
              <div className="cloud c1" aria-hidden="true"></div><div className="cloud c2" aria-hidden="true"></div><div className="cloud c3" aria-hidden="true"></div>
              <svg className="hills far" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 170C150 110 300 150 450 130S760 80 900 135S1100 110 1200 150V300H0Z" style={{ fill: 'var(--h1,#C9DAF3)' }} /></svg>
              <svg className="bridge" id="bridge" viewBox="0 0 200 80" aria-hidden="true" focusable="false"></svg>
              <svg className="hills near" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 215C180 170 330 215 520 195S820 150 1000 200S1140 190 1200 205V300H0Z" style={{ fill: 'var(--h2,#A8C3EA)' }} /><path d="M0 258C200 228 380 265 600 248S960 225 1200 253V300H0Z" style={{ fill: 'var(--h3,#8DAEE0)' }} /></svg>
              <div className="diorama" aria-hidden="true">
                <svg id="iso" viewBox="96 22 468 428" focusable="false">
                  <defs><radialGradient id="shade"><stop offset="0" stopColor="#0B2545" stopOpacity=".3" /><stop offset="1" stopColor="#0B2545" stopOpacity="0" /></radialGradient></defs>
                  <ellipse className="shadow" cx="330" cy="430" rx="205" ry="17" fill="url(#shade)" />
                  <g id="world"></g>
                </svg>
              </div>
              <canvas id="confetti" aria-hidden="true"></canvas>
              <nav className="rail" id="rail" aria-label="Stops"></nav>
              <div className="cap" aria-hidden="true"><span className="cap-in" id="cap"><span className="cap-n" id="capn">08 / 08</span><span className="cap-t" id="capt">Refi Hunter stacks the savings</span></span></div>
              <button type="button" className="fab" data-play="" aria-label="Play or pause the build"><svg className="i-play" aria-hidden="true"><use href="#i-play" /></svg><svg className="i-pause" aria-hidden="true"><use href="#i-pause" /></svg></button>
            </div>

            <ol className="panels" id="panels">
              {/* 1 · Ops Leads: wherever the buyer came from, step one is the same. They become a lead */}
              <li className="step ops">
                <div className="tag"><span className="fnum">01</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; Marketing</span></div>
                <h3>It starts with a lead.</h3>
                <p className="body">A realtor's referral, a CPA, a past client, social media, a lead you paid for. However buyers find you, Ops helps you bring them in. Marketing is built in, from co-branded Financing Flyers to social media campaigns, and every lead lands in one place.</p>
                <ul className="pts"><li>Co-branded Financing Flyers, payments worked out</li><li>Social media campaigns built in</li><li>Every lead lands in one list, Arive files included</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops Marketing: Financing Flyers and social media campaigns are built in. Buyers come from realtor referrals, CPAs, past clients, social media and paid leads, and all of them land in one list. The newest lead is Maya Ellison, referred by the agent Nora Castillo and buying around $850,000.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">Marketing</span></div>
                    <div className="mc-body flush">
                      <div className="mk">
                        <span className="lbl x">Marketing, built in</span>
                        <div className="mk-grid">
                          <div className="mk-t fx" style={{ '--d': '.1s' }}><svg viewBox="-30 -40 60 80"><rect x="-28" y="-38" width="56" height="76" rx="6" fill="#fff" stroke="#D5DCE8" strokeWidth="1.5" /><path d="M-28-32a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v3h-56z" fill="#3B6BF5" /><rect x="-21" y="-24" width="42" height="23" rx="2.5" fill="#DCEBFA" /><path d="M-9-5v-8h18v8zM-12.5-12.5L0-20.5l12.5 8z" fill="#0B2545" /><path d="M-21 6H1M-21 13H-5" fill="none" stroke="#B8C4D6" strokeWidth="3" strokeLinecap="round" /><path d="M-21 25H-8" fill="none" stroke="#0B2545" strokeWidth="4.6" strokeLinecap="round" /><rect x="5" y="4" width="18" height="18" rx="2" fill="#fff" stroke="#0B2545" strokeWidth="1.2" /><path d="M7.5 6.5h4.5v4.5h-4.5zM15.5 6.5h4.5v4.5h-4.5zM7.5 14.5h4.5v4.5h-4.5zM15.5 14.5h2v2h-2zM18.5 17.5h2v2h-2z" fill="#0B2545" /></svg><div><b>Financing Flyers</b><small className="x">Co-branded with your agent</small></div></div>
                          <div className="mk-t fx" style={{ '--d': '.25s' }}><svg viewBox="-30 -40 60 80"><rect x="-28" y="-38" width="56" height="76" rx="6" fill="#fff" stroke="#D5DCE8" strokeWidth="1.5" /><circle cx="-16" cy="-27" r="5.5" fill="#12A150" /><path d="M-6-27H12" fill="none" stroke="#B8C4D6" strokeWidth="3" strokeLinecap="round" /><rect x="-21" y="-17" width="42" height="30" rx="3" fill="#DDF3E6" /><path d="M-10 8v-10h20v10zM-14-1.5L0-11l14 9.5z" fill="#0E7A3C" /><path d="M-21 21H14M-21 28H-2" fill="none" stroke="#B8C4D6" strokeWidth="3" strokeLinecap="round" /></svg><div><b>Social campaigns</b><small className="x">Built into Ops</small></div></div>
                        </div>
                      </div>
                      <div className="src">
                        <span className="lbl x">However they find you</span>
                        <div className="src-chips"><span className="on fx fx-pop" style={{ '--d': '.15s' }}>Realtor referral</span><span className="fx fx-pop" style={{ '--d': '.3s' }}>CPA</span><span className="fx fx-pop" style={{ '--d': '.45s' }}>Past client</span><span className="fx fx-pop" style={{ '--d': '.6s' }}>Social media</span><span className="fx fx-pop" style={{ '--d': '.75s' }}>Paid lead</span></div>
                      </div>
                      <div className="fx-open" style={{ '--d': '1.2s' }}><div>
                        <div className="ld-row fresh"><span className="ld-av">ME</span><div className="ld-main"><div className="ld-top"><b>Maya Ellison</b><span className="ld-tag ok">New lead</span></div><div className="ld-sub">Buying around $850,000 &middot; referred by Nora Castillo</div></div><span className="ld-when">Just now</span></div>
                      </div></div>
                      <div className="ld-row x last"><span className="ld-av">TB</span><div className="ld-main"><div className="ld-top"><b>Tom Brandt</b><span className="ld-tag ok">Pre-Approved</span></div><div className="ld-sub">$680,000 &middot; 10% down</div></div><span className="ld-when">2 days ago</span></div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 2 · Mortgage Blueprint: every buyer lead gets one; the borrower moves the price, everything follows */}
              <li className="step bp">
                <div className="tag"><span className="fnum">02</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-grid" /></svg>Mortgage Blueprint</span></div>
                <h3>Every buyer gets a Blueprint.</h3>
                <p className="body">Every buyer lead gets their own Blueprint, whether an agent referred them, they scanned a flyer, or they found your free calculator on their own. You send it from your own Gmail, and they see what the home actually costs before they fall in love with it.</p>
                <ul className="pts"><li>Payment, cash to close and what they qualify for</li><li>Options side by side: FHA against Conventional, a buy-down against none</li><li>Your name, phone and NMLS on their screen</li></ul>
                <figure className="mc" role="img" aria-label="Mortgage Blueprint: a $925,000 purchase with 20% down shows a $5,685 monthly payment, $199,430 cash to close, and pre-qualified.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-grid" /></svg></i>Mortgage Blueprint</span><span className="lbl">Maya's Blueprint</span></div>
                    <div className="mc-body">
                      <div>
                        <div className="bp-row"><span className="lbl">Purchase price</span><span className="bp-price">$<span data-count="" data-from="850000" data-to="925000" data-ms="1200">925,000</span></span></div>
                        <div className="bp-slider"><span className="bp-fill"></span><span className="bp-thumb"></span></div>
                      </div>
                      <div className="pills x"><span><em>Down</em>20%</span><span><em>Rate</em>6.250%</span><span><em>Term</em>30-yr fixed</span></div>
                      <div className="bp-pay"><span className="lbl">Monthly payment</span><span className="bp-num">$<span data-count="" data-from="5237" data-to="5685" data-ms="1200">5,685</span><small>/mo</small></span></div>
                      <div className="split"><i className="fx-w" style={{ flex: '4556', '--c': '#3B6BF5', '--d': '.3s' }}></i><i className="fx-w" style={{ flex: '964', '--c': '#5CC9C1', '--d': '.55s' }}></i><i className="fx-w" style={{ flex: '165', '--c': '#A99BF2', '--d': '.7s' }}></i></div>
                      <div className="legend x"><span><i style={{ '--c': '#3B6BF5' }}></i>Principal &amp; interest</span><span><i style={{ '--c': '#5CC9C1' }}></i>Property tax</span><span><i style={{ '--c': '#A99BF2' }}></i>Insurance</span></div>
                      <div className="two">
                        <div><span className="lbl">Cash to close</span><b><span>$<span data-count="" data-from="183260" data-to="199430" data-ms="1200">199,430</span></span></b></div>
                        <div><span className="lbl">Pre-qualified?</span><b className="bp-yes fx fx-pop" style={{ '--d': '1.3s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Yes</b></div>
                      </div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 3 · PricePoint: guess a real listing, then run its numbers */}
              <li className="step pp">
                <div className="tag"><span className="fnum">03</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-target" /></svg>PricePoint</span></div>
                <h3>Then they go house hunting.</h3>
                <p className="body">A real home for sale in their ZIP shows up inside their Blueprint. They guess the price, see how close they got, and learn the market one listing at a time.</p>
                <ul className="pts"><li>Real listings, with the price hidden until they guess</li><li>Run Numbers in Blueprint turns any home into a payment</li><li>They can challenge a spouse or their agent on the same house</li></ul>
                <figure className="mc" role="img" aria-label="PricePoint: a guess of $915,000 on a home listed at $949,000 is 96.4% accurate, with a Run Numbers in Blueprint button.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-target" /></svg></i>PricePoint</span><span className="lbl">For sale &middot; Rockridge</span></div>
                    <div className="mc-body">
                      <div className="pp-map">
                        <svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice"><rect width="400" height="150" fill="#EAF0F6" /><path d="M-10 118 C 60 96, 110 132, 190 108 S 330 84, 410 104 L 410 160 L -10 160 Z" fill="#D5E8F5" /><path d="M250 -10 L 330 -10 L 352 44 L 274 58 Z" fill="#D9EEDD" /><g stroke="#fff" strokeLinecap="round" fill="none"><path d="M-10 46 L 410 22" strokeWidth="9" /><path d="M-10 92 L 410 70" strokeWidth="6" /><path d="M58 -10 L 96 160" strokeWidth="6" /><path d="M150 -10 L 182 160" strokeWidth="9" /><path d="M236 -10 L 262 160" strokeWidth="5" /><path d="M330 -10 L 372 160" strokeWidth="6" /><path d="M-10 132 L 150 122" strokeWidth="4" /></g></svg>
                        <span className="pp-pin"><svg viewBox="0 0 30 38"><path d="M15 37C15 37 28 23.5 28 14A13 13 0 0 0 2 14C2 23.5 15 37 15 37Z" fill="#0B7577" stroke="#fff" strokeWidth="2" /><circle cx="15" cy="14" r="4.5" fill="#fff" /></svg></span>
                        <span className="pp-hidden"><svg className="ic"><use href="#i-lock" /></svg>Address hidden until you guess</span>
                        <div className="pills soft pp-facts x"><span>3 bd</span><span>2 ba</span><span>1,640 sqft</span></div>
                      </div>
                      <div className="pp-guess">
                        <div><span className="lbl">Your guess</span><span className="pp-amount">$<span data-count="" data-from="0" data-to="915000" data-ms="900" data-delay="300">915,000</span></span></div>
                        <span className="pp-locked fx fx-pop" style={{ '--d': '1.25s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Locked in</span>
                      </div>
                      <div className="pp-reveal fx-wipe" style={{ '--d': '1.55s' }}>
                        <div><span className="lbl">List price</span><b>$949,000</b></div>
                        <div className="pp-acc"><b>96.4%</b><span>accurate</span></div>
                      </div>
                      <div className="pp-run fx" style={{ '--d': '2.05s' }}><svg className="ic"><use href="#i-calc" /></svg>Run Numbers in Blueprint<svg className="ic"><use href="#i-arrow" /></svg></div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 4 · Ops Leads: the pre-approval request lands with its numbers */}
              <li className="step ops">
                <div className="tag"><span className="fnum">04</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; Leads</span></div>
                <h3>One tap, and they are in your pipeline.</h3>
                <p className="body">Get Pre-Approved sends the exact scenario they were looking at to your Leads tab. You pick up the conversation where their math left off.</p>
                <ul className="pts"><li>The lead arrives with their numbers attached</li><li>Blueprint Activity shows every open and every change</li><li>Arive files and hand-added leads sit in the same list</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops Leads: Maya Ellison arrives as a Blueprint lead with her $949,000, 20% down scenario and a pre-approval request.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">Leads</span></div>
                    <div className="mc-body flush">
                      <div className="fx-open" style={{ '--d': '.2s' }}><div>
                        <div className="ld-row fresh"><span className="ld-av">ME</span><div className="ld-main"><div className="ld-top"><b>Maya Ellison</b><span className="ld-tag bp">BP Lead</span></div><div className="ld-sub">$949,000 &middot; 20% down &middot; scenario attached</div></div><span className="ld-when">Just now</span></div>
                      </div></div>
                      <div className="ld-row"><span className="ld-av">TB</span><div className="ld-main"><div className="ld-top"><b>Tom Brandt</b><span className="ld-tag ok">Pre-Approved</span></div><div className="ld-sub">$680,000 &middot; 10% down</div></div><span className="ld-when">2 days ago</span></div>
                      <div className="ld-row x"><span className="ld-av">LP</span><div className="ld-main"><div className="ld-top"><b>Lena Park</b><span className="ld-tag mute">App Intake</span></div><div className="ld-sub">$1,200,000 &middot; 25% down</div></div><span className="ld-when">Yesterday</span></div>
                      <div className="ld-feed">
                        <span className="lbl">Blueprint activity</span>
                        <div className="ld-act x"><i></i>Maya opened her Blueprint</div>
                        <div className="ld-act fx" style={{ '--d': '.9s' }}><i></i>Changed price <b>$925,000</b><svg className="ic"><use href="#i-arrow" /></svg><b>$949,000</b></div>
                        <div className="ld-act fx" style={{ '--d': '1.25s' }}><i className="hot"></i>Tapped <b>Get Pre-Approved</b></div>
                      </div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 5 · Ops CRM: the stage changes, the right flow starts, nobody goes quiet */}
              <li className="step ops">
                <div className="tag"><span className="fnum">05</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; CRM</span></div>
                <h3>The follow-up runs itself.</h3>
                <p className="body">Between hello and a signed contract is where leads go quiet. The CRM starts the right email flow each time the file changes stage, and shows you who has stopped answering.</p>
                <ul className="pts"><li>Flows start on their own at Application Sent, Pre-Qualified and Pre-Approved</li><li>Set a flow to Review and every email waits for your OK</li><li>Last email in and out, from your Gmail or Outlook</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops CRM: Maya Ellison moves to Pre-Approved and is enrolled in the Pre-Approved email flow; 13 emails over 7 months, two sent and the third up next, and her last reply and her agent are shown.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">CRM &middot; Email flows</span></div>
                    <div className="mc-body">
                      <div className="hd"><div><b>Maya Ellison</b><small>$949,000 &middot; 20% down</small></div><span className="sw"><span className="a">Pre-Qualified</span><span className="b"><svg><use href="#i-check" /></svg>Pre-Approved</span></span></div>
                      <div className="crm-enroll fx" style={{ '--d': '.95s' }}><i><svg className="ic"><use href="#i-mail" /></svg></i><span>Enrolled in the <b>Pre-Approved</b> flow</span><em>13 emails &middot; 7 months</em></div>
                      <div>
                        <div className="cl-list">
                          <div className="cl-row done" style={{ '--d': '1.3s' }}><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">How Long Is Your Pre-Approval Good For?</span><span className="cl-n">Sent &middot; day 1</span></div>
                          <div className="cl-row done" style={{ '--d': '1.55s' }}><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Don't Lose Your Pre-Approval</span><span className="cl-n">Sent &middot; day 2</span></div>
                          <div className="cl-row"><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Found a Home You Love? Here's What to Do Next</span><span className="cl-n draft fx fx-pop" style={{ '--d': '1.9s' }}>Up next &middot; day 3</span></div>
                        </div>
                        <div className="rf-dates quiet">
                          <div className="fx" style={{ '--d': '2.2s' }}><span className="rf-ic"><svg className="ic"><use href="#i-mail" /></svg></span>Last reply from Maya<em>2 hours ago</em></div>
                          <div className="fx x" style={{ '--d': '2.4s' }}><span className="rf-ic"><svg className="ic"><use href="#i-users" /></svg></span>Her agent, Nora Castillo<em>Partner</em></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 6 · Ops Live Loans: stages advance, trackers clear, everyone hears */}
              <li className="step ops">
                <div className="tag"><span className="fnum">06</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; Live Loans</span></div>
                <h3>Ops tracks it to the closing table.</h3>
                <p className="body">The file moves into Live Loans, synced with Arive, from Setup through clear to close. You see what is stuck without opening your LOS.</p>
                <ul className="pts"><li>Appraisal, title, insurance, lock and CD trackers</li><li>One Timeline email updates the borrower, both agents and escrow</li><li>Lender conditions pulled in from your inbox</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops Live Loans: Maya Ellison's $759,200 loan moves from Setup to clear to close, with appraisal, title, insurance and lock trackers done and a Timeline email sent.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">Live Loans &middot; synced with Arive</span></div>
                    <div className="mc-body">
                      <div className="hd"><div><b>Maya Ellison</b><small>$759,200 &middot; Conventional 30-yr &middot; Purchase</small></div><span className="ll-lock"><svg className="ic"><use href="#i-lock" /></svg>21 days</span></div>
                      <div className="ll-rail">
                        <b className="ll-fill"></b>
                        <span className="ll-st done first" style={{ '--d': '.3s' }}><i></i>Setup</span>
                        <span className="ll-st done" style={{ '--d': '.8s' }}><i></i>Disclosed</span>
                        <span className="ll-st done" style={{ '--d': '1.3s' }}><i></i>UW</span>
                        <span className="ll-st done now" style={{ '--d': '1.8s' }}><i></i>CTC</span>
                        <span className="ll-st" style={{ '--d': '2.3s' }}><i></i>Closing</span>
                      </div>
                      <div className="tks">
                        <span className="tk done" style={{ '--d': '1s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Appraisal</span>
                        <span className="tk done" style={{ '--d': '1.22s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Title</span>
                        <span className="tk done" style={{ '--d': '1.44s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Insurance</span>
                        <span className="tk done" style={{ '--d': '1.66s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>Lock</span>
                        <span className="tk" style={{ '--d': '1.88s' }}><span className="tick"><svg><use href="#i-check" /></svg></span>CD</span>
                      </div>
                      <div className="toast fx" style={{ '--d': '2.3s' }}><i><svg className="ic"><use href="#i-mail" /></svg></i><span>Timeline email sent to <b>Maya, both agents and escrow</b></span></div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 7 · Ops Closed: funded, and the follow-through checks itself off */}
              <li className="step ops">
                <div className="tag"><span className="fnum">07</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; Closed</span></div>
                <h3>Funded is not the finish line.</h3>
                <p className="body">The Closed checklist keeps the follow-through from slipping, and Ops drafts the emails you always mean to send. Nothing goes out without your click.</p>
                <ul className="pts"><li>Funding email and thank-you calls, checked off</li><li>A review request drafted five business days after funding</li><li>Commission tracked until it is paid</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops Closed: Maya Ellison's loan is funded; the funding email and thank-you calls are checked off and a review request is drafted, waiting for approval.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">Closed</span></div>
                    <div className="mc-body">
                      <div className="hd"><div><b>Maya Ellison</b><small>$759,200 &middot; Purchase</small></div><span className="sw"><span className="a">Closing</span><span className="b"><svg><use href="#i-check" /></svg>Funded</span></span></div>
                      <div className="cl-list">
                        <div className="cl-row done" style={{ '--d': '.9s' }}><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Funding email</span><span className="cl-n">Sent</span></div>
                        <div className="cl-row done" style={{ '--d': '1.12s' }}><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Call to Maya</span><span className="cl-n">Done</span></div>
                        <div className="cl-row done" style={{ '--d': '1.34s' }}><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Calls to both agents</span><span className="cl-n">Done</span></div>
                        <div className="cl-row"><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Review request</span><span className="cl-n draft fx fx-pop" style={{ '--d': '1.8s' }}>Draft ready for your OK</span></div>
                        <div className="cl-row x"><span className="tick"><svg><use href="#i-check" /></svg></span><span className="cl-t">Six-month check-in</span><span className="cl-n">On the list</span></div>
                      </div>
                    </div>
                  </div>
                </figure>
              </li>

              {/* 8 · After closing: Refi Hunter flags her, the dates take care of themselves */}
              <li className="step ops">
                <div className="tag"><span className="fnum">08</span><span className="prod"><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>RealStack Ops &middot; Refi Hunter</span></div>
                <h3>And it keeps working for years.</h3>
                <p className="body">Refi Hunter watches every past client's rate. When the market would save them real money, Ops flags them with the monthly savings.</p>
                <ul className="pts"><li>Refi alerts with the monthly savings attached</li><li>Birthday and loan-anniversary emails, approved ahead of time</li><li>A refi proposal that reads their mortgage statement</li></ul>
                <figure className="mc" role="img" aria-label="RealStack Ops Refi Hunter: a year after closing, today's 5.625% against Maya's 6.250% would save $355 a month, with birthday and loan anniversary emails already approved.">
                  <div aria-hidden="true">
                    <div className="mc-bar"><span className="app"><i className="gl"><svg className="ic"><use href="#i-layers" /></svg></i>RealStack Ops</span><span className="lbl">Refi Hunter</span></div>
                    <div className="mc-body">
                      <div className="hd rf-hd"><div><b>Maya Ellison</b><small>Funded 12 months ago</small></div>
                        <div className="rf-rates">
                          <div><span className="lbl">Her rate</span><span className="rf-rate">6.250%</span></div>
                          <span className="rf-arrow"><svg className="ic"><use href="#i-arrow" /></svg></span>
                          <div><span className="lbl">Today</span><span className="rf-rate now"><span data-count="" data-from="6.25" data-to="5.625" data-dec="3" data-ms="1400" data-delay="300">5.625</span>%</span></div>
                        </div>
                      </div>
                      <div className="rf-flag fx-wipe" style={{ '--d': '1.6s' }}>
                        <div><span className="lbl">A refinance would save</span><b>$<span data-count="" data-from="0" data-to="355" data-ms="800" data-delay="1750">355</span><small>/mo</small></b><span className="rf-be">Pays for itself in 11 months</span></div>
                        <span className="rf-open">Open in Blueprint<svg className="ic"><use href="#i-arrow" /></svg></span>
                      </div>
                      <div className="rf-dates x">
                        <div className="fx" style={{ '--d': '2.15s' }}><span className="rf-ic"><svg className="ic"><use href="#i-gift" /></svg></span>Birthday email<em>Approved</em></div>
                        <div className="fx" style={{ '--d': '2.35s' }}><span className="rf-ic"><svg className="ic"><use href="#i-cal" /></svg></span>Loan anniversary, year 1<em>Approved</em></div>
                      </div>
                    </div>
                  </div>
                </figure>
              </li>
            </ol>
          </div>
        </div>

        <div className="end">
          <h3>Then the next one breaks ground.</h3>
          <p>Their refinance opens as a new Blueprint, and the same client moves through the stack a second time. That is how a closed loan becomes a client for life.</p>
          <div className="acts">
            <a href="#pricing" onClick={onTrial} className="btn btn-shimmer">Start free trial</a>
            <a href="/guides" className="btn btn-secondary">See it step by step<svg className="ic" aria-hidden="true"><use href="#i-arrow" /></svg></a>
          </div>
          <p className="fine">Sample file. Every client shown is made up.</p>
        </div>
      </div>
    </section>
  )
}
