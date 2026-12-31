# G5 ELA Word Study films, weeks 1-4 (The Witch of Blackbird Pond), Mr. Johnson. 1.1 is in specs_g5wk01.py.
# Each film reuses that lesson's own listen-words clip. Everything on screen comes from the clip itself, so no film gives away an answer.
def LAB(t): return '<div class="lab">%s</div>' % t
def ASK(t): return '<div class="ask">%s</div>' % t
def SAY(t): return '<div class="say">%s</div>' % t
def WD(t, c=''): return '<div class="wd %s">%s</div>' % (c, t)
def ROW(*h): return '<div class="parts">%s</div>' % ''.join(h)
def DEF(w, m): return '<div class="def"><b>%s</b><span>%s</span></div>' % (w, m)
def BINS(*b): return '<div class="bins">%s</div>' % ''.join('<span>%s</span>' % x for x in b)
TILE = lambda t, k='': '<span class="tile %s" style="font-size:56px">%s</span>' % (k, t)
ARW = '<span class="glue">→</span>'
M = lambda t: '<span style="background:#F7D774;border-radius:8px;padding:0 6px;font-weight:700">%s</span>' % t      # the part to look at
def F(sub, *sc): return dict(title='Word Study', sub=sub, scenes=[dict(at=a, items=list(i)) for a, *i in sc])
V = {}
V['g5ela-1-2-listen-words'] = F('What comes after the vowel?',
 (None, (None, LAB('Some vowels get help'))),
 ('In the word barn', (None, ROW(TILE('b'), TILE('a', 'key'), TILE('r', 'key'), TILE('n'))), ('the r grabs', SAY('The <b>r</b> changes the sound of the <b>a</b>.'))),
 ('In the word bone', (None, ROW(TILE('b'), TILE('o', 'key'), TILE('n'), TILE('e', 'key'))), ('the quiet e', SAY('The quiet <b>e</b> makes the <b>o</b> say its name.'))),
 ('So when you sort', (None, LAB('Sort the syllables')), ('find the vowel', SAY('<b>1.</b> Find the vowel.')), ('Then look at the letter', SAY('<b>2.</b> Look at the letter after it.'))))
V['g5ela-1-3-listen-words'] = F('Two sentences stuck together',
 (None, (None, LAB('🗣️ Read this out loud')), ('The dog barked', SAY('The dog barked the baby woke up.'))),
 ('Did you run out', (None, SAY('The dog barked the baby woke up.')), ('That’s two sentences', ROW(TILE('sentence 1'), TILE('sentence 2')))),
 ('Put a period', (None, SAY('The dog barked%s' % M('.'))), ('each one gets', SAY('%she baby woke up.' % M('T')))),
 ('Do that today', (None, ASK('Read it out loud.')), ('listen for the spot', LAB('Where do you want to stop?'))))
V['g5ela-1-4-listen-words'] = F('A fragment on purpose',
 (None, (None, ASK('Which one sounds more surprised?')), ('There is a mouse', SAY('There is a mouse on my pillow.')), ('A mouse! On', SAY('A mouse! On my pillow!'))),
 ('The second one', (None, SAY(M('A mouse! On my pillow!'))), ('isn’t a complete', LAB('Not a complete sentence')), ('it jumps out', LAB('It jumps out at you.'))),
 ('Writers do that', (None, ASK('✏️ Sometimes, writers do it on purpose.'))),
 ('In Grammar today', (None, LAB('You decide:')), ('when it works', BINS('It works here', 'Fix this one'))))
V['g5ela-2-1-listen-words'] = F('The prefix that changes',
 (None, (None, ASK('Try to say it')), ('inperfect', ROW(TILE('in', 'key'), TILE('perfect')))),
 ('Now say imperfect', (None, ROW(TILE('im', 'key'), TILE('perfect'))), ('It’s much easier', LAB('Much easier!'))),
 ('That’s why the prefix', (None, LAB('This prefix means <b>not</b>.')), ('keeps changing', ROW(TILE('in', 'key'), ARW, TILE('im', 'key'))), ('It copies', SAY('It listens to the next letter.'))),
 ('So look at', (None, LAB('Before you choose')), ('the first letter of', ROW(TILE('?', 'key'), TILE('%serfect' % M('p'))))))
V['g5ela-2-2-listen-words'] = F('What is “and” joining?',
 (None, (None, SAY('The dog barked. The dog ran.')), ('That sounds like', LAB('🤖 It sounds like a robot.'))),
 ('Join them', (None, SAY('The dog %s and %s.' % (M('barked'), M('ran')))), ('Now one dog', LAB('One dog, two actions'))),
 ('Try the other way', (None, SAY('%s and %s ran.' % (M('The dog'), M('the cat')))), ('This time', LAB('Two animals, one action'))),
 ('Look at what', (None, ROW(TILE('?'), TILE('and', 'key'), TILE('?'))), ('is joining', ASK('What is on each side?'))))
V['g5ela-2-3-listen-words'] = F('Find a relative',
 (None, (None, WD('medicine', 'big')), ('The middle goes', ROW(TILE('med'), TILE('?', 'key'), TILE('cine'))), ('uh, so', LAB('It only says “uh.”'))),
 ('Find a word', (None, LAB('Find a word in the same family'))),
 ('Think of medicinal', (None, ROW(TILE('med'), TILE('i', 'key'), TILE('cinal'))), ('Now you can', LAB('👂 Now you can hear the <b>i</b>.'))),
 ('When a vowel hides', (None, ROW(TILE('med'), TILE('i', 'key'), TILE('cine'))), ('go find', LAB('Go find its relatives.'))))
V['g5ela-2-4-listen-words'] = F('Jumpy or smooth?',
 (None, (None, LAB('Read these the way they look'))),
 ('The bell rang. We ran', (None, SAY('The bell rang.')), ('We ran. We', SAY('We ran.')), ('We hid', SAY('We hid.')), ('It’s jumpy', LAB('It’s jumpy.'))),
 ('Now try this', ('The bell rang, and', SAY('The bell rang, %s we ran %s hid.' % (M('and'), M('and')))), ('That one just', LAB('It keeps moving.'))),
 ('Neither one', (None, ASK('Neither one is wrong.')), ('Short sentences', DEF('Short', 'makes people stop')), ('Joined ones', DEF('Joined', 'carries them along'))))
V['g5ela-3-1-listen-words'] = F('Somebody is looking',
 (None, (None, WD('spectacular', 'big')), ('Hiding in', ROW(TILE('spect', 'key'), TILE('acular'))), ('that means look', LAB('👀 It means <b>look</b>.'))),
 ('A spectacular sunset', (None, WD('a spectacular sunset 🌅')), ('one you can', SAY('You can’t stop looking at it.'))),
 ('When you see', (None, ROW(*[TILE(x, 'key') for x in 'spect'])), ('somebody is looking', LAB('Somebody is looking at something.'))),
 ('Your job', (None, ROW(TILE('?'), TILE('spect', 'key'), TILE('?'))), ('work out how', ASK('How are they looking?'))))
V['g5ela-3-2-listen-words'] = F('Listen for the bump',
 (None, (None, LAB('👂 Listen for the bump')), ('The baby laughed', SAY('The baby laughed and claps.'))),
 ('Did you hear', (None, SAY('The baby %s and %s.' % (M('laughed'), M('claps')))), ('is in the past', DEF('laughed', 'the past')), ('is right now', DEF('claps', 'right now'))),
 ('The baby can’t', (None, ASK('The baby can’t be in both.')), ('So pick one', LAB('Pick one.'))),
 ('The baby laughed and clapped', (None, SAY('The baby %s and %s.' % (M('laughed'), M('clapped'))))),
 ('When you check', (None, LAB('✏️ In your own writing')), ('look at every', ASK('Look at every action.'))))
V['g5ela-3-3-listen-words'] = F('Try it with “yesterday”',
 (None, (None, ASK('What if a story said…')), ('I ran home', SAY('I ran home and slam the door.'))),
 ('You’d stop', (None, SAY('I %s home and %s the door.' % (M('ran'), M('slam')))), ('Ran is over', DEF('ran', 'It’s over.')), ('slam is happening', DEF('slam', 'It’s happening now.'))),
 ('Here’s how', (None, LAB('Put this in front')), ('I put yesterday', ROW(TILE('Yesterday,', 'key')))),
 ('Yesterday, I ran', (None, SAY('%s I ran home and %s the door.' % (M('Yesterday,'), M('slammed')))), ('If it sounds', LAB('✅ It sounds right. Keep it.'))))
V['g5ela-3-4-listen-words'] = F('Why tense matters',
 (None, (None, LAB('Try this')), ('The floor squeaked. He froze', SAY('The floor squeaked. He froze.'))),
 ('Now this', (None, LAB('Now this')), ('He freezes', SAY('The floor %s. He %s.' % (M('squeaked'), M('freezes'))))),
 ('The second one loses', (None, ASK('Wait. When did it happen?')), ('it isn’t scary', LAB('It isn’t scary anymore.'))),
 ('That’s why tense', (None, LAB('Keep one tense')), ('It keeps your reader', SAY('Your reader stays inside the story with you.'))))
V['g5ela-4-1-listen-words'] = F('Somebody is talking',
 (None, (None, SAY('Go home.')), ('Those are just', LAB('Two words on a page'))),
 ('Now put quotation', (None, SAY('%sGo home.%s' % (M('“'), M('”')))), ('Suddenly', LAB('🗣️ Somebody’s talking!'))),
 ('The marks go around', (None, SAY('%s<b>Go home.</b>%s' % (M('“'), M('”')))), ('a person says', LAB('Only the words a person says'))),
 ('The period stays', (None, SAY('“Go home%s”' % M('.'))), ('right next to', LAB('The period stays inside.'))))
V['g5ela-4-2-listen-words'] = F('A new line for each voice',
 (None, (None, WD('🍪')), ('How do you write', ASK('How do you write that?'))),
 ('Have a cookie', (None, SAY('“Have a cookie,” said Nana.')), ('Thank you', SAY('“Thank you,” said Leo.')), ('Each person', LAB('Each person gets a new line.'))),
 ('If you put them', (None, SAY('“Have a cookie,” said Nana. “Thank you,” said Leo.')), ('can’t tell', ASK('Who’s eating?'))),
 ('Every new voice', (None, SAY('%s “Have a cookie,” said Nana.' % M('¶'))), ('starts a new', SAY('%s “Thank you,” said Leo.' % M('¶')))))
V['g5ela-4-3-listen-words'] = F('Use your eyes',
 (None, (None, ROW(WD('proces%s' % M('sion')))), ('and reaction', ROW(WD('reac%s' % M('tion')))), ('The endings sound', LAB('Same sound, two spellings'))),
 ('Your ear can’t', (None, ASK('👂 Your ear can’t help you here.')), ('use your eyes', LAB('👀 Use your eyes.'))),
 ('Take off the ending', (None, ROW(TILE('base word', 'key'), TILE('+'), TILE('ending')))),
 ('Does it end in t', (None, LAB('Look at the last letter')), (None, ROW(TILE('t', 'key'))), ('In d', ROW(TILE('d', 'key'))), ('In s', ROW(TILE('s', 'key')))))
V['g5ela-4-4-listen-words'] = F('Marks change the meaning',
 (None, (None, LAB('Read this without any marks')), ('No more snow', SAY('No more snow is coming'))),
 ('Now listen', (None, LAB('Now listen')), ('No,” Sam', SAY('“No,” Sam said.')), ('More snow is coming.”', SAY('“More snow is coming.”'))),
 ('They’re the same', (None, SAY('No more snow is coming.')), ('the opposite', SAY('“No,” Sam said. “More snow is coming.”')), ('All we added', LAB('A voice, and a few marks'))),
 ('That’s why it matters', (None, ASK('Watch where you put them.')), ('where you put', ROW(TILE('“', 'key'), TILE('”', 'key'), TILE(',', 'key')))))
