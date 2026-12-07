/* Company data. Every row comes from a public online source (see SOURCES).
   Row format: Name|industry|type|note|applyLink(optional)
   Types: G government, S startup, M SME / growing local firm, L large or established company, X SGX-listed company */
window.SOURCES = {
  sb:{t:"Statutory boards of the Singapore Government (Wikipedia list)",u:"https://www.doc.surf/wiki/statutory-boards-of-the-government-of-singapore"},
  ht:{t:"Ministry of Home Affairs internship page",u:"https://mha.gov.sg/careers/internship"},
  un:{t:"List of universities in Singapore (Wikipedia): publicly funded universities",u:"https://en.wikipedia.org/wiki/List_of_universities_in_Singapore"},
  wf:{t:"Wikipedia categories: financial services, investment, venture capital, private equity and hedge fund firms of Singapore",u:"https://en.wikipedia.org/wiki/Category:Financial_services_companies_of_Singapore"},
  mn:{t:"Ministry careers pages, and Wikipedia: Government ministries of Singapore",u:"https://en.wikipedia.org/wiki/Category:Government_ministries_of_Singapore"},
  wk:{t:"List of companies of Singapore (Wikipedia list)",u:"https://www.doc.surf/wiki/list-of-companies-of-singapore"},
  sx:{t:"Singapore Exchange listed companies, Oct 2024 (TopForeignStocks)",u:"https://topforeignstocks.com/listed-companies-lists/the-complete-list-of-listed-companies-in-singapore/"},
  li:{t:"LinkedIn Top Startups 2025, Singapore",u:"https://gsmarenas.netlify.app/host-https-www.linkedin.com/hubs/top-startups/sg"},
  lo:{t:"LinkedIn Top Startups Singapore, earlier editions (Marketing-Interactive, People Matters)",u:"https://www.marketing-interactive.com/linkedin-study-top-15-startups-in-sg-and-the-marketers-behind-the-scenes"},
  fn:{t:"Top fintechs in Singapore (Fintech News Singapore)",u:"https://fintechnews.sg/top-30-fintech-startups-in-singapore/"},
  fd:{t:"Singapore fintech directory (Fintech News Singapore)",u:"https://fintechnews.sg/list-fintech-startup-singapore-fintech-companies-directory/"},
  st:{t:"Straits Times / Statista Fastest-Growing Companies 2026 coverage",u:"https://www.malaymail.com/news/singapore/2026/01/20/construction-fintech-and-it-firms-dominate-singapores-fastestgrowing-companies-list/206085"},
  e5:{t:"Enterprise 50 Awards coverage",u:"https://pohheng.com.sg/pages/e50"},
  ee:{t:"Emerging Enterprise Awards 2025 (Business Times, via ASEAN Access)",u:"https://www.aseanaccess.com/news/1744-seven-companies-from-singapore,-malaysia-and-hong-kong-bag-top-honours-at-the-2025-emerging-enterprise-awards.html"},
  cy:{t:"Conyers SGX Mainboard & Catalist report, H1 2026",u:"https://www.conyers.com/publications/view/sgx-mainboard-catalist-public-companies-report-h1-2026/"}
};
window.GOV_DEFAULT_LINK = "https://careers.gov.sg/join-us/early-careers";

window.RAW = {};

/* ---------- Government (apply links from official .gov.sg pages) ---------- */
RAW.sb = `Accounting and Corporate Regulatory Authority (ACRA)|fin|G|Statutory board
Agency for Science, Technology and Research (A*STAR)|science|G|Statutory board
Building and Construction Authority (BCA)|build|G|Statutory board
Central Provident Fund Board (CPF)|fin|G|Statutory board
Civil Aviation Authority of Singapore (CAAS)|aero|G|Statutory board
Civil Service College (CSC)|edu|G|Statutory board
Communicable Diseases Agency (CDA)|health|G|Statutory board
Competition and Consumer Commission of Singapore (CCCS)|policy|G|Statutory board
Council for Estate Agencies (CEA)|property|G|Statutory board
Defence Science and Technology Agency (DSTA)|science|G|Statutory board
Economic Development Board (EDB)|policy|G|Statutory board
Energy Market Authority (EMA)|energy|G|Statutory board
Enterprise Singapore (EnterpriseSG)|policy|G|Statutory board
Gambling Regulatory Authority of Singapore (GRA)|policy|G|Statutory board
Government Technology Agency (GovTech)|tech|G|Statutory board
Health Promotion Board (HPB)|health|G|Statutory board
Health Sciences Authority (HSA)|health|G|Statutory board
Home Team Science and Technology Agency (HTX)|science|G|Statutory board. Science and technology internship track|https://htx.gov.sg/join-us/internships
Housing and Development Board (HDB)|build|G|Statutory board|https://www.hdb.gov.sg/about-us/work-with-us/scholarships-and-internships/internships
Infocomm Media Development Authority (IMDA)|tech|G|Statutory board
Inland Revenue Authority of Singapore (IRAS)|fin|G|Statutory board
Institute of Technical Education (ITE)|edu|G|Statutory board
Intellectual Property Office of Singapore (IPOS)|policy|G|Statutory board
ISEAS - Yusof Ishak Institute (ISEAS)|science|G|Statutory board
JTC Corporation (JTC)|build|G|Statutory board
Land Transport Authority (LTA)|transport|G|Statutory board
Majlis Ugama Islam Singapura (MUIS)|community|G|Statutory board
Maritime and Port Authority of Singapore (MPA)|maritime|G|Statutory board under the Ministry of Transport. Internships in IT, engineering, finance, data and communications|https://go.gov.sg/mpa-internship
Monetary Authority of Singapore (MAS)|fin|G|Statutory board
Nanyang Polytechnic (NYP)|edu|G|Statutory board
National Arts Council (NAC)|culture|G|Statutory board
National Council of Social Service (NCSS)|community|G|Statutory board
National Environment Agency (NEA)|enviro|G|Statutory board
National Heritage Board (NHB)|culture|G|Statutory board
National Library Board (NLB)|edu|G|Statutory board
National Parks Board (NParks)|enviro|G|Statutory board
Ngee Ann Polytechnic (NP)|edu|G|Statutory board
People's Association (PA)|community|G|Statutory board
Public Utilities Board (PUB)|energy|G|Statutory board
Public Transport Council (PTC)|transport|G|Statutory board
Republic Polytechnic (RP)|edu|G|Statutory board
Science Centre Board (SCB)|science|G|Statutory board
Sentosa Development Corporation (SDC)|travel|G|Statutory board
Singapore Examinations and Assessment Board (SEAB)|edu|G|Statutory board
Singapore Food Agency (SFA)|food|G|Statutory board
Singapore Labour Foundation (SLF)|community|G|Statutory board
Singapore Land Authority (SLA)|build|G|Statutory board under the Ministry of Law
Singapore Polytechnic (SP)|edu|G|Statutory board
Singapore Tourism Board (STB)|travel|G|Statutory board
SkillsFuture Singapore (SSG)|edu|G|Statutory board
Sport Singapore (SportSG)|sport|G|Statutory board
Temasek Polytechnic (TP)|edu|G|Statutory board
Tote Board|community|G|Statutory board
Urban Redevelopment Authority (URA)|build|G|Statutory board
Workforce Singapore (WSG)|policy|G|Statutory board
Yellow Ribbon Singapore (YRSG)|community|G|Statutory board`;

RAW.ht = `Ministry of Home Affairs (MHA)|security|G|Offers internships across the Home Team agencies|https://mha.gov.sg/careers/internship
Singapore Police Force (SPF)|security|G|Home Team agency|https://go.gov.sg/interest-spfinternships
Singapore Civil Defence Force (SCDF)|security|G|Home Team agency|https://scdf.gov.sg/join-us/internship-positions
Immigration & Checkpoints Authority (ICA)|security|G|Home Team agency|https://ica.gov.sg/careers/scholarships-sponsorships-internships
Singapore Prison Service (SPS)|security|G|Home Team agency|https://sps.gov.sg/join-us/internship
Central Narcotics Bureau (CNB)|security|G|Home Team agency|https://cnb.gov.sg/careers/internships
Internal Security Department (ISD)|security|G|Internal security track for students|https://mha.gov.sg/isd/be-part-of-isd/for-students`;

RAW.mn = `Ministry of Trade and Industry (MTI)|policy|G|Internships are applied for through Careers@Gov|https://mti.gov.sg/Careers
Ministry of Sustainability and the Environment (MSE)|enviro|G|Offers internships from time to time, lasting a few weeks to several months|https://mse.gov.sg/about-us/careers/
Singapore Department of Statistics (DOS)|science|G|Internship positions are listed on Careers@Gov|https://www.singstat.gov.sg/careers/faq
Prime Minister's Office (PMO)|policy|G|Internships are listed on Careers@Gov
Ministry of Culture, Community and Youth (MCCY)|culture|G|Internships are listed on Careers@Gov
Ministry of Defence (MINDEF)|security|G|Internships are listed on Careers@Gov
Ministry of Digital Development and Information (MDDI)|tech|G|Internships are listed on Careers@Gov
Ministry of Education (MOE)|edu|G|Internships are listed on Careers@Gov
Ministry of Finance (MOF)|fin|G|Internships are listed on Careers@Gov
Ministry of Foreign Affairs (MFA)|policy|G|Internships are listed on Careers@Gov
Ministry of Health (MOH)|health|G|Internships are listed on Careers@Gov
Ministry of Law (MinLaw)|policy|G|Internships are listed on Careers@Gov
Ministry of Manpower (MOM)|hr|G|Internships are listed on Careers@Gov
Ministry of National Development (MND)|build|G|Internships are listed on Careers@Gov
Ministry of Social and Family Development (MSF)|community|G|Internships are listed on Careers@Gov
Ministry of Transport (MOT)|transport|G|Internships are listed on Careers@Gov`;

/* ---------- Universities ---------- */
RAW.un = `National University of Singapore (NUS)|science|L|Publicly funded autonomous university, the oldest in Singapore
Nanyang Technological University (NTU)|science|L|Publicly funded autonomous university
Singapore Management University (SMU)|edu|L|Publicly funded autonomous university focused on business, economics, law and computing
Singapore University of Social Sciences (SUSS)|edu|L|Publicly funded autonomous university focused on applied and lifelong learning
University of the Arts Singapore (UAS)|culture|L|Publicly funded arts university formed by NAFA and LASALLE`;

/* ---------- Finance firms from Wikipedia categories ---------- */
RAW.wf = `Asiaciti Trust|invest|C|Trust and corporate services firm
CapBridge|fintech|C|Private capital platform
DollarDEX|fintech|C|Online investment platform
PhillipCapital|ibank|C|Financial services group with broking, wealth and asset management
Seavi Advent|invest|C|Private equity firm
Helicap|fintech|C|Private credit investment firm
Antler|invest|C|Early-stage venture capital firm
Business Angel Network of Southeast Asia|invest|C|Angel investor network
CBC Group|invest|C|Healthcare-focused investment firm
Clermont Group|invest|C|Investment group
Golden Gate Ventures|invest|C|Venture capital firm
Granite Asia|invest|C|Venture capital and growth investment firm
Dymon Asia|invest|C|Alternative asset management firm
Everstone Capital Asia|invest|C|Private equity firm
Quadria Capital|invest|C|Healthcare-focused private equity firm
Quantedge|invest|C|Hedge fund firm
Bank of Singapore|fin|C|Private bank
Trust Bank|fintech|C|Digital bank`;

/* ---------- Startups ---------- */
RAW.li = `Aspire|fin|S|All-in-one finance platform for businesses
YouTrip|fintech|S|Multi-currency payment platform
Syfe|invest|S|Digital wealth platform for investors
Intellect|healthtech|S|Mental healthcare and wellbeing support through technology
dtcpay|fintech|S|Regulated payment service provider for merchants
Zenyum|health|S|Consumer dental-care brand
Alpha Ladder Group|fin|S|Founded 2018, formerly MVGX Holding
Agridence|agri|S|Digitalises agri-commodity trading and supply chains
GetGo Carsharing|transport|S|Carsharing service
bolttech|fintech|S|Insurtech building an insurance distribution ecosystem`;

RAW.lo = `Endowus|invest|S|Investment platform for growing and managing wealth
Homage|health|S|Home-based personal care, nursing and rehabilitation
Doctor Anywhere|healthtech|S|Video telehealth consultations across Southeast Asia
ShopBack|tech|S|Cashback rewards platform for shoppers and merchants
Carro|auto|S|Online car marketplace
MiRXES|health|S|Develops early disease-detection tests
99.co|build|S|Property listings app for buying and renting
Ninja Van|transport|S|E-commerce delivery and logistics
Flash Coffee|food|S|Food and beverage startup
Pace Enterprise|fintech|S|Fintech startup
Spenmo|fintech|S|Fintech startup
LingoAce|edu|S|LinkedIn Top Startup, Singapore
Geniebook|edu|S|LinkedIn Top Startup, Singapore
Thunes|fintech|S|Fintech startup
Sleek|fin|S|Accounting startup`;

RAW.fn = `Coda Payments|fintech|S|Gaming payments and in-game content purchases
Nium|fintech|S|Real-time cross-border payment infrastructure
Advance Intelligence Group|fin|S|Identity, merchant services and buy-now-pay-later
Funding Societies|fin|S|SME digital financing platform
Spark Systems|fin|S|Trading platforms for foreign exchange
STACS|fin|S|ESG data and technology platform
GXS Bank|fintech|S|Digital bank backed by Grab and Singtel
MariBank|fintech|S|Sea Group's digital bank
StraitsX|crypto|S|Stablecoin issuer and digital-asset payment infrastructure
StashAway|invest|S|Digital investment platform
ADDX|fin|S|Platform for fractional private-market investments
Validus|fintech|S|SME digital lending platform
Partior|crypto|S|Blockchain platform for settlement and cross-border payments
Marketnode|fin|S|Distributed-ledger platform for capital markets
Igloo|fintech|S|Insurtech with automated claims
Amber|fin|S|Digital-asset finance firm`;

RAW.fd = `360F|fintech|S|Personal finance
6Estates|ai|S|Data and AI for finance
Abnk|fintech|S|Lending
Accredit|fintech|S|Lending
Acme Technology|fintech|S|Digital banking solutions
AGDelta|fintech|S|Wealthtech
Agiliux|fintech|S|Insurtech
Agrud Technologies|ai|S|Data and AI for finance
AI Rudder|ai|S|Data and AI`;

/* ---------- SMEs and growing local firms ---------- */
RAW.st = `Clean Kinetics|energy|M|Solar engineering firm that topped the 2026 fastest-growing ranking
Vinova|tech|M|IT solutions provider, named in the ranking three years running
Fresh Laundry|retail|M|Laundromat operator, ranked 37th in 2026
X0PA AI|ai|S|Named among Singapore's fastest-growing companies 2026`;

RAW.e5 = `Poh Heng Jewellery|fashion|M|Heritage jeweller, top winner of the 31st Enterprise 50 Awards
Choon Huat Engineering|eng|M|Construction equipment rental firm, top Enterprise 50 winner 2024
BR Metals|enviro|M|Precious metals recycling company, a top Enterprise 50 winner
Akribis Systems|eng|M|Enterprise 50 internationalisation award, 2019
Ademco (Far East)|security|M|Enterprise 50 enterprise transformation award, 2019
Marunda|marine|M|Enterprise 50 winner 2025, marine and offshore energy sector
Junma Services|marine|M|Enterprise 50 winner 2025, marine and offshore energy sector
Tri Star Industries|marine|M|Enterprise 50 winner 2025, marine and offshore energy sector
Oilfield Services and Supplies|energy|M|Family business supplying oil and gas operations, past Enterprise 50 winner`;

RAW.ee = `Evo Commerce|retail|S|Emerging Enterprise Award winner 2025
Mesh Bio|health|S|Emerging Enterprise Award winner 2025`;

RAW.cy = `Toku|ai|M|AI-powered customer experience platform, listed on Catalist in 2026
The Assembly Place|property|M|Real estate operating company, listed on Catalist in 2026
Kin Global|events|M|Sports event management company, listed on Catalist in 2026`;

/* ---------- Established companies (Wikipedia list) ---------- */
RAW.wk = `2C2P|fintech|S|Money movement and payments
ABR Holdings|food|L|Food retail properties
Aetos Security Management|security|L|Security services
Aftershock PC|hardware|M|Personal computers, laptops, gaming systems
Agoda|travel|L|Travel agency
Akira|hardware|M|Televisions, home appliances
Awfully Chocolate|food|M|Confectionery
Ayam Brand|food|M|Prepared foods
Eu Yan Sang|health|L|Traditional Chinese medicine retailer
Far East Orchard|travel|L|Hotels, part of Far East Organization
Far East Organization|build|L|Property development
FilmTack|materials|M|Glass tinting
Fraser and Neave|food|L|Food and beverages
Frasers Property|property|L|Property development
Gardenia Foods|food|L|Bakery
Garena|games|L|Game and software development
Genting Singapore|travel|L|Hospitality and tourism
GIC|invest|L|State-owned investment company
Golden Agri-Resources|agri|L|Palm oil
Grab|tech|L|Car and taxi hailing service
Great Eastern Life|insurance|L|Life insurance
Haw Par Corporation|health|L|Personal care, maker of Tiger Balm
Japfa|agri|L|Meat processing, dairy products
Jean Yip Group|retail|M|Beauty salon chain
Jurong Port|maritime|L|Port operator
Keppel Corporation|eng|L|Financial, infrastructure, property
Killiney Kopitiam|food|M|Café chain
Koka|food|M|Prepared foods
Kopitiam|food|L|Food courts
Koufu|food|L|Food court chain
Lazada|tech|L|E-commerce platform
LKF Medical|health|M|Producer of Axe Brand Universal Oil
M1 Limited|telecom|L|Telecom
Marshall Cavendish|media|L|Books
Mediacorp|media|L|Diversified media
MindChamps|early|L|Education group
Mr Bean|food|M|Soy products
MyRepublic|telecom|L|Telecom
NCS Group|tech|L|IT consultancy services, part of Singtel
NETS|fintech|L|Electronic payment and financial processing services
Northstar Group|invest|L|Investment holdings
NTUC FairPrice|retail|L|Supermarket chain
O' Coffee Club|food|M|Café chain
OCBC Bank|fin|L|Bank
Olam International|agri|L|Agri-business
Old Chang Kee|food|L|Singaporean snacks
Omni United|eng|M|Tyre manufacturer
On Cheong Jewellery|fashion|M|Jewellery
Osim International|retail|L|Healthy lifestyle retailer
Oyika|auto|S|Electric vehicle battery-as-a-service and battery swapping
Popular Holdings|retail|L|Books
Prima Taste|food|M|Prepared foods
Prime Supermarket|retail|L|Supermarket chain
PSA International|maritime|L|Port operator
Razer|hardware|L|Laptops, gaming systems
SATS Ltd|aero|L|Airline support
SBS Transit|transport|L|Passenger transportation
Scoot|aero|L|Low-cost airline
Sea Limited|tech|L|Technology, e-commerce
Seatrium|marine|L|Offshore infrastructure, shipbuilding and energy solutions
Secretlab|hardware|S|Gaming chairs
Sembcorp|energy|L|Power generation, urban and utility development
Senoko Energy|energy|L|Operates the Senoko Power Station
SGAG|media|M|Social media and news media company
Shaw Organisation|media|L|Film distribution and cinemas
Sheng Siong|retail|L|Supermarket chain
Shopee|tech|L|E-commerce platform
SIA Engineering Company|aero|L|Aircraft maintenance, repair and overhaul
Singapore Airlines|aero|L|Airline
Singapore Exchange|ibank|L|Stock exchange
Singapore Pools|community|L|Lottery, part of the Tote Board
Singapore Post|transport|L|Delivery services
Singapore Power Group|energy|L|Electricity and gas distribution
Singlife|insurance|L|Insurance
Singtel|telecom|L|Mobile network
SMRT Corporation|transport|L|Public transportation
SPH Media Trust|media|L|Publisher
ST Engineering|aero|L|Aerospace, defence, electronics and shipbuilding
StarHub|telecom|L|Telecom
Surbana Jurong|build|L|Real estate engineering consultancy
Systems on Silicon Manufacturing|semi|L|Semiconductor manufacturing
Tangs|retail|L|Department stores
Tee Yih Jia|food|M|Food production
Temasek Holdings|invest|L|State-owned holding company
Thakral Corporation|eng|L|Manufacturing, logistics and property
TWG Tea|food|M|Tea
United Overseas Bank|fin|L|Bank
UTAC Group|semi|L|Semiconductor assembly, packaging and testing
Vertex Venture Holdings|invest|L|Investment holdings
Wilmar|agri|L|Food processing, biodiesel
Ya Kun Kaya Toast|food|M|Café chain
Yeo Hiap Seng (Yeo's)|food|L|Soft drinks
YHI International|eng|L|Tyre and wheel maker
Zalora|tech|L|E-commerce platform`;

/* ---------- SGX-listed companies. Format: Name|sectorCode  (names are SGX trading names) ---------- */
window.SX_SECTORS = {
  SW:["tech","Software & IT services"],TE:["hardware","Technology equipment"],IG:["eng","Industrial goods"],
  IC:["services","Industrial & commercial services"],RE:["property","Real estate"],EF:["marine","Energy, oil & gas, offshore"],
  FB:["food","Food & beverages"],FR:["retail","Food & drug retailing"],HS:["health","Healthcare services"],
  PH:["biotech","Pharmaceuticals & medical research"],BK:["fin","Banking & investment services"],IN:["fin","Insurance"],
  FT:["fintech","Financial technology"],TR:["transport","Transportation"],RT:["retail","Retailers"],
  CP:["retail","Consumer products"],CS:["travel","Consumer services, leisure & dining"],PP:["retail","Personal & household services"],
  MR:["materials","Mineral resources & metals"],CH:["materials","Chemicals"],AR:["materials","Applied resources, paper & packaging"],
  UT:["energy","Utilities"],TL:["telecom","Telecommunications services"],ED:["edu","Academic & educational services"],
  AU:["eng","Automobiles & auto parts"],CG:["eng","Conglomerate"]
};
RAW.sx = `A-Smart|IC
A-Sonic Aero|TR|aero
Accrelist Ltd|TE
Acesian Partners|IC
Acma|IG
AcroMeta|IC
Addvalue Tech|TE
Advanced Systems|TE
Advancer Global|IC
Aedge Group|IC
AEM|TE
AF Global|CS
Alliance HC|HS
Alpina Holdings|IC
Amara|CS
AMOS Group|IG
AnnAik|MR
AP Oil|CH
APAC Realty|RE
Asia Enterprises|MR
Asia Vets|HS
Asiatic|IG
ASL Marine|IG
Aspial Corp|CP
Aspial Lifestyle|RT
Atlantic Nav|EF|maritime
Avarga|CP
Avi-Tech Hldg|TE
Aztech Gbl|IG
Baker Technology|EF
Ban Leong|TE
Banyan Tree|CS
BBR|IC
Beng Kuang|IC
Best World|RT
BH Global|IG
Biolidics|HS
Boldtek|RE
Bonvests|CS
Boustead|IC
Boustead Proj|IC
BRC Asia|CP
Broadway Ind|IG
Brook Crompton|IG
Bukit Sembawang|RE
CapitaLandInvest|RE
Casa|CP
Centurion|RE
CFM|IG
Charisma Energy|UT
Chasen|TR
Chemical Ind|CH
Choo Chiang|IG
Chuan Hup|RE
CityDev|RE
Clearbridge|HS
ComfortDelGro|TR
Cordlife|HS
Cortina|RT
CosmoSteel|MR
Creative|TE
CreditBureauAsia|IC
CSC|IC
Darco Water Tech|UT|enviro
DBS|BK
Delfi|FB
Digilife Tech|TL
Dyna-Mac|EF
Econ Healthcare|HS
EcoWise|IC|enviro
Edition|FB
Eindec|IC
Ellipsiz|TE
Eneco Energy|EF
EnGro|MR
Enviro-Hub|IC|enviro
ES|IG
EuroSports Gbl|RT
Far East|IG
Federal Int|EF
Figtree|RE
First Resources|FB
FJ Benjamin|RT
Food Empire|FB
Frencken|IG
Fu Yu|IG
GDS Global|CP
Global Testing|TE
Goodland|RE
GP Industries|IG
Grand Banks|CP
Grand Venture|IG
GS Hldg|IC
GSS Energy|IG
GuocoLand|RE
Hafary|CP
Hai Leck|IC
HC Surgical|HS|biomed
Heatec Jietong|IG
Heeton|RE
HG Metal|MR
Hiap Hoe|RE
Ho Bee Land|RE
Hock Lian Seng|IC
Hoe Leong|IG
Hong Fok|RE
Hong Leong Asia|AU
Hong Leong Fin|BK
Hor Kew|IC
Hosen|FR
Hotel Grand|CS
Hotel Royal|CS
HPL|CS
HRnetGroup|IC
Huationg Global|IC
Hyphens Pharma|PH
IFAST|FT
IFS Capital|BK
InnoTek|TE
Intraco|IC|trading
IPS Securex|TE
ISDN|IG
ISEC|HS
Isetan|RT
ISOTeam|IC
iWOW Tech|TE
IX Biopharma|PH
Jadason|TE
Japan Foods|CS
Jardine C&C|CG
Jason Marine|TE
JB Foods|FB
JEP|IC
Jubilee|IG
Jumbo|CS
Katrina|CS
Keong Hong|IC
Khong Guan|FB
Kim Heng|EF
Kimly|CS
KingsmenCreative|IC
Koda|CP
Koh Bros|IC
Koh Eco|IC
KOP|CS
Kori|IC
Koyo Intl|IC
KSH|IC
Ley Choon|IC
LHN|RE
LHT|AR
Lincotrade|RT
Livingstone|HS
Low Keng Huat|IC
LS 2 Holdings|IC
Lum Chang|IC
MarcoPolo Marine|TR
Mary Chia|PP
Matex Intl|CH
Medinex|IC
MegaChem|CH
Memiontec Hldgs|IC
Mencast|IC
Metro|RT
Mewah Intl|FB
Micro-Mechanics|TE
Miyoshi|TE
MM2 Asia|CS
MoneyMax Fin|RT
Mooreast|MR
MTQ|EF
Multi-Chem|TE
Mun Siong Engg|IC
Nam Lee Metal|CP
Nanofilm|CH
Natural Cool|IC
NeraTel|TE
New Toyo|AR
Nippecraft|AR
No Signboard|CS
NoonTalk Media|CS
Nordic|IC
NSL|MR
OKP|IC
OTS Holdings|FB
OUE|RE
OUE Healthcare|HS
Overseas Edu|ED
Oxley|RE
OxPay Financial|IC
PacificRadiance|EF|maritime
PanUnited|MR
PEC|EF
Penguin Intl|TR
PNE Industries|IG
Powermatic Data|TE
Procurri|SW
PropNex|RE
PSC Corporation|AR
Q&M Dental|HS
QAF|FB
Qian Hu|FB
Raffles Edu|ED
Raffles Medical|HS
RE&S Hldg|CS
Reclaims Global|IC|enviro
Rex Intl|EF
Sakae|CS
SamuderaShipping|TR|maritime
Sanli Env|IC|enviro
Secura|IC
Serial System|IG
Sheffield Green|IC
Sin Heng Mach|IG
Sing Inv & Fin|BK
Sing Paincare|HS
SingaporeLandGrp|RE
SingHoldings|RE
SingShipping|IG
Sitra|AR
SLB Dev|RE
Soilbuild Const|IC
Soon Lian|MR
Soup Holdings|CS
ST Group Food|CS
Stamford Land|CS
Stamford Tyres|AU|auto
Straco|CS
Straits Trading|MR
Sunright|TE
SUTL Enterprise|CS
Taka Jewellery|RT|fashion
TalkMed|HS
Tat Seng Pkg|AR
Teho Intl|IG
TeleChoice Intl|TE
TheHourGlass|RT
Thomson Medical|HS
Tiong Seng|IC
Tiong Woon|IG
Travelite|RT
Trek 2000 Intl|TE
TrickleStar|IG
Tritech|IC
Tuan Sing|RE
Tye Soon|AU|auto
UGHealthcare|HS
Uni-Asia Grp|IC
Union Gas|UT
Union Steel|MR
UOB Kay Hian|BK|ibank
UOI|IN|insurance
UOL|RE
V2Y Corp|IN|insurance
ValueMax|RT
Venture|TE
Vibrant Group|TR
VICOM Ltd|IC|auto
Vividthree|CS
Wee Hur|IC
Wing Tai|RE
Wong Fong Ind|IG
XMH|IG
Y Ventures|SW
YKGI|CS
Yongnam|IC
Tai Sin Electric|IG
AsiaMedic|HS
Fuji Offset|IG
Hiap Seng|IC
Second Chance|RT
DISA|SW
Tung Lok Rest|CS
Abundance Intl|IC
Noel Gifts Intl|RT
CSE Global|SW
King Wan|IC
UMS|TE
Spindex Ind|IG
SHS|IC
Vicplas Intl|HS
ASTI|TE
Santak|IG
Progen|IC
Asian Micro|UT
GKE|TR
Pavillon|CS
Oceanus|FR`;
