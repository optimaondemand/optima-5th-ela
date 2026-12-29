# G5 ELA Word Study films, weeks 25-32 (By the Great Horn Spoon! + year-end review), Mr. Johnson. Reuses each lesson's listen-words clip.
# Fresh examples only, each checked as absent from that week's lesson pages, DATA and check-in (Dec 14 2026):
# 25 audiotape, orate, fort (fool's gold) | 26 collude, illusory, nothin', goin' | 27 occur, recur, tractor, protractor, vacation, permission
# 28 fortress, comfort, evaluate, softness, sadness | 29 festive, massive, possible/possibility, sensitive/sensitivity
# 30 calender/wierd/alot fixes, subtract | 31 spectator/spectacles, telephone/phonics, portable, untill/until | 32 spectacle, transport, construct
def LAB(t): return '<div class="lab">%s</div>' % t
def ASK(t): return '<div class="ask">%s</div>' % t
def SAY(t): return '<div class="say">%s</div>' % t
def WD(t, c=''): return '<div class="wd %s">%s</div>' % (c, t)
def DEF(w, m): return '<div class="def"><b>%s</b><span>%s</span></div>' % (w, m)
def ROW(*h): return '<div class="parts">%s</div>' % ''.join(h)
ARW = '<span class="glue">→</span>'
def PILLS(*p): return '<div class="chips">%s</div>' % ''.join('<span>%s</span>' % x for x in p)
def BINS(*b): return '<div class="bins">%s</div>' % ''.join('<span>%s</span>' % x for x in b)
TILE = lambda t, k='': '<span class="tile %s">%s</span>' % (k, t)
def DOTS(n): return '<div class="dots6">%s</div>' % ' '.join(['●'] * n)
V = {}
# ---- week 25: aud (hear), or (speak), fool's gold; phrases that tell where
V['g5ela-25-1-listen-words'] = dict(title='Word Study', sub='Hear and speak', scenes=[
 dict(at=None, items=[(None, LAB('⛏️ Two roots this week')), ('aud, which means hear', DEF('aud', 'hear 👂')), ('or, which means speak', DEF('or', 'speak 🗣️'))]),
 dict(at='Some words only look', items=[(None, ROW(TILE('aud', 'key'), TILE('io'), TILE('tape'))), ('only look like they have them', ROW(WD('fort'), ARW, SAY('no speaking here')))]),
 dict(at='In the game', items=[(None, LAB('⚖️ Test it like gold')), ('hear, speak, or fool', BINS('👂 hear', '🗣️ speak', '🪨 fool’s gold'))]),
])
V['g5ela-25-2-listen-words'] = dict(title='Word Study', sub='Roots and where-phrases', scenes=[
 dict(at=None, items=[(None, ROW(TILE('or', 'key'), TILE('ate'))), ('in new words', DEF('orate', 'to speak to a crowd'))]),
 dict(at='spot the phrases', items=[(None, LAB('📍 Phrases that tell where')), ('that tell where', SAY('The mule slept <u>under the wagon</u>.'))]),
 dict(at='In the game', items=[(None, LAB('⚖️ Weigh six more words')), (None, DOTS(6)), ('Watch for fool', BINS('🪨 fool’s gold'))]),
])
V['g5ela-25-3-listen-words'] = dict(title='Word Study', sub='Work it out', scenes=[
 dict(at=None, items=[(None, ASK('Find the root. What does it add?')), ('work out new words', ROW(TILE('aud', 'key'), TILE('io'), TILE('tape'), ARW, WD('a tape you hear')))]),
 dict(at='put phrases where they belong', items=[(None, SAY('<u>Across the river</u>, the camp woke up.'))]),
 dict(at='In the game', items=[(None, DOTS(6)), ('looks like a hear word', ASK('Looks like hear… but is it?'))]),
])
V['g5ela-25-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Say it your way')), ('in your own words', ROW(DEF('aud', 'hear'), DEF('or', 'speak')))]),
 dict(at='tell why writers', items=[(None, ASK('📍 Why tell the reader where?'))]),
 dict(at='In the game', items=[(None, LAB('⚖️ The last six words')), (None, DOTS(6)), ('Two are fool', BINS('🪨', '🪨'))]),
])
# ---- week 26: rid/ris laugh, lud/lus play; speech spellings
V['g5ela-26-1-listen-words'] = dict(title='Word Study', sub='Laugh and play', scenes=[
 dict(at=None, items=[(None, LAB('😄 Two root families')), ('which mean laugh', DEF('rid · ris', 'laugh 😂')), ('which mean play', DEF('lud · lus', 'play 🎲'))]),
 dict(at='sail through the narrows', items=[(None, LAB('⛵ Sail the narrows')), ('really carries the root', ROW(TILE('col'), TILE('lud', 'key'), TILE('e'), ARW, WD('play together')))]),
])
V['g5ela-26-2-listen-words'] = dict(title='Word Study', sub='Speech spellings', scenes=[
 dict(at=None, items=[(None, ROW(TILE('il'), TILE('lus', 'key'), TILE('ory'))), ('in new words', DEF('illusory', 'like a trick of play'))]),
 dict(at='look at speech spellings', items=[(None, LAB('💬 Speech spellings')), ('takes the place of a missing letter', ROW(WD('nothing'), ARW, WD('nothin<b>’</b>', 'key')))]),
 dict(at='In the game', items=[(None, LAB('⛵ Six more narrows')), (None, DOTS(6))]),
])
V['g5ela-26-3-listen-words'] = dict(title='Word Study', sub='Roots and tags', scenes=[
 dict(at=None, items=[(None, ASK('Laugh or play? Find the root.')), ('work out words', PILLS('rid', 'ris', 'lud', 'lus'))]),
 dict(at='use the tags', items=[(None, SAY('“We’re <b>goin’</b> now,” Jack <u>whispered</u>.'))]),
 dict(at='In the game', items=[(None, LAB('⛵ Six more narrows')), (None, DOTS(6))]),
])
V['g5ela-26-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Say it your way')), ('in your own words', ROW(DEF('rid · ris', 'laugh'), DEF('lud · lus', 'play')))]),
 dict(at='what an apostrophe does', items=[(None, ROW(WD('going'), ARW, WD('goin<b>’</b>', 'key'))), (None, ASK('The apostrophe holds the missing g.'))]),
 dict(at='the last six narrows', items=[(None, LAB('⛵ The last six narrows')), (None, DOTS(6))]),
])
# ---- week 27: curr/curs run, tract pull; -tion / -sion
V['g5ela-27-1-listen-words'] = dict(title='Word Study', sub='Run, pull, and the shun sound', scenes=[
 dict(at=None, items=[(None, LAB('🏃 Two roots this week')), ('which mean run', DEF('curr · curs', 'run')), ('which means pull', ROW(TILE('tract', 'key'), TILE('or'), ARW, WD('a machine that pulls 🚜')))]),
 dict(at='The spelling pattern', items=[(None, LAB('🔊 The shun sound')), ('Look at the base word', ROW(WD('vacate'), ARW, WD('vaca<b>tion</b>', 'key'))), ('s-i-o-n', ROW(WD('permit'), ARW, WD('permi<b>ssion</b>', 'key')))]),
 dict(at='In the game', items=[(None, LAB('🔥 A plank for the furnace')), (None, DOTS(8))]),
])
V['g5ela-27-2-listen-words'] = dict(title='Word Study', sub='Joining ideas', scenes=[
 dict(at=None, items=[(None, LAB('🔗 Joining words')), ('and, but, because, although or when', PILLS('and', 'but', 'because', 'although', 'when'))]),
 dict(at='Find the run and pull roots', items=[(None, ROW(TILE('re'), TILE('cur', 'key'), ARW, WD('to run again'))), ('hiding in new words', ROW(TILE('pro'), TILE('tract', 'key'), TILE('or')))]),
 dict(at='listen for the loud beat', items=[(None, SAY('va-<b>CA</b>-tion')), ('Eight more planks', DOTS(8))]),
])
V['g5ela-27-3-listen-words'] = dict(title='Word Study', sub='Build the families', scenes=[
 dict(at=None, items=[(None, LAB('🔊 Spell the shun words')), ('build word families', ROW(WD('vacate'), ARW, WD('vacation')))]),
 dict(at='Match each word to its parts', items=[(None, ROW(TILE('oc'), TILE('cur', 'key'), ARW, WD('occur')))]),
 dict(at='join sentence halves', items=[(None, PILLS('but', 'so', 'because', 'although')), ('Eight more planks', DOTS(8))]),
])
V['g5ela-27-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Say it your way')), ('in your own words', ROW(DEF('curr · curs', 'run'), DEF('tract', 'pull'))), ('the shun rule', ASK('Check the base word first.'))]),
 dict(at='Pick an option', items=[(None, LAB('🎯 Choice board: your five words'))]),
 dict(at='The last eight planks', items=[(None, LAB('🚢 Through the Golden Gate')), (None, DOTS(8))]),
])
# ---- week 28: fort strong, val strong/worth; -ity -ment -ness
V['g5ela-28-1-listen-words'] = dict(title='Word Study', sub='Strong and worth', scenes=[
 dict(at=None, items=[(None, LAB('💪 Two roots this week')), ('fort, which means strong', ROW(TILE('fort', 'key'), TILE('ress'), ARW, WD('a strong place 🏰'))), ('val, which means strong or worth', ROW(TILE('e'), TILE('val', 'key'), TILE('uate'), ARW, WD('find the worth')))]),
 dict(at='The spelling pattern', items=[(None, LAB('Endings that name ideas')), ('i t y', PILLS('-ity', '-ment', '-ness')), ('names for ideas', ROW(WD('soft'), ARW, WD('soft<b>ness</b>', 'key')))]),
 dict(at='In the game', items=[(None, LAB('🥇 Wash the pan, keep the gold'))]),
])
V['g5ela-28-2-listen-words'] = dict(title='Word Study', sub='Openers and transitions', scenes=[
 dict(at=None, items=[(None, LAB('🔗 Words that link ideas')), ('the words that link', PILLS('First,', 'Then,', 'However,', 'Finally,'))]),
 dict(at='Find the fort and val roots', items=[(None, ROW(TILE('com'), TILE('fort', 'key'), ARW, WD('make strong again')))]),
 dict(at='spot the endings', items=[(None, ROW(WD('sad'), ARW, WD('sad<b>ness</b>', 'key'))), ('Six more pans', DOTS(6))]),
])
V['g5ela-28-3-listen-words'] = dict(title='Word Study', sub='Build the idea words', scenes=[
 dict(at=None, items=[(None, LAB('🔨 Build the idea word')), ('watch what happens to each base word', ROW(WD('soft'), ARW, WD('softness')))]),
 dict(at='Match the fort and val words', items=[(None, ROW(DEF('fort', 'strong'), DEF('val', 'worth')))]),
 dict(at='write a paragraph', items=[(None, ASK('Five transitions, five links.')), ('Six more pans', DOTS(6))]),
])
V['g5ela-28-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Say it your way')), ('the endings', PILLS('-ity', '-ment', '-ness'))]),
 dict(at='Pick an option', items=[(None, LAB('🎯 Choice board'))]),
 dict(at='The last six pans', items=[(None, LAB('💰 Fill Jack’s pouch')), (None, DOTS(6))]),
])
# ---- week 29: -ous, -ive, -ity; word families
V['g5ela-29-1-listen-words'] = dict(title='Word Study', sub='Endings that describe', scenes=[
 dict(at=None, items=[(None, LAB('Three endings')), ('which means full of', PILLS('-ous · full of')), ('which means tending to', PILLS('-ive · tending to')), ('names a quality', PILLS('-ity · a quality'))]),
 dict(at='The spelling focus', items=[(None, LAB('🌳 A word family')), ('grow from one base', ROW(WD('possible'), ARW, WD('possib<b>ility</b>', 'key')))]),
 dict(at='In the game', items=[(None, LAB('🪣 Up the coyote hole'))]),
])
V['g5ela-29-2-listen-words'] = dict(title='Word Study', sub='Spelling shifts', scenes=[
 dict(at=None, items=[(None, ROW(WD('mass'), ARW, WD('mass<b>ive</b>', 'key'))), ('in new words', PILLS('-ous', '-ive', '-ity'))]),
 dict(at='spot the spelling shifts', items=[(None, ROW(WD('sensitive'), ARW, WD('sensitiv<b>ity</b>', 'key'))), (None, ASK('The e drops when the ending comes.'))]),
 dict(at='sentences that start in different ways', items=[(None, SAY('<u>After dark</u>, … / <u>Slowly</u>, … / <u>When</u> …')), ('Eight more notches', DOTS(8))]),
])
V['g5ela-29-3-listen-words'] = dict(title='Word Study', sub='Use the families', scenes=[
 dict(at=None, items=[(None, LAB('🌳 Spell each member')), ('mark where it changes', ROW(WD('possib<b>le</b>'), ARW, WD('possib<b>ility</b>', 'key')))]),
 dict(at='Match each word', items=[(None, ROW(DEF('festive', 'tending to celebrate')))]),
 dict(at='rewrite sentence openings', items=[(None, ASK('Start a new way.')), ('Eight more notches', DOTS(8))]),
])
V['g5ela-29-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Say it your way')), ('add each ending to a base', ROW(DEF('-ous', 'full of'), DEF('-ive', 'tending to'), DEF('-ity', 'a quality')))]),
 dict(at='Pick an option', items=[(None, LAB('🎯 Vocabulary choice board'))]),
 dict(at='The last eight notches', items=[(None, LAB('🪣 Out of the hole')), (None, DOTS(8))]),
])
# ---- week 30: review roots + editing
V['g5ela-30-1-listen-words'] = dict(title='Word Study', sub='Look back and edit', scenes=[
 dict(at=None, items=[(None, LAB('🗺️ Every root family from the unit')), ('every root family', PILLS('aud · or', 'rid · lud', 'curr · tract', 'fort · val'))]),
 dict(at='catching spelling slips', items=[(None, ROW(WD('calend<b>e</b>r'), ARW, WD('calend<b>a</b>r', 'key'))), ('one kind of mistake at a time', ASK('One kind of mistake at a time.'))]),
 dict(at='In the game', items=[(None, LAB('✉️ Proofread Jack’s letter'))]),
])
V['g5ela-30-2-listen-words'] = dict(title='Word Study', sub='Hunt the slips', scenes=[
 dict(at=None, items=[(None, ROW(DEF('fort', 'strong'), DEF('tract', 'pull'))), ('hunt for misspelled words', ROW(WD('w<b>ie</b>rd'), ARW, WD('w<b>ei</b>rd', 'key')))]),
 dict(at='Then edit a passage', items=[(None, LAB('Name each fix')), ('name each kind of mistake', PILLS('spelling', 'capital', 'comma'))]),
 dict(at="Jack's next letter", items=[(None, LAB('✉️ Jack’s next letter'))]),
])
V['g5ela-30-3-listen-words'] = dict(title='Word Study', sub='Fix and build', scenes=[
 dict(at=None, items=[(None, ROW(WD('alot'), ARW, WD('a lot', 'key'))), ('build words from their roots', ROW(TILE('sub'), TILE('tract', 'key'), ARW, WD('pull away')))]),
 dict(at='Then choose was or were', items=[(None, SAY('One miner <b>was</b> … / Two miners <b>were</b> …'))]),
 dict(at='One more letter', items=[(None, LAB('✉️ One more letter from Jack'))]),
])
V['g5ela-30-4-listen-words'] = dict(title='Word Study', sub='In your own words', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Explain a root')), ('pick an option', LAB('🎯 Choice board'))]),
 dict(at='explain one editing rule', items=[(None, ASK('One rule, said clearly.'))]),
 dict(at="Then proofread Jack's last letter", items=[(None, LAB('✉️ Jack’s last letter'))]),
])
# ---- week 31: year-long review
V['g5ela-31-1-listen-words'] = dict(title='Word Study', sub='A year of roots', scenes=[
 dict(at=None, items=[(None, LAB('📚 A year-long review')), ('the roots you learned in every unit', PILLS('spect', 'port', 'aud', 'tract')), ('the words that trip writers up', PILLS('their / there', 'was / were'))]),
 dict(at='In the game', items=[(None, LAB('📖 Two words, one root')), ('tie two books together', ROW(WD('<b>spect</b>ator'), '<span class="glue">🎀</span>', WD('<b>spect</b>acles')))]),
])
V['g5ela-31-2-listen-words'] = dict(title='Word Study', sub='Compare and match', scenes=[
 dict(at=None, items=[(None, LAB('Comparison sentences')), ('Write four comparison sentences', SAY('Both … , but …'))]),
 dict(at='match words to their roots', items=[(None, ROW(TILE('port', 'key'), TILE('able'), ARW, WD('can be carried')))]),
 dict(at='four new pairs', items=[(None, LAB('📚 Four new pairs on the shelf')), (None, DOTS(4))]),
])
V['g5ela-31-3-listen-words'] = dict(title='Word Study', sub='Edit and build', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Mark every fix')), ('Edit two passages', ROW(WD('unti<b>ll</b>'), ARW, WD('unti<b>l</b>', 'key')))]),
 dict(at='Build words from their roots', items=[(None, ROW(WD('tele<b>phon</b>e'), '<span class="glue">🎀</span>', WD('<b>phon</b>ics')))]),
 dict(at='Four new pairs', items=[(None, DOTS(4))]),
])
V['g5ela-31-4-listen-words'] = dict(title='Word Study', sub='Your five words', scenes=[
 dict(at=None, items=[(None, LAB('🎯 Five words from the year')), ('about your theme', ASK('Use each one about your theme.'))]),
 dict(at='Then check roots', items=[(None, PILLS('roots', 'spellings', 'sentence types'))]),
 dict(at='The last four pairs', items=[(None, LAB('📚 Finish the shelf')), (None, DOTS(4))]),
])
# ---- week 32: portfolio
V['g5ela-32-1-listen-words'] = dict(title='Word Study', sub='The whole year', scenes=[
 dict(at=None, items=[(None, LAB('🗺️ The whole year')), ('the root family that helped you most', ROW(TILE('spect', 'key'), TILE('acle'), ARW, WD('something to look at')))]),
 dict(at='sort sentences', items=[(None, BINS('✅ ready to publish', '✏️ not yet'))]),
 dict(at='Then light the first stops', items=[(None, LAB('🏮 Light the first stops'))]),
])
V['g5ela-32-2-listen-words'] = dict(title='Word Study', sub='Your own writing', scenes=[
 dict(at=None, items=[(None, LAB('✏️ Your own writing')), ("Reader's Portrait", ASK('Edit your Reader’s Portrait.'))]),
 dict(at='match four roots', items=[(None, ROW(TILE('trans'), TILE('port', 'key'), ARW, WD('carry across')))]),
 dict(at='light five more stops', items=[(None, LAB('🏮 Five more stops')), (None, DOTS(5))]),
])
V['g5ela-32-3-listen-words'] = dict(title='Word Study', sub='The voice test', scenes=[
 dict(at=None, items=[(None, LAB('✉️ Check your letter')), ('build four words from roots', ROW(TILE('con'), TILE('struct', 'key'), ARW, WD('build together')))]),
 dict(at='the voice test', items=[(None, ASK('Read it out loud. Does it sound like you?'))]),
 dict(at='light five more stops', items=[(None, LAB('🏮 Five more stops')), (None, DOTS(5))]),
])
V['g5ela-32-4-listen-words'] = dict(title='Word Study', sub='Words you will keep', scenes=[
 dict(at=None, items=[(None, LAB('🎒 Six words you will keep')), ('the word parts that do the work', PILLS('prefix', 'root', 'suffix')), ('a final spelling and grammar check', PILLS('spelling ✓', 'grammar ✓'))]),
 dict(at='Then light the last five stops', items=[(None, LAB('🏮 The last five stops')), (None, DOTS(5))]),
])
