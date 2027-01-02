// What the "What's inside" map on the home page shows. Hand-written for
// visitors: every feature here is live in the product today, named by what it
// does for the person using it. Keep it that way: no internal names, no
// integrations detail beyond what the rest of the page already says, nothing
// that is beta or limited to one account. x / y / r place each product on the
// map's 1080 x 480 canvas.

export const MAP_PRODUCTS = [
  {
    id: 'ops', name: 'RealStack Ops', short: 'Ops', color: '#12A150', ink: '#0B7A3B', x: 235, y: 240, r: 72,
    line: 'The mortgage CRM that runs your whole book, from first lead to years after closing.',
    features: [
      ['Live pipeline', 'Every file between setup and funding in one table, synced from your Arive account, with the files closing soon laid out on one line by closing date. Add rate locks, contingencies, signings and expiring documents to that line, with anything that runs out before closing in red. Each loan has a milestone timeline you can email to the borrower and agents, with contingency dates on a purchase. Enter the days to close and the milestone dates fill in for you to confirm.'],
      ['Leads', 'Everyone not yet in contract, by stage and by last activity, each with a next step you can change. Set a follow-up date and your Dashboard shows who is due today and who is overdue until you clear them, then asks when to follow up next. Each follow-up shows who on your team is responsible for it. Text a lead from your own phone with a starter message already written, and log it to their conversation. See which email flow each lead is in, the step they are on and when the next email goes out, and open that email to approve, skip or edit it.'],
      ['Lender conditions', "The lender's condition list, read from the approval letter and tracked to clear-to-close."],
      ['Partners', 'Your real estate agents and other referral partners, with who sent you what.'],
      ['Email flows', 'Sequences you build once in a full email editor with headings, fonts, lists, links, buttons, emoji and a video card with a play button, sent on a schedule with a compliance footer and an unsubscribe link. See each email going out this week, read it as your client will, and approve or skip it before it sends.'],
      ['Flyers', 'Compliant, co-branded flyers with a QR code that opens the numbers in Blueprint. Visitors can leave their name and a phone or email without signing in, and you see how many scans and leads each flyer brought.'],
      ['Client newsletter', 'Build your own newsletter from sections like this week\'s average mortgage rates, events, videos and client reviews, save it as a template, and send it to the clients, leads and partners you pick. Have a draft ready for you every week or month, and grow your list with a signup page and QR code. After it goes out, see who opened it, what they clicked and who is still reading.'],
      ['Email signatures', 'Build your signature and see which links in it get clicked.'],
      ['Refi Hunter', "Shows which past clients would save enough at today's rates to be worth a call, emails you when one reaches the rate you set, and watches anyone whose refinance doesn't make sense yet, with a date to check back in."],
      ['After-closing emails', 'Review requests, refinance check-ins, birthdays and home purchase anniversaries drafted for you. Nothing sends without your click, and an anniversary email warns you when sale records show the client has since sold the home.'],
      ['Commissions', 'Commission on every loan by month, including what each teammate is paid.'],
      ['Analytics', 'Volume, conversion, loan mix and referral sources for your book. See how many of your buyers are first-time, move-up, second home or investor, and zoom in on a map of the properties you financed, down to the city.'],
      ['Team', 'Add your assistants and processors, give each one a role, and email them an invite.'],
    ],
  },
  {
    id: 'blueprint', name: 'Mortgage Blueprint', short: 'Blueprint', color: '#3B6BF5', ink: '#2B4FCE', x: 600, y: 240, r: 80,
    line: 'The calculator that shows every dollar, built for the conversation between you and your client.',
    features: [
      ['Monthly payment', 'Price, down payment and rate, with the payment broken out line by line. Watch it shift from interest to paying down the loan, year by year, and see what paying extra each month saves.'],
      ['Rate options', 'A short list of rates side by side, with the points or credit on each and which one costs least for as long as you plan to keep the loan. Lock the rate sheet and your client can still switch between those rates and watch the payment and cash to close change. On a purchase, add a lender rate sheet for each down payment, and the rates your client sees follow the down payment they pick. When a lender charges points for paying tax and insurance yourself, your client sees what that costs and can switch both into the payment to avoid it.'],
      ['Closing costs', 'A cost sheet laid out like a Loan Estimate, ending in cash to close. On a purchase or a refinance, drop in the settlement statement or Closing Disclosure and the fees take its names and amounts, for you to review before anything changes. When it shows what property tax, home insurance or HOA dues come to each month, you can take those figures too. With a final one, cash to close matches it to the cent, or you see exactly where the two differ.'],
      ['Qualifying', 'Income, debts and assets answer one question: what can I qualify for? For a self-employed client, enter the lines from their business tax returns and see the monthly income that counts. Each property they already own shows its full cost, any home equity line included, and whether it helps or hurts.'],
      ['Scenarios', 'Several scenarios for one buyer, compared side by side, with the lowest payment and cash to close marked in green. Sort them by down payment, payment, cash to close, price, rate or five-year cost, and save or send the comparison as a one-page PDF. The email lays the options out side by side, with a button that opens your client\'s Blueprint.'],
      ['Planning tools', "Rent vs buy, seller net, investor, and tax savings, with the state part worked out by each state's own rules for homeowners. On a VA loan: how much entitlement is left, the most a veteran can borrow with $0 down, and VA's residual income test."],
      ['Down payment', "Put more down, or keep the money invested? See the market return it would take to come out ahead, with mortgage insurance, taxes and time counted, including the tax on selling investments to fund it. On a California purchase, pick a CalHFA conventional, FHA or VA loan and compare each of its down payment assistance options by rate, payment and cash to close, at CalHFA's posted rates, and see what is owed back after a sale."],
      ['Refinance', 'Does the rate drop enough, how long to break even, and does the loan pay off sooner. When the current loan is adjustable, see it at its next adjustments, and email the summaries of several scenarios at once. Refinance a second home or a rental as what it is, and a VA, FHA or USDA refinance counts its upfront fee in the new loan, the payment and cash to close.'],
      ['Home insurance by ZIP', 'See what homes in a California ZIP pay for insurance, the fire and flood zones at the address, and how hard it may be to insure.'],
      ['Property and transfer taxes', "Pull the current owner's property tax bill by address. In 29 California counties the tax rate and fixed assessments come straight off the county's bill, along with which installments are paid. See every California city's transfer tax by sale price, and what the city and county taxes come to on your home."],
      ['Homes beside the numbers', 'Open the homes for sale next to the calculator and the payment follows each one you look at. In the cities PricePoint covers.'],
      ['Sharing', 'Share a Blueprint by email. Your client signs in and lands in it. Add a spouse or a realtor and pick what each one can see and change. See which clients have signed in and which have not, so you know who to nudge. Your personal link opens Blueprint with your name, license number and application link on it.'],
      ['Live presenting', 'Walk a client through the numbers while their screen follows yours.'],
      ['Borrower changes', 'See every number your client changed in their Blueprint, when, and what it was before, and when they come back after a long time away, a good moment to follow up. Only you and your team see it.'],
      ['Worksheets and files', 'Download or email a fees worksheet, a refinance summary or your rate options, or download a scenario as a Fannie Mae 3.4 file to import into your loan system.'],
      ['Guided mode', 'Walks a first-time buyer through one step at a time.'],
      ['iPhone app', 'In the App Store, or installed to a home screen from the browser.'],
    ],
  },
  {
    id: 'pricepoint', name: 'PricePoint', short: 'PricePoint', color: '#13A5A5', ink: '#0B7577', x: 865, y: 122, r: 50,
    line: 'Guess what homes sell for. A game that teaches a market one house at a time.',
    features: [
      ['Daily', 'One sold home a day. Guess the price and see how close you were.'],
      ['Sold homes', 'Unlimited rounds on recently sold homes in a neighborhood you pick.'],
      ['For sale', 'Predict what a home on the market now will sell for.'],
      ['Leaderboards', 'Boards by game and period, plus one for every property.'],
      ['Challenges', 'Send a friend the same home and go head to head.'],
      ['Player stats', 'Your level, accuracy, badges and history.'],
    ],
  },
  {
    id: 'markets', name: 'Markets', short: 'Markets', color: '#8B7BF0', ink: '#5B42C9', x: 865, y: 368, r: 44,
    line: 'Take a position on what real homes will sell for, with play money.',
    features: [
      ['Live markets', 'Real homes for sale, each one a question you can take a side on.'],
      ['Practice', 'Warm up on sold homes near a ZIP code you choose.'],
      ['Portfolio', 'Your positions, your balance and what they are worth.'],
      ['Play money only', 'Balances have no cash value. For players 18 and older.'],
    ],
  },
]

// What passes between the products, in a visitor's words.
export const MAP_LINKS = [
  { from: 'ops', to: 'blueprint', text: 'Share a Blueprint straight from a lead or a loan. Your client sees their loan milestones inside it.' },
  { from: 'blueprint', to: 'ops', text: 'Someone scans your flyer and leaves their contact info, or signs in to save the numbers. They land in your pipeline as a lead.' },
  { from: 'pricepoint', to: 'blueprint', text: 'Side by side, Blueprint follows the home you are looking at in PricePoint: price, address and HOA dues filled in.', both: true },
  { from: 'markets', to: 'blueprint', text: 'Markets and PricePoint live in the same app as Blueprint, one tap apart.', both: true },
]
