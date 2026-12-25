/* Ranking benchmark. Not part of the app. Opens the page in a fresh headless browser (no saved data is touched) and measures
   1. matching: the share of the top 20 (For you) that is in the right subcategory, for CVs with known answers;
   2. learning: a simulated student wants one kind of organisation, sees 20 at a time, ticks up to 4 and hides 2; the share of
      each 20 that they wanted, over 4 rounds;
   3. mixed CVs: whether every area of a CV that fits two shows up;
   4. speed of one re-rank with 100 ticks.
   Run: node docs/ranking-test.js [folder] [match|mixed|learn|speed]   (needs Playwright; the folder defaults to this repo)
   The CVs are written by hand and the students are simulated: use it to compare versions, not to predict satisfaction. */
const {chromium}=require("playwright"),path=require("path");
const dir=path.resolve(process.argv[2]||path.join(__dirname,"..")),only=process.argv[3]||"";
/* [subcategories that count as right, entries "title: detail" joined by |] */
const CV={
"natural wording":[
["tech,ai","Homework reminder tool: wrote a program that messages my class when work is due|Hackathon finalist: made a website matching donors to food banks"],
["cyber","Wargames club: found flaws in practice servers and wrote up how attackers got in|Online course on protecting passwords and data"],
["health,eldercare,psych","Shadowed nurses on a ward for a week|Sat with patients with memory loss at a day centre"],
["vet","Fostered rescued kittens and cleaned kennels every weekend"],
["law,lawintl","Mooting team: argued an appeal before a retired judge|Court visit programme: watched trials and wrote summaries"],
["fin,ibank,invest","Ran a mock portfolio of shares and beat the index|Interned at a brokerage reading annual reports"],
["build,design","Designed a footbridge from balsa wood that held 30 kg|Drew floor plans for a new school canteen"],
["food","Weekend job in a bakery kitchen making pastries|Sold homemade cookies at the school fair"],
["early,edu","Taught Primary 3 pupils fractions each Saturday|Looked after toddlers at a holiday camp"],
["enviro,energy","Measured how clean the canal behind school is|Worked out how much electricity rooftop panels could save"],
["culture","Violinist in the string ensemble|Acted in and directed the school play"],
["media","Ran the school newspaper and Instagram page|Shot and edited short documentaries"],
["aero","Flew gliders with the Singapore Youth Flying Club|Built a balsa wing and tested lift in a wind tunnel"],
["maritime,marine","Sailing team, skipper|Visited a tanker and learned how cargo is loaded at the docks"],
["biotech,science,biomed","Grew bacteria to test new antibiotics|Extracted genes from plants in a university laboratory"],
["robotics,hardware","Made a line-following car with motors and a microcontroller|Soldered a weather station"],
["games","Made a platformer with my own levels and pixel characters"],
["sport","Track and field captain, 4x100m relay|Coached juniors in netball"],
["travel,events","Guided visitors around Chinatown in Mandarin|Front desk helper at a hotel"],
["transport,trading","Tracked parcels and packed lorries in a warehouse"],
["charity,community","Collected donated groceries for low-income families|Started a befriending scheme for migrant workers"],
["pro","Kept the books for the student cooperative|Advised a hawker on cutting costs in a case challenge"],
["property","Helped my aunt show flats to buyers and tenants"]],
"app keywords":[
["tech,ai","Coding club: built a Python app with machine learning for revision|Web development course: HTML, CSS and JavaScript"],
["cyber","Cybersecurity CTF, 2nd place: solved network and encryption challenges"],
["robotics,hardware","Robotics club: programmed an Arduino robot for the National Robotics Competition"],
["health","Hospital volunteer: helped patients and learned first aid|Biology Olympiad, bronze"],
["law,lawintl","Debate club, captain|Mock trial competition: acted as defence lawyer"],
["fin,ibank,invest","Investment club: managed a stock portfolio|Economics and finance competition, finalist"],
["media,design","Photography club: took photos and edited video for social media|Graphic design for school posters"],
["early,edu","Tutoring: taught children maths every week|Mentor to younger students"],
["charity,community","Volunteer at food bank, 50 hours|Community service leader, fundraising for charity"],
["biotech,science,biomed","Science research: DNA experiment in a biology lab|Chemistry Olympiad"],
["enviro,energy","Environment club: recycling campaign|Solar energy project on sustainability"],
["culture","Choir, section leader|Drama club: performed in a theatre production"],
["sport","Basketball captain|Fitness coach for juniors"],
["food","Cafe assistant: served food and drinks|Cooking club"],
["pro","Business case competition: marketing plan|Accounting course with Excel"],
["build,design","Architecture workshop: made a building model with CAD"]],
/* written before the weights were chosen and never used to choose them */
"held out":[
["health,biomed","Attachment at a polyclinic: watched doctors see patients and took blood pressure|St John Ambulance cadet: treated injuries at sports day"],
["semi,hardware","Summer visit to a wafer plant: learned how silicon is etched|Fixed old radios and amplifiers at home"],
["fashion,retail","Sewed upcycled jackets and sold them online|Part-time assistant in a clothes boutique"],
["agri,food","Grew vegetables on the school roof and sold them to neighbours|Studied how fish farms feed their stock"],
["insurance,fin","Used probability to price the risk of flight delays|Summer job filing claims forms"],
["policy,charity,community","Wrote an essay on housing prices and an ageing population|Model UN delegate for Norway"],
["psych,health,eldercare","Peer supporter: listened to classmates under stress|Read about how the mind works and ran a sleep survey"],
["auto,eng","Rebuilt a motorcycle engine with my uncle|Helped at a car workshop changing brake pads"],
["design,build","Redesigned our living room and built a scale model|Sketched shophouses in Joo Chiat"],
["robotics,hardware,culture","Built a robotic arm that sorts bottles|School choir, tenor"],
["maritime,transport,trading","Shadowed a freight forwarder at the harbour|Planned delivery routes for a charity"],
["events","Organised the school carnival for 800 people|Usher at a trade show"],
["hr,pro","Interviewed and picked 20 new prefects|Typed letters and kept staff records at an office"],
["security","National Police Cadet Corps, staff sergeant: led drills|Learned crime scene basics"],
["enviro,science","Counted birds and mangrove crabs at Sungei Buloh|Beach clean-up organiser"]]};
/* CVs that fit several areas (joined by +): scored by how many of the areas get at least 2 of the top 20 */
const MIXED=[["robotics,hardware+culture",["Built a robotic arm that sorts bottles","School choir, tenor"]],["health+tech",["Hospital volunteer: helped patients","Built a website for my class"]],
["law,lawintl+sport",["Debate team: argued motions on justice","Swimming captain"]],["food+design,media",["Cafe assistant: made coffee","Designed posters and logos"]],
["fin,invest,ibank+vet",["Stock trading club: picked shares","Walked dogs at an animal shelter"]],["enviro+early,edu",["Recycling campaign at school","Taught kindergarten children to read"]],
["aero+media",["Built and flew gliders","Edited short films"]],["biotech,science+charity,community",["Lab attachment: grew bacteria","Food donation drive for poor families"]]];
const LEARN=[
["only AI",{interests:["tech","ai"],projects:["Study app: Built an app in Swift"]},"c.ind==='ai'"],
["startups",{interests:["tech"],projects:["Study app: Built an app in Swift"]},"c.type==='S'&&subField(c.ind)==='tech'"],
["medical devices",{interests:["health","biotech","biomed"],projects:["Biology research: Tested bacteria in the lab"]},"/device|diagnos|imaging|implant/i.test(t)"],
["funds",{interests:["fin","invest","fintech"],awards:["Stock pitch: Valued a listed company"]},"/fund|wealth|asset manag|venture/i.test(t)"],
["architects",{interests:["design","media"],projects:["Poster series: Designed posters for the school fair"]},"/architect|interior/i.test(t)"],
["disputes",{interests:["law","lawintl"],leadership:["Debate captain: Led the team"]},"/litigat|dispute|arbitrat|criminal/i.test(t)"],
["hotels",{interests:["food","travel"],experience:["Cafe helper: Served customers"]},"/hotel|resort|hostel/i.test(t)"],
["green engineering",{interests:["eng","energy","enviro"],projects:["Solar oven: Built a solar oven"]},"/solar|renewable|recycl|carbon|clean energy/i.test(t)"],
["performing arts",{interests:["culture"],leadership:["Choir, section leader: Led rehearsals"]},"/music|theatre|danc|orchestra|perform/i.test(t)"],
["children",{interests:["edu","early","charity"],community:["Tutoring: Taught children maths"]},"/child|preschool|kindergarten|youth/i.test(t)"]];
const help=()=>{window.T={ent:(x,i)=>{const j=x.indexOf(": ");return {id:"t"+i,title:j>0?x.slice(0,j):x,detail:j>0?x.slice(j+2):""};},
  set:o=>{Object.assign(S.profile,blank().profile);S.fb={};S.log=[];S.soft=[];S.list=[];Object.assign(S.filt,{field:"you",sub:"",type:"",q:"",bal:.5});for(const k in o)S.profile[k]=k==="interests"?o[k]:o[k].map(T.ent);},
  /* also runs on versions from before Dec 2026, which trained a TensorFlow.js net (on the CPU: software graphics are slower) */
  rank:async()=>{retrain();if(typeof trainModel==="function"){clearTimeout(trainT);while(training)await new Promise(r=>setTimeout(r,20));await trainModel();}},
  text:c=>((INFO[c.id]||[])[0]||"")+" "+(c.note||"")};};
/* a browser per page: the old net waited for animation frames, which background tabs don't get */
const BR=[];
async function open(){const b=await chromium.launch();BR.push(b);const p=await b.newPage();p.on("pageerror",e=>console.log("PAGE ERROR",e.message));
  await p.route("**/*",r=>{const u=r.request().url();return u.startsWith("file:")||u.includes("tensorflow")?r.continue():r.abort();});
  await p.goto("file://"+dir+"/index.html#companies");await p.waitForFunction(()=>typeof mIdx==="function"?!!mIdx():!!window.tf,null,{timeout:30000}).catch(()=>console.log("(no model loaded: keywords only)"));await p.evaluate(help);await p.evaluate(async()=>{if(window.tf){clearTimeout(trainT);while(training)await new Promise(r=>setTimeout(r,20));await tf.setBackend("cpu");}});return p;}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
(async()=>{
  const match=async()=>{for(const r of await Promise.all(Object.entries(CV).map(async([n,L])=>{const p=await open();return [n,L,await p.evaluate(async L=>{const o=[];for(const [t,e] of L){T.set({projects:e.split("|")});await T.rank();
      const top=listed().slice(0,20);o.push([top.filter(c=>t.split(",").includes(c.ind)).length/20,[...new Set(top.map(c=>c.ind))].join(" "),COS.filter(forYou).length]);}return o;},L)];}))){
      console.log(`\nmatching, ${r[0]}: ${(100*avg(r[2].map(x=>x[0]))).toFixed(0)}% of the top 20 right`);r[2].forEach((x,i)=>console.log("  "+x[0].toFixed(2),r[1][i][0].padEnd(24),"got:",x[1],"| for you:",x[2]));}};
  const learn=async()=>{const N=5,R=(await Promise.all([...Array(N)].map(async(_,s)=>{const p=await open();return p.evaluate(async L=>{const o=[];for(const [n,pr,js] of L){const want=new Function("c","t","return "+js);T.set(pr);const seen=new Set(),ps=[];
      const w=c=>want(c,T.text(c)),tot=COS.filter(c=>forYou(c)&&w(c)&&!noCt(c)).length;let got=0;
      for(let r=0;r<4;r++){await T.rank();const top=listed().filter(c=>!seen.has(c.id)&&!noCt(c)).slice(0,20),h=top.filter(w).length;ps.push(h/Math.max(1,Math.min(20,tot-got)));got+=h;let y=0,x=0;
        top.forEach(c=>{seen.add(c.id);if(w(c)){if(y++<4)S.fb[c.id]=1;}else if(x++<2)S.fb[c.id]=-1;});}o.push([n,ps]);}return o;},LEARN.filter((_,i)=>i%N===s));}))).flat();
    console.log("\nlearning, share wanted in rounds 1 to 4: "+[0,1,2,3].map(r=>(100*avg(R.map(x=>x[1][r]))).toFixed(0)+"%").join(" "));R.forEach(x=>console.log("  "+x[0].padEnd(20),x[1].map(v=>v.toFixed(2)).join(" ")));};
  const speed=async()=>{const p=await open(),c=await p.context().newCDPSession(p);for(const rate of [1,4]){await c.send("Emulation.setCPUThrottlingRate",{rate});
      const ms=await p.evaluate(async()=>{T.set({interests:["tech"],projects:["Study app: Built an app in Swift"]});COS.filter((c,i)=>i%32===0).slice(0,100).forEach((c,i)=>S.fb[c.id]=i%3?1:-1);await T.rank();const o=[];for(let i=0;i<3;i++){const t=performance.now();await T.rank();o.push(performance.now()-t);}return Math.round(o.sort((a,b)=>a-b)[1]);});
      console.log(`\nspeed, one re-rank with 100 ticks${rate>1?`, ${rate}x slower CPU`:""}: ${ms} ms`);}};
  const mixed=async()=>{const p=await open(),R=await p.evaluate(async L=>{const o=[];for(const [t,e] of L){T.set({projects:e});await T.rank();const top=listed().slice(0,20),g=t.split("+").map(x=>top.filter(c=>x.split(",").includes(c.ind)).length);o.push([t,g]);}return o;},MIXED);
    console.log(`\nmixed CVs: ${(100*avg(R.map(x=>x[1].filter(v=>v>=2).length/x[1].length))).toFixed(0)}% of the areas shown`);R.forEach(x=>console.log("  "+x[0].padEnd(36),x[1].join(" + ")));};
  if(only)await({match,mixed,learn,speed})[only]();else{await match();await mixed();await learn();await speed();}
  await Promise.all(BR.map(b=>b.close()));})();
