/* Story mode engine. A chapter is a list of steps (talk / goto / kill / end). Progress is saved on this device only.
   While the story is being built, only admin accounts can start it (see ZS.Story.allowed). */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U, World = ZS.World;
  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------------ chapters
  const M = (t, e) => ({ who: 'mark', expr: e || 'neutral', text: t });
  const J = (t) => ({ who: 'jake', text: t });
  const W = (t) => ({ who: 'wife', text: t });
  const JT = (t, e) => ({ who: 'jaket', expr: e || 'neutral', text: t });

  const CHAPTERS = [
    {
      id: 1, part: 1, title: 'Mark My Revenge', sub: 'Prologue', map: 'town', level: 3,
      steps: [
        { card: { title: 'BEFORE THE APOCALYPSE', sub: 'Ashbury suburbs  -  6:42 PM' } },
        { scene: 'kitchen', talk: [
          { who: 'narr', text: 'Just another Friday evening. Dinner is on the table. Nobody in this kitchen knows it is the last one they will ever share.' },
          { who: 'jake', expr: 'smile', text: 'Dad! Dad, look! I have a McChicken!' },
          M('Eat slowly, bud. It is not going anywhere.', 'smile'),
          { who: 'wife', expr: 'smile', text: 'Dinner is getting cold, Mark. Put the phone down, just for tonight.' },
          M('Five more minutes. The news keeps saying people are getting sick...'),
          { who: 'sfx', text: '* A loud crash outside *' },
          M('What was that?', 'shock'),
          { who: 'wife', expr: 'shock', text: 'Mark... that was the Hales\' house next door.' },
          M('Stay inside. Lock the door. Jake, get behind the couch with your mum. Now.', 'angry'),
          { who: 'jake', expr: 'scared', text: 'Dad, I am scared.' },
          M('I know, bud. I will be right back. I promise.'),
        ] },
        { cine: 'exit' },
        { kill: 8, obj: 'Hold the street', rate: 1.4, alive: 4, ammo: 36, banner: ['PISTOL + 3 GRENADES', 'Press G to throw a grenade'] },
        { cine: 'back' },
        { kill: 16, obj: 'Fight your way out of the suburb', rate: 1.0, alive: 6, ammo: 36 },
        { goto: { x: 520, y: 0, r: 30, far: true, horde: 8 }, obj: 'Reach the edge of town', ammo: 24 },
        { talk: [{ who: 'narr', text: 'A police riot van is parked across the road out of town. One of the officers is still standing, shield raised.' }, M('Officer? Hey! Are you hurt?'), { who: 'sfx', text: '* The officer turns. His eyes are wrong. *' }, M('Oh no. Not you too.', 'shock')] },
        { cine: 'bossIntro' },
        { boss: 'riot', obj: 'Defeat the riot police officer', ammo: 120, grenades: 3 },
        { talk: [
          M('This was not an accident. Somebody started this.', 'angry'),
          M('Ashbury is next on the road out. Someone there knows what is going on. And they are going to tell me.'),
        ] },
        { end: true },
      ],
    },
    {
      id: 2, part: 1, title: 'Ashes of Ashbury', sub: 'Ashbury Town', map: 'town', level: 6,
      steps: [
        { card: { title: 'ASHES OF ASHBURY', sub: 'Ashbury Town  -  Two days later' } },
        { talk: [
          { who: 'narr', text: 'Two days of walking, hiding and sleeping in ditches. The radio promised a safe zone in Ashbury Town.' },
          M('Please let it be true. Please let somebody here be alive.'),
        ] },
        { goto: { fx: 0.5, fy: 0.5, r: 34, horde: 8 }, obj: 'Cross the town square', ammo: 36, grenades: 3 },
        { cine: 'pendant' },
        { kill: 12, obj: 'Survive the horde', rate: 1.0, alive: 6, ammo: 48 },
        { talk: [
          { who: 'narr', text: 'The square falls silent. Black smoke is rising to the north-east, and something is burning over there.' },
          M('Smoke means people. Or trouble. Either way, that is where I am going.'),
        ] },
        { goto: { fx: 0.76, fy: 0.3, r: 40 }, obj: 'Follow the smoke', ammo: 36 },
        { cine: 'soldier', grant: { rifle: true } },
        { doc: { title: 'DEAD SECTOR - PHASE 3 BRIEFING (PAGE 1/2)', paras: [
          'TO: Containment Command, Ashbury Sector',
          'FROM: Operation Director [[REDACTED NAME HERE]]',
          'RE: Transfer of Patient Zero',
          'Phase 3 is underway. The Ashbury outbreak is NOT to be contained. It is to be allowed to spread along Sector Line 4 for observation.',
          'Civilian evacuation is not authorised. Survivors are to be treated as [[REDACTED TERM]]. Roads are to be sealed at 0600.',
          'Patient Zero remains in the facility beneath Ashbury. Under no circumstances is it to be released.',
          '- PROJECT DEAD SECTOR' ] } },
        { doc: { title: 'DEAD SECTOR - FIELD ORDER 7 (PAGE 2/2)', paras: [
          'TO: Burn Teams 1 to 4, Ashbury Sector',
          'FROM: Operation Director [[REDACTED NAME HERE]]',
          'RE: Destruction of evidence',
          'On the Director\'s order, Burn Teams will enter Ashbury and incinerate every structure, record and remains within Sector Line 4. Nothing is to be left standing that proves the test took place.',
          'Civilians and infected are not to be distinguished. Team members who show symptoms are to be left behind. Retrieval is not authorised.',
          'Burn Team 3 will hold the town square until the fires reach the hospital annex. Radio silence is to be kept.',
          '- PROJECT DEAD SECTOR' ] } },
        { talk: [
          M('They let it spread. They sealed the roads and let it spread.', 'angry'),
          M('And when they were done, they sent in the burn teams to wipe it off the map. Every house, every record, every person.', 'angry'),
          M('Ashbury was never an accident. My family... Jake... all of them. It was a test.', 'grief'),
          { who: 'sfx', text: '* A roar of fire rolls through the street ahead. Something is hissing in the smoke. *' },
        ] },
        { cine: 'cinderIntro' },
        { boss: 'cinder', escort: ['burner', 'burner'], obj: 'Defeat the burn team', ammo: 120, grenades: 3 },
        { talk: [
          { who: 'narr', text: 'The flames die down. A dog tag hangs from the trooper\'s neck. BURN TEAM 3.' },
          M('The men who burned this town. Somebody sent them in, and somebody left them here to die.', 'angry'),
          { who: 'sfx', text: '* A helicopter is circling overhead. *' },
          M('Somebody heard the shooting. Somebody is watching.', 'shock'),
          M('Beneath the hospital, he said. Whatever they are hiding down there, I am going to find it.', 'angry'),
        ] },
        { cine: 'leave' },
        { end: true },
      ],
    },
    {
      id: 3, part: 1, title: 'Marked for Death', sub: 'The Undercity', map: 'metro', level: 5, kit: { rifle: true, grenades: 3 }, mods: { hp: 1.25, speed: 1.05, dmg: 1.1 }, light: 1.7,
      steps: [
        { card: { title: 'MARKED FOR DEATH', sub: 'The Undercity  -  Beneath Ashbury Hospital' } },
        { talk: [
          { who: 'narr', text: 'The hospital is sealed behind a ring of concrete barriers. Behind it, a maintenance shaft has been left open. Fresh boot prints lead down into the dark.' },
          M('Beneath the hospital. Cole was telling the truth.'),
          M('Jake... if there is any chance you came through here, hold on. I am coming.', 'grief'),
          { who: 'sfx', text: '* Something shifts in the dark below. Water drips. *' },
        ] },
        { goto: { fx: 0.25, fy: 0.34, r: 36, horde: 6 }, obj: 'Follow the tunnel', ammo: 60 },
        { cine: 'technician' },
        { doc: { title: 'FIELD NOTES - RECOVERED FROM A TECHNICIAN', paras: [
          'Level B, Containment Wing. Day 11.',
          'Subject 0 was stable for nine days. Then the restraints failed. We did not tell Command.',
          'Command already knew. The Ashbury evacuation routes were cut a week BEFORE the breach. This was never a leak. It was a release.',
          'The lab is east of the main tunnel. The door code is on the back of this badge: [[REDACTED CODE]].',
          'They are cleaning house. Anyone who has seen the truth is being marked. Do not trust the uniforms.' ] } },
        { talk: [
          M('A release. They did this on purpose.', 'angry'),
          M('Marked. That word again. Whatever is down here, they do not want anyone walking out with it.'),
        ] },
        { kill: 12, obj: 'Clear the tunnel', rate: 1.0, alive: 6, ammo: 60 },
        { goto: { fx: 0.74, fy: 0.34, r: 36, horde: 6 }, obj: 'Find the lab entrance', ammo: 60, prop: 'labdoor' },
        { talk: [
          { who: 'narr', text: 'A heavy steel door stands half open. Cold white light spills into the tunnel. Rows of empty cells line the room beyond.' },
          M('The lab. Somebody left in a hurry.'),
          { who: 'narr', text: 'One cell has been burst open from the inside. The glass has been clawed away.' },
          M('Patient Zero. It got out. And it is somewhere down here with me.', 'shock'),
          { who: 'narr', text: 'A terminal still has power. A file is open on the screen.' },
        ] },
        { doc: { title: 'DEAD SECTOR - SECURITY ORDER', paras: [
          'TO: All personnel, Ashbury Sector',
          'FROM: Operation Director [[REDACTED NAME HERE]]',
          'RE: Armed civilian, male',
          'This individual is responsible for the loss of Burn Team 3 and has entered the Containment Wing. Status: MARKED.',
          'Terminate on sight. The Director will oversee extraction personally.',
          '- PROJECT DEAD SECTOR' ] } },
        { talk: [
          M('They know about me. I am on their list.', 'shock'),
          { who: 'sfx', text: '* ALARM. Red lights flood the tunnel. *' },
          M('Time to go.', 'angry'),
        ] },
        { kill: 14, obj: 'Hold the lab', rate: 0.9, alive: 7, ammo: 60, banner: ['ALARM', 'Something is coming'] },
        { goto: { fx: 0.74, fy: 0.67, r: 40, horde: 6 }, obj: 'Reach the exit shaft', ammo: 60 },
        { cine: 'capture' },
        { card: { title: 'MARK IS CAPTURED', sub: 'His fate is unknown.' } },
        { end: true },
      ],
    },
    {
      id: 4, no: 1, part: 2, hero: 'jake', farmTruck: true, title: 'Bloodline', sub: 'Sunset Farm', map: 'farm5', level: 4, mods: { hp: 1.1 },
      steps: [
        { card: { title: 'PART TWO', sub: 'Sunset Farm  -  Five years later' } },
        { talk: [
          { who: 'narr', text: 'Sunset Farm. Day 1,826.' },
          { who: 'narr', text: 'The fences are patched with truck doors and barbed wire. Six small crosses stand in the garden behind the farmhouse. One boy has kept this place alive on his own.' },
          JT('Another quiet one. Same as yesterday. Same as every day.'),
          JT('Mum\'s friend drove me out here the night it all started. Grandpa\'s farm. She said Dad would come and get me. That he promised.', 'grief'),
          JT('I stopped counting the days. That is a lie. It is eighteen hundred and twenty six.', 'grief'),
          { who: 'sfx', text: '* The old radio on the porch crackles. *' },
          { who: 'unk', text: '...Sector Seven is lost... all units fall back... no survivors... repeat, no survivors...' },
          JT('Nobody out there, huh. Just us, then.'),
          JT('Time to check the wire. I do it every evening.'),
        ] },
        { goto: { fx: 0.509, fy: 0.285, r: 34 }, obj: 'Check the north gate', ammo: 36 },
        { talk: [
          { who: 'sfx', text: '* The tin cans strung along the fence start to rattle. Then the bell at the west gate begins to ring. *' },
          JT('That is the bell. Somebody tripped the wire.', 'shock'),
          JT('Not somebody. Something. A lot of somethings.', 'scared'),
          JT('Grandpa\'s shotgun. It is in the barn. Go, go, go!', 'angry'),
        ] },
        { prop: 'gunCase', goto: { fx: 0.612, fy: 0.372, r: 34, horde: 3 }, obj: 'Get the shotgun from the barn', ammo: 36, banner: ['THE FARM IS UNDER ATTACK', 'Get to the barn'] },
        { give: 'shotgun', cine: 'shotgunCase' },
        { cine: 'breach' },
        { variant: 'farm5b', kill: 10, obj: 'Hold the yard', rate: 1.3, alive: 4, ammo: 60, banner: ['SHOTGUN', 'Press 2 to switch weapons'] },
        { talk: [
          { who: 'sfx', text: '* The west barricade groans and splits. More shapes stagger out of the dead corn. *' },
          JT('There are too many. They are coming across the fields!', 'shock'),
          JT('This is my home. You are not taking it!', 'angry'),
        ] },
        { kill: 16, obj: 'Defend the farmhouse', rate: 0.95, alive: 6, ammo: 60 },
        { talk: [
          { who: 'sfx', text: '* The ground shakes. Something heavy wades through the corn, slow and steady, dragging a long blade. *' },
          JT('No... that is Mr. Hargrove. From the next farm. He used to bring us eggs.', 'shock'),
        ] },
        { cine: 'harvesterIntro' },
        { boss: 'harvester', obj: 'Defeat The Harvester', ammo: 90 },
        { talk: [
          JT('I am sorry, Mr. Hargrove.', 'grief'),
          { who: 'narr', text: 'The farm is silent. The fence lies in pieces. Every dead thing for miles will have heard that.' },
          JT('They will keep coming now. I cannot hold this place alone. Not any more.', 'grief'),
          JT('Dad promised he would come back. Five years. If he is still out there, he is never going to find us here.'),
          JT('So I will find him.', 'angry'),
        ] },
        { cine: 'farewell' },
        { map: 'town', card: { title: 'THE LONG ROAD', sub: 'Ashbury  -  Weeks later' } },
        { talk: [
          { who: 'narr', text: 'Weeks on the road. Dead towns, burnt cars, empty houses. Every sign points toward Ashbury.' },
          JT('Dad\'s town. Where it started.'),
          JT('It looks like the end of the world.', 'grief'),
        ] },
        { goto: { fx: 0.86, fy: 0.5, r: 40, horde: 6 }, obj: 'Follow the road through town', ammo: 60 },
        { kill: 12, obj: 'Push into the square', rate: 1.0, alive: 6, ammo: 60 },
        { goto: { fx: 0.28, fy: 0.3, r: 34, horde: 6 }, obj: 'Search the square', ammo: 60, item: 'pendant' },
        { cine: 'pendantFind' },
        { talk: [
          { who: 'narr', text: 'The pendant is cracked and the chain is snapped. Inside, a tiny photograph of a woman and a boy of eight, smiling.' },
          JT('That is me. That is Mum.', 'shock'),
          JT('This is Dad\'s. He never took it off. Never.', 'grief'),
          { who: 'narr', text: 'A dead soldier lies close by. A folded paper sticks out of his pocket.' },
        ] },
        { doc: { title: 'DEAD SECTOR - TRANSFER MANIFEST', paras: [
          'TO: Containment Facility, Intake',
          'FROM: Ashbury Sector, Extraction Team',
          'RE: Marked civilian, male, recovered alive',
          'Subject taken from the Undercity after the loss of Burn Team 3. Sedated and moved by air.',
          'Status: ALIVE. Held for the Director\'s review.',
          '- PROJECT DEAD SECTOR' ] } },
        { talk: [
          JT('Alive... Dad is alive.', 'shock'),
          JT('The military has him. Somewhere out there, they have my dad.', 'angry'),
          JT('Hold on, Dad. I am coming.'),
        ] },
        { end: true },
      ],
    },
    {
      id: 5, no: 2, part: 2, hero: 'jake', title: 'Dead Winter', sub: 'The Overgrowth', map: 'overgrown', level: 4, mods: { hp: 1.15 }, kit: { shotgun: true },
      steps: [
        { card: { title: 'CHAPTER TWO', sub: 'The Overgrowth  -  Weeks after Ashbury' } },
        { cine: 'cityArrive' },
        { talk: [
          { who: 'narr', text: 'Somewhere north of Ashbury, a city has been taken back by the forest. Vines swallow the towers. Grass splits the roads. The only sounds are birds, and the other thing.' },
          JT('Eleven days since the farm. Four since I saw another person.'),
          JT('Dad is alive. The paper said so. I just have to find where they took him.', 'angry'),
          JT('Stay quiet. Stay in the green. Do not wake the nests.'),
        ] },
        { goto: { fx: 0.5, fy: 0.52, r: 40, horde: 4 }, obj: 'Cross the Overgrowth', ammo: 60 },
        { talk: [
          { who: 'sfx', text: '* Something moves under the vines. A shape, then another. They have been lying here so long that moss has grown across them. *' },
          JT('The nests. They were sleeping.', 'scared'),
        ] },
        { kill: 12, obj: 'Fight through the nests', rate: 1.1, alive: 5, ammo: 60, banner: ['THE OVERGROWTH', 'Stay mobile'] },
        { prop: 'convoy', goto: { fx: 0.22, fy: 0.78, r: 36, horde: 5 }, obj: 'Search the wrecked army convoy', ammo: 60 },
        { cine: 'clueFind' },
        { doc: { title: 'CONVOY 9 - TRANSPORT LOG', paras: [
          'ROUTE: Ashbury Sector -> BLACK RIDGE',
          'CARGO: 1 x civilian, male, "MARK". Sedated. Priority hold.',
          'DESTINATION: Black Ridge Research Facility, Cell Block C',
          'NOTE: Road north is overrun. Convoy 9 is rerouted through the old city. Do not stop. Do not engage.',
          '- Lt. Doran. If anyone finds this, the Ridge is three days north, past the frozen pass.' ] } },
        { talk: [
          JT('Black Ridge. Cell Block C.'),
          JT('Dad. I am coming.', 'angry'),
          { who: 'narr', text: 'The ground starts to shake. Every nest in the city has woken up.' },
        ] },
        { goto: { fx: 0.425, fy: 0.527, r: 40, horde: 9 }, obj: 'Get back to the truck', ammo: 70 },
        { cine: 'leaveCity' },
        { map: 'ridge', card: { title: 'DEAD WINTER', sub: 'Black Ridge  -  The frozen north' } },
        { cine: 'ridgeArrive' },
        { talk: [
          { who: 'narr', text: 'Three days of snow. A black wall on the ridge, lit like a prison. Floodlights sweep the slope. Something is burning on the west side.' },
          JT('That has to be it.'),
          { who: 'narr', text: 'The camp by the road is empty. Cold ashes, a collapsed tent, and a notebook weighed down with a stone. Whoever left it never came back for it.' },
          JT('Somebody else tried to get in.', 'neutral'),
          JT('Nobody is coming to help. It is just me.', 'neutral'),
        ] },
        { doc: { title: 'THE PLAN - A SURVIVOR\'S NOTES', paras: [
          '1. South gate: main road, two towers, floodlights. Loud. Go in hard.',
          '2. Courtyard: motor pool, hangar, barracks. The guards that are left are infected. They do not stop.',
          '3. Cell Block C is the north building, behind the command yard. Warden Kessler keeps the keycard.',
          '4. When the alarm goes, every guard in the base comes for you. Do not stay. Go out through the east gap.',
          '- R.' ] } },
        { talk: [
          JT('Gate, courtyard, cell block. East gap to get out.'),
          JT('Hold on, Dad. I am coming.', 'angry'),
        ] },
        { goto: { fx: 0.644, fy: 0.74, r: 44, horde: 5 }, obj: 'Approach the south gate', ammo: 70, banner: ['RAID BLACK RIDGE', 'Get to Cell Block C'], pool: ['guard', 'walker', 'walker', 'runner'] },
        { talk: [
          { who: 'sfx', text: '* The searchlights swing round and lock onto the road. Beyond the gate, a dozen shapes in black vests turn together. *' },
          JT('Infected. Every one of them.', 'scared'),
          JT('Push through!', 'angry'),
        ] },
        { kill: 16, obj: 'Breach the south gate', rate: 1.0, alive: 6, ammo: 80, pool: ['guard', 'guard', 'guard', 'walker', 'runner', 'brute'] },
        { goto: { fx: 0.64, fy: 0.5, r: 44, horde: 6 }, obj: 'Cross the courtyard', ammo: 80, pool: ['guard', 'guard', 'runner', 'crawler', 'spitter'] },
        { kill: 14, obj: 'Clear the courtyard', rate: 0.9, alive: 7, ammo: 80, pool: ['guard', 'guard', 'guard', 'brute', 'runner'] },
        { talk: [
          JT('The cell block is straight ahead.'),
          { who: 'unk', text: 'ATTENTION ALL UNITS. UNAUTHORISED ENTRY IN THE COURTYARD. WARDEN KESSLER TO CELL BLOCK.' },
        ] },
        { cine: 'wardenIntro' },
        { boss: 'warden', escort: ['guard', 'guard'], obj: 'Defeat Warden Kessler', ammo: 110, grenades: 3 },
        { talk: [
          { who: 'narr', text: 'Kessler hits the concrete and does not move again. A keycard skids out of his coat. The way to the cell block is open.' },
          JT('The keycard. Dad...', 'shock'),
        ] },
        { cine: 'reunion' },
        { allies: ['mark'], talk: [
          { who: 'sfx', text: '* Alarms start to scream across the whole facility. Red lights flash on every wall. *' },
          { who: 'mark', expr: 'angry', text: 'That is every guard in the base. Stay close, Jake. Stay behind me.' },
          JT('I have not needed anyone to stay behind for five years, Dad.', 'angry'),
          { who: 'mark', expr: 'smile', text: 'Then stay beside me.' },
        ] },
        { kill: 16, obj: 'Hold the cell block', rate: 0.85, alive: 7, ammo: 100, banner: ['MARK JOINS YOU', 'He fights beside you'], pool: ['guard', 'guard', 'guard', 'runner', 'brute', 'crawler'] },
        { goto: { fx: 0.93, fy: 0.52, r: 44, horde: 7 }, obj: 'Fight to the east gap', ammo: 100, pool: ['guard', 'guard', 'brute', 'runner', 'spitter'] },
        { talk: [
          { who: 'narr', text: 'Beyond the east wall the snow is deep and quiet. Behind them the facility burns. Father and son stand on the ridge, breathing hard.' },
          { who: 'mark', expr: 'grief', text: 'Five years. I thought I had lost you both.' },
          JT('Mum is gone, Dad. But the farm held. I held it.', 'grief'),
          { who: 'mark', expr: 'smile', text: 'You did better than I ever did. I am so proud of you.' },
          JT('Dad, what did they do to you in there?'),
          { who: 'mark', expr: 'angry', text: 'They kept me alive because of what is in my blood. And I heard the Director talking. This was never an accident.' },
        ] },
        { doc: { title: 'DEAD SECTOR - DIRECTOR\'S ORDERS', paras: [
          'ALL STATIONS: Black Ridge is compromised. Evacuate the Director\'s files.',
          'The source of the outbreak remains at the Sector Zero site. Do NOT allow civilians within 40 km.',
          'Subject MARK is to be recovered at any cost.',
          '- PROJECT DEAD SECTOR' ] } },
        { talk: [
          { who: 'mark', expr: 'angry', text: 'Sector Zero. That is where it began. That is where it ends.' },
          JT('Then we go together.'),
        ] },
        { end: true },
      ],
    },
    {
      id: 6, no: 3, part: 2, hero: 'jake', title: 'Dead Sector', sub: 'Ground Zero', map: 'groundzero', level: 5, mods: { hp: 1.2 }, kit: { shotgun: true }, final: true,
      steps: [
        { card: { title: 'CHAPTER THREE', sub: 'Ground Zero  -  Where it began' } },
        { cine: 'zeroArrive' },
        { allies: ['mark'], talk: [
          { who: 'mark', expr: 'angry', text: 'Sector Zero. Every road on every map ends here.' },
          JT('Stay close, Dad.'),
          { who: 'mark', expr: 'smile', text: 'You keep saying that. I should be the one saying it.' },
        ] },
        { goto: { fx: 0.375, fy: 0.533, r: 44, horde: 5 }, obj: 'Reach the Sector Zero gate', ammo: 80, banner: ['GROUND ZERO', 'Mark fights beside you'], pool: ['walker', 'walker', 'runner', 'crawler', 'guard'] },
        { kill: 14, obj: 'Fight through the outer ring', rate: 1.0, alive: 6, ammo: 90, pool: ['walker', 'runner', 'crawler', 'guard', 'guard', 'spitter'] },
        { goto: { fx: 0.5, fy: 0.55, r: 44, horde: 6 }, obj: 'Enter the Sector Zero complex', ammo: 90, pool: ['guard', 'guard', 'runner', 'brute', 'spitter'] },
        { talk: [
          { who: 'narr', text: 'Inside the broken ring wall the ground slopes down toward a pit. A glass tank stands at the bottom, lit sick green, and something dark hangs inside it.' },
          { who: 'mark', expr: 'shock', text: 'That is what they were hiding. That is what the whole world burned for.' },
          JT('What is it?', 'scared'),
        ] },
        { doc: { title: 'PROJECT DEAD SECTOR - FILE 001', paras: [
          'SUBJECT 0: Male, 38. Infected during Test 14. Survived. Cannot die.',
          'LEADERSHIP DECISION: Test 14 was an accident, but the Subject is valuable. His blood carries the original strain and the only known resistance.',
          'ORDER: Contain the Subject. Bury the incident. Tell the world it was a natural outbreak.',
          '- Director Halden, Operation Lead' ] } },
        { kill: 14, obj: 'Clear the complex', rate: 0.9, alive: 7, ammo: 100, pool: ['guard', 'guard', 'guard', 'brute', 'spitter', 'runner'] },
        { goto: { fx: 0.594, fy: 0.45, r: 44, horde: 6 }, obj: 'Reach the containment pit', ammo: 100, pool: ['guard', 'guard', 'runner', 'brute', 'crawler'] },
        { cine: 'directorRelease' },
        { kill: 20, obj: 'Survive the outbreak', rate: 0.6, alive: 9, ammo: 120, banner: ['CONTAINMENT BREACH', 'Every infected in the facility is coming'], pool: ['walker', 'runner', 'guard', 'guard', 'brute', 'crawler', 'spitter'] },
        { talk: [
          { who: 'mark', expr: 'angry', text: 'The tank is empty. Whatever was in it is still down here with us.' },
          JT('Then we finish it. Together.', 'angry'),
        ] },
        { cine: 'zeroIntro' },
        { boss: 'patientzero', obj: 'Defeat Patient Zero', ammo: 140, grenades: 4 },
        { cine: 'zeroDeath' },
        { cine: 'markTurns' },
        { cine: 'finale' },
        { end: true },
      ],
    },
  ];

  // Companions who fight beside the player (survivors and, later, Mark). Invulnerable, they shoot the nearest zombie in sight.
  const ALLY = {
    markinf: { name: 'Mark', dmg: 0, iv: 9, range: 0, sp: 0, pal: { coat: '#6a5a3a', coatD: '#4a3e28', hair: '#2a1d12', pack: '#3a3a40', skin: '#9ab88a', veins: '#9aff6a' }, col: '#fff' },
    mark: { name: 'Mark', dmg: 20, iv: 0.4, range: 250, sp: 82, pal: { coat: '#6a5a3a', coatD: '#4a3e28', hair: '#2a1d12', pack: '#3a3a40' }, col: '#ffd84a' },
  };

  const SM = {
    CHAPTERS, ALLY, pending: null, S: null, CINES: {},
    cineOn() { return !!(this.S && this.S.cine); },
    homeHouse() {
      let best = null, bd = 1e9; World.houses.forEach((h) => { const d = Math.hypot(h.x + h.w / 2 - World.spawn.x, h.y + h.h / 2 - World.spawn.y); if (d < bd) { bd = d; best = h; } });
      return best;
    },
    // geometry of the home house: pt(k, side) is k px inside the door (negative = outside) and side px along the wall
    geo() {
      const h = this.homeHouse(), n = { N: { x: 0, y: -1 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 }, E: { x: 1, y: 0 } }[h.door], D = h.doorPos, depth = n.x ? h.w : h.h;
      return { h, n, D, depth, pt: (k, side) => ({ x: D.x - n.x * k - n.y * (side || 0), y: D.y - n.y * k + n.x * (side || 0) }), ang: (from, to) => Math.atan2(to.y - from.y, to.x - from.x) };
    },
    save() { return U.store.get('zs2d_story', { done: {} }); },
    markDone(id) { const s = this.save(); s.done[id] = true; U.store.set('zs2d_story', s); },

    // ---- entry ----
    start(id, step) {
      const ch = CHAPTERS.find((c) => c.id === id); if (!ch || ch.locked || !ZS.Story.chapterAllowed(ch)) return;
      if (ZS.Net && ZS.Net.st && ZS.Net.st.lobby) { const n = $('story-note'); if (n) n.textContent = 'Story Mode is single player. Leave your co-op lobby first.'; return; }
      const G = ZS.Game; G.daily = null; ZS.UI.baseFlow = false; ZS.UI.sandboxFlow = false;
      this.pending = { ch, step: step || 0 };
      G.newGame('medium', this.mapFor(ch, step || 0));
    },
    // a step may carry map: 'xyz' to move the story to another map from that step on
    mapFor(ch, step) { let m = ch.map; for (let i = 0; i <= step && i < ch.steps.length; i++) { const st = ch.steps[i]; if (st.map) m = st.map; if (st.variant) m = st.variant; } return m; },
    begin(g) {
      if (g.canvas) { g.canvas.style.transition = ''; g.canvas.style.transform = ''; g.canvas.style.opacity = ''; }
      const pd = this.pending; this.pending = null;
      const p = g.player, ch = pd.ch;
      g.wave = ch.level; g.waveState = 'story'; g.spawnQueue = []; g.bossType = null; g.bossT = 0; g.coins = 0; g.score = 0;
      this.S = { ch, i: pd.step, ready: false, kills0: 0, spawnT: 1, t: 0, target: null, done: false, props: [], items: [] };
      const hx = World.spawn.x, hy = World.spawn.y; this.home = { x: hx, y: hy };
      if (ch.farmTruck) this.setupFarmTruck();
      Object.keys(C.WEAPONS).forEach((k) => { p.owned[k] = k === 'pistol'; });
      p.storyList = ['pistol']; p.setWeapon('pistol');
      p.reserve.pistol = 36; p.mag.pistol = p.magSize('pistol');
      p.items.grenade = 0; p.items.mine = 0;
      if (ch.mods) Object.assign(g.mods, ch.mods);
      if (ch.light) g.darkMul = ch.light; // the tunnels are dark, but you can still see what is coming
      if (ch.kit) { if (ch.kit.rifle) this.grantWeapon(p, 'rifle', 120); if (ch.kit.grenades) p.items.grenade = ch.kit.grenades; if (ch.kit.shotgun) this.grantWeapon(p, 'shotgun', 60); }
      this.restore(g, ch, pd.step);
      this.enter(g);
      ZS.UI.setupWeapons && ZS.UI.setupWeapons();
    },
    // Story loadout: weapons only appear once Mark has them, numbered in the order he got them.
    grantWeapon(p, k, reserve) {
      p.owned[k] = true; if (p.storyList.indexOf(k) < 0) p.storyList.push(k);
      p.reserve[k] = Math.max(p.reserve[k] || 0, reserve || 0); p.mag[k] = p.magSize(k);
      return p.storyList.indexOf(k) + 1;
    },
    // coming back from a checkpoint: give back what Mark picked up earlier in the chapter
    truckSpot() { return this.spot(World.w * 0.76, World.h * 0.3); },
    setupTruck() {
      const S = this.S; if (S.truckAdded) return; S.truckAdded = true; const T = this.truckSpot();
      S.props.push({ x: T.x, y: T.y, angle: 0.18, img: window.StoryCast.truck(), smoke: true }); this.addSolid(T.x - 40, T.y - 14, 80, 28);
    },
    // Part 2: the old farm pickup parked in the yard, and the gun case by the barn door
    setupFarmTruck() {
      const S = this.S; if (S.farmTruckAdded) return; S.farmTruckAdded = true; const T = this.spot(880, 552); S.farmTruck = { x: T.x, y: T.y, angle: 0, img: window.StoryCast.farmTruck(), key: 'truck' };
      S.props.push(S.farmTruck); this.addSolid(T.x - 27, T.y - 13, 54, 26);
    },
    setupGunCase() {
      const S = this.S; if (S.caseAdded) return; S.caseAdded = true; const T = this.spot(World.w * 0.612, World.h * 0.372);
      S.gunCase = { x: T.x - 16, y: T.y + 18, angle: 0.08, img: window.StoryCast.gunCase(0), key: 'gunCase' }; S.props.push(S.gunCase);
    },
    // Part 2 Chapter 2: the wrecked army transport the clue is found in
    setupConvoy() {
      const S = this.S; if (S.convoy) return; const T = this.spot(World.w * 0.22 - 90, World.h * 0.78 - 36);
      S.convoy = { x: T.x, y: T.y, angle: 0.5, img: window.StoryCast.truck(), key: 'convoy' }; S.props.push(S.convoy); this.addSolid(T.x - 36, T.y - 22, 72, 44);
    },
    setupLabDoor() {
      const S = this.S; if (S.doorAdded) return; S.doorAdded = true; const D = this.spot(World.w * 0.74, World.h * 0.34 - 46);
      S.props.push({ x: D.x, y: D.y, angle: 0, img: window.StoryCast.labDoor() });
    },
    restore(g, ch, step) {
      const p = g.player; let gren = 0;
      for (let i = 0; i < step; i++) { const st = ch.steps[i]; if (st.allies) this.S.allyKinds = st.allies.slice(); if (st.grenades) gren = Math.max(gren, st.grenades); if (st.grant && st.grant.rifle) this.grantWeapon(p, 'rifle', 120); if (st.give) this.grantWeapon(p, st.give, 60); if (st.prop === 'labdoor') this.setupLabDoor(); if (st.cine === 'soldier') { this.setupTruck(); const T = this.truckSpot(); p.x = T.x - 70; p.y = T.y + 52; g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; } }
      if (gren) p.items.grenade = gren;
    },
    end() { if (this.S && this.S.vh0) { C.VIEW_H = this.S.vh0; this.S.vh0 = 0; ZS.Game.resize(); } const o = $('story-obj'); if (o) o.style.display = 'none'; this.bars(false); this.S = null; this.pending = null; },
    talking() { return !!(this.S && ZS.Story.busy()); },

    // find a walkable spot near (x,y)
    spot(x, y) {
      x = U.clamp(x, 30, World.w - 30); y = U.clamp(y, 30, World.h - 30);
      for (let r = 0; r < 260; r += 8) for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (px > 20 && py > 20 && px < World.w - 20 && py < World.h - 20 && World.isFree(px, py, 10) && !World.inHouse(px, py, 10)) return { x: px, y: py };
      }
      return { x, y };
    },

    // ---- step runner ----
    enter(g) {
      const S = this.S, st = S.ch.steps[S.i]; if (!st) return;
      S.t = 0; S.target = null; S.kills0 = g.stats.kills; S.ready = true; S.spawned = 0; S.spawnT = 1;
      const p = g.player;
      if (st.map && g.mapId !== st.map) { const ch = S.ch, i = S.i; this.setObj(''); setTimeout(() => { if (ZS.Game.story) this.start(ch.id, i); }, 50); return; }
      if (st.ammo) { p.reserve.pistol = Math.max(p.reserve.pistol, st.ammo); (p.storyList || []).forEach((k) => { if (k !== 'pistol' && p.owned[k]) p.reserve[k] = Math.max(p.reserve[k] || 0, Math.round(st.ammo * 0.5)); }); }
      if (st.checkpoint !== false && (st.goto || st.kill || st.boss)) S.cp = S.i;
      if (st.allies) this.setAllies(g, st.allies); else this.syncAllies(g);
      if (st.prop === 'labdoor') this.setupLabDoor();
      if (st.prop === 'gunCase') this.setupGunCase();
      if (st.prop === 'convoy') this.setupConvoy();
      if (st.cine) { this.runCine(g, st.cine); return; }
      if (st.card) { this.setObj(''); ZS.Input.reset(); ZS.Story.card(st.card.title, st.card.sub, () => this.next(g)); return; }
      if (st.talk) { this.setObj(''); ZS.Input.reset(); ZS.Story.say(st.talk, () => this.next(g), st.scene ? { scene: st.scene } : null); return; }
      if (st.banner) ZS.UI.banner(st.banner[0], st.banner[1]);
      if (st.obj) this.setObj(st.obj);
      if (st.doc) { this.setObj(''); ZS.Input.reset(); ZS.Story.doc(st.doc.title, st.doc.paras, () => this.next(g)); return; }
      if (st.goto && st.goto.fx !== undefined) S.target = this.spot(World.w * st.goto.fx, World.h * st.goto.fy);
      else if (st.goto) {
        const base = st.goto.far ? { x: p.x, y: p.y } : this.home;
        S.target = this.spot(st.goto.far ? Math.min(World.w - 80, p.x + st.goto.x) : base.x + st.goto.x, st.goto.far ? p.y + st.goto.y : base.y + st.goto.y);
        if (st.goto.far) S.target = this.spot(World.w - 120, World.h / 2);
      }
      if (st.item === 'pendant' && S.target) S.items.push({ x: S.target.x, y: S.target.y, img: window.StoryCast.pendant(), key: 'pendant' });
      if (st.grenades) p.items.grenade = Math.max(p.items.grenade, st.grenades);
      if (st.boss) { g.wave = S.ch.level; S.boss = g.zombies.find((z) => z.type === st.boss) || null; S.bossT = 0.6; S.deadT = 0; if (S.boss) g.bossIntro(S.boss); }
      if (st.end) this.complete(g);
    },
    next(g) {
      const S = this.S; if (!S) return; const st = S.ch.steps[S.i];
      if (st && st.give) { const n = this.grantWeapon(g.player, st.give, 60); ZS.UI.setupWeapons && ZS.UI.setupWeapons(); ZS.Audio.play('pickup'); }
      S.i++; this.enter(g);
    },
    pick(g, st) { const pool = st.pool || (this.S && this.S.ch.pool); return pool ? pool[Math.floor(Math.random() * pool.length)] : g.pickType(g.wave); },
    setObj(t) {
      let o = $('story-obj'); if (!o) { o = document.createElement('div'); o.id = 'story-obj'; $('hud').appendChild(o); }
      o.style.display = t ? 'block' : 'none'; o.dataset.base = t; o.textContent = t ? 'OBJECTIVE: ' + t : '';
    },
    update(g, dt) {
      const S = this.S; if (!S || S.done || !S.ready) return;
      this.allyUpdate(g, dt);
      const st = S.ch.steps[S.i]; if (!st || st.talk || st.card || st.cine || st.doc || st.end) return;
      const p = g.player; S.t += dt;
      const alive = g.zombies.filter((z) => !z.dead).length;
      if (st.goto) {
        const total = st.goto.horde || 0, d = Math.hypot(p.x - S.target.x, p.y - S.target.y), here = d < (st.goto.r || 26) + 6;
        // a fixed number of zombies shows up on the way; the step only finishes once they have all been killed
        S.spawnT -= dt;
        if (S.spawned < total && S.spawnT <= 0 && alive < 5) { S.spawnT = 2.0; S.spawned++; g.spawnZombie(this.pick(g, st)); }
        const cleared = S.spawned >= total && alive === 0;
        if (here && cleared) { ZS.Audio.play('clear'); this.next(g); return; }
        const o = $('story-obj'); if (o) o.textContent = 'OBJECTIVE: ' + (here && !cleared ? 'Kill the remaining zombies (' + (alive + total - S.spawned) + ' left)' : st.obj);
        return;
      }
      if (st.boss) {
        S.bossT -= dt;
        if (!S.boss && S.bossT <= 0) { if (g.spawnZombie(st.boss)) { S.boss = g.zombies.find((z) => z.type === st.boss) || null; if (S.boss) { S.boss.keepBody = true; (st.escort || []).forEach((t, k) => { const q = SM.spot(S.boss.x + (k ? 28 : -28), S.boss.y + 24); const e = new ZS.Zombie(t, q.x, q.y, S.ch.level, g.mods); g.zombies.push(e); }); } } else S.bossT = 0.5; }
        if (S.boss && (S.boss.dead || g.zombies.indexOf(S.boss) < 0)) {
          if (!S.deadT) S.deadT = 2.2; // let the body lie there for a moment
          S.deadT -= dt; if (S.deadT <= 0) { g.zombies.length = 0; ZS.Audio.play('clear'); this.next(g); }
        }
        return;
      }
      if (st.kill) {
        // exactly st.kill zombies come, a few at a time, and the step ends when every one of them is dead
        const total = st.kill, k = S.spawned - alive; $('story-obj').textContent = 'OBJECTIVE: ' + st.obj + '  (' + Math.min(k, total) + ' / ' + total + ')';
        if (S.spawned >= total && alive === 0) { ZS.Audio.play('clear'); this.next(g); return; }
        S.spawnT -= dt;
        if (S.spawned < total && S.spawnT <= 0 && alive < (st.alive || 5)) { S.spawnT = st.rate || 1.2; S.spawned++; g.spawnZombie(this.pick(g, st)); }
      }
    },
    complete(g) {
      const S = this.S; S.done = true; this.markDone(S.ch.id); this.setObj('');
      g.state = 'paused'; ZS.Input.reset();
      const el = $('story-end'); $('se-title').textContent = 'CHAPTER ' + (S.ch.no || S.ch.id) + ' COMPLETE';
      $('se-name').textContent = S.ch.title.toUpperCase();
      if (g.canvas) { g.canvas.style.transition = ''; g.canvas.style.transform = ''; g.canvas.style.opacity = ''; }
      const nx = CHAPTERS.find((c) => c.id === S.ch.id + 1 && ZS.Story.chapterAllowed(c));
      $('se-next').textContent = S.ch.final ? 'THE END' : nx ? 'NEXT: ' + nx.title.toUpperCase() + (nx.locked ? '  -  COMING SOON' : '') : 'TO BE CONTINUED';
      ZS.UI.show('story-end');
    },
    onDeath(g) {
      const S = this.S; if (!S) return;
      ZS.UI.banner('YOU DIED', 'Back to the last checkpoint');
      const ch = S.ch, cp = S.cp || 0;
      setTimeout(() => { if (ZS.Game.story) this.start(ch.id, cp); }, 900);
    },


    // ================================================================ in-world cutscenes
    bars(on) {
      let b = $('story-bars'); if (!b) { b = document.createElement('div'); b.id = 'story-bars'; b.innerHTML = '<i></i><i></i>'; document.body.appendChild(b); }
      b.classList.toggle('on', !!on); document.body.classList.toggle('story-cine', !!on);
    },
    sprites() {
      if (this.spr) return this.spr; this.spr = { wife: [] };
      [0, 1, 2].forEach((f) => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; window.StoryCast.wifeTop(c.getContext('2d'), f); this.spr.wife.push(c); });
      this.spr.soldier = [0, 1, 2].map((f) => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; window.StoryCast.soldierTop(c.getContext('2d'), f === 1 ? 0 : f); return c; });
      this.spr.tech = [0, 1, 2].map((f) => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; window.StoryCast.techTop(c.getContext('2d'), f === 1 ? 0 : f); return c; });
      this.spr.guard = [0, 1, 0].map((f) => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; window.StoryCast.guardTop(c.getContext('2d'), f); return c; });
      Object.keys(ALLY).forEach((k) => { this.spr[k] = [0, 1, 0].map((f) => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; window.StoryCast.allyTop(c.getContext('2d'), f, ALLY[k].pal); return c; }); });
      return this.spr;
    },
    actor(kind, x, y, ang) { const a = { kind, x, y, angle: ang || 0, moving: false, anim: 0, frame: 0 }; this.S.actors.push(a); return a; },
    runCine(g, name) {
      const S = this.S, G = this.geo();
      g.zombies.length = 0; g.bullets.length = 0; g.spits.length = 0;
      S.actors = S.actors || []; S.actors.length = 0; if (!S.props) { S.props = []; S.items = []; }
      S.cine = { acts: this.CINES[name](g, S, G), i: 0, tw: [] };
      this.zoom(g, true); this.setObj(''); this.bars(true);
    },
    // zoom in for cutscenes by shrinking the view height, then put it back
    zoom(g, on) {
      const S = this.S; if (!S) return;
      if (on && !S.vh0) { S.vh0 = C.VIEW_H; C.VIEW_H = Math.round(S.vh0 * 0.55); g.resize(); g.cam.fx = g.player.x - g.vw / 2; g.cam.fy = g.player.y - g.vh / 2; }
      else if (!on && S.vh0) { C.VIEW_H = S.vh0; S.vh0 = 0; g.resize(); }
    },
    cineUpdate(g, dt) {
      const S = this.S, c = S.cine; if (!c || ZS.Story.busy()) return;
      // tweens (walking actors)
      c.tw.forEach((t) => {
        if (t.done) return; const a = t.a, dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy), st = t.sp * dt;
        if (d <= st) { a.x = t.x; a.y = t.y; a.moving = false; t.done = true; return; }
        a.x += dx / d * st; a.y += dy / d * st; a.angle = Math.atan2(dy, dx); a.moving = true; a.anim += dt * 9;
      });
      c.tw = c.tw.filter((t) => !t.done || (t.keep = false));
      let guard = 0;
      while (c.i < c.acts.length && guard++ < 50) {
        const a = c.acts[c.i];
        if (a.k === 'wait') { a.w = a.w === undefined ? a.t : a.w; a.w -= dt; if (a.w > 0) return; }
        else if (a.k === 'move') {
          if (!a.tw) { a.tw = { a: typeof a.a === 'function' ? a.a() : a.a, x: a.x, y: a.y, sp: a.sp || 60, done: false }; c.tw.push(a.tw); }
          if (!a.bg && !a.tw.done) return;
        }
        else if (a.k === 'say') { if (!a.st) { a.st = 1; ZS.Story.say(a.lines, () => { a.st = 2; }); return; } if (a.st === 1) return; }
        else if (a.k === 'fade') { if (!a.st) { a.st = 1; ZS.Story.fade(() => { a.fn && a.fn(); g.cam.fx = g.player.x - g.vw / 2; g.cam.fy = g.player.y - g.vh / 2; }, () => { a.st = 2; }); return; } if (a.st === 1) return; }
        else if (a.k === 'do') { a.fn(); }
        c.i++;
      }
      if (c.i >= c.acts.length && !c.tw.some((t) => !t.done)) { S.cine = null; S.actors.length = 0; this.zoom(g, false); this.bars(false); g.zombies.forEach((z) => { z.script = false; }); this.next(g); }
    },
    addSolid(x, y, w, h) { // an obstacle people and zombies cannot walk through (cleared when the map is rebuilt)
      const CELL = World.cell || 64, ob = { x, y, w, h };
      for (let cy = Math.max(0, Math.floor(y / CELL)); cy <= Math.min(World.rows - 1, Math.floor((y + h) / CELL)); cy++) for (let cx = Math.max(0, Math.floor(x / CELL)); cx <= Math.min(World.cols - 1, Math.floor((x + w) / CELL)); cx++) World.grid[cx + cy * World.cols].push(ob);
    },
    // ---- companions ----
    setAllies(g, kinds) { const S = this.S; S.allyKinds = kinds.slice(); S.allies = (S.allies || []).filter((a) => kinds.indexOf(a.kind) >= 0); this.syncAllies(g); },
    syncAllies(g) {
      const S = this.S, p = g.player; if (!S || !S.allyKinds) return; S.allies = S.allies || [];
      S.allyKinds.forEach((k, i) => { if (S.allies.some((a) => a.kind === k)) return; const q = this.spot(p.x + 30 + i * 18, p.y + 26); S.allies.push({ kind: k, x: q.x, y: q.y, angle: 0, cd: 0.5 + i * 0.2, anim: 0, moving: false, radius: 6, slot: 2.4 + i * 1.9 }); });
    },
    killAlly(g, kind, lines) {
      const S = this.S, a = (S.allies || []).find((q) => q.kind === kind); if (!a) return;
      S.allies = S.allies.filter((q) => q !== a); S.allyKinds = (S.allyKinds || []).filter((k) => k !== kind);
      g.fx.goreBurst(a.x, a.y, a.angle, false, 'blood'); ZS.Audio.play('zdie'); g.addShake && g.addShake(5);
      ZS.Input.reset(); ZS.Story.say(lines, () => {});
    },
    allyUpdate(g, dt) {
      const S = this.S; if (!S || !S.allies || !S.allies.length || S.cine || this.talking()) return;
      const p = g.player;
      S.allies.forEach((a) => {
        const D = ALLY[a.kind]; a.cd -= dt;
        let best = null, bd = D.range;
        g.zombies.forEach((z) => { if (z.dead || z.script) return; const d = Math.hypot(z.x - a.x, z.y - a.y); if (d < bd && World.lineClear(a.x, a.y, z.x, z.y)) { bd = d; best = z; } });
        const tx = p.x + Math.cos(a.slot) * 40, ty = p.y + Math.sin(a.slot) * 40, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
        a.moving = false;
        if (d > 520) { const q = this.spot(p.x, p.y); a.x = q.x; a.y = q.y; }
        else if (d > 22) { const sp = Math.min(D.sp * (d > 90 ? 1.5 : 1), d * 4) * dt; a.x += dx / d * sp; a.y += dy / d * sp; a.moving = true; a.anim += dt * 8; a.angle = Math.atan2(dy, dx); World.collide(a); }
        if (best) {
          a.angle = Math.atan2(best.y - a.y, best.x - a.x);
          if (a.cd <= 0) {
            a.cd = D.iv + Math.random() * 0.1; const an = a.angle + U.rand(-0.05, 0.05), sp = 430;
            g.bullets.push({ x: a.x + Math.cos(an) * 10, y: a.y + Math.sin(an) * 10, px: a.x, py: a.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, dmg: D.dmg, life: D.range / sp + 0.1, color: D.col, pierce: 0, explosive: null, hitSet: null });
            a.flash = 0.08; if ((this.sfxT = (this.sfxT || 0) - 1) <= 0) { this.sfxT = 2; ZS.Audio.play('smg'); }
          }
        }
        if (a.flash > 0) a.flash -= dt;
      });
    },
    drawAllies(ctx, cx, cy) {
      const S = this.S; if (!S || !S.allies || !S.allies.length) return; const sp = this.sprites();
      S.allies.forEach((a) => {
        const img = sp[a.kind][a.moving && Math.floor(a.anim) % 2 ? 1 : 0], x = Math.round(a.x - cx), y = Math.round(a.y - cy);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x - 6, y + 6, 12, 3);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a.angle); ctx.drawImage(img, -14, -14); if (a.flash > 0) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(15, -1, 4, 3); } ctx.restore();
        ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(ALLY[a.kind].name, x + 1, y - 13); ctx.fillStyle = '#9ae6a0'; ctx.fillText(ALLY[a.kind].name, x, y - 14);
      });
    },
    leaveBody(g, z) { const S = this.S; if (S) (S.bodies = S.bodies || []).push({ x: z.x, y: z.y, angle: z.angle, type: z.type }); },
    drawGround(ctx, cx, cy) { this.drawActors(ctx, cx, cy); },
    drawActors(ctx, cx, cy) {
      const S = this.S; if (!S) return;
      (S.props || []).forEach((q) => { ctx.save(); ctx.translate(Math.round(q.x - cx), Math.round(q.y - cy)); ctx.rotate(q.angle || 0); ctx.drawImage(q.img, -q.img.width / 2, -q.img.height / 2); ctx.restore();
        if (q.smoke) { const t = performance.now() / 1000; for (let i = 0; i < 5; i++) { const k = (t * 0.45 + i / 5) % 1; ctx.fillStyle = 'rgba(40,40,40,' + (0.5 * (1 - k)).toFixed(2) + ')'; const r = 3 + k * 9; ctx.beginPath(); ctx.arc(Math.round(q.x - cx + 8 + Math.sin(t + i) * 4), Math.round(q.y - cy - 10 - k * 40), r, 0, 7); ctx.fill(); } } });
      (S.items || []).forEach((it) => { const t = performance.now() / 1000; ctx.drawImage(it.img, Math.round(it.x - cx - 4), Math.round(it.y - cy - 4)); if (Math.sin(t * 4 + it.x) > 0.85) { ctx.fillStyle = '#fff6b0'; ctx.fillRect(Math.round(it.x - cx + 1), Math.round(it.y - cy - 3), 1, 1); } });
      (S.bodies || []).forEach((b) => { const img = ZS.S && ZS.S.corpse && ZS.S.corpse[b.type]; if (!img) return; ctx.save(); ctx.translate(Math.round(b.x - cx), Math.round(b.y - cy)); ctx.rotate(b.angle); ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore(); });
      if (!S.cine) this.drawAllies(ctx, cx, cy);
      if (!S.actors || !S.actors.length) return; const sp = this.sprites();
      S.actors.forEach((a) => {
        const f = a.frame === 2 ? 2 : (a.moving ? 1 + (Math.floor(a.anim) % 2 ? 0 : 0) : 0);
        const img = sp[a.kind][a.frame === 2 ? 2 : (a.moving && Math.floor(a.anim) % 2 ? 1 : 0)];
        ctx.save(); ctx.translate(Math.round(a.x - cx), Math.round(a.y - cy)); if (a.frame !== 2) ctx.rotate(a.angle); ctx.drawImage(img, -14, -14); ctx.restore();
      });
    },

    // ---- drawing: objective marker + pointer ----
    draw(ctx, cx, cy, g) {
      const S = this.S; if (S && S.bag && g.player) { if (!this.bagImg) this.bagImg = window.StoryCast.bag(); ctx.drawImage(this.bagImg, Math.round(g.player.x - cx) - 5, Math.round(g.player.y - cy) - 5, 10, 10); }
      if (!S || !S.target || S.done) return;
      const t = performance.now() / 1000, x = Math.round(S.target.x - cx), y = Math.round(S.target.y - cy);
      ctx.save(); ctx.strokeStyle = '#f1c40f'; ctx.fillStyle = 'rgba(241,196,15,0.18)'; ctx.lineWidth = 2;
      const r = 14 + Math.sin(t * 4) * 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1c40f'; ctx.fillRect(x - 1, y - 30 - Math.round(Math.sin(t * 5) * 2), 3, 12); ctx.fillRect(x - 3, y - 20 - Math.round(Math.sin(t * 5) * 2), 7, 3);
      // arrow near the player when the goal is off screen
      const p = g.player, dx = S.target.x - p.x, dy = S.target.y - p.y, d = Math.hypot(dx, dy);
      if (d > 90 && (x < 0 || y < 0 || x > g.vw || y > g.vh || d > 220)) {
        const a = Math.atan2(dy, dx), ax = Math.round(p.x - cx + Math.cos(a) * 34), ay = Math.round(p.y - cy + Math.sin(a) * 34);
        ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = '#f1c40f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    },
  };

  // ---------------------------------------------------------------- the two scripted scenes
  const shoot = (g, at) => {
    const p = g.player; p.angle = Math.atan2(at.y - p.y, at.x - p.x); p.muzzleT = 0.09; ZS.Audio.play('pistol'); g.addShake && g.addShake(3);
    g.fx.burst(p.x + Math.cos(p.angle) * 12, p.y + Math.sin(p.angle) * 12, 5, '#ffd870');
  };
  const dropZombie = (g, z) => { g.fx.corpse(z); g.fx.goreBurst(z.x, z.y, z.angle, false, 'blood'); ZS.Audio.play('zdie'); const i = g.zombies.indexOf(z); if (i >= 0) g.zombies.splice(i, 1); };
  const mkZ = (g, x, y, ang) => { const z = new ZS.Zombie('walker', x, y, 1, g.mods); z.script = true; z.angle = ang; g.zombies.push(z); return z; };
  const MK = (t, e) => ({ who: 'mark', expr: e || 'neutral', text: t });
  const WF = (t, e) => ({ who: 'wife', expr: e || 'neutral', text: t });
  const NR = (t) => ({ who: 'narr', text: t });

  // Mark steps out of his front door and meets Mr. Hale from next door.
  SM.CINES.exit = (g, S, G) => {
    const p = g.player, inside = G.pt(18), door = G.pt(0), closet = G.pt(Math.min(G.depth - 14, 30), -14), out = G.pt(-26), far = G.pt(-130, 8), near = G.pt(-62, 4), lunge = G.pt(-40, 2), R = {};
    const hale = () => R.z;
    return [
      { k: 'fade', fn: () => { p.x = inside.x; p.y = inside.y; p.angle = G.ang(inside, door); p.moving = false; p.reserve.pistol = Math.max(p.reserve.pistol, 36); g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; R.z = mkZ(g, far.x, far.y, G.ang(far, out)); } },
      { k: 'wait', t: 0.7 },
      { k: 'move', a: p, x: closet.x, y: closet.y, sp: 55 },
      { k: 'say', lines: [
        NR('The hall closet. A steel lockbox on the shelf, and his late father\'s old army footlocker underneath.'),
        MK('I bought this pistol after the break-ins last winter. I prayed I would never have to take it out of the box.'),
        MK('And Dad\'s footlocker. He made me promise to keep it. "Just in case," he said. I thought he was being paranoid.'),
        NR('Mark takes the pistol and three of his father\'s old grenades.'),
        MK('Sorry, Dad. I think I need these.'),
      ] },
      { k: 'do', fn: () => { p.items.grenade = 3; p.reserve.pistol = Math.max(p.reserve.pistol, 36); p.mag.pistol = p.magSize('pistol'); } },
      { k: 'move', a: p, x: door.x, y: door.y, sp: 55 },
      { k: 'move', a: p, x: out.x, y: out.y, sp: 55 },
      { k: 'wait', t: 0.4 },
      { k: 'do', fn: () => { p.angle = G.ang(p, R.z); } },
      { k: 'say', lines: [NR('Someone is stumbling down the middle of the street. It is Mr. Hale from next door.'), MK('Mr. Hale? Are you alright?')] },
      { k: 'move', a: hale, x: near.x, y: near.y, sp: 26 },
      { k: 'do', fn: () => { ZS.Audio.play('groan'); p.angle = G.ang(p, R.z); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* A low, wet groan *' }, MK('Mr. Hale... your neck. Oh my god, what happened to you?', 'shock')] },
      { k: 'move', a: hale, x: lunge.x, y: lunge.y, sp: 150, bg: true },
      { k: 'wait', t: 0.2 },
      { k: 'do', fn: () => { shoot(g, R.z); } },
      { k: 'wait', t: 0.2 },
      { k: 'do', fn: () => { shoot(g, R.z); dropZombie(g, R.z); R.z = null; S.cine.tw.forEach((t) => { t.done = true; }); } },
      { k: 'wait', t: 0.9 },
      { k: 'say', lines: [MK('He was going to bite me.', 'shock'), MK('I just shot Mr. Hale. What is happening to this street?', 'shock')] },
    ];
  };

  // Mark runs back to the house and finds his wife.
  SM.CINES.back = (g, S, G) => {
    const p = g.player, outside = G.pt(-60), door = G.pt(0), mid = G.pt(12), wk = Math.min(G.depth - 16, 30), wpos = G.pt(wk, 6), zpos = G.pt(wk + 10, -8), beside = G.pt(wk - 14, 6), R = {};
    return [
      { k: 'fade', fn: () => { p.x = outside.x; p.y = outside.y; p.angle = G.ang(outside, door); p.moving = false; p.hp = p.maxHp; R.w = SM.actor('wife', wpos.x, wpos.y, G.ang(wpos, door)); R.z = mkZ(g, zpos.x, zpos.y, G.ang(zpos, wpos)); } },
      { k: 'wait', t: 0.5 },
      { k: 'move', a: p, x: door.x, y: door.y, sp: 95 },
      { k: 'say', lines: [MK('The door... it is broken down.', 'shock')] },
      { k: 'move', a: p, x: mid.x, y: mid.y, sp: 70 },
      { k: 'do', fn: () => { p.angle = G.ang(p, R.z); R.z.angle = G.ang(R.z, R.w); ZS.Audio.play('groan'); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* Something is hunched over his wife *' }, MK('Get away from her! GET AWAY FROM HER!', 'angry')] },
      { k: 'wait', t: 0.25 },
      { k: 'do', fn: () => { shoot(g, R.z); } },
      { k: 'wait', t: 0.22 },
      { k: 'do', fn: () => { shoot(g, R.z); dropZombie(g, R.z); R.z = null; } },
      { k: 'wait', t: 0.7 },
      { k: 'move', a: p, x: beside.x, y: beside.y, sp: 90 },
      { k: 'do', fn: () => { R.w.angle = G.ang(wpos, p); p.angle = G.ang(p, wpos); } },
      { k: 'say', lines: [
        WF('Mark... you came back.', 'scared'),
        MK('I am here. I am here. Let me see.', 'shock'),
        WF('It bit me. I am so sorry.', 'grief'),
        WF('Jake ran out the back. I told him not to stop. Find him, Mark.', 'grief'),
        WF('Promise me.', 'grief'),
        MK('I promise. I promise. Stay with me, please.', 'grief'),
        WF('I love you both...', 'smile'),
      ] },
      { k: 'wait', t: 0.8 },
      { k: 'do', fn: () => { R.w.frame = 2; g.fx.pool(wpos.x, wpos.y, 12); g.fx.splat(wpos.x, wpos.y, 4, null); } },
      { k: 'wait', t: 1.6 },
      { k: 'say', lines: [
        NR('She closes her eyes. She does not open them again.'),
        MK('No... no, no, no. Please. Please wake up.', 'grief'),
        MK('I am so sorry. I should never have left you.', 'grief'),
        MK('The back door is open. Small footprints in the blood, heading into the street.', 'grief'),
        MK('Jake ran. He is eight years old and he ran out into that. There is no way he made it. There is no way.', 'grief'),
        MK('Whoever did this... I will find every one of them.', 'angry'),
      ] },
      { k: 'fade', fn: () => { p.x = outside.x; p.y = outside.y; p.angle = G.ang(door, outside); p.moving = false; R.w.frame = 2; } },
    ];
  };

  // A boss marches into view, stops in front of Mark and announces himself.
  const bossIntro = (type, ring, sfxLine, markLine, speed, escort) => (g, S, G) => {
    const p = g.player, R = {};
    return [
      { k: 'do', fn: () => {
        const dir = p.x + g.vw / 2 + 60 < World.w - 20 ? 1 : -1, sx = p.x + dir * (g.vw / 2 + 40), at = SM.spot(sx, p.y), stop = { x: p.x + dir * 80, y: p.y };
        R.stop = SM.spot(stop.x, stop.y);
        const z = new ZS.Zombie(type, at.x, at.y, S.ch.level, g.mods); z.script = true; z.keepBody = true; z.angle = Math.atan2(p.y - at.y, p.x - at.x); g.zombies.push(z); R.z = z;
        p.angle = Math.atan2(at.y - p.y, at.x - p.x);
        R.es = (escort || []).map((t, k) => { // the smaller troopers walk in beside him
          const side = k ? 1 : -1, a2 = SM.spot(at.x - dir * 14, at.y + side * 30), z2 = new ZS.Zombie(t, a2.x, a2.y, S.ch.level, g.mods);
          z2.script = true; z2.angle = z.angle; g.zombies.push(z2); return { z: z2, stop: SM.spot(stop.x - dir * 18, stop.y + side * 34) };
        });
      } },
      { k: 'wait', t: 1.0 },
      { k: 'do', fn: () => { ZS.Audio.play('groan'); } },
      { k: 'do', fn: () => { R.es.forEach((e) => { S.cine.tw.push({ a: e.z, x: e.stop.x, y: e.stop.y, sp: speed, done: false }); }); } },
      { k: 'move', a: () => R.z, get x() { return R.stop.x; }, get y() { return R.stop.y; }, sp: speed },
      { k: 'do', fn: () => { ZS.Audio.play('bossRoar'); g.addShake && g.addShake(6); g.fx.dust(R.z.x, R.z.y, 10); g.fx.ring && g.fx.ring(R.z.x, R.z.y, 30, ring); if (type === 'cinder') g.fx.burst(R.z.x + 12, R.z.y, 10, '#ff9a2a'); } },
      { k: 'wait', t: 0.9 },
      { k: 'say', lines: [{ who: 'sfx', text: sfxLine }, typeof markLine === 'object' ? markLine : MK(markLine, 'shock')] },
    ];
  };
  // The riot police officer marches into view and slams his shield down.
  SM.CINES.bossIntro = bossIntro('riot', '#7ab8e0', '* The officer slams his shield into the road. *', 'Stay back! I do not want to hurt you!', 38);
  // Cinder, the last trooper of Burn Team 3, steps out of the flames.
  SM.CINES.cinderIntro = bossIntro('cinder', '#ff7a18', '* A trooper in scorched fatigues steps out of the fire, two smaller troopers in the same gear at his sides. Fuel drips from their tanks. Behind the gas masks, orange eyes light up. *', 'Burn Team 3. Hey! Stand down, soldier! Stand down!', 34, ['burner', 'burner']);

  // Part 2, Chapter 1: the horde hammers on the west gate, the barricade splinters and the farm is overrun. The farm turns into its damaged, burning version at the moment the gate bursts.
  SM.CINES.breach = (g, S, G) => {
    const p = g.player, gate = { x: 380, y: 607 }, watch = SM.spot(505, 606), R = { zs: [] };
    const pound = (n, amp) => [{ k: 'do', fn: () => { ZS.Audio.play('hit'); g.addShake && g.addShake(amp); R.zs.forEach((z) => { z.x = z.px - 5 - Math.random() * 3; g.fx.dust(gate.x - 8, gate.y + (Math.random() - 0.5) * 50, 3); }); g.fx.burst && g.fx.burst(gate.x - 4, gate.y + (Math.random() - 0.5) * 40, 4, '#8a6a44'); } }, { k: 'wait', t: 0.55 - n * 0.05 }, { k: 'do', fn: () => { R.zs.forEach((z) => { z.x = z.px; }); } }, { k: 'wait', t: 0.25 }];
    return [
      { k: 'fade', fn: () => {
        g.zombies.length = 0; p.x = watch.x; p.y = watch.y; p.angle = Math.PI; p.moving = false;
        for (let i = 0; i < 9; i++) { const at = SM.spot(338 + (i % 3) * 14, 566 + i * 11), z = new ZS.Zombie(g.pickType(S.ch.level), at.x, at.y, S.ch.level, g.mods); z.script = true; z.keepBody = true; z.angle = 0; z.px = at.x; g.zombies.push(z); R.zs.push(z); }
      } },
      { k: 'wait', t: 0.9 },
      { k: 'say', lines: [{ who: 'sfx', text: '* Beyond the gate the dead crowd together, pressing against the barricade. The bell rings and rings. *' }] },
      ...pound(0, 2), ...pound(1, 2.5), ...pound(2, 3), ...pound(3, 3.5),
      { k: 'say', lines: [JT('Hold... please hold...', 'scared')] },
      ...pound(4, 4), ...pound(5, 5),
      { k: 'do', fn: () => { // the gate gives way: swap to the damaged farm, burst of splinters, the dead pour in
        ZS.Audio.play('bossRoar'); g.addShake && g.addShake(6);
        World.use('farm5b'); g.mapId = 'farm5b'; if (S.farmTruck) SM.addSolid(S.farmTruck.x - 27, S.farmTruck.y - 13, 54, 26);
        for (let i = 0; i < 5; i++) g.fx.burst && g.fx.burst(gate.x + (Math.random() - 0.5) * 14, gate.y + (Math.random() - 0.5) * 70, 8, '#a0804e');
        g.fx.dust(gate.x, gate.y, 14);
        R.zs.forEach((z) => { z.x = z.px; });
      } },
      { k: 'do', fn: () => { R.zs.forEach((z, i) => { const t = SM.spot(gate.x + 70 + (i % 3) * 20, 580 + i * 8); S.cine.tw.push({ a: z, x: t.x, y: t.y, sp: 55, done: false }); }); } },
      { k: 'wait', t: 1.6 },
      { k: 'say', lines: [{ who: 'sfx', text: '* The west gate bursts apart. Fires catch in the hay and the dry fields as the horde floods the yard. *' }, JT('They are in! They are in the yard!', 'shock')] },
    ];
  };

  // Part 2, Chapter 1: Mr. Hargrove, the farmer next door, walks out of the corn.
  SM.CINES.harvesterIntro = bossIntro('harvester', '#e8c860', '* The Harvester stops a few paces away and lifts his scythe. A cloud of dust and chaff drifts across the yard. *', JT('Mr. Hargrove, please! It is me, Jake! Stop!', 'scared'), 30);

  // Part 2, Chapter 1: Jake opens Grandpa's gun case and takes out the shotgun (kept short).
  SM.CINES.shotgunCase = (g, S, G) => {
    const p = g.player, cs = S.gunCase, at = SM.spot(cs.x + 14, cs.y - 12);
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; } },
      { k: 'move', a: p, x: at.x, y: at.y, sp: 55 },
      { k: 'do', fn: () => { p.angle = Math.atan2(cs.y - p.y, cs.x - p.x); p.moving = false; } },
      { k: 'wait', t: 0.35 },
      { k: 'do', fn: () => { ZS.Audio.play('clang'); } },
      { k: 'wait', t: 0.25 },
      { k: 'do', fn: () => { ZS.Audio.play('clang'); cs.img = window.StoryCast.gunCase(1); } },
      { k: 'wait', t: 0.6 },
      { k: 'do', fn: () => { ZS.Audio.play('reloadDone'); cs.img = window.StoryCast.gunCase(2); } },
      { k: 'wait', t: 0.4 },
      { k: 'say', lines: [JT('Grandpa said it was for emergencies. I guess this counts.', 'grief')] },
    ];
  };


  // ---- Part 2, Chapter 2 cutscenes: Jake's truck, the clue, and the long drive north ----
  const mkTruck = (x, y) => ({ x, y, angle: 0, img: window.StoryCast.farmTruck(), key: 'truck' });
  // drive the truck (with Jake hidden inside it) to a point: both tween together, with dust, and the scene only moves on once both have arrived
  const ride = (g, tr, p, to, sp) => {
    const n = Math.max(0, Math.floor(Math.hypot(to.x - tr.x, to.y - tr.y) / sp / 0.33) - 1), o = [{ k: 'move', a: p, x: to.x, y: to.y, sp, bg: true }, { k: 'move', a: tr, x: to.x, y: to.y, sp, bg: true }];
    for (let i = 0; i < n; i++) o.push({ k: 'do', fn: () => { g.fx.dust(tr.x - 16, tr.y, 4); if (i % 4 === 0) ZS.Audio.play('groan'); } }, { k: 'wait', t: 0.33 });
    o.push({ k: 'move', a: tr, x: to.x, y: to.y, sp }, { k: 'move', a: p, x: to.x, y: to.y, sp });
    return o;
  };

  // Jake rolls into the overgrown city in Grandpa's truck and gets out where the road ends.
  SM.CINES.cityArrive = (g, S, G) => {
    const p = g.player, tr = mkTruck(40, 600), stop = { x: 640, y: 602 };
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; S.hidePlayer = true; S.props.push(tr); p.x = tr.x; p.y = tr.y; p.moving = false; g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; ZS.Audio.play('groan'); } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'narr', text: 'North of Ashbury the highway runs out. Grandpa\'s old pickup rattles up the cracked road into a city the forest has swallowed whole.' }] },
      ...ride(g, tr, p, stop, 70),
      { k: 'wait', t: 0.6 },
      { k: 'do', fn: () => { ZS.Audio.play('clang'); S.hidePlayer = false; p.x = tr.x - 4; p.y = tr.y + 24; p.angle = 0; p.moving = false; SM.addSolid(tr.x - 27, tr.y - 13, 54, 26); } },
      { k: 'move', a: p, x: stop.x + 40, y: stop.y + 30, sp: 50 },
      { k: 'say', lines: [JT('The road ends here. Vines have eaten it.', 'neutral'), JT('From here it is on foot. Quietly.', 'neutral')] },
    ];
  };

  // The dead driver of an army convoy: Jake finds the clue to where his father is.
  SM.CINES.clueFind = (g, S, G) => {
    const p = g.player, T = S.convoy || SM.spot(300, 900), body = { x: T.x + 46, y: T.y + 38 };
    const dead = SM.actor('soldier', body.x, body.y, 0.3); dead.frame = 2;
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; } },
      { k: 'wait', t: 0.4 },
      { k: 'move', a: p, x: body.x - 22, y: body.y - 6, sp: 50 },
      { k: 'say', lines: [{ who: 'narr', text: 'An army transport lies wrecked in the weeds, wrapped in ivy. A soldier sits slumped against the wheel. A clipboard is wedged under his arm.' }, JT('Military. The same trucks that took Dad.', 'shock')] },
      { k: 'move', a: p, x: body.x - 10, y: body.y - 2, sp: 30 },
      { k: 'do', fn: () => { ZS.Audio.play('pickup'); } },
      { k: 'wait', t: 0.6 },
      { k: 'say', lines: [{ who: 'sfx', text: '* The soldier\'s radio crackles in the dead man\'s belt. *' }, { who: 'unk', text: '...Convoy Nine... Black Ridge intake... one civilian aboard... do not stop... do not engage...' }, JT('Black Ridge.', 'shock')] },
      { k: 'move', a: p, x: body.x - 40, y: body.y - 26, sp: 50 },
      { k: 'wait', t: 0.4 },
    ];
  };

  // Every nest wakes up. Jake (back at the parked truck) jumps in and drives out of the city.
  SM.CINES.leaveCity = (g, S, G) => {
    const p = g.player, find = () => (S.props || []).find((q) => q.key === 'truck'), out = { x: 1560, y: 606 };
    let tr = find(); if (!tr) { tr = mkTruck(640, 602); S.props.push(tr); SM.addSolid(tr.x - 27, tr.y - 13, 54, 26); }
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The whole city is roaring behind him. Every nest has woken. *' }] },
      { k: 'move', a: p, x: tr.x - 8, y: tr.y + 22, sp: 90 },
      { k: 'do', fn: () => { S.hidePlayer = true; p.x = tr.x; p.y = tr.y; ZS.Audio.play('clang'); } },
      { k: 'wait', t: 0.6 },
      { k: 'do', fn: () => { ZS.Audio.play('bossRoar'); g.addShake && g.addShake(4); g.fx.dust(tr.x - 20, tr.y, 10); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The engine catches on the second try. *' }, JT('Go, go, go!', 'scared')] },
      ...ride(g, tr, p, out, 100),
    ];
  };

  // The truck dies on the road up to Black Ridge. Jake finishes the trip on foot.
  SM.CINES.ridgeArrive = (g, S, G) => {
    const p = g.player, tr = mkTruck(10, 1000), stop = { x: 190, y: 1000 };
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; S.hidePlayer = true; S.props.push(tr); p.x = tr.x; p.y = tr.y; p.moving = false; g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; ZS.Audio.play('groan'); } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'narr', text: 'Three days of snow and switchbacks. Jake nurses the old pickup up the last frozen road toward a wall of black concrete.' }] },
      ...ride(g, tr, p, stop, 60),
      { k: 'do', fn: () => { tr.smoke = true; ZS.Audio.play('clang'); g.addShake && g.addShake(3); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The engine coughs, clanks, and shudders. Steam pours from under the bonnet. *' }, JT('No. No, no, no. Not now!', 'scared')] },
      { k: 'wait', t: 0.5 },
      { k: 'do', fn: () => { ZS.Audio.play('groan'); } },
      { k: 'wait', t: 0.8 },
      { k: 'do', fn: () => { ZS.Audio.play('clang'); g.addShake && g.addShake(2); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The pickup gives one last wheeze and dies for good. *' }, JT('Thanks for getting me this far, Grandpa.', 'grief'), JT('Fine. On foot from here.', 'neutral')] },
      { k: 'do', fn: () => { S.hidePlayer = false; p.x = tr.x - 4; p.y = tr.y + 24; p.angle = 0; p.moving = false; SM.addSolid(tr.x - 27, tr.y - 13, 54, 26); } },
      { k: 'move', a: p, x: 240, y: 1012, sp: 55 },
    ];
  };

  // ---- Part 2, Chapter 3 (Dead Sector) ----
  // Jake and Mark walk across the wasteland to the Sector Zero gate.
  SM.CINES.zeroArrive = (g, S, G) => {
    const p = g.player, mk = SM.actor('mark', p.x - 26, p.y + 18, 0);
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.angle = 0; } },
      { k: 'say', lines: [{ who: 'narr', text: 'The road ends at a wasteland. Ash drifts across a crater a mile wide, and at its centre, a ring of broken concrete. Sector Zero.' }] },
      { k: 'move', a: p, x: 330, y: 640, sp: 40, bg: true },
      { k: 'move', a: mk, x: 305, y: 660, sp: 40 },
      { k: 'say', lines: [
        { who: 'mark', expr: 'neutral', text: 'It is quieter than I expected.' },
        JT('Dad... are you okay? You keep rubbing your arm.', 'neutral'),
        { who: 'mark', expr: 'smile', text: 'Old needle marks. They itch in the cold. I am fine, son.' },
      ] },
      { k: 'move', a: p, x: 400, y: 640, sp: 40, bg: true },
      { k: 'move', a: mk, x: 375, y: 660, sp: 40 },
      { k: 'wait', t: 0.4 },
    ];
  };

  // The Director appears on the catwalk, tells the truth and releases Patient Zero.
  SM.CINES.directorRelease = (g, S, G) => {
    const p = g.player, a0 = (S.allies || []).find((q) => q.kind === 'mark') || { x: p.x - 24, y: p.y + 14 };
    const mk = SM.actor('mark', a0.x, a0.y, 0), dir = SM.actor('soldier', 950, 466, Math.PI / 2);
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; ZS.Audio.play('groan'); } },
      { k: 'move', a: p, x: 950, y: 568, sp: 60, bg: true },
      { k: 'move', a: mk, x: 912, y: 576, sp: 60 },
      { k: 'say', lines: [
        { who: 'director', text: 'Subject Mark. I wondered whether you would crawl back to me.' },
        { who: 'mark', expr: 'angry', text: 'Halden.' },
        { who: 'director', text: 'You wanted the truth, so here it is. Test 14 was ours. The outbreak was never an accident. The man in that tank was my first volunteer, and he did not die.' },
        JT('You let the whole world burn!', 'angry'),
        { who: 'director', text: 'Command buried the files and called it nature. As long as Zero lives, we own the only cure. And you, Mark... you are the only man alive whose blood did not reject our strain.' },
        { who: 'mark', expr: 'shock', text: 'What did you put in me?' },
        { who: 'director', text: 'The future. But Command has ordered this site purged, and I have no use for witnesses.' },
        { who: 'director', text: 'Release Subject Zero. Let him clean up the evidence.' },
      ] },
      { k: 'do', fn: () => { ZS.Audio.play('bossRoar'); g.addShake && g.addShake(10); g.fx.ring && g.fx.ring(950, 630, 40, '#9aff6a'); g.fx.burst && g.fx.burst(950, 630, 24, '#9aff6a'); g.fx.dust(950, 630, 14); } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'sfx', text: '* The glass tank explodes outward. Alarms scream across the complex. Every cell door on every level slams open. *' }, { who: 'director', text: 'No... wait! Not me! I gave the order, I...' }] },
      { k: 'do', fn: () => { ZS.Audio.play('bossRoar'); g.addShake && g.addShake(12); } },
      { k: 'move', a: dir, x: 950, y: 380, sp: 70 },
      { k: 'say', lines: [{ who: 'sfx', text: '* Something huge drags the Director off the catwalk. His scream stops. *' }, { who: 'mark', expr: 'angry', text: 'Jake! Here they come!' }] },
      { k: 'do', fn: () => { const al = (S.allies || []).find((q) => q.kind === 'mark'); if (al) { al.x = mk.x; al.y = mk.y; al.cd = 0.6; } } },
    ];
  };
  SM.CINES.zeroIntro = bossIntro('patientzero', '#9aff6a', '* The tank is empty. A pale, wasted figure unfolds itself from the wreckage, tubes trailing from its arms. It looks at Jake, then at Mark, and smiles. *', { who: 'mark', expr: 'shock', text: 'That is Zero. Do not let it touch you, Jake.' }, 30, []);

  // Patient Zero's death: he drops to his knees, green light tears out of him, and he comes apart in a column of light.
  SM.CINES.zeroDeath = (g, S, G) => {
    const p = g.player, z = S.boss || { x: p.x + 70, y: p.y }, zx = z.x, zy = z.y, SC = window.StoryCast;
    const gl = { x: zx, y: zy, angle: 0, img: SC.glow(24, 'rgba(154,255,106,0.7)'), key: 'zglow' };
    const pulse = (i) => ({ k: 'do', fn: () => { const r = 24 + i * 14; gl.img = SC.glow(r, 'rgba(154,255,106,' + Math.min(0.95, 0.5 + i * 0.1) + ')'); g.fx.ring && g.fx.ring(zx, zy, 16 + i * 6, '#9aff6a'); g.fx.burst && g.fx.burst(zx, zy, 6 + i * 3, '#9aff6a'); g.addShake && g.addShake(2 + i * 1.5); ZS.Audio.play('groan'); } });
    const acts = [
      { k: 'do', fn: () => { g.zombies.length = 0; g.bullets.length = 0; g.spits.length = 0; p.angle = Math.atan2(zy - p.y, zx - p.x); S.props.push(gl); ZS.Audio.play('bossRoar'); } },
      { k: 'wait', t: 0.6 },
      { k: 'say', lines: [{ who: 'sfx', text: '* Patient Zero drops to his knees. Green light spills out of every crack in his skin. *' }] },
    ];
    for (let i = 0; i < 7; i++) acts.push(pulse(i), { k: 'wait', t: Math.max(0.12, 0.5 - i * 0.07) });
    acts.push(
      { k: 'do', fn: () => {
        gl.img = SC.glow(130, 'rgba(230,255,220,1)'); ZS.Audio.play('bossRoar'); g.addShake && g.addShake(18);
        [20, 38, 60, 90, 130].forEach((r, i) => g.fx.ring && g.fx.ring(zx, zy, r, i % 2 ? '#ffffff' : '#9aff6a')); g.fx.burst && g.fx.burst(zx, zy, 60, '#cfffb0'); g.fx.dust(zx, zy, 24);
        S.bodies = (S.bodies || []).filter((b) => b.type !== 'patientzero');
        S.props.splice(S.props.indexOf(gl), 0, { x: zx, y: zy, angle: 0, img: SC.scorch(40, 'rgba(30,60,30,0.6)'), key: 'zscorch' });
      } },
      { k: 'wait', t: 0.35 },
      { k: 'do', fn: () => { gl.img = SC.glow(70, 'rgba(154,255,106,0.5)'); } },
      { k: 'wait', t: 0.35 },
      { k: 'do', fn: () => { gl.img = SC.glow(36, 'rgba(154,255,106,0.3)'); } },
      { k: 'wait', t: 0.35 },
      { k: 'do', fn: () => { S.props.splice(S.props.indexOf(gl), 1); g.fx.dust(zx, zy, 14); } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'sfx', text: '* He comes apart in a column of green light. The ash lifts off the ground and drifts away on the wind. Nothing is left of him but a scorch in the concrete. *' }, { who: 'mark', expr: 'neutral', text: 'It is over. It is finally over.' }] },
    );
    return acts;
  };

  // Patient Zero is down, but Mark has been infected with the stronger strain. Jake has to put him down.
  SM.CINES.markTurns = (g, S, G) => {
    const p = g.player, a0 = (S.allies || []).find((q) => q.kind === 'mark') || { x: p.x - 24, y: p.y + 14 };
    const mk = SM.actor('mark', a0.x, a0.y, 0), shake = (n) => { const o = []; for (let i = 0; i < n; i++) o.push({ k: 'do', fn: () => { mk.x += (i % 2 ? 2 : -2); g.addShake && g.addShake(2); } }, { k: 'wait', t: 0.07 }); return o; };
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; S.allies = []; S.allyKinds = []; mk.kind = 'markinf'; mk.kind = 'mark'; } },
      { k: 'wait', t: 0.5 },
      { k: 'say', lines: [{ who: 'sfx', text: '* Patient Zero hits the ground and does not rise. The pit goes quiet. Only the alarms and the wind. *' }] },
      { k: 'move', a: mk, x: p.x - 24, y: p.y + 6, sp: 25 },
      { k: 'say', lines: [JT('We did it, Dad. It is over.', 'smile'), { who: 'mark', expr: 'grief', text: 'Jake... look at my arm.' }] },
      { k: 'do', fn: () => { mk.kind = 'markinf'; ZS.Audio.play('groan'); } },
      { k: 'say', lines: [
        { who: 'narr', text: 'Black veins crawl up Mark\'s forearm, past the old needle marks and past the claw cut Zero left in the last second of the fight.' },
        JT('No. No, no. We can fix it. We can find a cure!', 'scared'),
        { who: 'mark', expr: 'grief', text: 'Halden was right about one thing. It was not the bite. They tested a stronger strain on me at the Ridge, for weeks. It has been waiting. The bite just woke it up.' },
        { who: 'mark', expr: 'grief', text: 'I can feel it, Jake. I have a minute. Maybe less.' },
        JT('Dad, please...', 'grief'),
        { who: 'mark', expr: 'neutral', text: 'There is one round left in this. I saved it for now. Take it.' },
        JT('I can not. I will not.', 'grief'),
        { who: 'mark', expr: 'grief', text: 'You carried me through the whole world. Carry me one more step. Do not let me be the thing that hurts you.' },
      ] },
      { k: 'do', fn: () => { ZS.Audio.play('groan'); } },
      ...shake(8),
      { k: 'say', lines: [{ who: 'sfx', text: '* Mark\'s breath turns into a rattle. His eyes flicker green. *' }, { who: 'mark', expr: 'angry', text: 'Now, Jake... Now! While I can still see you!' }] },
      { k: 'do', fn: () => { p.angle = Math.atan2(mk.y - p.y, mk.x - p.x); } },
      { k: 'wait', t: 1.2 },
      { k: 'do', fn: () => { ZS.Audio.play('pistol'); g.addShake && g.addShake(8); g.fx.burst && g.fx.burst(mk.x, mk.y, 8, '#ffffff'); } },
      { k: 'do', fn: () => {
        S.actors.splice(S.actors.indexOf(mk), 1); const SC = window.StoryCast, pool = { x: mk.x, y: mk.y + 2, angle: 0.4, img: SC.bloodPool(0), key: 'mpool' };
        S.props.push(pool, { x: mk.x, y: mk.y, angle: 0.3, img: SC.markBody(), key: 'markbody' }); ZS.Audio.play('hit'); g.addShake && g.addShake(4);
        [1, 2, 3].forEach((n, i) => setTimeout(() => { pool.img = SC.bloodPool(n); }, 700 + i * 900));
      } },
      { k: 'wait', t: 3.4 },
      { k: 'say', lines: [{ who: 'sfx', text: '* The shot echoes across the pit, and then there is only the wind. *' }, JT('Dad...', 'grief'), JT('I am sorry. I am so sorry.', 'grief')] },
    ];
  };

  // The end: Jake alone in the wasteland holding his father, and the world zooms out into nothing.
  SM.CINES.finale = (g, S, G) => {
    const p = g.player, site = { x: 260, y: 300 }, body = { x: site.x + 12, y: site.y + 6, angle: 0.25, img: window.StoryCast.markBody(), key: 'markbody' }, pool = { x: site.x + 14, y: site.y + 9, angle: 0.3, img: window.StoryCast.bloodPool(3), key: 'mpool' };
    const cv = g.canvas;
    return [
      { k: 'fade', fn: () => { g.zombies.length = 0; S.actors.length = 0; S.props = S.props.filter((q) => q.key !== 'markbody' && q.key !== 'mpool'); S.props.push(pool, body); p.x = site.x - 8; p.y = site.y; p.angle = 0; p.moving = false; g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; } },
      { k: 'wait', t: 1.5 },
      { k: 'say', lines: [
        { who: 'narr', text: 'The alarms died hours ago. The fires burned out. Out in the ash there is nothing left to fight.' },
        { who: 'narr', text: 'Jake sits in the wasteland with his father in his arms, and does not move.' },
      ] },
      { k: 'do', fn: () => { cv.style.transition = 'transform 16s cubic-bezier(.4,0,.9,1), opacity 4s ease-in 12s'; cv.style.transformOrigin = '50% 50%'; cv.style.transform = 'scale(0.03)'; cv.style.opacity = '0'; } },
      { k: 'wait', t: 17 },
    ];
  };

  // Part 2, Chapter 2: Warden Kessler, the facility commander, steps out in front of the cell block.
  SM.CINES.wardenIntro = bossIntro('warden', '#9ad0ff', '* A tall man in a black greatcoat and a peaked cap strides out of the command yard, two guards at his heels. His tags read KESSLER. His eyes burn cold blue. *', JT('That must be the warden. Look at him...', 'shock'), 30, ['guard', 'guard']);

  // Jake uses Kessler's keycard on Cell Block C and finds his father.
  SM.CINES.reunion = (g, S, G) => {
    const p = g.player, door = { x: 1030, y: 300 }, inn = { x: 1030, y: 244 };
    const mk = SM.actor('mark', 1030, 204, Math.PI / 2); mk.frame = 2; // slumped against the cell wall
    return [
      { k: 'move', a: p, x: door.x, y: door.y, sp: 70 },
      { k: 'do', fn: () => { ZS.Audio.play('pickup'); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The keycard light turns green. Heavy bolts slide back, one after another. *' }] },
      { k: 'move', a: p, x: inn.x, y: inn.y, sp: 46 },
      { k: 'wait', t: 0.6 },
      { k: 'say', lines: [
        JT('Dad?', 'shock'),
        { who: 'mark', expr: 'shock', text: 'Who is there? No... it cannot be.' },
        JT('It is me. It is Jake.', 'grief'),
      ] },
      { k: 'do', fn: () => { mk.frame = 0; mk.angle = Math.PI / 2; ZS.Audio.play('clear'); } },
      { k: 'move', a: mk, x: 1030, y: 228, sp: 30 },
      { k: 'say', lines: [
        { who: 'mark', expr: 'grief', text: 'You were eight years old. You were so small.' },
        JT('I found your pendant in Ashbury, Dad. I never stopped looking.', 'grief'),
        { who: 'mark', expr: 'smile', text: 'My boy. My brave boy.' },
        { who: 'narr', text: 'Mark pulls his son into his arms. For the first time in five years, neither of them is alone.' },
        { who: 'mark', expr: 'neutral', text: 'We cannot stay. Is there a gun for me?' },
        JT('Take the pistol. I have got the shotgun.'),
      ] },
      { k: 'fade', fn: () => { p.x = 1030; p.y = 322; p.angle = Math.PI / 2; p.moving = false; p.hp = p.maxHp; g.cam.fx = p.x - g.vw / 2; g.cam.fy = p.y - g.vh / 2; } },
    ];
  };

  // Part 2, Chapter 1 ending: Jake gathers Grandpa's knife, pack and shells, says goodbye, climbs into the old farm truck and drives out of the gate.
  SM.CINES.farewell = (g, S, G) => {
    const p = g.player, tr = S.farmTruck, porch = SM.spot(666, 508), grave = SM.spot(560, 488), way = SM.spot(700, 500), cab = SM.spot(tr.x - 8, tr.y + 22), out = { x: 1350, y: 607 };
    const items = [['knife', 652, 508, window.StoryCast.itemKnife()], ['pack', 668, 510, window.StoryCast.itemPack()], ['shells', 684, 508, window.StoryCast.itemShells()]];
    const pick = (key, line) => [
      { k: 'move', a: p, get x() { return items.find((i) => i[0] === key)[1]; }, get y() { return items.find((i) => i[0] === key)[2] + 8; }, sp: 40 },
      { k: 'wait', t: 0.25 },
      { k: 'do', fn: () => { ZS.Audio.play('pickup'); S.props = S.props.filter((q) => q.key !== key); } },
      { k: 'say', lines: [line] },
    ];
    const dust = []; for (let i = 0; i < 16; i++) dust.push({ k: 'do', fn: () => { g.fx.dust(tr.x - 14, tr.y, 4); if (i % 4 === 0) ZS.Audio.play('groan'); } }, { k: 'wait', t: 0.33 });
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; items.forEach(([key, x, y, img]) => S.props.push({ x, y, angle: key === 'knife' ? 0.4 : 0.1, img, key })); } },
      { k: 'wait', t: 0.5 },
      { k: 'move', a: p, x: porch.x, y: porch.y, sp: 55 },
      { k: 'say', lines: [{ who: 'narr', text: 'On the porch, where Grandpa always left them. His hunting knife, a pack, and the last box of shells.' }] },
      ...pick('knife', JT('His knife. Sharper than I remember.', 'neutral')),
      ...pick('pack', JT('Food, water, a map. Enough to get started.', 'neutral')),
      ...pick('shells', JT('And every shell I have left.', 'neutral')),
      { k: 'move', a: p, x: grave.x, y: grave.y, sp: 60 },
      { k: 'do', fn: () => { p.angle = -Math.PI / 2; p.moving = false; } },
      { k: 'wait', t: 0.9 },
      { k: 'say', lines: [JT('Bye, Grandpa. I will come back. I promise.', 'grief')] },
      { k: 'move', a: p, x: way.x, y: way.y, sp: 60 },
      { k: 'move', a: p, x: cab.x, y: cab.y, sp: 60 },
      { k: 'do', fn: () => { p.angle = -Math.PI / 2; p.moving = false; ZS.Audio.play('clang'); } },
      { k: 'wait', t: 0.4 },
      { k: 'do', fn: () => { S.hidePlayer = true; p.x = tr.x; p.y = tr.y; ZS.Audio.play('clang'); } },
      { k: 'wait', t: 0.8 },
      { k: 'do', fn: () => { ZS.Audio.play('groan'); } },
      { k: 'wait', t: 0.7 },
      { k: 'do', fn: () => { ZS.Audio.play('bossRoar'); g.fx.dust(tr.x - 20, tr.y, 10); } },
      { k: 'say', lines: [{ who: 'sfx', text: '* The old pickup coughs, shudders, and then roars into life. *' }, JT('Come on, Grandpa\'s truck. One more time.', 'smile')] },
      { k: 'do', fn: () => { [tr, p].forEach((a) => S.cine.tw.push({ a, x: out.x, y: out.y, sp: 80, done: false })); } },
      ...dust,
      { k: 'say', lines: [{ who: 'sfx', text: '* The tail lights shrink down the dirt road. Behind the truck, Sunset Farm burns quietly in the dusk. *' }, JT('Hold on, Dad. I am coming.', 'neutral')] },
      { k: 'fade', fn: () => { S.hidePlayer = false; } },
    ];
  };

  // Part 2, Chapter 1: Jake finds the pendant his father lost in Ashbury.
  SM.CINES.pendantFind = (g, S, G) => {
    const p = g.player;
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; const it = (S.items || []).find((q) => q.key === 'pendant'); if (it) p.angle = Math.atan2(it.y - p.y, it.x - p.x); } },
      { k: 'wait', t: 0.7 },
      { k: 'say', lines: [{ who: 'narr', text: 'Something small glints in the dust. A silver pendant, half buried under the ash.' }] },
      { k: 'do', fn: () => { S.items = (S.items || []).filter((q) => q.key !== 'pendant'); ZS.Audio.play('pickup'); } },
      { k: 'wait', t: 0.9 },
    ];
  };

  // Chapter 2 ending: Mark walks out of Ashbury.
  SM.CINES.leave = (g, S, G) => {
    const p = g.player, t1 = SM.spot(Math.min(p.x + 110, World.w - 260), World.h * 0.5), t2 = SM.spot(World.w - 60, World.h * 0.5);
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; } },
      { k: 'wait', t: 0.6 },
      { k: 'say', lines: [NR('The fire in the square is dying down. Ashbury is a graveyard now.'), MK('There is nothing left for me here.', 'grief')] },
      { k: 'move', a: p, x: t1.x, y: t1.y, sp: 60 },
      { k: 'do', fn: () => { p.angle = Math.PI; p.moving = false; } },
      { k: 'wait', t: 1.2 },
      { k: 'say', lines: [
        { who: 'sfx', text: '* The helicopter passes low over the burning rooftops. *' },
        MK('Jake... if you somehow got out of this, I am coming. I promise.', 'grief'),
        MK('And whoever is under that hospital is going to answer to me.', 'angry'),
        NR('Mark leaves Ashbury behind and follows the road toward the hospital.'),
      ] },
      { k: 'do', fn: () => { p.angle = 0; } },
      { k: 'move', a: p, x: t2.x, y: t2.y, sp: 70, bg: true },
      { k: 'wait', t: 3.2 },
      { k: 'fade' },
    ];
  };

  // Chapter 3 ending: soldiers close in at the exit shaft and Mark is taken.
  SM.CINES.capture = (g, S, G) => {
    const p = g.player, R = { s: [] };
    // Mark thrashing against the hands holding him: n jolts, getting weaker
    const struggle = (n, amp) => { const out = []; for (let i = 0; i < n; i++) { const a = amp * (1 - i / (n + 2)), d = i % 2 ? 1 : -1; out.push({ k: 'do', fn: () => { p.angle = R.ba + d * (0.35 + a * 0.25); p.x = R.bx + d * a; p.y = R.by + (i % 3 - 1) * a * 0.6; g.addShake && g.addShake(3); R.s.forEach((e, j) => { e.a.angle = G.ang(e.a, p) + (j % 2 ? 0.2 : -0.2) * d; }); } }, { k: 'wait', t: 0.14 }); } return out; };
    const ring = [[-80, -10], [80, 8], [6, -56]];
    return [
      { k: 'do', fn: () => { g.zombies.length = 0; p.moving = false; p.hp = Math.max(p.hp, p.maxHp * 0.6); g.darkMul = 4.5; } }, // the searchlights light the whole shaft
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'sfx', text: '* Boots on metal. Many of them. A searchlight sweeps down the shaft. *' }, MK('Stairs... the exit. Almost there.', 'shock')] },
      { k: 'do', fn: () => {
        ring.forEach((o, i) => {
          const st = SM.spot(p.x + o[0] * 2.2, p.y + o[1] * 2.2), a = SM.actor('guard', st.x, st.y, G.ang(st, p)); R.s.push({ a, to: SM.spot(p.x + o[0], p.y + o[1]) });
        });
      } },
      { k: 'do', fn: () => { R.s.forEach((e) => { S.cine.tw.push({ a: e.a, x: e.to.x, y: e.to.y, sp: 70, done: false }); }); } },
      { k: 'wait', t: 1.9 },
      { k: 'do', fn: () => { p.angle = G.ang(p, R.s[1].a); R.s.forEach((e) => { e.a.angle = G.ang(e.a, p); e.a.moving = false; }); } },
      { k: 'say', lines: [
        { who: 'trooper', text: 'Drop the weapon! Hands where we can see them!' },
        MK('Get back! I am not infected! I just want to know what you did to my town!', 'angry'),
        { who: 'unk', text: 'Hold your fire. The Director wants him alive.' },
        MK('Who is that? Who is the Director? Where is my son?!', 'angry'),
        { who: 'unk', text: 'You were never supposed to get this far, Mark. You killed Burn Team 3. You walked through the lab. You read the order.' },
        { who: 'unk', text: 'Sedate him.' },
        { who: 'sfx', text: '* A dart hits Mark in the neck. *' },
        MK('What... what did you...', 'shock'),
      ] },
      { k: 'do', fn: () => { g.addShake && g.addShake(8); ZS.Audio.play('hurt'); R.bx = p.x; R.by = p.y; R.ba = p.angle; R.s.forEach((e, i) => { const o = ring[i]; S.cine.tw.push({ a: e.a, x: p.x + o[0] * 0.3, y: p.y + o[1] * 0.3, sp: 80, done: false }); }); } },
      ...struggle(5, 3),
      { k: 'say', lines: [
        { who: 'trooper', text: 'He is still on his feet! Grab him!' },
        MK('Get your hands off me! Jake! JAKE!', 'angry'),
        { who: 'sfx', text: '* Two troopers pin his arms. A third pulls a rough sack over his head. *' },
      ] },
      { k: 'do', fn: () => { S.bag = true; g.addShake && g.addShake(8); ZS.Audio.play('hurt'); } },
      ...struggle(9, 2.4),
      { k: 'say', lines: [
        MK('Mmph! Let me go! My son... he is still out there!', 'angry'),
        { who: 'unk', text: 'Put him in the transport. Nobody finds him. Nobody asks.' },
        { who: 'sfx', text: '* Mark stops fighting. The troopers drag him up the stairs, out of sight. *' },
      ] },
      { k: 'do', fn: () => { p.moving = false; } },
      { k: 'wait', t: 0.8 },
      { k: 'fade' },
    ];
  };

  // Chapter 3: a dying lab technician hands Mark his notes.
  SM.CINES.technician = (g, S, G) => {
    const p = g.player, R = {};
    return [
      { k: 'fade', fn: () => {
        g.zombies.length = 0; p.moving = false;
        const t = SM.spot(p.x + 54, p.y - 6); R.t = SM.actor('tech', t.x, t.y, Math.PI); R.t.frame = 0; R.pos = t;
        p.angle = G.ang(p, t);
      } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [{ who: 'narr', text: 'A man in a white coat is slumped against the tunnel wall. An ID badge hangs around his neck and a bloody clipboard is clutched to his chest.' }] },
      { k: 'move', a: p, get x() { return R.pos.x - 24; }, get y() { return R.pos.y + 4; }, sp: 50 },
      { k: 'do', fn: () => { p.angle = G.ang(p, R.t); R.t.angle = G.ang(R.t, p); } },
      { k: 'say', lines: [
        { who: 'tech', expr: 'grief', text: 'Stay back! Please... are you one of them?' },
        MK('No. I am alive. Easy. Who are you?', 'shock'),
        { who: 'tech', expr: 'grief', text: 'Thank God. I worked down here. Level B, Containment Wing. I was a technician. I just wrote things down.' },
        MK('What is this place? What did they do to Ashbury?', 'angry'),
        { who: 'tech', expr: 'grief', text: 'Subject Zero got out eleven days ago. But Command already knew it would. They cut the roads before the breach. They wanted it to spread.' },
        { who: 'tech', expr: 'grief', text: 'Now they are cleaning house. Anyone who has seen the truth gets marked. They will find you too.' },
        MK('Come with me. I can get you out of here.', 'grief'),
        { who: 'tech', expr: 'grief', text: 'It found me first. Too late. Take my notes. The lab is to the east and the door code is on my badge. Make them pay.' },
      ] },
      { k: 'wait', t: 0.6 },
      { k: 'do', fn: () => { R.t.frame = 2; g.fx.pool(R.pos.x, R.pos.y, 10); ZS.Audio.play('zdie'); } },
      { k: 'wait', t: 1.3 },
      { k: 'say', lines: [
        { who: 'narr', text: 'The technician stops breathing.' },
        MK('I will. I promise.', 'grief'),
        { who: 'narr', text: 'Mark takes the notes and the badge.' },
      ] },
      { k: 'do', fn: () => { S.props.push({ x: R.pos.x, y: R.pos.y, angle: 0, img: SM.sprites().tech[2] }); } }, // his body stays where it fell
      { k: 'wait', t: 0.5 },
      { k: 'fade' },
    ];
  };

  // Chapter 2: Mark opens his pendant, a walker lunges, and the chain snaps. He never notices it fall.
  SM.CINES.pendant = (g, S, G) => {
    const p = g.player, R = {}, ahead = SM.spot(p.x + 40, p.y + 6);
    return [
      { k: 'fade', fn: () => { g.zombies.length = 0; R.zx = p.x; } },
      { k: 'move', a: p, x: ahead.x, y: ahead.y, sp: 40 },
      { k: 'wait', t: 0.5 },
      { k: 'say', lines: [
        NR('A silver pendant hangs from his neck. Inside it, a tiny photograph of his wife and his son.'),
        MK('Hold on, buddy. Hold on, wherever you are. I am coming.', 'grief'),
      ] },
      { k: 'do', fn: () => { const a = Math.PI * 0.75; R.z = mkZ(g, p.x + Math.cos(a) * 110, p.y + Math.sin(a) * 110, 0); R.z.angle = Math.atan2(p.y - R.z.y, p.x - R.z.x); ZS.Audio.play('groan'); } },
      { k: 'wait', t: 0.4 },
      { k: 'do', fn: () => { p.angle = Math.atan2(R.z.y - p.y, R.z.x - p.x); } },
      { k: 'move', a: () => R.z, get x() { return p.x - 14; }, get y() { return p.y + 10; }, sp: 130, bg: true },
      { k: 'wait', t: 0.45 },
      { k: 'do', fn: () => { shoot(g, R.z); } },
      { k: 'wait', t: 0.18 },
      { k: 'do', fn: () => {
        shoot(g, R.z); dropZombie(g, R.z); S.cine.tw.forEach((t) => { t.done = true; });
        const a = p.angle + Math.PI, ox = p.x, oy = p.y; p.x += Math.cos(a) * 12; p.y += Math.sin(a) * 12; g.addShake && g.addShake(4);
        S.items.push({ x: ox, y: oy + 7, img: window.StoryCast.pendant() }); ZS.Audio.play('pickup');
      } },
      { k: 'wait', t: 0.8 },
      { k: 'say', lines: [
        MK('That was close. Too close.', 'shock'),
        NR('The chain has snapped. A small golden glint lies in the dust behind him, and Mark does not see it.'),
        { who: 'sfx', text: '* Groaning from every street around the square *' },
        MK('Oh no. There are hundreds of them.', 'shock'),
      ] },
    ];
  };

  // Chapter 2: the wrecked army truck and the dying soldier.
  SM.CINES.soldier = (g, S, G) => {
    const p = g.player, R = {};
    const T = SM.truckSpot(), sold = { x: T.x - 6, y: T.y + 34 };
    return [
      { k: 'fade', fn: () => {
        g.zombies.length = 0;
        SM.setupTruck();
        p.x = T.x - 70; p.y = T.y + 52; p.angle = -0.3; p.moving = false; p.hp = Math.max(p.hp, p.maxHp * 0.6);
        R.s = SM.actor('soldier', sold.x, sold.y, 0); R.s.frame = 0;
      } },
      { k: 'wait', t: 0.8 },
      { k: 'move', a: p, x: sold.x - 22, y: sold.y, sp: 50 },
      { k: 'do', fn: () => { p.angle = G.ang(p, R.s); } },
      { k: 'say', lines: [
        { who: 'soldier', expr: 'grief', text: 'Easy... do not point that at me, civilian. I am not one of them. Not yet.' },
        MK('You are army. What happened here? My family was...', 'shock'),
        { who: 'soldier', expr: 'grief', text: 'Everyone had a family. Ashbury was never a mistake. It was a test.' },
        MK('A test?', 'shock'),
        { who: 'soldier', expr: 'grief', text: 'PROJECT DEAD SECTOR. They told us it was containment. It was never containment. They wanted it to spread.' },
        { who: 'soldier', expr: 'grief', text: 'They sealed the roads. They left us in the town with the dead. The manifest is in the truck. Take it. Take my rifle too.' },
        MK('Who is giving the orders?', 'angry'),
        { who: 'soldier', expr: 'grief', text: 'Nobody you would recognise. They are underground, beneath the hospital. Do not go in alone.' },
        { who: 'soldier', expr: 'grief', text: 'There are two pages in that manifest. Read the second one. The burn teams are still out there. Team 3 never left the square.' },
        { who: 'soldier', expr: 'grief', text: 'Tell my sister... tell her I did not run...' },
      ] },
      { k: 'wait', t: 0.7 },
      { k: 'do', fn: () => { R.s.frame = 2; g.fx.pool(sold.x, sold.y, 11); ZS.Audio.play('zdie'); } },
      { k: 'wait', t: 1.4 },
      { k: 'say', lines: [
        NR('Sergeant Cole stops breathing.'),
        MK('Rest easy, soldier. I will find them.', 'grief'),
        NR('Mark takes the rifle and the manifest from the wrecked truck.'),
      ] },
      { k: 'do', fn: () => { const n = SM.grantWeapon(p, 'rifle', 120); ZS.UI.banner('ASSAULT RIFLE', 'Press ' + n + ' to switch weapons'); } },
      { k: 'wait', t: 0.6 },
    ];
  };
  ZS.StoryMode = SM;
})();
