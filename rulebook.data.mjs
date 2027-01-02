/* ============================================================================
   ENTREPRENEURS - the rulebook, as data.

   This file is the single source of truth for the rules text. Two things read it:

     Rulebook.jsx      the in-game rulebook, shown on every screen. It renders
                       every block EXCEPT `note`, so players never see the
                       designer's commentary.
     make_rulebook.mjs writes RULEBOOK.md (everything, notes included) and
                       RULEBOOK_PLAYERS.md (the same text the game shows).

   Keeping one copy is the point: a rule can never be right in the book and wrong
   in the game, because there is only one place to change it.

   Editions: a section or a block may carry `only: "digital"` or `only: "table"`.
   Anything unmarked appears in both. That is how one source produces a rulebook for
   the app - which has a host, bots and a waiting room - and a rulebook for a physical
   table, which has none of those things and should not mention them.

   Block kinds:
     { h }      sub-heading
     { p }      paragraph
     { ul }     bullet list
     { table }  { head: [...], rows: [[...]] }
     { note }   designer's note - PLAYERS NEVER SEE THIS
   ========================================================================== */

/* v23 rather than a corrected v22. Three rules changed, and a v22 book gets all
   three wrong at the table: a company is paid by the band of demand icons it
   reaches instead of delivering units, the standard game is two years, and rows
   3 and 4 of every district are open from the first quarter. Each is kept behind
   a variant that puts the v22 rule back, so the two can be played side by side.

   The full history, and what each earlier edition changed, is in the history
   annex at the end of this book. */
export const EDITION = "Rulebook v23";

/* Filter the book down to one edition. `edition` is "digital" (the app, which has a
   host, bots and a waiting room) or "table" (a physical game, which has none of them).
   Anything not marked `only` belongs to both. */
export function forEdition(book, edition) {
  return book
    .filter((s) => !s.only || s.only === edition)
    .map((s) => ({ ...s, blocks: s.blocks.filter((b) => !b.only || b.only === edition) }));
}

export const RULEBOOK = [

/* ------------------------------------------------------------------ */
{
  id: "overview",
  title: "The game in one minute",
  blocks: [
    { p: "You are a founder building a city's economy. You buy land, build companies on it, and sell what they produce to the districts around them. The player with the most Entrepreneurial Points (EP) at the end of Year 2 wins." },
    { ul: [
      "2 to 6 players.",
      "2 years of 4 quarters - 8 rounds at most. A second Megacorp ends it sooner, and a three-year variant plays 12.",
      "The board is 16 districts of 4 plots each.",
      "The coloured squares inside a district are its demand: what it will buy.",
    ] },
    { h: "The one idea underneath everything" },
    { p: "Every company pays a supplier bill each quarter, and that money does not vanish - it goes to the industries printed on its Blueprint as suppliers. So the industry nobody is building is quietly collecting everyone else's money, and its price is climbing while the crowded industries sink toward $2. Reading that pressure is the game." },
    { note: "The economy is a closed loop on purpose. The bank pays every company by the band of demand it reaches, and lends $20 a disc, and that is every faucet there is - so a table that all builds the same thing genuinely impoverishes itself. Every playtest that felt flat was a table that had not noticed this yet." },
  ],
},

/* ------------------------------------------------------------------ */
/* THE TRIAL RULES. Three rules on trial on top of v23, from the playtest sheet of 23
   November 2026. Rule 1 is as Didson corrected it the day after: the figures on the sheet
   are a card's TOTAL bill, by its industry's running cost, doubling with each level. They are a chapter rather than an edition: the book stays v23 until a
   table has said whether they hold, and the chapters below still describe the printed
   rules, which the "printedV23" variant plays. The engine plays the trial rules by
   default, and check_rulebook.mjs pins every table here against it. */
{
  id: "trial",
  title: "Trial rules: the playtest sheet of 1 January 2027",
  blocks: [
    { p: "Four rules are being trialled on top of this book, and the Blueprint cards printed for the playtest carry their numbers. The online game plays them. Everything else plays as written in the chapters that follow. Where a later chapter describes OPEX, the band table or $2 of rent a level, read this chapter instead - or switch on the variant 'Bills and revenue as printed in v23' to play the book as it stands." },
    { h: "1. Pay: one round total, doubled by each level" },
    { p: "At Closing, each company pays its suppliers one round total, into their industries' pots. Two things set the total: how dear the company's industry is to run - Low, Mid or High - and the company's level. Every level doubles it." },
    { table: { head: ["Running cost", "Industries", "Level 1", "Level 2", "Level 3", "Level 4"], rows: [
      ["Low", "Utilities, Hospitality", "$5", "$10", "$20", "$40"],
      ["Mid", "Manufacturing, Technology", "$10", "$20", "$40", "$80"],
      ["High", "Retail, Healthcare", "$15", "$30", "$60", "$120"],
    ] } },
    { p: "The card prints how the total is divided among its suppliers. One supplier takes all of it. Two take half each. A card that starts at Level 3 prints three: the first one printed takes half, and the other two a quarter each. Upgrading doubles what each supplier is paid." },
    { table: { head: ["The card starts at", "Low pays", "Mid pays", "High pays"], rows: [
      ["Level 1, one supplier", "$5", "$10", "$15"],
      ["Level 2, two suppliers", "$5 + $5", "$10 + $10", "$15 + $15"],
      ["Level 3, three suppliers", "$10 + $5 + $5", "$20 + $10 + $10", "$30 + $15 + $15"],
    ] } },
    { p: "An Auto Plant is a Manufacturing card that starts at Level 2: it pays $10 + $10, and $20 + $20 once upgraded. The printed OPEX and the v23 supplier shares are not used, and rent is never part of this bill." },
    { h: "2. Earn: the best tier you fully meet" },
    { p: "Count your demand icons exactly as this book describes, then read the three tiers on the card in place of the band table. The middle and top tiers each ask for two things: enough icons, and a market price at or above the one printed. A card writes it short: 3i+$5 means at least 3 icons and a market price of $5 or more. Collect the amount printed on the highest tier where both are true. If neither is met you still collect the Minimum, even with no icons. Nothing is multiplied." },
    { p: "Each tier is a share of the card's own supplier bill, its OPEX, and the shares are the same for every industry. Only the Minimum tells them apart. A horizontal industry, which spreads, always covers its bill. A vertical one, which stacks, has more to lose the taller it stands: a quarter of its bill at Level 1, and the whole of it at Level 4. Amounts are rounded to $5, except on a $5 bill, which is counted to the dollar. Pot shares come on top and are not counted here." },
    { table: { head: ["Industries", "Minimum, Level 1", "Minimum, Level 2", "Minimum, Level 3", "Minimum, Level 4", "Middle tier", "Top tier"], rows: [
      ["Vertical: Retail, Hospitality, Healthcare", "-25%", "-50%", "-75%", "-100%", "+50%", "+100%"],
      ["Horizontal: Utilities, Manufacturing, Technology", "breakeven", "breakeven", "breakeven", "breakeven", "+50%", "+100%"],
    ] } },
    { p: "The middle tier asks for the industry's base price less $1, at every level. The top tier asks for the base price plus $2 at Level 1, plus $1 at Level 2, and the base price itself from Level 3. Every upgrade reaches more demand, and it makes the top tier's price $1 easier too. Manufacturing and Technology, which spread, ask for $1 less than this in both tiers." },
    { table: { head: ["Industry", "Middle tier, any level", "Top tier at Level 1", "Top tier at Level 2", "Top tier at Levels 3 and 4"], rows: [
      ["Utilities, Retail", "$3", "$6", "$5", "$4"],
      ["Hospitality", "$4", "$7", "$6", "$5"],
      ["Manufacturing", "$3", "$6", "$5", "$4"],
      ["Healthcare", "$5", "$8", "$7", "$6"],
      ["Technology", "$4", "$7", "$6", "$5"],
    ] } },
    { p: "Example: an Auto Plant at Level 2 is a horizontal card with a $20 bill. Its Minimum pays $20. Its middle tier, 5 icons and $3, pays $30. Its top tier, 8 icons and $5, pays $40. With 6 icons at $5 it collects $30. With 9 icons at $4 it still collects $30, because the top tier needs $5. With 9 icons at $5 it collects $40. With 3 icons at $9 it collects the Minimum, $20." },
    { p: "Every card's tiers, by industry and by the company's level. An upgraded company reads the row of its new level." },
    { table: { head: ["Industry", "Level", "Minimum pays", "Middle tier: icons", "Middle tier pays", "Top tier: icons", "Top tier pays"], rows: [
      ["Utilities (UT)", "Level 1", "$5", "1", "$8", "2", "$10"],
      ["Utilities (UT)", "Level 2", "$10", "4", "$15", "6", "$20"],
      ["Utilities (UT)", "Level 3", "$20", "7", "$30", "12", "$40"],
      ["Utilities (UT)", "Level 4", "$40", "14", "$60", "24", "$80"],
      ["Retail (RE)", "Level 1", "$10", "2", "$20", "3", "$30"],
      ["Retail (RE)", "Level 2", "$15", "5", "$45", "8", "$60"],
      ["Retail (RE)", "Level 3", "$15", "7", "$90", "12", "$120"],
      ["Retail (RE)", "Level 4", "$0", "12", "$180", "20", "$240"],
      ["Hospitality (HO)", "Level 1", "$4", "1", "$8", "2", "$10"],
      ["Hospitality (HO)", "Level 2", "$5", "2", "$15", "4", "$20"],
      ["Hospitality (HO)", "Level 3", "$5", "5", "$30", "8", "$40"],
      ["Hospitality (HO)", "Level 4", "$0", "10", "$60", "16", "$80"],
      ["Manufacturing (MA)", "Level 1", "$10", "2", "$15", "4", "$20"],
      ["Manufacturing (MA)", "Level 2", "$20", "5", "$30", "8", "$40"],
      ["Manufacturing (MA)", "Level 3", "$40", "10", "$60", "16", "$80"],
      ["Manufacturing (MA)", "Level 4", "$80", "19", "$120", "32", "$160"],
      ["Healthcare (HC)", "Level 1", "$10", "2", "$20", "3", "$30"],
      ["Healthcare (HC)", "Level 2", "$15", "4", "$45", "6", "$60"],
      ["Healthcare (HC)", "Level 3", "$15", "7", "$90", "12", "$120"],
      ["Healthcare (HC)", "Level 4", "$0", "14", "$180", "24", "$240"],
      ["Technology (TE)", "Level 1", "$10", "1", "$15", "2", "$20"],
      ["Technology (TE)", "Level 2", "$20", "2", "$30", "4", "$40"],
      ["Technology (TE)", "Level 3", "$40", "3", "$60", "6", "$80"],
      ["Technology (TE)", "Level 4", "$80", "4", "$120", "8", "$160"],
    ] } },
    { h: "3. Rent: floors times the plot's rate" },
    { p: "A company standing on another player's plot pays that owner rent at Closing, together with its bills. For each such plot: the floors standing on it, times the plot's rate. The rate is $1 for every full $5 the plot is worth at that moment, and never less than $1. Plot value is unchanged: the road price plus $3 for each structure on it or touching it." },
    { table: { head: ["The plot is worth", "A floor pays"], rows: [
      ["Up to $9", "$1"],
      ["$10 to $14", "$2"],
      ["$15 to $19", "$3"],
      ["$20 or more", "$4"],
    ] } },
    { p: "A floor is one company level standing on the plot. A stacking company (Retail, Hospitality, Healthcare) has all its levels on one plot; a spreading company (Utilities, Manufacturing, Technology) has one on each of its plots. A Retail branch is one floor, and a Megacorp headquarters keeps its floors. Nothing is owed on your own land." },
    { h: "4. Abilities: what each industry does with the city" },
    { p: "Every company counts the icons in its own district. On top of that:" },
    { ul: [
      "Utilities: a block of districts as wide as its level.",
      "Retail: one more district for every branch, and one branch for every level. See 'Retail branches'.",
      "Healthcare: one hub district for every level, without touching a hub. A Level 4 company reaches five districts.",
      "Manufacturing: a side deal. It may borrow icons from the rows of ONE other industry in its home district, up to its level, and its tiers are then checked against the better of the two prices. The owner names the industry at each Revenue, in turn order, after the bills are paid. It may be any industry with an open row in that district, even one that pays nothing extra now: you may want its price lower for a company you plan to open, or to squeeze a rival. Once everybody has been paid, that industry's price falls $1. Name none and nothing falls.",
      "Technology: one icon for every company in the city, yours or not, from the industries printed as suppliers on its card.",
      "Hospitality: no extra icons. It collects money instead, as below.",
    ] },
    { h: "The hotel trade" },
    { p: "At the end of Revenue, once everybody has been paid, each Hospitality company collects from every structure within its level in plots, counting along edges and never across a corner. Each pays the hotel's level times its own level, in dollars: a Level 3 company within reach of a Level 2 hotel pays $6. A company pays once, at its full level, however many of its plots are in reach. A branch is a Level 1 building and a Megacorp headquarters keeps its company's level. A hub is Level 2, and the bank pays for it. The owner of any other structure pays for it, even if that company is closed. Your own buildings and the shells in the bank pay nothing. A player who is short pays what they have: nobody sells anything for this." },
    { h: "Closed companies" },
    { p: "A company with any plot that nobody owns is closed. It pays no suppliers and no rent, earns nothing and takes no share of its pot. It still stands: it makes the land around it $3 dearer and hotels collect from it. It opens again when any player buys the land, at the plot's value with the building on it." },
    { h: "One Closing, one company" },
    { p: "An Auto Plant at Level 2 stands on two rented plots worth $8 and $12. It reaches 6 icons and Manufacturing sells at $5. It pays Healthcare $10 and Technology $10, and $1 + $2 in rent: $23 in all. It earns the middle tier, $30. That leaves $7, before its share of the Manufacturing pot." },
    { h: "Reading the card" },
    { ul: [
      "In hand: build for the cost shown, on as many plots as the card says. Each plot must already be owned - by you or by anyone. Sell is what the card itself fetches.",
      "Built: the card shows what an upgrade costs - the build cost again, plus one more owned plot or one more floor - and what the company sells for.",
      "Upgraded: every number is the upgraded one.",
      "A grey number after a slash is that same number once upgraded. In the three earn boxes, the grey line is that tier once upgraded. Sell is a planned sale through Raise Capital; Liquidate is the forced-sale half.",
    ] },
    { h: "What stays as written" },
    { p: "Phases, tracks and last in, first out. How prices move. Pot shares. Forced sales. Scoring, Megacorps, loans and land awards." },
    { ul: [
      "Concession Holder: the better price it gives is the price the tiers are checked against.",
      "Revenue by the unit is not played with the trial rules, because the trial cards print no production; switching it on plays the printed bills and rent as well.",
      "Beginner game: land is free, and there is no rent, upgrade, renovation or planned sale. Retail opens no branches, because there is no BUY to prepare their ground, and Manufacturing uses only its own price. Pay and earn work as above.",
    ] },
    { note: "These rules are a trial, not an edition: the book stays v23 until a table has said whether they hold. Measured over 1000 four-player bot games on 2 January 2027, a company keeps between 44% and 65% of its OPEX as profit in an average quarter, whatever its industry: Hospitality 44%, Manufacturing 50%, Retail 52%, Technology 55%, Utilities 60%, Healthcare 65%. One company-quarter in eight loses money." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "setup",
  title: "Setup",
  blocks: [
    { p: "The board is built fresh every game: the four central districts are one each of Financial Centre, Industrial Area, Civic Centre and Landmark, shuffled between the four middle cells, and twelve of the sixteen suburb districts are drawn at random for the ring around them. No two games have the same map." },
    { h: "Seats, capital and starting hand" },
    { p: "Seating is randomised - you are not automatically first. Your starting money and number of Blueprints follow the seat you drew, not the player you are: later seats get less money but more cards. The table reads as money / Blueprints." },
    { table: {
      head: ["Players", "Seat 1", "Seat 2", "Seat 3", "Seat 4", "Seat 5", "Seat 6"],
      rows: [
        ["6", "$25 / 1", "$22 / 2", "$22 / 2", "$19 / 3", "$19 / 3", "$16 / 4"],
        ["5", "$25 / 1", "$22 / 2", "$22 / 2", "$19 / 3", "$16 / 4", "-"],
        ["4", "$25 / 1", "$22 / 2", "$22 / 2", "$19 / 3", "-", "-"],
        ["3", "$25 / 1", "$22 / 2", "$19 / 3", "-", "-", "-"],
        ["2", "$20 / 2", "$20 / 2", "-", "-", "-", "-"],
      ],
    } },
    { h: "The draft" },
    { p: "Each industry deck is shuffled whole, so any level can be sitting on top - a level 3 may be there from the very first pick. The top card of every deck is public all game." },
    { p: "Starting Blueprints are drafted in reverse seat order - the LAST seat picks first. On your pick you take the face-up top card of any industry deck. Watch what the others are taking: every card drafted is a company that will probably get built, which pushes that industry's price down and its suppliers' prices up before you have even started." },
    { note: "Shuffling the decks whole is what puts a big company within reach early, for a player willing to take the loan or sell hard to afford it. It also means the draft cannot be planned in advance: what is on top is luck, and what you do about it is not." },
    { h: "The rest" },
    { ul: [
      "Twelve discs each. Nothing else marks what you own.",
      "Megacorp tiles: sixteen exist in four tiers of four. Two are drawn from each tier that is in play - three at five players, all four at six. Tiers 4 and 3 are always in; tier 2 joins at three players, tier 1 only at four.",
      "Personas are dealt to everyone by default - one each, drawn from six. Leave them out for a first game if you like.",
    ] },
    { note: "Reverse-order drafting is the only catch-up mechanism in the game, and it is deliberately small. Seat 4 in a four-player game opens with $19 and three cards against seat 1's $25 and one card - enough to matter in the first two quarters, not enough to decide a game. One more card costs exactly $3, and seats holding the same number of cards hold the same money. That is not how the table used to read: it paid $25/1, $25/2, $20/2, $20/3, which handed the third seat the second seat's cards for $5 less AND the fourth seat's money for a card fewer - strictly the worst chair at the table, with nothing offered for it. Measured over 500 four-player games it barely mattered (the seats ran 20.8 / 28.6 / 23.8 / 26.8 per cent, and swapping the second and third seats' money did not swap their results, so the $5 was never what moved them). It is fixed because a player can SEE it, not because it was costing them games." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "discs",
  title: "Your twelve discs",
  blocks: [
    { p: "Your discs are your entire footprint in the world. You have twelve, and every one of them is committed somewhere:" },
    { ul: [
      "one disc on each plot of land you own,",
      "one disc on each active company you run, and one on each Retail branch,",
      "one disc in the bank for each loan you have not repaid.",
    ] },
    { p: "If you have no free disc you cannot buy land, launch a company, take over a distressed structure, or take a loan - no matter how much cash you are holding. You free a disc by selling a plot, selling a company, or repaying a loan." },
    { p: "Separately, you have five company slots. Every active company fills one, and so does every Megacorp headquarters you have formed - a headquarters no longer trades, but it still stands on the board and still holds its disc." },
    { note: "The disc limit is the real brake on the game, not money. Cash arrives in floods once your pots start paying, and without a hard cap on presence the leader would simply buy the map. Twelve discs also makes selling land a genuine decision rather than a pure loss. It was ten until the count was measured: ten refused about a quarter of every sideways company's attempts to grow for want of a disc, which is most of why Manufacturing, Utilities and Technology spent whole games at level 1. Twelve takes that to 18%. Fifteen was tried and mostly bought land sprawl." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "quarter",
  title: "A quarter, step by step",
  blocks: [
    { p: "All eight quarters run the same three phases. Planning and Action are where you act; Closing settles the quarter around you - the bills, every company's revenue, the pots, the hub - and stops only when there is a choice to make: what to sell short, where the hub goes, whether to repay a loan." },
    { table: {
      head: ["Phase", "What happens"],
      rows: [
        ["1. Planning", "Everyone places their workers on the action tracks."],
        ["2. Action", "The tracks resolve and each worker takes its actions."],
        ["3. Closing", "Every active company pays its supplier bill into the industry pots and its ground rent to its landlords; every company is paid its band of revenue; the pots are shared out; a new Logistic Hub opens. At the end of each year, the two land awards are paid."],
      ],
    } },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "planning",
  title: "Planning: placing workers",
  blocks: [
    { p: "You have two workers (three each in a two-player game). Players place one worker at a time in turn order, going round until everyone has placed all of theirs." },
    { h: "The four tracks" },
    { table: {
      head: ["Track", "Slots", "What it does"],
      rows: [
        ["Raise Capital", "4 / 5 / 6", "Turn assets into cash - LOAN or SELL."],
        ["M&A", "4 / 5 / 6", "Grow your footprint - LAUNCH or BUY."],
        ["R&D", "4 / 5 / 6", "Improve what you have - RESEARCH or UPGRADE."],
        ["Board Meeting", "2", "GO PUBLIC or REPOSITION. Takes all your workers."],
      ],
    } },
    { p: "The three working tracks have four slots at two, three or four players. A fifth player opens a fifth slot on each of them, and a sixth player a sixth. Board Meeting stays at two seats however many are playing - it is meant to be scarce." },
    { p: "The second Board Meeting seat is sealed under the IPO tile until somebody claims it by going public." },
    { h: "Last in, first out - the rule that catches everyone" },
    { p: "Workers fill a track from left to right, but the track resolves from RIGHT TO LEFT. Whoever placed LAST on a track acts FIRST on it." },
    { p: "Committing early is paid for in actions: your worker takes one action, plus one extra for every worker that lands after it in the same track. A worker alone in a track that then fills up completely takes as many actions as the track has slots - but everyone who landed after it will have acted first, and may have taken exactly what it was waiting for." },
    { p: "The tracks themselves resolve in a fixed order: Raise Capital, then M&A, then R&D, then Board Meeting." },
    { h: "Board Meeting" },
    { p: "Going to the Board Meeting costs ALL of your workers for the quarter and buys a single action. It is a real sacrifice, and it is meant to be." },
    { note: "First-in-last-out worker placement is the spine of the game. It is the only mechanism that makes the turn order matter continuously rather than once per round, and it is why Reposition is worth two workers to a player sitting at the back of the order." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "actions",
  title: "The actions",
  blocks: [
    { h: "Raise Capital" },
    { ul: [
      "LOAN - take $20 from the bank and pledge one disc. You may buy the disc back at a year end; if you never do, it costs you 5 EP at the end of the game.",
      "SELL - a Blueprint from your hand ($4 / $8 / $12 by level), a company (half its setup cost, or the full cost if it has been upgraded - the building goes to the bank as a Distressed Asset), or a plot of land at its current value.",
    ] },
    { h: "M&A" },
    { ul: [
      "LAUNCH - build a Blueprint from your hand onto empty plots, paying its setup cost. The first time you ever build in an industry you bank 3 EP immediately.",
      "BUY - take any unowned plot at its current value, or take over a Distressed Asset. There are two ways to take one: RECLAIM it as it stands for exactly what the bank paid for it, keeping its Blueprint and level and needing no card at all, or RENOVATE it with a card from your hand for half that card's setup cost. Any distressed structure is fair game, including one you sold yourself.",
    ] },
    { p: "Reclaiming costs what the bank paid, so read that price off how the building got there. A company sold through Raise Capital was paid half its setup, or the full setup if it had been upgraded - so that is what it costs to take back. A company the bank seized in Solvency fetched half what a planned sale would have paid, and is correspondingly cheap to take back. A company a Megacorp absorbed was never paid for at all, so it is priced at what it would have fetched had its owner sold it." },
    { note: "This was a money printer for one version. Selling an upgraded company banked its FULL setup and buying it straight back cost only HALF, so a player could sell and reclaim the same building every quarter and simply be paid for it, with the board unchanged at the end. Charging back exactly what was handed over makes the round trip net to zero: the only thing it costs now is the two actions, which is as it should be - undoing a decision should be possible and should not be free." },
    { p: "You may build on plots owned by another player. They collect the rent every quarter, but the company is yours." },
    { p: "A renovation has to fit the shell's LEVEL, and nothing else. Any Blueprint of the same level renovates any distressed structure, whatever industry it was and whatever shape it stands in - a stacked plot can become a spread industry's company, and a row of plots a stacked industry's. The company keeps the shell's footprint exactly as it stands, pays rent and counts for the land awards on every plot of it, and grows from there in its own industry's direction." },
    { note: "Measured over 300 games a table size: renovations rise 43%, about one hybrid a game is formed, and the gain lands on the horizontal industries - renovations into Utilities nearly double and into Technology likewise - because the common shell is a stacked plot, and a horizontal card may now take it without finding two or three adjacent plots. Vertical industries bank most EP in 66.7% of three-player games against 69.8%." },
    { p: "Renovating moves the price markers exactly as launching does - the industry you build goes DOWN $1 and every supplier the new card names goes UP $1 - because a renovation puts a genuinely new business into the city, and it scores its levels like any new company does. The Blueprint it displaces is not spent: it goes back to the BOTTOM of its own industry deck. Reclaiming a shell as it stands moves nothing and scores nothing. The building never changed, and neither did what the city can supply or needs to buy." },
    { note: "That difference is the whole reason to keep the two as separate moves rather than one \"take it over\" action. Reclaim is the cheap, quiet way to undo a sale; renovate is the expensive one that changes what the city produces, and it should cost the market something to do it." },
    { h: "R&D" },
    { ul: [
      "RESEARCH - draw the face-up top card of any industry deck. Hand limit is five cards.",
      "UPGRADE - pay a company's setup cost again. Its production and its OPEX both double and its level goes up by one.",
    ] },
    { p: "A horizontal company (Utilities, Manufacturing, Technology) grows sideways, onto an adjacent empty plot. If somebody else owns the plot you pay them rent, exactly as when you build. If nobody owns it, the upgrade still counts and still scores, but the company is CLOSED until somebody buys that land. A vertical company (Retail, Hospitality, Healthcare) stacks on the plot it already occupies, and Retail must also open a new branch. Each company may be upgraded once." },
    { p: "Adjacent means sharing an edge - up, down, left or right - whether the two plots are in the same district or across the border into the next one. Plots that meet only at a corner are not adjacent, so a company can never stand on both. The same rule decides where a multi-plot company may be built in the first place: its plots must form one connected shape." },
    { h: "Board Meeting" },
    { ul: [
      "GO PUBLIC - merge companies to claim a Megacorp tile. You may only take this action if you actually hold the exact combination one of the available tiles asks for.",
      "REPOSITION - move to first in turn order, and place your workers together at the start of next quarter's planning (two of your three at a two-player table).",
    ] },
    { p: "The IPO tile is not an action you can take. It is the prize for being first: whoever forms the first Megacorp of the game also takes it. It is a SIXTH company bay - so being first to merge does not narrow how wide you can operate - and it is what opens the second Board Meeting seat for the rest of the game. Until then only one player can sit here each quarter, and a player who cannot form a Megacorp has only Reposition available." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "land",
  title: "Land and buildings",
  blocks: [
    { h: "What a plot costs" },
    { p: "A plot's value is its printed road price plus $3 for every structure standing on it or orthogonally touching it - five squares in all, the plot and its four neighbours, corners never counting. A Logistic Hub is a structure like any other: it stands on a plot and fills it forever. Road prices run from 1 at the outer edge to 6 in the dead centre of the city. You pay that to buy, and you receive it when you sell - so land near the action genuinely appreciates as the city fills in, and the ground under a working company is the dearest of all." },
    { h: "Footprints" },
    { p: "A vertical company always occupies exactly one plot, whatever its level. A horizontal company occupies one plot per level, and those plots must form a connected cluster of owned, empty land - it need not be your own, though its owner will collect the rent. A level-3 horizontal Blueprint therefore needs three connected empty plots before you can build it at all." },
    { p: "A plot can carry more than one level, and rent follows the levels rather than the plots: $2 for every level standing on a plot, paid to that plot's owner. Where a persona lets a company grow the other way - Technology stacking instead of spreading, Hospitality spreading instead of stacking - you choose which plot of the footprint the new level goes on. Stack it on land you own and the rent for those levels comes back to you." },
    { note: "Rent was $3 a level and is now $2. Rent and the supplier bill are charged separately, but together they still come to exactly what the Blueprint charges, so the rate decides a SPLIT rather than a cost: at $3 the landlords took 57 cents of every OPEX dollar and the pots got 43; at $2 it is 38 and 62. Measured: the player leading at the halfway mark goes on to win 36% of four-player games instead of 41%, and 28% of six-player games instead of 31%, with the winning score and the industry balance unchanged. THE TWO-PLAYER GAME IS THE EXCEPTION and moves the other way, 60% to 67%: with only two seats there is nobody else for the relief to spread across. $2 is a measured optimum rather than a direction of travel - at $1 the halfway leader wins 47% of four-player games and 38% of six-player ones, worse than $3 ever was, so the gain does not continue downwards. See audit_rent_one.js, audit_rent_scaled.js and audit_rent_flow.js." },
    { h: "Selling the ground out from under a building" },
    { p: "A company can only produce while every plot it stands on is owned by SOMEBODY - not necessarily by you. Selling one of those plots does not destroy the building, but it stops producing until somebody buys that ground, and whoever does collects its rent from then on. Its bills are still charged while it stands idle." },
    { note: "That rule exists so a desperate player has one more thing to sell without immediately losing the company, and so an opponent's distressed land is worth watching. You can only sell your own land - though if a rival built on a plot of yours, selling it does stop their building until the ground is bought again, so land under somebody else's company is leverage." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "prices",
  title: "Prices, supply and demand",
  blocks: [
    { p: "Every industry has one market price that everybody sells at. It starts at its base price and moves as the city is built." },
    { table: {
      head: ["Industry", "Base price", "Scaling"],
      rows: [
        ["Utilities (UT)", "$4", "Horizontal"],
        ["Retail (RE)", "$4", "Vertical"],
        ["Hospitality (HO)", "$5", "Vertical"],
        ["Manufacturing (MA)", "$5", "Horizontal"],
        ["Healthcare (HC)", "$6", "Vertical"],
        ["Technology (TE)", "$6", "Horizontal"],
      ],
    } },
    { h: "How the price moves" },
    { p: "Each industry has one marker on a price track running from $2 to $12. Every event is worth a whole dollar: one company built takes its own industry DOWN $1, and each supplier that company now pays goes UP $1. The marker lands on a number every time." },
    { p: "Launching a company moves TWO markers, and both a whole dollar. Every industry printed as a SUPPLIER on its Blueprint goes UP $1, because the new company will be buying from them. The industry of the company itself goes DOWN $1, because there is now more of that good for sale. An industry that is built as often as it is needed sits exactly where it is." },
    { p: "There is nothing to remember between events and nothing hidden: one company built, one dollar off its own industry; one supplier named, one dollar onto that supplier. The rate is the same in both directions, and the marker always lands on a printed number." },
    { p: "A marker stops at the ends. On $12 it will not climb further, and on $2 it will not fall further, but it moves the other way the moment something pushes it - a marker sitting on $12 comes off $12 as soon as one company is built there." },
    { note: "The ends being hard stops is why this is a marker on a track rather than a running tally. Counting supply and demand separately let an industry that 'should' have been $14 sit at $10 while carrying an invisible overshoot, so four companies had to be built before the price moved at all. A marker cannot hide anything: what you see on the track is the whole state." },
    { p: "A crowded industry can sink to $2 and no lower, and every band of every company there multiplies that $2 - a crowded industry is cheap to enter and poor to be in, both at once. A neglected one that half the table depends on climbs fast, and $12 is genuinely reachable." },
    { note: "A whole dollar per event was tried once before and abandoned, and it is worth knowing why it works now. On its own it inflated the city: the winning score at six seats went from 111 to 173, cash a seat held more than doubled, and the winner's margin over second roughly doubled. But the diagnosis was wrong. The problem was never the step - it was scoring a doubled economy at a rate set for the old one. The step is back, this time with every base $2 higher, the track running $2..$12 so the raised bases have somewhere to go, and cash converting at $50 per EP instead of $20. Measured over 2250 games: takings rise 83% and the winning score lands within 2% of where it was. Half-dollar steps bought a stable score by making the market too quiet to read - every industry now trades below its own base often enough to matter, Technology in 17% of games against 3%, and both ends of the track are reachable without either being a wall. See audit_full_dollar_step.js, audit_price_floor.js and audit_base_plus_two.js." },
    { h: "What each company costs and produces" },
    { p: "Setup / OPEX / Production, by level." },
    { table: {
      head: ["Industry", "Level 1", "Level 2", "Level 3"],
      rows: [
        ["Utilities (UT)", "15 / 6 / 3", "20 / 11 / 6", "30 / 15 / 12"],
        ["Retail (RE)", "15 / 10 / 4", "25 / 18 / 8", "40 / 28 / 16"],
        ["Hospitality (HO)", "10 / 6 / 2", "15 / 10 / 4", "25 / 16 / 8"],
        ["Manufacturing (MA)", "20 / 8 / 4", "35 / 14 / 8", "60 / 20 / 16"],
        ["Healthcare (HC)", "20 / 10 / 3", "35 / 18 / 6", "60 / 28 / 12"],
        ["Technology (TE)", "10 / 8 / 2", "15 / 13 / 4", "25 / 21 / 8"],
      ],
    } },
    { h: "Who pays whom" },
    { p: "Every company pays a supplier bill - its printed OPEX less $2 a level of ground rent - to companies in other industries: its suppliers, printed on its Blueprint. The chain closes a loop, so no industry is ever a dead end. Level 1 cards have one supplier, level 2 have two, and level 3 have all three." },
    { table: {
      head: ["Industry", "Supplier 1", "Supplier 2", "Supplier 3"],
      rows: [
        ["Utilities", "HO", "MA", "TE"],
        ["Retail", "UT", "HC", "MA"],
        ["Hospitality", "RE", "UT", "HC"],
        ["Manufacturing", "HC", "TE", "RE"],
        ["Healthcare", "TE", "RE", "HO"],
        ["Technology", "MA", "HO", "UT"],
      ],
    } },
    { p: "The three are not equally common: across the ten Blueprints of an industry, the first supplier appears most often and the third least. Read the Blueprint in front of you rather than the table." },
    { note: "The symmetry - a build lifts each supplier one step and drops its own industry one step - is what stops a runaway. It means being the second builder in an industry is much better than being the fifth, but it also means feeding a crowded industry pays more every time somebody joins it." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "production",
  title: "Closing, first: paying the bills",
  blocks: [
    { p: "Trial rules in play: the supplier bill below is replaced by rule 1 of the Trial rules chapter, and the rent by rule 3, unless the variant 'Bills and revenue as printed in v23' is on." },
    { p: "Every active company pays two bills at the start of every Closing, automatically, whatever its band pays it afterwards:" },
    { ul: [
      "Its SUPPLIER BILL goes into the industry pots of the suppliers printed on its Blueprint, divided in proportion to the dependency values.",
      "Its GROUND RENT - $2 for every level standing on a plot - goes to whoever owns that plot. A vertical company stacks all its levels on one plot, so its whole rent goes to one landlord; a horizontal one puts a level on each plot it covers, so each landlord collects $2. You pay nothing for standing on your own land.",
    ] },
    { note: "These used to be one payment split two ways: the company paid its whole OPEX, the landlord took $2 a level out of it, and only the remainder reached the pots - so on your own ground you solemnly paid yourself and took it back. The money is the same. Two bills, each going to one place, is simply what a table can do without a calculator. Megacorp headquarters have always been billed this way, so it is the rest of the board catching up with them. One thing did change: a company standing on ground nobody owns used to be charged rent that reached no landlord at all and vanished. There is no landlord, so now it pays no rent." },
    { h: "If you cannot pay" },
    { p: "Before OPEX is charged, any player whose cash will not cover their whole bill gets a window to choose what to sell. This is a forced sale and everything in it goes at HALF what a planned sale through Raise Capital would fetch: Blueprints $2 / $4 / $6 by level, plots half their value, a company half what it would have paid voluntarily. What you keep control of is which assets go, not the price." },
    { p: "If you close the window with the bill still short, the bank sells for you at those same half rates - Blueprints first, then your cheapest plots, then your weakest companies - and if that is still not enough when a company's bill comes due, that company enters SOLVENCY: whatever else you have goes at half, and the company that triggered it goes to the bank as a Distressed Asset." },
    { note: "Selling at full price under duress made the shortfall window strictly better than planning ahead - you could ignore your OPEX, wait to be forced, and lose nothing. Halving it is what makes the Raise Capital track worth a worker." },
    { note: "Forced liquidation pays exactly half of a voluntary sale across the board. Being caught short is meant to hurt enough that players keep a buffer, without being a death spiral - a solvency event usually costs a player a quarter, not the game." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "revenue",
  title: "Revenue: what the demand pays",
  blocks: [
    { p: "Trial rules in play: the band table below is replaced by the three tiers of rule 2 of the Trial rules chapter, unless the variant 'Bills and revenue as printed in v23' is on. Which icons a company counts is unchanged." },
    { p: "Every company is paid once a quarter, in one go, for the demand it can reach: COUNT the demand icons of its industry it reaches, find the BAND that count falls in on its row of the band table below, and MULTIPLY the current market price of its industry by that band's number. That is its revenue. Nothing is delivered, nothing is counted unit by unit and nothing is recycled." },
    { p: "An icon is never used up. Every icon is open to every company every quarter - two companies reaching the same icon both count it - so what you are paid depends on where you stand and how big you are, never on who got there first." },
    { p: "Every company at the table is paid at the same time; there is nothing to hand round. The production printed on a Blueprint is the size of the company - what makes a bigger company need more icons for the same band - and the 'Revenue by the unit' variant still sells it unit by unit, the way the game played up to v22." },
    { h: "Which icons you count" },
    { p: "Every district shows a 4x4 grid of demand. Each row is an industry; the four columns are levels 1 to 4. An icon counts for your company if the row's industry is yours, the column is no higher than your company's level, and the district is one your company reaches - so a bigger company counts deeper into the same district." },
    { ul: [
      "Rows 3 and 4 of every district are open from the first quarter, like rows 1 and 2.",
      "An icon counts for every company that reaches it, every quarter. Nothing is ever wiped and nothing is ever tracked between quarters.",
      "A level-3 company reaching columns 1, 2 and 3 therefore counts 3 icons in each row of its industry it reaches. The first and last rows of a district are always the same industry, so a company of that industry counts two icons a column there.",
      "A crowded industry is priced by the price track, not rationed by the grid.",
    ] },
    { h: "The band table" },
    { p: "Three bands - $, $$ and $$$ - for every industry and level. The two thresholds are the icon counts at which the middle and the top band begin; the three numbers after them are what the price is multiplied by in each band. A company that reaches no icon at all is still paid its bottom band. Technology's doubler is folded into its own row, so it is read off the same icon count as everyone else." },
    { table: {
      head: ["Industry", "Level", "$$ from", "$$$ from", "Pays price x ($ / $$ / $$$)"],
      rows: [
        ["Utilities", "1", "1", "2", "1 / 1 / 2"],
        ["Utilities", "2", "4", "6", "2 / 4 / 6"],
        ["Utilities", "3", "7", "12", "7 / 10 / 12"],
        ["Utilities", "4", "14", "24", "23 / 24 / 24"],
        ["Retail", "1", "2", "3", "1 / 2 / 4"],
        ["Retail", "2", "5", "8", "4 / 6 / 8"],
        ["Retail", "3", "7", "12", "6 / 10 / 14"],
        ["Retail", "4", "12", "20", "10 / 17 / 24"],
        ["Hospitality", "1", "1", "2", "1 / 1 / 2"],
        ["Hospitality", "2", "2", "4", "1 / 3 / 4"],
        ["Hospitality", "3", "5", "8", "3 / 6 / 8"],
        ["Hospitality", "4", "10", "16", "7 / 13 / 16"],
        ["Manufacturing", "1", "2", "4", "2 / 3 / 4"],
        ["Manufacturing", "2", "5", "8", "4 / 7 / 8"],
        ["Manufacturing", "3", "10", "16", "7 / 14 / 16"],
        ["Manufacturing", "4", "19", "32", "10 / 25 / 32"],
        ["Healthcare", "1", "2", "3", "1 / 2 / 3"],
        ["Healthcare", "2", "4", "6", "2 / 4 / 6"],
        ["Healthcare", "3", "7", "12", "5 / 9 / 12"],
        ["Healthcare", "4", "14", "24", "13 / 20 / 24"],
        ["Technology", "1", "1", "2", "1 / 2 / 2"],
        ["Technology", "2", "2", "4", "1 / 4 / 4"],
        ["Technology", "3", "3", "6", "1 / 6 / 8"],
        ["Technology", "4", "4", "8", "2 / 9 / 16"],
      ],
    } },
    { p: "So a level-1 Healthcare company standing in a district whose first and last rows are Healthcare counts 2 icons, sits in its middle band, and is paid 2 x the Healthcare price - $12 at the base price. Upgrade it to level 2 and it counts the second column too, 4 icons, which is its new middle band at 4 x the price." },
    { note: "The bands were cut from a thousand measured games of the unit rule: for every industry and level, the top band begins at the icon count a company of that size could actually sell into, and each multiplier is the mean revenue that band earned divided by the mean price. Measured back, the band game pays a company-quarter within a dollar or two of the unit game at every level, and the quarter closes with nobody counting units. What the table cannot do is reward a player for one more unit of production; what it does instead is reward one more icon in reach, which is the decision the board shows. See audit_revenue.js for the drafting and audit_v23.js for the measurement." },
    { h: "How far a company reaches" },
    { p: "A company can always count the district or districts its own plots sit in. Beyond that:" },
    { ul: [
      "Logistic Hubs stand on plots. If any plot of your footprint is orthogonally beside a hub - up to four plots can be, since corners do not count - your company joins the network and reaches every district that any hub on the board stands in. A Megacorp headquarters counts as a hub for this, so building beside somebody else's monument puts you on the network too.",
      "Utilities and Retail can never use hubs at all.",
      "Healthcare needs no hub beside it. It reaches one hub district for every level it has, on top of its own.",
    ] },
    { h: "Industry abilities" },
    { table: {
      head: ["Industry", "Ability"],
      rows: [
        ["Utilities", "Counts demand across a block of districts as wide as its level, positioned anywhere that still covers its own footprint. Never uses hubs."],
        ["Retail", "Its own district, and one more for every branch: a branch per level, each on an empty owned plot or a space with no plot, in a district next to the chain. Never uses hubs."],
        ["Hospitality", "At the end of Revenue collects its level x the level of every structure within its level in plots: the bank pays for hubs, which are Level 2, and the other owners pay for theirs."],
        ["Manufacturing", "May sell into ONE other industry in its home district, chosen each Revenue: up to [level] of its icons, at its price, which then falls $1."],
        ["Healthcare", "Its own district, and one hub district per level, without touching a hub."],
        ["Technology", "Counts one more icon for every company in the city from the industries that supply it."],
      ],
    } },
    { h: "Retail branches" },
    { p: "Retail does not reach further by declaring it. It OPENS SHOPFRONTS: its home, and one branch for every level. A Level 1 chain stands in two districts and a Level 4 chain in five, and it counts the icons of every district it stands in. Put a disc and a one-storey Retail building there to mark a branch." },
    { ul: [
      "A branch opens on an empty plot SOMEBODY ALREADY OWNS - you or a rival - or in one of the four spaces of a district that have no plot. It never takes the ground: a plot's deed stays with its owner, and a space belongs to nobody.",
      "A branch on somebody else's plot is one floor there, and pays them rent at the plot's rate. In a space with no plot there is no rent, but the branch takes its disc all the same.",
      "Each branch must open in a district orthogonally beside one the chain already covers, counting the company's own plot and its existing branches. The chain joins up; it does not jump.",
      "Branches open when you launch the company, one for each of its levels, and when you upgrade it, one more. They HAVE to open: with no free disc for one, or nowhere for it to stand, you cannot launch or upgrade. Taking a Retail company back from the bank, or renovating into one, is a launch for this.",
      "Sell, merge or lose the company and its branches go back to your supply. The ground stays with whoever owned it.",
    ] },
    { note: "The branch used to take free land for nothing - it looked only at plots nobody held, then wrote itself in as the owner, so the whole price was a disc while the same plot bought outright costs cash AND a disc. Retail was scaling its reach for free while every other industry paid for its ground, and it showed: Retail decided 26% of games at three players and took the largest share of the land awards once those were paid for built ground. Requiring the ground to be owned first drops that to 21.4% and brings its land award into line with Utilities and Manufacturing, while branches still open at 1.68 a game so the mechanic survives. Pricing the plot instead of restricting it was measured too and does almost nothing - plotValue is a rounding error against a Retail chain's cash flow. It is WHERE a branch may go that matters, not what it costs. See audit_setup.js --branchrent, --branchbuy and --branchpay." },
    { h: "B2B: the pots pay out" },
    { p: "Each pot is split evenly among the companies of that industry - one equal share each, whatever size those companies are. It is the industry being paid, not the building. A Megacorp headquarters counts here: it produces nothing, but the sector still pays it its share." },
    { p: "Whatever will not divide cleanly stays in the pot and rides forward. A pot of $10 shared between three Healthcare companies pays $3 to each and carries $1 into next quarter." },
    { p: "A POT WITH NOBODY TO PAY STAYS. If an industry has no active company when its pot is shared out, the whole pot waits - and keeps growing - until somebody opens a company there. The first company in takes everything that accumulated, alone." },
    { note: "v21 wrote that quarter's money off instead; v22 put the carry back by the designer's choice, because a market that visibly waits for someone to answer it is the thematic reading. The price is known and measured: over 400 games a table size the waiting pot reaches $355, and the first company in has scooped up to $342, a mean of $31 to $67 a scoop. Writing it off instead cuts that to $76 and $66, and leaves an industry nobody wants entered a little less often." },
    { p: "That is worth reading twice when you plan a build. An industry nobody is in may be sitting on a pot that pays for the company you open there." },
    { note: "Technology's doubler and Hospitality's neighbour bonus are the two abilities that scale with the board rather than with the card, and they are the reason those two industries look weak on paper and play strong. Utilities was originally 'distance less than level from any home district', which quietly let a level-3 utility see the entire city; it now reads an honest N x N block." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "closing",
  title: "Closing and the year end",
  blocks: [
    { p: "Every quarter ends with a new Logistic Hub being built on an empty plot that nobody owns. The first player in turn order chooses which one. That plot is filled for good - nothing can be built there afterwards - and the hub adds its own district to the network." },
    { h: "At the end of Quarter 4 and 8" },
    { ul: [
      "The Real-Estate Mogul and The Omnipresent are awarded - 4 EP plus the number of players, to the outright leader alone, so 6 EP at two seats rising to 10 at six. They are also paid at the final quarter if the game is called before Q8.",
      "You may buy back loan discs: $30 at the end of Year 1 and $40 at Year 2 - and $50 at Year 3, in the three-year game.",
    ] },
    { p: "Companies do not wait for the year end. A company scores the moment it is finished - see below - so by the time a year ends its EP are already banked. What a year end decides is who is holding the city." },
    { h: "Companies score on completion" },
    { p: "The moment a company is built it scores 2 EP per level, straight into your bank. The moment it is upgraded it scores afresh at its new level, again straight into your bank. It is one score per build and one per upgrade - the same way entering an industry pays you the moment you build there, not at some later reckoning." },
    { p: "So a level-2 company built and then upgraded pays 4 EP on the day it opens and 6 more on the day it grows." },
    { p: "There is nothing held back and nothing to keep track of on the cards: every EP you have earned is banked, and the standings are the score. You never lose EP you have already scored - not when a company is sold, not when it goes distressed, not when it is merged into a Megacorp. A shell RECLAIMED as it stands does not score again - not for the player who sold it, and not for a rival who buys it off the bank - because its levels were paid for when they were built. RENOVATING one does score, because that is a new business opening in an old building. Either way, your first company in an industry still pays the entry bonus." },
    { note: "Two EP a level, paid on completion, is the change that made building feel like the point of the game rather than a way to fund the land awards. At 1 EP a level, paid a quarter or two later, a company had to survive to be worth anything and still lost to cash; now the act of building is the reward, and the risk of a late solvency event no longer eats it." },
    { note: "EP used to sit on the company's card until they vested - on upgrade, sale, merger or at the end of the game. It never changed a single final score, because the standings always counted the cards too and nothing could clear a card without vesting it first, so all it bought was a second pile to keep straight and a question - 'is that vested?' - with nothing riding on the answer. Now the EP go where they were always going to end up." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "megacorp",
  title: "Going public and Megacorps",
  blocks: [
    { p: "Going public always means merging companies to claim a Megacorp tile, from the very first time it is done. Each tile names a combination of company levels and pays between 8 and 22 EP; you must hold at least those companies, and any beyond the combination stay yours. If your companies match more than one tile, the best-paying one is claimed; what you choose is which of the merged companies becomes the headquarters." },
    { p: "Whoever forms the first Megacorp of the game also takes the IPO tile: a sixth company bay for the rest of the game, and the second Board Meeting seat opens for everyone." },
    { h: "What a merger does" },
    { ul: [
      "You choose one of the merged companies to become the Megacorp HQ. It keeps its building and returns its Blueprint to its industry deck.",
      "All the others go to the bank as Distressed Assets - their shopfronts come down - and anyone may take them over later.",
      "The HQ stops trading: with no Blueprint it produces nothing and pays no OPEX. It still draws its equal share of its industry's pot every B2B - a headquarters that has stopped building has not stopped collecting.",
      "Every quarter it stands, the HQ banks EP equal to the CURRENT PRICE of its industry DIVIDED BY THE TILE'S TIER, rounded down. A tier 1 headquarters in an industry at $3 banks 3 EP a quarter; a tier 4 headquarters in the same industry banks nothing at all until that industry reaches $4. A headquarters in an industry nobody serves is quietly earning while its price climbs, and one formed in Year 1 collects for four more quarters than one formed in Year 2.",
      "It has no supplier bill, but it still stands on the ground, so its owner pays ground rent every quarter like any other building - $2 for every level standing on a plot, to that plot's owner. On your own land nothing is owed.",
      "A headquarters is public infrastructure: it counts as a Logistic Hub. Any company built orthogonally beside one joins the network through it, whoever owns them. A monument that only collected would be a monument nobody wanted to build near - and the companies that gather round it are exactly the ones it pays a tithe to.",
      "Sell a plot out from under a headquarters and it collects nothing at all - no pot share, no points, and it stops being a hub. A monument still needs its ground.",
      "It keeps its disc, and it permanently locks one of your five company slots. Every Megacorp you form narrows how wide you can operate.",
      "Every quarter it stands, the HQ pays 1 EP to every RIVAL company standing orthogonally beside it, and that company's owner banks it. Your OWN companies beside your own HQ cost you nothing - they are paid and you are charged in the same breath, which cancels. So a headquarters wedged into somebody else's district bleeds all game, and where you put it is a bet on who builds next to you.",
    ] },
    { p: "Eight tiles are in play at a four-player table, twelve at five and all sixteen at six, so a combination you are working toward is usually still there, but the best-paying ones are contested." },
    { h: "The tiles" },
    { table: {
      head: ["Megacorp", "Requires", "Companies", "Value"],
      rows: [
        ["Local Syndicate", "3 x L1", "3", "8 EP"],
        ["Founders\u2019 Pact", "2 x L1 + 1 x L2", "3", "9 EP"],
        ["Continental Holdings", "4 x L1", "4", "10 EP"],
        ["Twin Ventures", "1 x L1 + 2 x L2", "3", "10 EP"],
        ["Silent Merger", "3 x L2", "3", "11 EP"],
        ["Neighborhood Holdings", "3 x L1 + 1 x L2", "4", "12 EP"],
        ["Regional Consolidated", "2 x L2 + 1 x L3", "3", "13 EP"],
        ["Crosstown Alliance", "2 x L1 + 2 x L2", "4", "13 EP"],
        ["Metro Trust", "1 x L2 + 2 x L3", "3", "14 EP"],
        ["Crossroads Deal", "1 x L1 + 3 x L2", "4", "14 EP"],
        ["Skyline Consolidated", "3 x L3", "3", "15 EP"],
        ["Apex Group", "2 x L2 + 2 x L3", "4", "16 EP"],
        ["Titan Industries", "2 x L3 + 1 x L4", "3", "17 EP"],
        ["Colossus Group", "4 x L3", "4", "19 EP"],
        ["Empire Holdings", "1 x L2 + 2 x L3 + 1 x L4", "4", "20 EP"],
        ["Omnicorp", "3 x L3 + 1 x L4", "4", "22 EP"],
      ],
    } },
    { p: "A level-4 company is one that has been upgraded from level 3, so the richest tiles need companies you have already paid to grow." },
    { h: "The four tiers" },
    { p: "The sixteen tiles are four tiers of four. Tier 4 is the four cheapest to assemble and tier 1 the four hardest, and the tier does two things: it decides which tiles are in the box, and it divides what the headquarters earns." },
    { table: {
      head: ["Tier", "Tiles", "In play from", "A $3 industry banks", "A $6 industry banks"],
      rows: [
        ["4", "Local Syndicate, Founders\u2019 Pact, Continental Holdings, Twin Ventures", "2 players", "0 EP", "1 EP"],
        ["3", "Silent Merger, Neighborhood Holdings, Regional Consolidated, Crosstown Alliance", "2 players", "1 EP", "2 EP"],
        ["2", "Metro Trust, Crossroads Deal, Skyline Consolidated, Apex Group", "3 players", "1 EP", "3 EP"],
        ["1", "Titan Industries, Colossus Group, Empire Holdings, Omnicorp", "4 players", "3 EP", "6 EP"],
      ],
    } },
    { p: "Tiles are drawn from every tier that is in play, and how many depends on the table: TWO from each tier at two, three or four players, THREE at five, and at six players every tile in the game is available. So the box holds four tiles at two players, six at three, eight at four, twelve at five and all sixteen at six." },
    { note: "The wider draw at five and six is not variety for its own sake. A second Megacorp calls the final quarter, and the biggest tables are the ones with most reason to want that door open - eight quarters with six people deliberating is still a long evening. With the full box in play a second merger becomes findable rather than a matter of whether the two tiles you could use happened to be drawn: games ending early go from 8% at four players to 21% at five and 36% at six, and the average six-player game ends about two thirds of a quarter sooner. The deadline is CALLED far more often than it bites - 82% of six-player games against 25% of four-player ones - because a second Megacorp landing in Q7 or Q8 names a final quarter the game was going to play anyway." },
    { note: "Before the tiers, a Local Syndicate built out of three level-1 companies earned exactly as much every quarter as an Omnicorp built out of four level-3s, and the Megacorp had grown to 33% of a winning score - the largest single bucket in the game, ahead of companies. Dividing the brand by the tier halved that to 17% and took the winner\u2019s lead over last from 58.6 EP to 48.7, without making the merger itself any rarer. The draw rule barely registers at four players, where eight random tiles out of sixteen already average two per tier; it earns its keep at two, where it took the unclaimable tiles out of the box and Megacorps formed rose from 1.00 a game to 1.26." },
    { note: "A merger is meant to be a real decision, not a free bonus: you are trading away the companies' production and their remaining upgrades for a lump sum now, a headquarters that collects without trading, and a tithe to whoever builds beside it. Every EP those companies already scored is banked and stays banked. It is strongest in Year 3 and usually a mistake in Year 1." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "scoring",
  title: "Winning",
  blocks: [
    { p: "Score steadily rather than chasing one big move. Breadth pays early, size pays late." },
    { table: {
      head: ["Source", "EP"],
      rows: [
        ["Entering an industry for the first time", "+3 each, once per industry per game, banked immediately"],
        ["Each company, when it is built - and again when it is upgraded", "+2 per level"],
        ["Megacorp tile", "+8 to +22 as printed"],
        ["Megacorp HQ, each quarter it stands", "+ its industry's price / its tile's tier, rounded down"],
        ["Megacorp HQ, every quarter", "+its industry's price divided by the tile's tier; and it pays 1 EP to each rival company beside it, which that owner banks"],
        ["The Real-Estate Mogul - most plots BUILT ON, at every year end", "+4 plus the number of players, to the leader alone"],
        ["The Omnipresent - most districts you have something standing in, at every year end", "+4 plus the number of players, to the leader alone"],
        ["Cash on hand at the end", "+1 per full $100"],
        ["Each loan disc still in the bank", "-5"],
      ],
    } },
    { p: "BOTH AWARDS COUNT BUILT GROUND, NOT OWNED GROUND. For The Real-Estate Mogul, a plot counts if one of your active companies stands on it; a plot you hold the deed to and have not built on counts for nothing. For The Omnipresent, a district counts if one of your companies stands in it or you have a Retail branch there - a shopfront is somewhere you ARE, which is why it counts here and not for the Mogul." },
    { note: "They used to count the deeds, and the deeds are not the point. Measured, 78% of all land-award EP was going to ground with nothing standing on it - the awards had become a land-banking dividend rather than a race to develop the city, and the one thing they are written to reward, a horizontal company's disc spanning several districts, could not show through that noise. Counting built ground sends 6 to 9 points of games back to Utilities, Manufacturing and Technology at every table size, and bare ground now earns $0.2 of a $40 award instead of $31.9. It is worth little on its own and a great deal alongside the branch rule and the rebalanced cards: separately those give 8.8 and 1.8 points, together 15.4. See audit_setup.js --builtland and --tails." },
    { p: "Ground rent is simply money. It is collected as it is earned and scores inside your cash at the end like every other dollar - there is nothing separate to track. What is worth knowing is how much of your income it quietly becomes: a plot with somebody else\u2019s building on it pays you every quarter, and by six players half the plots a player owns carry a rival\u2019s building." },
    { note: "This number has moved twice, both times because the price rules moved. It was $10 until the price track landed; the track made the economy bigger, and scoring that at the old rate doubled the cash line from about a third of a winning score to about half, so not spending was outscoring building. $20 put it back. Raising every base $2 and making each event worth a whole dollar has done the same thing again on a larger scale - takings rise 83% - and $50 puts it back a second time: measured over 2250 games the winning score lands within 2% of where it was, where leaving the rate at $20 would have inflated it 44%. A rate that only tracked the money would be $37; $50 is right because the bots price every decision through this number too, so a higher rate also makes building worth more than banking. See audit_base_plus_two.js. If the price rules ever move again, this number moves with them - they are one setting in two places. v22 doubled it again, to $100: with demand as a rate the same board absorbs more and cash piles higher, and the designer's reading is that money is the means and not the score." },
    { note: "Rent was briefly given its own scoring line while the balance of land was being investigated. It has been folded back into cash: the split changed no totals, and asking a table to keep a running rent tally all game to divide one number into two halves that add back to it is bookkeeping without a decision. The digital build still shows the flow, where it costs nothing. Land plus rent is about 27% of a winning score at two seats and 14% at six - see audit_idle_land.js." },
        { p: "Only the outright leader scores a land award, and a shared lead pays badly. The award is 4 EP PLUS THE NUMBER OF PLAYERS: 6 EP at two seats, 7 at three, 8 at four, 9 at five, 10 at six. A two-way tie pays 40% of that and three or more pay 20%, so at four players the ladder is 8 alone, 3 each for a pair, 2 each beyond that. Second place gets nothing at any count." },
        { note: "Both awards pay out a fixed number of times a game - about seven payouts across the three year ends whatever the head count - so their weight in a winning score is that pot divided by a score that grows with the table. A flat rate therefore collapsed as seats were added: land was 17% of a winning score at two players and 3.5% at six, and at 5 EP the player holding the most ground won BELOW what an indifferent seat would take. Chasing land was a trap. Doubling the rate from four players up fixed that, and bought a cliff with it: 13% of a winning score at three players and 27% at four, which made four seats the most land-heavy game there was - the first count on the doubled pot, with the fewest rivals to split it. Scaling the award with the head count removes the cliff instead of moving it: 22% at two seats, 21% at three, 19% at four, 18% at five, 17% at six, declining smoothly the way it should. Measured against four other schedules on the same seeds, it keeps the land leader at or above the chance line at every count and SETTLES THE GAME LESS than the step did - the halfway leader's win rate falls from 64% to 46% at four seats. Paying a runner-up is worse than paying nobody: half again the EP, and the land leader wins less often. See audit_land_threshold.js." },
    { note: "The awards used to pay 10 and 5 and split between ties, which meant almost everybody collected something and holding land was never really a contest - it was 21% of an average seat's score for very little decision-making. Paying only the leader, and paying badly for a draw, drops it to about 9% and turns it back into a race." },
    { h: "When the game ends" },
    { p: "The game ends at the close of Quarter 8, OR at the close of the quarter AFTER any player launches their SECOND Megacorp - whichever comes first. The second Megacorp does not end the game; it CALLS the final quarter, and everyone gets that quarter to answer it. If it is launched in Q7 or later the game simply ends at Q8 as usual. The three-year variant plays to Quarter 12 the same way." },
    { p: "Most EP wins. If the final scores tie, the player still running more ACTIVE COMPANIES wins - headquarters do not count, because a headquarters has stopped trading. If that is level too, the player with more money; and if they are still tied, the player with fewer loan discs left in the bank." },
    { note: "The second Megacorp is a deadline rather than a shortcut. A player who can assemble two of them has spent the game merging, and the rest of the table would otherwise have four more quarters to be run away from. In practice how often it bites depends entirely on the table: it ends the game early in 10% of two-player games, 1% of three-player, 8% of four-player, 21% of five-player and 36% of six-player ones. At the biggest tables - the ones with the most reason to want a shorter evening - it is doing real work; at three seats the game essentially always runs the full twelve quarters. What it really does is put a clock on the leader\u2019s last merger." },
    { note: "The two dials were set together against 300 games a case. At 3 EP a level, companies were 32% of an average seat's score and everything else faded behind them; at 1 EP an upgrade stopped being worth paying the setup cost twice and upgraded companies fell from 5.1 a game to 3.1, while the 5 EP entry bonus swelled to 27% of a score for a decision that is barely one. Two and three put nothing over a third, and building is still the biggest single thing. Re-measured over 150 games a table size on the rules as they stand - the table-scaled land award and the Megacorp tithe - across every seat: companies and upgrades 38-43%, entering an industry 13-14%, land awards 20% at two seats, 14% at three, 18% at four, 14% at five and 12% at six, forming a Megacorp 7-14%, the brand dividend 5-12%, the tithe about 1-2% each way, cash on hand 11-14%, and unpaid loans about -1%. Land no longer collapses with the head count: it was 6% at six seats before the award scaled. See audit_state_of_play.js." },
    { note: "BOTH OF THE WORRIES THIS NOTE USED TO RAISE HAVE BEEN FIXED BY OTHER CHANGES, and the note is kept in its corrected form rather than deleted, because these two numbers are the ones to re-check first if the economy ever moves again. It used to read that CASH ON HAND WAS ABOUT A THIRD OF A WINNING SCORE - a great deal of weight for a rule that reads as rounding up the leftovers, and a sign that a player who simply did not spend was scoring comparably to one who built. Raising the cash rate to $50 an EP halved it: re-measured over 250 games a table size it is 16% of the winner's points at two seats, 15% at three and 13% at four, five and six, and 12-15% across every seat. Building is still the largest single thing a winner does, at 31-39%. The note also read that THE LAND AWARDS SHRANK AS THE TABLE GREW, from 20% of the winner's points at two seats to 5% at six; that was true of a FLAT prize split among more claimants, which is why the prize now doubles from four players up. It no longer falls away: 19% at two seats, 13% at three, 27% at four and 18% at five and six. See audit_state_of_play.js, which prints both tables." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "personas",
  title: "Personas",
  blocks: [
    { p: "Personas are asymmetric powers, one tied to each industry. They are dealt by default - leave them out for a first game if you like - and only as many as there are players are dealt, so at a small table some sit out. Everyone's persona is public from the start, so you can weigh your own specialism and everybody else's while drafting." },
    { table: {
      head: ["Persona", "Power"],
      rows: [
        ["Systems Architect (TE)", "Your Technology companies may upgrade vertically, stacking on one plot instead of needing a free neighbour - or spread as Technology usually does. You choose at each upgrade."],
        ["Public Health Director (HC)", "When you upgrade a company you may also move one Logistic Hub to any empty, unowned plot."],
        ["White-Label Supplier (MA)", "When you upgrade, your Manufacturing may grow into one of the four spaces of a district that have no plot, if it touches the company. Nobody owns that space: no rent, and it can never be bought."],
        ["Resort Developer (HO)", "Your Hospitality companies may upgrade horizontally, spreading across plots so more businesses and hubs sit adjacent to them - or stack as Hospitality usually does. You choose at each upgrade."],
        ["Supply Chain Expert (RE)", "At the start of Closing, you may raise one industry you do NOT operate by one step; your Retail then reaches one extra district this quarter. You may also decline."],
        ["Concession Holder (UT)", "At the start of Closing you may switch your concession on: your Utilities then read the market price as $1 higher this quarter - the higher price is the one their tiers are checked against. Every quarter you are paid at that premium, the Utilities price falls one step as soon as Revenue is paid."],
      ],
    } },
    { note: "Each persona is a tilt, not a cage. They all deliberately point at doing more of one industry, and the entry bonus deliberately points the other way, so a persona changes your best line without collapsing it to one." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "variants",
  title: "Rule variants (optional)",
  blocks: [
    { p: "Every one of these is off by default, and a table that leaves them alone plays exactly the rules in this book. They can be combined freely." },
    { p: "The first seven read as playing it the older way, because that is what they are: three rules that were optional in v12 and became standard in v13, the three rules v23 changed, kept switchable so that v22 and v23 can be played side by side on the same seeds, and the book's own bills, bands and rent, which the trial rules replace. The beginner game is the opposite - not an older version of this game but a shorter way into it, and it has a section of its own below." },
    { table: {
      head: ["Variant", "What changes"],
      rows: [
        ["Score at the year end", "A company waits for the next year end to take its EP, instead of scoring the moment it is built or upgraded. It still scores once per build or upgrade."],
        ["Ordered decks", "Each industry deck runs level 1 on top down to level 3 at the bottom, instead of being shuffled whole. No level 3 can be drafted, and the early game holds no surprises."],
        ["Land awards at the end only", "The Real-Estate Mogul and The Omnipresent are paid once, after the final quarter, instead of at every year end. Land becomes a late-game race rather than something to hold all game."],
        ["Revenue by the unit", "Every company delivers its printed production one unit an icon and recycles the rest at $1, the way the game sold up to v22, instead of being paid by the band of icons it reaches. It plays the v23 bills and rent too."],
        ["Three-year game", "Twelve quarters instead of eight: a third year, with the land awards paid three times and a $50 loan buy-back at the end of it."],
        ["Rows 3-4 open in Year 2", "Rows 3 and 4 of every district stay closed until Quarter 5, as they did up to v22."],
        ["Bills and revenue as printed in v23", "Each company pays the OPEX printed in this book, split among its suppliers, is paid the market price times its band, and owes $2 of rent a level - instead of the trial rules' round supplier bills, three earning tiers and rent by plot value."],
      ],
    } },
    { p: "Agree which of them are on before the draft. Several change what a Blueprint is worth, so choosing halfway through is not a neutral act.", only: "table" },
    { p: "Whichever are on is shown in the waiting room before the game starts, and recorded with the finished game, so a variant table is never mistaken for a standard one in the records.", only: "digital" },
    { note: "The older rules are kept switchable so the versions can be played side by side, not because they are balanced against the new. Two more were dropped in v20 after twenty-six recorded games in which nobody had switched either on: hubs on the road, which forced every hub rule in the game to answer for two shapes, and levels score heavy, which by its own description pushed land, cash and the entry bonuses into the background." },
    { note: "Hubs on plots is a genuine constriction: a quarter of the plots on the board have no orthogonal neighbour at all, so a badly placed hub connects nobody. That is the rule working as intended - it is why the hub picker tells you how many plots a spot would connect before you commit to it - but it is also the rule most likely to need another look after a few tables." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "beginner",
  title: "The beginner game",
  blocks: [
    { p: "A shorter way in, for a table where somebody has never played. It is the same two years as the standard game, but each track keeps one action instead of two, so there are four things you can do rather than eight. Everything cut is a subsystem that needs a second explanation; nothing cut is the engine of the game." },
    { p: "What stays is the part worth learning. Your companies are still paid by the demand icons they reach, your operating costs still flow into the pots of the industries your Blueprint buys from and are split among whoever owns companies there, and every build still pushes its own industry's price down a dollar and each of its suppliers' up one. Your customer is still your competitor." },
    { table: {
      head: ["", "The full game", "The beginner game"],
      rows: [
        ["Players", "2-6", "2-4"],
        ["Length", "8 quarters, 2 years (12 with the three-year variant)", "8 quarters, 2 years"],
        ["Raise Capital", "LOAN or SELL", "LOAN"],
        ["M&A", "BUY or LAUNCH", "LAUNCH"],
        ["R&D", "RESEARCH or UPGRADE", "RESEARCH"],
        ["Board Meeting", "GO PUBLIC or REPOSITION", "REPOSITION"],
        ["Megacorps", "yes", "no"],
        ["Personas", "one each, six exist", "one each, four exist"],
        ["Discs", "12", "6"],
        ["Land", "bought and sold", "claimed free by building"],
        ["Land awards", "most plots and most districts", "most districts"],
        ["Demand reach", "columns up to your level", "one column above your level"],
      ],
    } },
    { p: "BUILDING CLAIMS ITS GROUND. There is no BUY here, so a company takes the plots it stands on, free, the moment it is built. Its disc covers the whole footprint however many plots that is - which is what makes a horizontal industry worth drafting, since one disc can put you in several districts at once, and districts are the only land that scores." },
    { p: "SIX DISCS, and five company bays. Five discs is a full board of companies, so the sixth is your only slack: borrow once and you are at your limit, borrow twice and you have given up a company. That is the whole economy of the mode." },
    { p: "A COMPANY REACHES ONE COLUMN ABOVE ITS LEVEL. A level 1 company reaches columns 1 and 2, a level 2 reaches 1 to 3, a level 3 reaches all four. Without this a level 1 company could only ever sell into the level 1 icon, and since nothing is upgraded here it would throw most of what it makes away." },
    { p: "LEVELS STILL EXIST even though nothing is upgraded. RESEARCH draws the top card of a deck and the decks are shuffled whole, so a level 2 or level 3 card can be drawn and built outright. That is how you get a bigger company, and the only way to reach the fourth demand column." },
    { p: "FOUR PERSONAS, AND FOUR SEATS. All six industries are here and play exactly as they do in the full game, but only four of the six personas are dealt. The Systems Architect and the Resort Developer both change how you UPGRADE, and nothing is upgraded here, so a player holding either would have a specialism that never comes up. The four that remain - the Public Health Director, the White-Label Supplier, the Supply Chain Expert and the Concession Holder - all act somewhere this mode still goes. Two of them play differently here, since their usual power is also an upgrade: the Director's Healthcare companies count every column of a Healthcare row, and the Supplier's Manufacturing is paid the best price among the rows of its own district." },
    { p: "That is also why the table seats four rather than six. Four personas dealt to four players means everybody has one and none is left over, so nobody is playing against a power that is not on the table." },
    { p: "A COMPANY YOU LOSE IS GONE. Solvency works exactly as it does in the full game, and it is the only way a company leaves your board. Its ground goes with it and nobody can buy it back." },
    { p: "CASH ONLY SCORES IF YOU SPEND IT. There is no land to buy, nothing to upgrade and no Megacorp to form, so money has nowhere to go and piles up - measured, a seat ended this mode holding as much cash as a full game three quarters longer. Here it buys EP outright at a year end, and nowhere else. Money still in front of you when the game ends is worth nothing at all." },
    { p: "AND THE PRICE RISES. EP cost $50 each at the end of Year 1 and $100 each at the end of Year 2. Buying early is half price, and the catch is that early is exactly when you are poorest and need the money to build. That is the decision: build now, or bank the points cheaply. In the full game cash scores on its own at $100 a point, with no window and no deadline." },
    { note: "Measured over 200 games at each of the three table sizes, the last two quarters still carry a third to two fifths of the winning score, so the short game does not end before anything compounds. It is also markedly gentler than the full game: no seat ever ended with nothing standing, against one in twenty-eight to one in thirteen, and a player last at halfway reached the top half between a third and nearly a half of the time. The one figure that moved the wrong way is cash, which is a fifth to a quarter of a winning score here against about a seventh in the full game - the points Megacorps used to carry went to cash and to industry debuts. Somebody taught here learns to sit on money in a game that rewards it more than the real one does." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "online",
  title: "Playing online",
  only: "digital",
  blocks: [
    { p: "Create a room and share the six-character code. Anyone who enters it joins your table." },
    { ul: [
      "2 to 6 seats in any mix of people and bots. Bots fill any seat you do not want to wait for.",
      "If the table is full or the game has already started, latecomers join as watchers: they see the whole board and can chat and talk, but cannot act.",
      "Text chat and voice chat are built in. Voice runs peer to peer - the server only introduces you.",
      "Refreshing or losing your connection does not lose your seat. Come back to the same address and you are put straight back in.",
      "If someone leaves for good, the host can hand their seat to a bot so the table is not held up.",
    ] },
    { p: "The server is authoritative: it runs the same rules engine and rejects anything that is not your move, so nobody can act out of turn." },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "quickref",
  title: "Quick reference",
  blocks: [
    { table: {
      head: ["", ""],
      rows: [
        ["Game length", "8 quarters (2 years of 4), or until someone launches a 2nd Megacorp; 12 under the three-year variant"],
        ["Players", "2 to 6"],
        ["Workers", "2 each, or 3 each in a two-player game"],
        ["Discs", "12, covering plots owned + active companies + Retail branches + unpaid loans"],
        ["Company slots", "5, counting Megacorp headquarters"],
        ["Hand limit", "5 Blueprints"],
        ["Loan", "+$20 and one disc; buy back for $30 / $40 at the year ends ($50 at the third, in the three-year game); -5 EP if unpaid"],
        ["Sell a Blueprint", "$4 / $8 / $12 by level; $2 / $4 / $6 in a forced sale"],
        ["Sell a company", "half its setup, or the full setup if upgraded; halved again in a forced sale"],
        ["Plot value", "road price (1-6) + $3 per structure on it or orthogonally touching (a hub is a structure)"],
        ["Upgrade", "pay the setup cost again; production and OPEX double; level +1"],
        ["Rent", "$2 per company level, to the owners of the plots it stands on"],
        ["Revenue", "the current price x the band your icon count falls in - see the band table; nothing is delivered or recycled"],
        ["Industry pot", "split evenly among that industry's active companies; the remainder rides forward, and a pot with nobody to pay waits in full"],
        ["Renovation", "any card of the shell's level, whatever its industry or shape; the company keeps the shell's footprint"],
        ["Final tie", "most active companies, then most money, then fewest loan discs in the bank"],
        ["Demand rows 3-4", "open from Quarter 1, like rows 1-2"],
        ["Demand grid", "icons are never used up: every company that reaches an icon counts it, every quarter"],
        ["Company scoring", "2 EP per level, the moment it is built - and again when it is upgraded"],
        ["Industry debut", "3 EP the first time you build in each industry, banked at once"],
        ["Land awards", "4 EP plus the number of players, to the outright leader in plots, and in districts, at every year end"],
        ["Logistic Hub", "one per quarter, on an empty unowned plot; reaches its own district; joins orthogonally"],
      ],
    } },
  ],
},

/* ------------------------------------------------------------------ */
{
  id: "glossary",
  title: "The words on the board",
  blocks: [
    { p: "Almost every term in this game is a real one, used the way a real business uses it. That is not decoration. A player who learns what OPEX means here knows what it means on a balance sheet, and a player who already knows can read half the rules off the vocabulary before anybody explains them." },

    { h: "The four action tracks" },
    { table: {
      head: ["Term", "Meaning, and use in play"],
      rows: [
        ["M&A", "Mergers and Acquisitions - the department that buys, builds and combines businesses. In the game: where you launch a company, buy ground, or take a distressed building back off the bank."],
        ["R&D", "Research and Development - spending now for capability later. In the game: draw Blueprints, or upgrade a company you already own. Nothing on this track pays out this quarter."],
        ["Raise Capital", "Going to lenders or investors for money, against interest or a share of the firm. In the game: take a $20 loan against a disc, or sell an asset for cash."],
        ["Board Meeting", "Where the owners, not the managers, decide - restructures, flotations, who chairs the table. In the game: go public to form a Megacorp, or reposition yourself to first in turn order. Your workers go here together."],
      ],
    } },

    { h: "Money in and money out" },
    { table: {
      head: ["Term", "Meaning, and use in play"],
      rows: [
        ["OPEX", "Operating expenditure - the recurring cost of running what you already own. Wages, power, stock: the things that bill you again next month whether or not you sold anything. In the game: the running cost printed on each Blueprint, charged every quarter - $2 a level of it is ground rent to the landlord, the rest is the supplier bill paid to the industries the card lists."],
        ["Setup cost", "Capital expenditure, or CAPEX - what it costs to build the thing in the first place, paid once. In the game: the price on the Blueprint, paid again in full to upgrade."],
        ["Ground rent", "What a tenant pays a freeholder for standing on their land, regardless of trade. In the game: $2 for every company level, to whoever owns each plot it stands on. Nothing on land you own yourself."],
        ["Liquidity", "Having cash to hand, as opposed to wealth tied up in things you would have to sell. In the game: the reason a board full of buildings can still lose you the game - bills are paid in cash, not in assets."],
        ["Solvency", "Being able to meet your debts as they fall due; failing to is insolvency. In the game: when you cannot cover a company's bill, the bank sells your assets for you at half price and that company goes to the board as distressed."],
        ["Liquidation", "Selling assets off, usually under pressure and usually below worth. In the game: the forced sale itself - everything goes at half what a planned sale would have fetched."],
      ],
    } },

    { h: "Companies and what happens to them" },
    { table: {
      head: ["Term", "Meaning, and use in play"],
      rows: [
        ["Blueprint", "A specification - the thing you would actually build. In the game: a card, carrying its industry, level, setup cost, OPEX, suppliers and output."],
        ["Portfolio", "Everything an owner holds, considered together rather than one at a time. In the game: your built companies. Five slots, six if you take the IPO tile."],
        ["Distressed asset", "A business in trouble, sold cheap by a creditor who wants out rather than a fair price. In the game: a company the bank holds after a solvency or a merger. Anybody may buy it back for what the bank paid."],
        ["IPO", "Initial Public Offering - the first sale of a company's shares to the public, a one-time event that changes what the company is. In the game: going public first wins the IPO tile and a sixth company slot. Only the first player to do it gets one."],
        ["Megacorp", "A conglomerate: several businesses merged under one holding company. In the game: merge the exact combination of company levels a tile asks for. One becomes the headquarters; the rest go distressed."],
        ["HQ", "Head office - it directs and owns, it does not make the product. In the game: the merged company that stops trading but keeps banking EP from its industry's price every quarter."],
        ["Brand", "The name itself as an asset, earning regardless of what the factories do. In the game: what a Megacorp HQ banks each quarter - its industry's price divided by its tile's tier."],
      ],
    } },

    { h: "The market" },
    { table: {
      head: ["Term", "Meaning, and use in play"],
      rows: [
        ["Supply chain", "The line of firms each buying from the one before it, all the way to the customer. In the game: printed on every Blueprint. Your OPEX is your place in somebody else's chain."],
        ["B2B", "Business to business - selling to other firms rather than to the public. In the game: the Closing step where the industry pots are shared out. That money came from other players' bills, not from the districts."],
        ["Industry pot", "A sector's total spend, which the firms in it divide between them. In the game: every company in an industry draws one equal share, whatever its size. Supplying an industry nobody has built in is very lucrative."],
        ["Demand", "What the market will actually buy, at a price, right now. In the game: the coloured squares in each district. Open to everyone, every quarter."],
        ["Vertical integration", "Growing by owning more of your own supply chain - upward, on one site. In the game: how Retail, Hospitality and Healthcare upgrade, stacking the new level on a plot the company already holds."],
        ["Horizontal integration", "Growing by taking more ground at the same stage - outward, across sites. In the game: how Utilities, Manufacturing and Technology upgrade, each new level needing an empty owned plot beside the building."],
        ["Logistic Hub", "A distribution centre - it moves goods rather than making them. In the game: opens on an empty unowned plot each quarter and extends what the companies beside it can reach."],
      ],
    } },

    { h: "Time and score" },
    { table: {
      head: ["Term", "Meaning, and use in play"],
      rows: [
        ["Fiscal year", "The twelve months a company reports on, which need not match the calendar. In the game: two of them, four quarters each - three in the three-year game. Accounts are settled at the end of every year."],
        ["Quarter", "A three-month reporting period; public companies report four times a year. In the game: one round - plan, act, close."],
        ["EP", "Not a real term - the game's own score. Entrepreneurial Points: buildings, industry debuts, Megacorps, land and leftover cash all convert to it."],
      ],
    } },

    { note: "The jargon is load-bearing, not flavour. Playtesters who had never played a heavy economic game still knew roughly what R&D and a supply chain were, and that knowledge did real work in teaching - they guessed what the tracks did before the tracks were explained. The one place the game breaks from real usage is worth naming: OPEX here is the printed running cost of a company, split at the table into a supplier bill and ground rent, and the game never bills wages or stock beyond that. A finance person will read the word as broader than the game means it. The trade was deliberate - splitting the two payments is what let the table stop doing arithmetic mid-quarter - but it is the term most likely to need a second sentence when you teach it." },
    { note: "Vertical and horizontal integration are the entries most worth reading twice. They are the real distinction - Carnegie buying his own coal mines against a chain opening more shops - and they are also the game's biggest open balance question. A horizontal company reaches level 4 in 3 per cent of games and a vertical one in 22, because a horizontal upgrade needs empty ground of yours beside the building and the board runs out of it. The vocabulary is honest; the numbers behind it are not yet even." },
    { note: "Two columns rather than three. The obvious shape is term / real meaning / game meaning, and it reads well on paper - but the third column is the one that matters at the table and it was the one clipped off the side of a phone. Folding the two halves into one cell keeps the pairing and survives a 390px screen." },
  ],
},



/* ------------------------------------------------------------------ */
{
  id: "history",
  title: "Annex: version history",
  blocks: [
    { p: "THE NUMBER MOVES WHEN A RULE MOVES. An edition is reprinted whenever something changes that would make an older book wrong at the table - not for a clearer sentence, a corrected typo or a new annex on its own. If you are holding an earlier edition, this is what you are missing." },

    { h: "v23 - this edition" },
    { ul: [
      "REVENUE IS PAID BY BAND. A company counts the demand icons of its industry it reaches, reads the band that count falls in on its row of the band table - $, $$ or $$$ - and is paid the current price times that band's number, in one go. Nothing is delivered, nothing is counted unit by unit and nothing is recycled. v22 delivered one unit an icon and recycled the rest at $1; 'Revenue by the unit' still plays it that way.",
      "THREE PHASES, NOT FIVE. Planning and Action as before; Production, Revenue and Closing are one Closing that settles at once - the bills, every company's band, the pots, the hub - and hands nobody the board.",
      "THE STANDARD GAME IS TWO YEARS: eight quarters, two year ends, the loan buy-back at $30 and $40. v22 played three, with the buy-back at $30, $35 and $40; 'Three-year game' plays twelve quarters with a third year end and the $50 buy-back.",
      "ROWS 3 AND 4 ARE OPEN FROM THE FIRST QUARTER. v22 locked them until Quarter 5; 'Rows 3-4 open in Year 2' locks them again.",
      "THE PERSONAS ARE READ IN ICONS. The Public Health Director counts every column of a Healthcare row with no discount; the White-Label Supplier's Manufacturing is paid the best price among the rows of its district; the Concession Holder's premium is a dollar on the price its band multiplies.",
    ] },
    { note: "Measured over 1000 games at three and at four players, every rule against its revert on the same seeds (audit_v23.js). THE BAND PAYS THE SAME ECONOMY: a company-quarter earns $10.3 / $25.2 / $43.9 at levels 1 to 3 under the band against $9.5 / $24.6 / $43.5 by the unit at three players, the winning score is 48.6 against 47.6, the winner's score is made of the same parts to within a point, and the seats and the industries win in the same proportions - with 25 deliveries a game (37 at four players) replaced by a payout nobody is asked about. TWO YEARS IS THE SAME GAME, SHORTER: against the three-year game the winning score falls from 81 to 49, the lead still changes hands 1.7 times a game and last changes at quarter 4.6 of 8 (6.5 of 12), land is 35% of a winner's score instead of 29% and Megacorps 7% instead of 15%, and a game asks for 46 worker placements instead of 68. ROWS OPEN FROM Q1 lift trade income by 22% (from $499 to $611 a game) and the share of level-1 company-quarters paid in the top band from 30% to 40%. Against v22 as a whole - all three reverts at once - the table makes 46 placements and no deliveries where it made 68 and 45: three decisions in five are gone, and what is left scores the same way." },

    { h: "v22" },
    { ul: [
      "DEMAND IS NOT USED UP. An icon absorbs one unit a quarter from every company that reaches it (two from Technology) and is open again next quarter; nothing is tracked on the grid, nothing is wiped at Quarter 8, and nobody races anybody for an icon. v21 had an icon absorb its own column once, first come first served, and the table had already stopped playing it that way.",
      "A POT WITH NOBODY TO PAY WAITS, as it did under v20. v21 wrote it off; the carry is back by choice, and the prize it hands the late entrant is measured in the B2B note.",
      "CASH SCORES AT $100 AN EP, from $50. With demand as a rate the same board absorbs more and cash piles higher; money is the means, not the score.",
      "A RETAIL CHAIN IS ITS LEVEL IN SHOPFRONTS, the home included: a level-3 chain is its home and two branches, in three districts. v21 opened a branch per level on top of the home, one district more at every level than the chain was ever meant to have.",
      "ANY DISTRESSED STRUCTURE TAKES ANY CARD OF ITS LEVEL, whatever industry it was and whatever shape it stands in; the company keeps the shell's footprint. v21 required the same scaling type from level 2 up. Measured, renovations rise by two fifths and the horizontal industries take most of them.",
      "A MERGE TAKES A CHAIN'S SHOPFRONTS DOWN, as a sale always did. Under v21 a merged Retail chain left its branches standing on the board in the bank's name.",
    ] },
    { note: "Measured over 200 games a table size on the v21 cards: the rate rule removes the race for icons - seat spread 8.0 at both three and four players against 18.5 and 12.5 - halves the share of level-1 quarters that see no demand at all (48% to 24%), and grows trade income by about a quarter. It was measured and left unshipped once before, in audit_demand_flow.js; the physical prototype had been playing it for weeks." },

    { h: "v21" },
    { ul: [
      "THE LAND AWARDS PAY FOR BUILT GROUND. The Real-Estate Mogul counts plots with one of your companies standing on them, and The Omnipresent counts districts you have a company or a Retail branch in. A plot you hold the deed to and have not built on counts for nothing. Under v20 both counted ownership, and 78% of all land-award points were going to empty ground.",
      "A RETAIL BRANCH STANDS ON GROUND SOMEBODY OWNS. It may only open on a plot you or a rival already holds, it does not take the deed, and on a rival's plot it pays them $2 of rent every quarter. Under v20 a branch took free land for the price of a disc, while every other industry paid cash for its ground.",
      "EVERY BLUEPRINT HAS A NEW PRICE. Entry is paired - Hospitality and Technology $10, Utilities and Retail $15, Manufacturing and Healthcare $20 - and five of the six now pay back in the same 2.50 quarters at base price, against a spread of 3.14x before. What differs instead is how far the price can fall before a company stops earning, from Retail's $1.50 to Manufacturing's $3.",
      "THE DEMAND TABLE IS REDRAWN. Every industry now appears in exactly eight districts, so breadth carries none of the balance, and the years are deliberately tilted: Manufacturing and Utilities are early, Healthcare and Technology late, Hospitality flat across both.",
      "THE SUPPLIER MATRIX IS REDIRECTED. Each industry still buys from three others and is named by three others, but fourteen of the eighteen links now run both ways rather than ten.",
      "A new annex sets out every component and the numbers printed on it, and this one records the history.",
    ] },
    { note: "Measured over 1500 games a table size, with a disjoint control block. At three players the three vertical industries took 90.9% of games under v20 and now take about 69.5%; the most-dominant industry is down from 43.6% to 34.8% and the quietest up from 1.9% to 9.1%. None of the three changes is worth much alone - the land awards are worth 8.8 points of that split and the branch rule 1.8 - and together they are worth 15.4, because built ground is what makes a branch worth having and the branch rule is what stops the industry that gains most from running away with it." },

    { h: "v20" },
    { ul: [
      "A PLOT'S VALUE is its printed road price plus $3 for every structure standing on it or orthogonally touching it - the plot and its four neighbours, corners never counting. v19 priced by loose adjacency at $1 a neighbour, which made plot value the only rule in the game where a corner counted.",
      "A LOGISTIC HUB IS A STRUCTURE like any other, so it moves a neighbour's price by the same $3. v19 carried a separate clause paying $1 for touching a hub, which was both redundant and backwards - a hub fills its plot permanently, which is more than a company does.",
      "THE LAND AWARDS SCALE WITH THE TABLE: 4 EP plus the number of players, to the outright leader alone, so 6 EP at two seats rising to 10 at six. A flat prize was a rounding error at a big table and a third of a winning score at a small one.",
      "TWO VARIANTS WERE REMOVED after twenty-six recorded games in which nobody switched either on: hubs on the road, and levels score heavy.",
      "A BEGINNER GAME was added and tuned: 8 quarters, four actions, no Megacorps, land claimed free by building.",
    ] },

    { h: "v19" },
    { ul: [
      "A forced sale by the bank goes at the same half rates as the shortfall window. In v18 it fetched full price and handed out a loan nobody had asked for.",
      "A game called on a year end pays the land awards ONCE. v18 paid them twice.",
      "Entering an industry for the first time is 3 EP. v18 printed 5.",
      "A Megacorp headquarters pays a tithe every quarter instead of scoring for its neighbours at the end.",
      "A tie is broken by active companies first, then money, then loan discs.",
      "A horizontal upgrade may take any owned empty plot, not only one of your own - you pay the owner rent for it.",
      "The tile counts at five and six players were understated in v18.",
      "This edition first carried the Blueprint annex.",
    ] },

    { h: "v18" },
    { ul: [
      "The glossary: what the economic jargon means in this game, and the one place the game uses a word more narrowly than finance does.",
    ] },

    { h: "v17" },
    { ul: [
      "THE PRICE ECONOMY WAS REBUILT. Every base price went up $2, the track was re-cut to run $2 to $12, a build moves a marker a whole dollar rather than half, and cash converts at $50 per EP instead of $20. The four are one setting in four places and cannot be taken separately.",
      "A distressed building's buy-back price is exactly what the bank paid for it, rather than a flat half of setup.",
      "When a Megacorp forms, you are always asked which company keeps the building.",
    ] },

    { h: "v16 and earlier" },
    { p: "Not individually recorded. The v12, v15 and v16 editions entered this repository together with the first commit that tracked documents, and what each one changed before that was never written down. The engine's own anchor test still carries the v13 name, which is the earliest edition any check in the repository refers to." },
    { note: "This annex exists because a version number that nobody can decode is just a date. A publisher, a playtester holding a printout, or me in two years all need to be able to look at a cover and know which rules are in it. Everything here was reconstructed from the repository's own history rather than from memory, and where the record runs out - before v17 - it says so instead of guessing." },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: "components",
  title: "Annex: every component, and what is printed on it",
  blocks: [
    { p: "What is in the box, piece by piece, with the numbers that are printed on each one. The Blueprint cards have an annex of their own after this; everything else lives here." },

    { h: "The board: 16 districts in a 4x4 grid" },
    { p: "Twelve of the sixteen districts are SUBURB tiles drawn at random from a pool of sixteen, so a third of the pool is left out of every game and no two cities are alike. The other four are CENTRE districts, always present and always the same." },
    { table: {
      head: ["Tile family", "In the pool", "Placed each game"],
      rows: [
        ["Residential (R1-R5)", "5", "drawn"],
        ["Commercial (C1-C5)", "5", "drawn"],
        ["Academic (A1-A3)", "3", "drawn"],
        ["Industrial (I1-I3)", "3", "drawn"],
        ["Financial Centre (FC)", "1", "always"],
        ["Industrial Area (IA)", "1", "always"],
        ["City Centre (CC)", "1", "always"],
        ["Landmark (LM)", "1", "always"],
      ],
    } },
    { p: "Twelve of the first sixteen rows are drawn freely, so a game can run short of a whole family - one Residential district, or no Academic at all - and that reshapes which industries are worth entering before a single card is played." },

    { h: "What demand is printed on each district" },
    { p: "Every district carries a 4x4 grid: four ROWS, one industry each, and four COLUMNS of rising value. ALL FOUR ROWS ARE OPEN FROM THE FIRST QUARTER. The first row of a district and its last row are ALWAYS THE SAME INDUSTRY, so the industry that opens a district also closes it - and a company of that industry counts two icons a column there." },
    { table: {
      head: ["District", "Row 1", "Row 2", "Row 3", "Row 4"],
      rows: [
        ["Residential", "UT", "RE", "TE", "UT"],
        ["Commercial", "HO", "MA", "HC", "HO"],
        ["Academic", "RE", "TE", "HO", "RE"],
        ["Industrial", "MA", "UT", "RE", "MA"],
        ["Financial Centre", "HC", "MA", "UT", "HC"],
        ["Industrial Area", "TE", "HO", "HC", "TE"],
        ["City Centre", "HC", "UT", "MA", "HC"],
        ["Landmark", "TE", "HC", "HO", "TE"],
      ],
    } },
    { p: "Across a whole board that gives each industry the same breadth and slightly different depth - every industry appears in exactly eight districts, and Utilities and Hospitality carry twelve rows each against ten for the rest." },
    { table: {
      head: ["Industry", "Rows on the board", "Districts it appears in", "In rows 1-2", "In rows 3-4"],
      rows: [
        ["Utilities", "12", "8", "7", "5"],
        ["Retail", "10", "8", "6", "4"],
        ["Hospitality", "12", "8", "5", "7"],
        ["Manufacturing", "10", "8", "7", "3"],
        ["Healthcare", "10", "8", "3", "7"],
        ["Technology", "10", "8", "4", "6"],
      ],
    } },
    { note: "Equal spread at 8. The deliberate year tilt the rows carried up to v22 - Manufacturing and Utilities early, Healthcare and Technology late - went with the Year 2 lock: every row is open from the first quarter, and the table is kept as printed because the first and last rows still pair. The spread being equal six ways is what stops the demand table carrying any of the industry balance - whatever is left over is on the cards, where it can be read. Retail and Manufacturing are the only industries printed on NO centre district, so their demand swings with the draw more than anyone else's; Healthcare, on all four centres, swings least." },

    { h: "Discs, money and the loan" },
    { table: {
      head: ["Component", "Per player", "What it does"],
      rows: [
        ["Discs", "12 (6 in the beginner game)", "One for every plot you own, one for every company you run, and one for every loan outstanding. Running out of discs is what stops you, not running out of money."],
        ["Starting cash", "$25 / $22 / $19 by seat order", "The later you sit, the less you start with - the first player pays for the first pick."],
        ["Loan", "$20 for one disc", "Taken any time you can spare a disc. Each one still in the bank at the end is -5 EP."],
      ],
    } },

    { h: "The price track" },
    { p: "One marker per industry on a track from $2 to $12, each dollar split into two cells. Building a company moves its own industry DOWN one dollar and each supplier named on its Blueprint UP one dollar. The ends are hard stops." },
    { table: {
      head: ["Industry", "Base price", "How it upgrades", "Suppliers it pays"],
      rows: [
        ["Utilities (UT)", "$4", "Horizontal - a plot per level", "HO, MA, TE"],
        ["Retail (RE)", "$4", "Vertical - one plot, any level", "UT, HC, MA"],
        ["Hospitality (HO)", "$5", "Vertical - one plot, any level", "RE, UT, HC"],
        ["Manufacturing (MA)", "$5", "Horizontal - a plot per level", "HC, TE, RE"],
        ["Healthcare (HC)", "$6", "Vertical - one plot, any level", "TE, RE, HO"],
        ["Technology (TE)", "$6", "Horizontal - a plot per level", "MA, HO, UT"],
      ],
    } },
    { p: "Each industry buys from three others and is named as a supplier by three others, so the money cannot pool in one corner of the loop: twelve of the eighteen links run both ways." },

    { h: "What a company is worth at each level" },
    { p: "Setup is paid to build and again to upgrade. OPEX is charged every quarter - $2 a level of it is ground rent, the rest is the supplier bill. Production is the company's size: under the standard rules it is not sold unit by unit, and the top band of the band table begins at about that many icons, never above it. Growing a company adds a level and DOUBLES both its OPEX and its production." },
    { table: {
      head: ["Industry", "Level 1", "Level 2", "Level 3", "Quarters to pay back at base price, by the unit"],
      rows: [
        ["Utilities", "15 / 6 / 3", "20 / 11 / 6", "30 / 15 / 12", "2.50"],
        ["Retail", "15 / 10 / 4", "25 / 18 / 8", "40 / 28 / 16", "2.50"],
        ["Hospitality", "10 / 6 / 2", "15 / 10 / 4", "25 / 16 / 8", "2.50"],
        ["Manufacturing", "20 / 8 / 4", "35 / 14 / 8", "60 / 20 / 16", "1.67"],
        ["Healthcare", "20 / 10 / 3", "35 / 18 / 6", "60 / 28 / 12", "2.50"],
        ["Technology", "10 / 8 / 2", "15 / 13 / 4", "25 / 21 / 8", "2.50"],
      ],
    } },
    { p: "Entry is paired - Hospitality and Technology at $10, Utilities and Retail at $15, Manufacturing and Healthcare at $20 - and what differs is WHICH BAND A COMPANY NEEDS before it clears its bills. At base price a level-1 Manufacturing company is in profit from its bottom band, Healthcare and Technology from the middle one, and Utilities, Retail and Hospitality only at the top." },
    { table: {
      head: ["Industry at level 1, base price", "Bottom band $", "Middle band $$", "Top band $$$", "Clears its bills from"],
      rows: [
        ["Manufacturing", "+$2", "+$7", "+$12", "$"],
        ["Healthcare", "-$4", "+$2", "+$8", "$$"],
        ["Technology", "-$2", "+$4", "+$4", "$$"],
        ["Utilities", "-$2", "-$2", "+$2", "$$$"],
        ["Retail", "-$6", "-$2", "+$6", "$$$"],
        ["Hospitality", "-$1", "-$1", "+$4", "$$$"],
      ],
    } },
    { note: "That is the whole industry character in one table. Manufacturing costs the most to enter and earns from its first icon; Retail turns over the most and is the one that cannot live on a quiet district - a level-1 chain in a district with two Retail rows counts two icons, which is its middle band, and still loses $2 a quarter at the base price until the price moves or the chain opens a branch. The bands were cut from a thousand measured games of the unit rule, so the economy they pay is the one the cards were tuned for; what moved is where the money is read: from the production printed on the card to the demand standing around it." },
    { note: "WHERE THIS LEAVES THE GAME, measured over 1500 games a table size with a disjoint block of the same rules as the control. At three players the three vertical industries took 90.9% of games before this rebalance and now take about 69.5%; the most-dominant industry is down from 43.6% to 34.8% and the quietest up from 1.9% to 9.1%, so nothing sits below one game in ten any more. The worst an industry is missing from a board is 23.9% of games, against 35.1%. Payback spread is 1.50x against 3.14x, and the supply loop runs 1.68x against 3.46x. Three changes did that and none of them is worth much alone: the land awards paying for built ground is worth 8.8 points of the industry split, the branch rule 1.8, and together they are worth 15.4 - they compound because built ground is what makes a branch worth having and the branch rule is what stops the industry that gains most from running away with it. Rounding Retail and Technology's upgrade ladders onto the deck's multiple of five, which was meant as a tidy-up, turned out to be worth a further point and a half, because the two cards needing it sat at opposite ends of the table. ONE STRUCTURE IS LEFT AND THE CARDS CANNOT REACH IT: the horizontal industries do best at two players and worst at six, 31.1% of games against 22.6%, because the land awards that pay them back are 37% of a winning score at two seats and 22% at six. It is monotonic, it is measured, and it is about half the size it used to be. See audit_setup.js --tails." },
  ],
},
/* ------------------------------------------------------------------ */
{
  id: "blueprints",
  title: "Annex: the sixty Blueprints",
  blocks: [
    { p: "Every card in the game, by industry. SETUP is what it costs to build, and again to upgrade. OPEX is the running cost printed on the card: $2 a level of it is ground rent to whoever owns the ground, and the rest is the supplier bill, divided between the suppliers in proportion to the shares below. PRODUCTION is the company's size - how many units it would make a quarter under 'Revenue by the unit', and about the icon count at which its top band begins - and it doubles on upgrade along with OPEX." },
    { note: "This annex is written out of the card data itself and checked against it cell by cell in check_rulebook.mjs, so a card cannot be retuned without the book following. It is the one part of the book nobody should ever edit by hand." },

    { h: "Utilities (UT) - base price $4, upgrades horizontal" },
    { table: {
      head: ["UT Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["Solar Field I", "1", "15 / 6 / 3", "HO 6"],
        ["Hydro-Farm Initiative I", "1", "15 / 6 / 3", "HO 6"],
        ["Wind Farm I", "1", "15 / 6 / 3", "MA 6"],
        ["Biomass Plant I", "1", "15 / 6 / 3", "MA 6"],
        ["Tidal Generator I", "1", "15 / 6 / 3", "TE 6"],
        ["Fusion Conduit Hub II", "2", "20 / 11 / 6", "HO 6, MA 5"],
        ["Smart Grid Node II", "2", "20 / 11 / 6", "HO 6, TE 5"],
        ["Oceanic Turbine II", "2", "20 / 11 / 6", "MA 6, TE 5"],
        ["Geothermal Supernode III", "3", "30 / 15 / 12", "HO 6, MA 5, TE 4"],
        ["Antimatter Reactor III", "3", "30 / 15 / 12", "HO 6, MA 5, TE 4"],
      ],
    } },

    { h: "Retail (RE) - base price $4, upgrades vertical" },
    { table: {
      head: ["RE Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["Corner Store I", "1", "15 / 10 / 4", "UT 10"],
        ["Pop-Up Kiosk I", "1", "15 / 10 / 4", "UT 10"],
        ["Local Market I", "1", "15 / 10 / 4", "HC 10"],
        ["Strip Mall I", "1", "15 / 10 / 4", "HC 10"],
        ["Vending Network I", "1", "15 / 10 / 4", "MA 10"],
        ["Supermarket II", "2", "25 / 18 / 8", "UT 10, HC 8"],
        ["Department Store II", "2", "25 / 18 / 8", "UT 10, MA 8"],
        ["Outlet Center II", "2", "25 / 18 / 8", "HC 10, MA 8"],
        ["Mega-Mall III", "3", "40 / 28 / 16", "UT 12, HC 8, MA 8"],
        ["Omni-Channel Hub III", "3", "40 / 28 / 16", "UT 12, HC 8, MA 8"],
      ],
    } },

    { h: "Hospitality (HO) - base price $5, upgrades vertical" },
    { table: {
      head: ["HO Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["Motel I", "1", "10 / 6 / 2", "RE 6"],
        ["Bed & Breakfast I", "1", "10 / 6 / 2", "RE 6"],
        ["Transit Hostel I", "1", "10 / 6 / 2", "UT 6"],
        ["Roadside Inn I", "1", "10 / 6 / 2", "UT 6"],
        ["Capsule Hotel I", "1", "10 / 6 / 2", "HC 6"],
        ["Business Hotel II", "2", "15 / 10 / 4", "RE 6, UT 4"],
        ["Resort Lodge II", "2", "15 / 10 / 4", "RE 6, HC 4"],
        ["Boutique Hotel II", "2", "15 / 10 / 4", "UT 6, HC 4"],
        ["Luxury Casino III", "3", "25 / 16 / 8", "RE 6, UT 5, HC 5"],
        ["Orbit Resort III", "3", "25 / 16 / 8", "RE 6, UT 5, HC 5"],
      ],
    } },

    { h: "Manufacturing (MA) - base price $5, upgrades horizontal" },
    { table: {
      head: ["MA Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["Assembly Workshop I", "1", "20 / 8 / 4", "HC 8"],
        ["Parts Fabricator I", "1", "20 / 8 / 4", "HC 8"],
        ["Textile Mill I", "1", "20 / 8 / 4", "TE 8"],
        ["Canning Facility I", "1", "20 / 8 / 4", "TE 8"],
        ["Injection Molder I", "1", "20 / 8 / 4", "RE 8"],
        ["Auto Plant II", "2", "35 / 14 / 8", "HC 8, TE 6"],
        ["Microchip Foundry II", "2", "35 / 14 / 8", "HC 8, RE 6"],
        ["Chemical Plant II", "2", "35 / 14 / 8", "TE 8, RE 6"],
        ["Heavy Robotics III", "3", "60 / 20 / 16", "HC 8, TE 6, RE 6"],
        ["Orbital Shipyard III", "3", "60 / 20 / 16", "HC 8, TE 6, RE 6"],
      ],
    } },

    { h: "Healthcare (HC) - base price $6, upgrades vertical" },
    { table: {
      head: ["HC Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["Urgent Care Clinic I", "1", "20 / 10 / 3", "TE 10"],
        ["Pharmacy I", "1", "20 / 10 / 3", "TE 10"],
        ["Dental Office I", "1", "20 / 10 / 3", "RE 10"],
        ["Wellness Center I", "1", "20 / 10 / 3", "RE 10"],
        ["Physical Therapy I", "1", "20 / 10 / 3", "HO 10"],
        ["General Hospital II", "2", "35 / 18 / 6", "TE 10, RE 8"],
        ["Trauma Center II", "2", "35 / 18 / 6", "TE 10, HO 8"],
        ["Specialized Clinic II", "2", "35 / 18 / 6", "RE 10, HO 8"],
        ["Biotech Campus III", "3", "60 / 28 / 12", "TE 12, RE 8, HO 8"],
        ["Cybernetics Inst. III", "3", "60 / 28 / 12", "TE 12, RE 8, HO 8"],
      ],
    } },

    { h: "Technology (TE) - base price $6, upgrades horizontal" },
    { table: {
      head: ["TE Blueprint", "Lvl", "Setup / OPEX / Production", "Suppliers (share of the bill)"],
      rows: [
        ["App Startup I", "1", "10 / 8 / 2", "MA 8"],
        ["Data Center I", "1", "10 / 8 / 2", "MA 8"],
        ["Server Farm I", "1", "10 / 8 / 2", "HO 8"],
        ["IT Support Firm I", "1", "10 / 8 / 2", "HO 8"],
        ["Cloud Provider I", "1", "10 / 8 / 2", "UT 8"],
        ["Software Campus II", "2", "15 / 13 / 4", "MA 8, HO 5"],
        ["Network Hub II", "2", "15 / 13 / 4", "MA 8, UT 5"],
        ["Telecom Provider II", "2", "15 / 13 / 4", "HO 8, UT 5"],
        ["Sentient AI Cluster III", "3", "25 / 21 / 8", "MA 8, HO 7, UT 6"],
        ["Quantum Computing III", "3", "25 / 21 / 8", "MA 8, HO 7, UT 6"],
      ],
    } },
  ],
},

];
