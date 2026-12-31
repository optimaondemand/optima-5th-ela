#!/usr/bin/env python3
"""Week 1, The Witch of Blackbird Pond Ch. 1-4. All words for the four lessons and their DATA.
Book facts and quotes checked Dec 26 2026 against Bethany's recording of the novel (OCR text kept outside this public repo).
    python3 tools/g5sparkle/wk01.py <folder with the pre-sparkle pages> <output folder>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import *
SRC, OUT = sys.argv[1], sys.argv[2]
BOOK = '<em>The Witch of Blackbird Pond</em>'
PATH = dict(path=['Be Kit', 'First impression', 'Revise', 'A surprise'], label='This week’s writing path')
LENS = [('Notice the details', 'Look for what Kit sees, hears and smells in each new place.'),
        ('Compare worlds', 'Look for anything that isn’t like Barbados, the warm island where Kit grew up.'),
        ('Predict trouble', 'Look for a moment that could cause a problem for Kit later.')]
WLENS = ['Read the three lenses.', 'Tap the one you will use today.', 'Keep it in mind as you read. You will use it at the end.']
OP, CL, RC, VCE, VT, CLE = 'Open', 'Closed', 'R-controlled', 'Silent e', 'Vowel team', 'Consonant-le'
SIX = '''      <div class="g5-six">
        <div><b>Closed</b>Ends in a consonant. Short vowel: <em>lum</em>-ber</div><div><b>Open</b>Ends in a vowel. The vowel says its name: <em>o</em>-pen</div>
        <div><b>Silent e</b>The e is quiet and the vowel says its name: a-<em>lone</em></div><div><b>Vowel team</b>Two vowels work together: <em>boat</em></div>
        <div><b>R-controlled</b>The r changes the vowel sound: <em>har</em>-bor</div><div><b>Consonant-le</b>A consonant plus le at the end: lit-<em>tle</em></div>
      </div>
'''
D, PG = {}, {}

# ═════════════════════════ LESSON 1.1 ═════════════════════════
w1 = dict(title='Kit sees Connecticut', today='write as if you are someone else',
 example='When you write as someone else, you say I, but you mean them. For example, here’s the big bad wolf: I took a deep breath. The straw smelled dusty. This was going to be easy. He says I, he smells something, and you can tell how he feels.',
 demo=dict(title='Alex writes as the family dog', doc='Biscuit got to the new house. It was big. He was scared.', moves=[
  A('none', 'We moved last summer. I’m writing about it as my dog, Biscuit. This is my first try.'),
  G('highlight', 'Who’s talking here? It sounds like you’re watching Biscuit from across the street.', 'Biscuit got to'),
  A('replace', 'Right. Biscuit wouldn’t say Biscuit. I’ll say I. I jumped out of the car at the new house.', 'Biscuit got to the new house.', 'I jumped out of the car at the new house.'),
  G('highlight', 'Big doesn’t tell me much. What would a dog notice first?', 'It was big.'),
  A('replace', 'The smell! The grass smelled like somebody else’s dog.', 'It was big.', 'The grass smelled like somebody else’s dog.'),
  A('replace', 'And I can show he’s scared. I pressed against Alex’s leg and didn’t move.', 'He was scared.', 'I pressed against Alex’s leg and didn’t move.'),
  G('highlight', 'You never used the word scared, and I still know. A dog who won’t leave your leg is scared.', 'pressed against Alex’s leg')],
  end='Now it’s your turn. Stand on the deck and look out as Kit.',
  ask=ASK('What will you start with?', ('What Kit sees', 'Good. Look back at Chapter 1. What does the shore look like to her?'), ('What Kit smells or hears', 'I like that. There’s one smell on that ship she can’t stand.'),
          ('How Kit feels', 'Okay. Then add what she sees that makes her feel that way.'), ('I’m not sure yet', 'Close your eyes and pretend you’re on the deck. What’s the first thing you see?'))),
 guessH='Try it together: who is talking?', guessSay='Tap the sentence that sounds like Goldilocks telling her own story.',
 guess=GUESS('Which one is Goldilocks talking as herself?', ('I took one bite, and the porridge burned my tongue.', True, 'She says I, and you can feel the hot porridge.'),
  ('Goldilocks tasted the porridge, and it was hot.', False, 'That’s someone else telling about her. If she were talking, she wouldn’t say her own name.'), ('She thinks the porridge is too hot.', False, 'She means we’re watching from outside. Look for the word I.')),
 turnH='Your turn: write as Kit', turnSay='Write 2 or 3 sentences in the box.',
 prompt='Imagine you are Kit, standing on the deck of the <em>Dolphin</em>, seeing Connecticut for the first time. Describe what you see and how you feel. Use at least one detail from the chapter.',
 tip='Write in first person as Kit. Use a sensory detail: something she sees, hears, smells or feels.', ph='Standing on the deck, I...',
 items=['I wrote as Kit, using I.', 'I used one detail from Chapter 1.', 'I told what she sees, hears, smells or feels.'], next='Next time, you’ll write your own first impression of Kit’s new world.')
PG[1] = dict(file='lesson-1-1-witch-ch1.html', chapters='Chapter 1', ch='Ch. 1', quote=('How does it look to you?', '— Nat Eaton, ' + BOOK), swyk='journal-morph', ww=w1,
 warmup=WGRD('Good readers watch how the setting starts the trouble. The <strong>setting</strong> is where and when a story happens. A new place has its own rules, and a character who doesn’t know them can get into trouble fast. As you read, watch for the first time people stare at Kit, and ask why.', LENS, 'Set your reading lens')
  + ACT('bl-teal', '📝', 'Daily Oral Language', 'Study the model, then fix the sentence', DOL('After five weeks at sea, the passengers wanted fresh bread, clean water, and dry land.',
   {'After': 'The first word of a sentence gets a capital letter.', 'sea,': 'A comma comes after an opening phrase. After five weeks at sea is the opening phrase.', 'bread,': 'Commas go between the things in a list.', 'land.': 'A period ends a sentence that tells something.'},
   'after a long voyage from barbados kit tyler stood on the deck', 'After a long voyage from Barbados, Kit Tyler stood on the deck.', 'Barbados and Kit Tyler are names, so they get capitals. A comma comes after the opening phrase, just like in the model.'))
  + NEXT('words', '🔤 Word Study', 'Next, you’ll take some long words apart.'),
 words=ACT('bl-plum', '1', '🌱 Morphology: Word Parts Launch', 'Review: morpheme, base, prefix, suffix',
   KC('🧩 Crack the word', '<p><strong>un · impress · ive</strong></p><p><strong>dis · appoint · ing</strong></p><p><strong>respect · able</strong></p>')
   + P('<strong>Think:</strong> which piece of each word carries the main meaning?')
   + REVEAL('morphNotice', '🧩 See if you cracked it', '<p>The middle of the first two words and the start of the last one: <strong>impress</strong>, <strong>appoint</strong>, <strong>respect</strong>.</p><p>A <strong>morpheme</strong> is the smallest piece of a word that has meaning. A <strong>base word</strong> can stand alone. A <strong>prefix</strong> goes in front and changes the meaning. A <strong>suffix</strong> goes at the end and often changes the word’s job.</p><p>For example, <em>un-</em> means not. So <em>unimpressive</em> means not impressive.</p>')
   + SEC('Sort the word parts') + P('Tap a word part. Then tap the group it belongs in.')
   + SORT('All six are sorted. You can tell the pieces apart.', dict(pre='Prefix', base='Base word', suf='Suffix'),
     ('dis-', 'pre', 'Look at the dash. It comes after dis, so more letters follow. Does this piece go at the front or the end?'), ('comfort', 'base', 'Can you use comfort in a sentence by itself? Then it isn’t a prefix or a suffix.'), ('-able', 'suf', 'Look at the dash. It comes before able, so other letters go in front of it.'),
     ('patient', 'base', 'Patient is a whole word by itself. Which kind of piece can stand alone?'), ('im-', 'pre', 'The dash comes after im. This piece is waiting for a word to come next.'), ('-ment', 'suf', 'Nobody says ment by itself. The dash shows where it hooks on.'))
   + SWYK('Morphology', 'What is a morpheme? How can knowing prefixes and suffixes help you figure out a word you’ve never seen?', 'Write 2 or 3 sentences. Use the word <em>morpheme</em>. Give one example with a prefix or a suffix.', 'journal-morph', 'Morphology: What is a morpheme?', 'A morpheme is...'))
  + ACT('bl-teal', '2', '🔤 Vocabulary', 'Ship words from Chapter 1',
   P('Chapter 1 is full of ship words. Read each line from the book. Use the other words in the line as clues.')
   + PICKS(PICK('“...on the <strong>forecastle</strong> deck since daybreak, standing close to the rail”<br>What is a forecastle? (Say FOKE-sul.)', ('the front part of a ship’s upper deck', True, 'The word deck is right beside it, and Kit can stand there by the rail.'), ('a stone castle on a hill', False, 'It has castle in it, but Kit is standing on a ship. Look at the word right after it.'), ('the captain’s bed', False, 'Kit is standing by the rail, so she’s outside. Look for a place outdoors.')),
           PICK('“The earthen wall of the <strong>fortification</strong> that faced the river was bare and ugly”<br>What is a fortification?', ('a strong wall or building made to keep a place safe', True, 'Wall is the clue. You can see the word fort hiding in it, too.'), ('a flower garden', False, 'A garden wouldn’t be bare and ugly. What do people build out of walls of earth?'), ('a kind of fishing boat', False, 'It faces the river, but it has a wall made of earth. Would that float?')))
   + PICKS(PICK('“Just the little <strong>pinnaces</strong> in the islands. I’ve sailed on those all my life.”<br>What are pinnaces?', ('small, light boats', True, 'Kit says they’re little and that she sailed on them.'), ('tall trees', False, 'Kit sailed on them. Can you sail on a tree?'), ('sandy beaches', False, 'Islands do have beaches, but Kit sailed on these.')),
           PICK('“...hurried forward to man the <strong>capstan</strong> bars”<br>What is a capstan?', ('a big drum that sailors turn to pull in heavy rope', True, 'Sailors push on the bars to turn it. It takes a lot of muscle.'), ('a hat for the captain', False, 'Cap is a trick here. Sailors are hurrying to work at this thing, and it has bars.'), ('a window in the cabin', False, 'It has bars, but sailors hurry to work at it. What on a ship takes a whole crew?')),
           PICK('“Nat leaped ashore and caught the <strong>hawser</strong>”<br>What is a hawser?', ('a thick rope that ties a ship to a dock', True, 'The boat has just reached land, and Nat catches it so the boat won’t drift.'), ('a big sea bird', False, 'Nat has a job to do when the boat lands. Would catching a bird help?'), ('a heavy storm', False, 'You can’t catch a storm with your hands. Look for something Nat could grab.')))
   + SEC('Match them up') + P('Tap a word. Then tap its meaning.')
   + MATCH('All five ship words are matched.', ('forecastle', 'front of the upper deck', 'Think about where Kit stands at the start of the chapter. She’s by the rail.'), ('fortification', 'built to defend a place', 'Find the little word fort inside it.'), ('pinnaces', 'little boats', 'Kit sailed on these at home in the islands.'),
           ('capstan', 'turned by sailors to wind up rope', 'This one has bars, and it takes a whole crew.'), ('hawser', 'ties a ship to land', 'Nat catches this when the boat lands.'), order=[2, 4, 1, 0, 3]))
  + ACT('bl-gold', '3', '✏️ Grammar: Sentences, Fragments, and Run-Ons', 'Notice the pattern',
   KC('🔎 What do you notice?', '<p>1. The ship rolled in the wind.</p><p>2. The cold gray harbor.</p><p>3. The rope snapped the sailors shouted.</p>')
   + P('<strong>Think:</strong> one of these leaves you waiting. One of them never stops to breathe. Which is which?')
   + REVEAL('gramNotice', '🔍 Now check your thinking', '<p><strong>1 is a complete sentence.</strong> It tells who or what (the ship) and what it did (rolled in the wind).</p><p><strong>2 is a fragment.</strong> A piece is missing. What did the harbor do?</p><p><strong>3 is a run-on.</strong> Two sentences are stuck together: The rope snapped. The sailors shouted.</p>')
   + SEC('Sentence, fragment or run-on?') + P('Read each one out loud. Then tap what it is.')
   + PICKS(PICK('A gull landed on the rail and tucked in its wings.', ('Complete sentence', True, 'The gull is who, and landed and tucked tell what it did.'), ('Fragment', False, 'Ask who and did what. The gull landed. Is anything missing?'), ('Run-on', False, 'There are two actions, but only one bird is doing both. A run-on has two whole sentences.')),
           PICK('Behind the tall wooden fence.', ('Complete sentence', False, 'It tells where. Does it tell who, or what happened there?'), ('Fragment', True, 'It only tells where. We still don’t know who or what happened.'), ('Run-on', False, 'A run-on has two whole sentences. Can you find even one here?')),
           PICK('The tide turned the boat swung around.', ('Complete sentence', False, 'Count what happens. The tide turned. The boat swung around. That’s two sentences.'), ('Fragment', False, 'Nothing is missing. There’s actually too much without a stop.'), ('Run-on', True, 'The tide turned. The boat swung around. It needs a period between them.'))))
  + ACT('bl-navy', '4', '🔠 Spelling: Syllable Types Review', 'Notice the pattern',
   KC('🗂️ Clap these into beats', '<p><strong>Group A:</strong> <strong>lum</strong>-ber, <strong>dol</strong>-phin</p><p><strong>Group B:</strong> <strong>o</strong>-pen, <strong>mo</strong>-ment</p>')
   + P('<strong>Think:</strong> what kind of letter does each bold beat end with? What does the vowel sound like?')
   + REVEAL('spellNotice', '🗂️ Now name the pattern', '<p>Every <strong>syllable</strong>, or beat, has one vowel sound.</p><p><strong>Group A is closed.</strong> The syllable ends in a consonant, and the vowel is short. The m in lum closes the door on the u.</p><p><strong>Group B is open.</strong> The syllable ends in a vowel, and the vowel says its name.</p>')
   + SEC('Sort the first syllable') + P('Say the word slowly. Tap it. Then tap Closed or Open.')
   + SORT('All eight are sorted. You listened to the vowel every time.', dict(closed='Closed: short vowel', open='Open: long vowel'),
     ('captain', 'closed', 'Say cap-tain. What letter does cap end with? Is the a short or long?'), ('silent', 'open', 'Say si-lent. The first beat stops on the i. What does the i say?'), ('bonnet', 'closed', 'Say bon-net. The n closes the first beat. Listen to the o.'), ('pilot', 'open', 'Say pi-lot. The first beat ends on the i. Does the i say its name?'),
     ('hotel', 'open', 'Say ho-tel. The first beat ends on the o. Listen to that o.'), ('cabin', 'closed', 'Say cab-in. The b closes the first beat. Is the a short or long?'), ('bridle', 'open', 'Say bri-dle. The first beat ends on the i. What does the i say?'), ('signal', 'closed', 'Say sig-nal. What letter does the first beat end with?'))
   + SEC('All six kinds') + P('Open and closed are two of the six kinds of syllables. You’ll use the other four on later days.') + SIX)
  + NEXT('reading', '📖 Reading', 'You’re ready to open the book.'),
 reading=ACT('bl-navy', '📖', '📖 Reading · Chapter Introduction', 'Kit arrives in Connecticut',
   P('It’s April 1687. Kit Tyler is sixteen, and she has been at sea for five weeks. She grew up on Barbados, a warm island. Now her ship, the <em>Dolphin</em>, is sailing into Saybrook harbor in Connecticut.')
   + CALL('<strong>Pause &amp; Think after Kit jumps in:</strong> Why does everyone stare at her? What do they know that Kit doesn’t?', '⏸️')
   + CALL('<strong>Pause &amp; Think at the end:</strong> Nat tells Kit about a test. “A true witch will always float,” he says. Is he only teasing?', '⏸️'))
  + NEXT('assignment', '📬 Assignment', 'You’ve met Kit. Now write about what you noticed.'),
 qs=Q(1, 'Kit is disappointed by her first sight of Connecticut. How does the author show that Saybrook isn’t like Barbados?', 'Use at least 2 details from Chapter 1. Tell what each one shows.', 'Q1: Barbados and Saybrook', 'The author shows the difference by...')
  + Q(2, 'Kit jumps into the water to rescue a little girl’s doll. The people in the boat are shocked and angry. Why? What does that tell you about the world Kit is entering?', 'Write at least 2 sentences. Think about what they believe about swimming.', 'Q2: Why people were shocked', 'The people in the boat are shocked because...')
  + Q(3, 'By the end of Chapter 1, Kit has heard warnings from Nat and John Holbrook, and she knows what Goodwife Cruff is saying about her. What might Kit face in Connecticut?', 'Choose at least 2 of these people. Tell what each one’s words warn us about.', 'Q3: Warnings', 'These warnings tell me that Kit will...'),
 wwsub='Write from Kit’s perspective', checks=['I answered all 3 chapter questions with details from the book.', 'I finished the Morphology Show What You Know.', 'I wrote as Kit in Writer’s Workshop.', 'I copied my work and pasted it in Canvas.'])
D[1] = dict(
 listen=dict(warmup=dict(text='Hi, I’m Mr. Johnson. This year I’ll read along with you. Our first book starts on a ship in sixteen eighty-seven. A girl named Kit looks at America for the first time, and she isn’t impressed. Choose a reading lens before you meet her.'),
  words=dict(text='A long word is really small pieces stuck together. Take the word unlucky. Luck is the base word. Add a y, and lucky means you have luck. Put un in front, and now you don’t. In Word Study today, find the base word first. The other pieces only change it.'),
  reading=dict(text='Read Chapter 1 in your book. Kit does something kind, and people get angry. When you get there, stop and ask yourself why. What do they know that she doesn’t? Then come back for the Virtue Watch at the end of this tab.'),
  assignment=dict(text='You have three questions about the chapter. Go back to the book and find the exact spot for each one. After that, you’ll stand on the deck and write as Kit. Alex will share some writing first, and ask you for help.')),
 hook=dict(q='You move to a place you’ve never seen. What do you think you’d notice first?', options=[dict(t='How it looks', reply='That’s the first thing Kit notices, too.'), dict(t='How it smells', reply='Kit would understand. The ship she’s on smells terrible.'), dict(t='How people look at me', reply='Kit finds out about that very quickly.')],
  reveal=dict(line='How does it look to you?', cite='Nat, Chapter 1', then='Nat asks Kit this about Connecticut. She doesn’t want to tell him the truth. Find out why when you read Chapter 1.')),
 how=[dict(match='What Good Readers Do', do=WLENS, why='The setting of this book causes most of Kit’s problems. Watching it closely helps you see trouble coming.'),
  dict(match='Daily Oral Language', do=['Tap each gold word.', 'Type the second sentence with every mistake fixed.', 'Tap Check My Work.'], why='You’ll use this comma again when you write about the book.'),
  dict(match='Morphology', do=['Look at the three words.', 'Tap See if you cracked it.', 'Sort the word parts.', 'Answer Show What You Know in the box.'], why='This book uses a lot of long words. Taking them apart helps you read them.'),
  dict(match='Vocabulary', do=['Read each line from the book.', 'Tap what the word means.', 'Match all five words.'], why='These five words are in Chapter 1. Knowing them first makes the ship easy to picture.'),
  dict(match='Grammar', do=['Read the three examples.', 'Tap Now check your thinking.', 'Tap what each one is.'], why='Readers get lost when a sentence is missing a piece or never stops.'),
  dict(match='Spelling', do=['Clap the words.', 'Tap Now name the pattern.', 'Sort the eight words.'], why='When you know the kind of syllable, you know how the vowel sounds.'),
  dict(match='Chapter Introduction', do=['Read the chapter introduction below.', 'Open your book and read Chapter 1.', 'Then do the Virtue Watch at the end of this tab.']),
  dict(match='Chapter Thinking', do=['Read Chapter 1 first.', 'Answer each question in 2 or more sentences.', 'Use details from the book.'], why='A detail from the book shows your reader where your idea came from.'),
  dict(match='Writer’s Workshop', do=['Listen to today’s goal.', 'Play Alex’s demo and answer the question.', 'Try the practice question.', 'Write as Kit in the box.', 'Tap the three check lines.'], why='Writing as Kit helps you see the harbor the way she does.')],
 glossary=[dict(word='conflict', **{'in': 'What Good Readers Do'}, meaning='a problem or a fight between people, or inside one person')],
 virtue=dict(name='compassion', kind='sort', title='Compassion or not?', intro='Compassion means you notice that someone is hurting, and you do something kind about it. Read each moment from Chapter 1. Then tap your answer.', items=[
  dict(t='A little girl drops her doll in the harbor and cries. Kit jumps in to get it.', ok=True, why='Kit sees how upset the girl is, and she does something about it right away.'),
  dict(t='The girl begs the grown-ups to turn the boat around. Nobody answers her.', ok=False, why='They can hear her crying, but nobody helps.'),
  dict(t='Goodwife Cruff hits her daughter for making a fuss about the doll.', ok=False, why='Her daughter is already sad. Hitting her only makes it worse.'),
  dict(t='John Holbrook comes to find Kit and says he’s sorry for the way everyone acted.', ok=True, why='He knows she was treated badly, so he goes to her and says so.')]),
 game=dict(type='haul', title='Haul the Dolphin', sub='This week’s word game · 6 pulls today', after='Spelling', total=24,
  look='When there’s no wind, a sailing ship can’t move. So sailors row ahead in a small boat, drop an anchor, and pull the ship up to it with a long rope. Each word you get right is one pull. By Day 4, you’ll reach Wethersfield.',
  how=dict(do=['Say the word out loud.', 'Look at the gold syllable.', 'Tap what kind of syllable it is.', 'Tap Next pull.'], why='You’re using the same six kinds of syllables from Spelling, with new words.'),
  doneLine='Come back tomorrow, and you’ll pull the ship farther up the river.', items=[
  dict(w='napkin', parts=['nap', 'kin'], hot=0, opts=[OP, CL], a=1, yes='Nap ends in p, and the a is short.', no={'0': 'An open syllable ends in a vowel. What letter does nap end with?'}),
  dict(w='robot', parts=['ro', 'bot'], hot=0, opts=[OP, CL], a=0, yes='Ro ends in o, and the o says its name.', no={'1': 'A closed syllable ends in a consonant. What’s the last letter of ro?'}),
  dict(w='velvet', parts=['vel', 'vet'], hot=0, opts=[OP, CL], a=1, yes='Vel ends in l, and the e is short.', no={'0': 'Listen to the e in vel. Does it say its name?'}),
  dict(w='spider', parts=['spi', 'der'], hot=0, opts=[OP, CL], a=0, yes='Spi ends in i, and the i says its name.', no={'1': 'Nothing comes after the i in spi. So is anything closing it?'}),
  dict(w='basket', parts=['bas', 'ket'], hot=0, opts=[OP, CL], a=1, yes='Bas ends in s, and the a is short.', no={'0': 'Look at the end of bas. Is that letter a vowel?'}),
  dict(w='tulip', parts=['tu', 'lip'], hot=0, opts=[OP, CL], a=0, yes='Tu ends in u, and the u is long.', no={'1': 'Tu stops right on the u. Is u a consonant?'})]))

# ═════════════════════════ LESSON 1.2 ═════════════════════════
w2 = dict(title='My first impression', today='tell your first impression and prove it with a detail',
 example='A first impression is what you think right away. Then you prove it. For example: My first impression of the giant’s castle is that it’s dangerous. Bones are piled by the door. This shows that people who come here don’t always leave.',
 demo=dict(title='Alex looks at an old photo', doc='My great-grandma’s school was weird.', moves=[
  A('none', 'My grandpa gave me a photo of his mom’s old school. This is what I wrote about it.'),
  G('highlight', 'Weird could mean anything. What did you think the second you saw it?', 'weird'),
  A('replace', 'That it looked cold. My first impression of my great-grandma’s school is that it was cold.', 'My great-grandma’s school was weird.', 'My first impression of my great-grandma’s school is that it was cold.'),
  G('none', 'Now I know what you think. What do you see in the photo that makes you say cold?'),
  A('type', 'In the photo, every kid is wearing a coat inside, and there’s one little stove.', 'it was cold.', ' In the photo, every kid is wearing a coat inside, and there’s one little stove.'),
  A('type', 'And here’s what it shows. Back then, just staying warm at school was hard.', 'one little stove.', ' This shows that back then, just staying warm at school was hard.'),
  G('highlight', 'That last sentence tells me about a whole time, not just one photo. That’s what I was hoping for.', 'This shows that back then')],
  end='Now it’s your turn. What do you think of the world Kit is sailing into?',
  ask=ASK('How will you find your first impression?', ('I’ll think of one word', 'Good. Strict, lonely, slow, scary. Pick the word that fits, and then prove it.'), ('I’ll think about the people', 'Smart. How do they treat Kit? How do they treat Prudence?'),
          ('I’ll think about the ship', 'Okay. What’s it like to be stuck there for nine days?'), ('I’m not sure yet', 'Finish this out loud: If I had to live there, the hardest part would be.'))),
 guessH='Try it together: find the proof', guessSay='Tap the detail that proves the first impression.',
 guess=GUESS('My first impression of the three bears’ house is that it’s tidy. Which detail proves it?', ('The bowls are lined up from biggest to smallest.', True, 'You can see how neat it is, so your reader believes you.'),
  ('The house is in the woods.', False, 'That tells where the house is. It doesn’t show that it’s tidy.'), ('I would like to live there.', False, 'That’s how you feel about it. Proof has to come from the story.')),
 turnH='Your turn: write your first impression', turnSay='Write 3 or 4 sentences in the box.',
 prompt='What is your first impression of the world Kit is entering? Write about life in 1687 as you see it in Chapters 1 and 2. Tell your first impression, give a detail from the book, and tell what the detail shows about that time.',
 tip='You can start this way: My first impression of ___ is ___. In Chapter ___, ___. This shows that in 1687, ___.', ph='My first impression of...',
 carry=[('1.1', 'Kit sees Connecticut')],
 items=['I told my first impression.', 'I used a detail and named the chapter.', 'I told what it shows about life in 1687.'], next='Next time, you’ll make this paragraph stronger.')
PG[2] = dict(file='lesson-1-2-witch-ch2.html', subs=[(' syllable types in words from the novel.', ' syllable types in long words.')], chapters='Chapter 2', ch='Ch. 2', quote=('Doesn’t the wind ever blow on this river?', '— Kit Tyler, ' + BOOK), swyk='journal-grammar', ww=w2,
 warmup=WGRD('Good readers gather proof while they read. Today the setting is a slow, hot river, and nobody can get off the ship. Being stuck together makes people say what they really think. As you read, watch what Kit learns each time she talks to someone.', LENS, 'Read closely and gather evidence')
  + ACT('bl-teal', '✏️', 'Daily Oral Language', 'Study the model, then fix the sentence', DOL('On the still water, Captain Eaton and Nat watched the sky for clouds.',
   {'On': 'The first word of a sentence gets a capital letter.', 'water,': 'A comma comes after an opening phrase. On the still water is the opening phrase.', 'Captain Eaton': 'Captain is part of his name here, so both words get capitals.', 'clouds.': 'A period ends a sentence that tells something.'},
   'during the long delay john holbrook read until the sun went down', 'During the long delay, John Holbrook read until the sun went down.', 'His name gets two capitals. A comma comes after During the long delay, and a period goes at the end.'))
  + POEM('The Tide Rises, the Tide Falls', 'Henry Wadsworth Longfellow, first stanza', ['The tide rises, the tide falls,', 'The twilight darkens, the curlew calls;', 'Along the sea-sands damp and brown', 'The traveller hastens toward the town,', 'And the tide rises, the tide falls.'],
   'The traveler hurries, but the tide keeps going in and out. Kit is a traveler, too. What stays the same around her, even though everything in her life is changing? Say your answer out loud.')
  + NEXT('words', '🔤 Word Study', 'Next, you’ll look inside some words from this week.'),
 words=ACT('bl-plum', '1', '🌱 Morphology: Morpheme Launch', 'Find the piece that does the job',
   P('Each word below has two or three pieces. Read the word out loud. Then find the piece that does the job.')
   + PICKS(PICK('<strong>impatiently</strong><br>Which piece means <em>not</em>?', ('im-', True, 'Im- goes in front and means not, so impatiently means not patiently.'), ('patient', False, 'Patient is the base word. It means able to wait. Look at the very front.'), ('-ly', False, 'The -ly tells how someone does something. Look at the very front.')),
           PICK('<strong>disapproval</strong><br>Which piece is the base word?', ('dis-', False, 'Dis- can’t stand alone. It’s the piece that means not.'), ('approve', True, 'You can say I approve. The e drops off when -al is added.'), ('-al', False, 'The -al turns it into a noun. Which piece could be a word by itself?')))
   + PICKS(PICK('<strong>uncomfortable</strong><br>Which piece means <em>not</em>?', ('un-', True, 'Un- means not. Kit is not comfortable on this trip.'), ('comfort', False, 'Comfort is the base word. Which piece flips its meaning?'), ('-able', False, 'The -able comes at the end. A piece that means not goes in front.')),
           PICK('<strong>respectfully</strong><br>Which two suffixes were added to <em>respect</em>?', ('-ful and -ly', True, 'Respect plus -ful plus -ly. It means in a way that’s full of respect.'), ('re- and -ly', False, 'Re is part of the base word respect here. Cover up respect. What’s left?'), ('-fully and -s', False, 'There’s no s at the end. Cover up respect and split what’s left into two pieces.'))))
  + ACT('bl-teal', '2', '🔤 Vocabulary', 'Words from Chapter 2',
   P('These four words are in today’s chapter. Read each line. Use the other words as clues.')
   + PICKS(PICK('“...give the carved dolphin at the <strong>prow</strong> a fresh coat of paint”<br>What is the prow?', ('the very front of a ship', True, 'A ship’s carved figure goes at the front, where everyone can see it.'), ('a paint can', False, 'The dolphin is at the prow. It’s a place on the ship.'), ('the kitchen', False, 'A carving that gets wet and needs new paint is outside. Look for an outdoor place.')),
           PICK('“...a totally male world of <strong>rigging</strong> and canvas”<br>What is rigging?', ('the ropes and chains that hold up the sails', True, 'Canvas means sails here, and rigging goes with it.'), ('the food on a ship', False, 'Canvas is heavy cloth for sails. What would go with sails?'), ('a sailor’s song', False, 'Nat works with it, and it goes with canvas. Think about what holds up a sail.')))
   + PICKS(PICK('“...propped against a <strong>bulkhead</strong>, lost in a bulky brown volume”<br>What is a bulkhead?', ('a wall inside a ship', True, 'John is leaning on it while he reads. A volume is a book.'), ('a sailor with a big head', False, 'John is leaning back against it for hours. A person would move.'), ('a pile of books', False, 'The volume is the book. The bulkhead is what John is leaning on.')),
           PICK('“...bumped against the <strong>wharf</strong> at Wethersfield landing”<br>What is a wharf?', ('a place where ships stop and unload', True, 'The ship bumps into it when it lands.'), ('a huge wave', False, 'It’s at the landing, and it stays there. What do ships pull up to?'), ('a kind of fish', False, 'The ship bumps against it at the landing. Look for something built there.')))
   + SEC('Match them up') + P('Tap a word. Then tap its meaning.')
   + MATCH('All four are matched. You’ll see them in Chapter 2.', ('prow', 'the front end of a ship', 'Think about where the carved dolphin is.'), ('rigging', 'ropes that hold sails', 'This word goes with canvas.'), ('bulkhead', 'an inside wall on a ship', 'John leans on this while he reads.'), ('wharf', 'a dock for loading ships', 'The Dolphin bumps against this at the end of the trip.'), order=[3, 2, 0, 1]))
  + ACT('bl-gold', '3', '✏️ Grammar: Sentences, Fragments, &amp; Run-Ons', 'Identify each one',
   KC('📖 The rule', '<p>A <strong>complete sentence</strong> tells who or what, and what they did. A <strong>fragment</strong> is missing a piece. A <strong>run-on</strong> is two sentences stuck together.</p>')
   + SEC('Sentence, fragment or run-on?') + P('Read each one out loud. Then tap what it is.')
   + PICKS(PICK('The sailors pulled on the long rope.', ('Complete sentence', True, 'The sailors are who. Pulled on the long rope is what they did.'), ('Fragment', False, 'Who? The sailors. What did they do? Pulled. Nothing is missing.'), ('Run-on', False, 'There’s only one action here. A run-on has two whole sentences.')),
           PICK('All along the muddy bank.', ('Complete sentence', False, 'It tells where. Who is there, and what are they doing?'), ('Fragment', True, 'It tells where, but not who or what happened.'), ('Run-on', False, 'You’d need two whole sentences for a run-on. This isn’t even one.')))
   + PICKS(PICK('Kit was restless she wanted to get to Wethersfield.', ('Complete sentence', False, 'Read it slowly. Kit was restless. Then a new sentence starts with she.'), ('Fragment', False, 'Nothing is missing. Listen for the place where you want to stop.'), ('Run-on', True, 'Kit was restless. She wanted to get to Wethersfield. That’s two sentences.')),
           PICK('John read until the light was gone.', ('Complete sentence', True, 'John is who, and read is what he did.'), ('Fragment', False, 'Find who and did what. John read. That’s enough.'), ('Run-on', False, 'Until connects the two parts, so they aren’t just stuck together.')))
   + SWYK('Grammar', 'Is this a complete sentence, a fragment or a run-on? How do you know?<br><br><strong>Kit stared at the bare muddy landing she could not believe this was Wethersfield.</strong>', 'Name what it is. Tell how you know. Then write it the right way.', 'journal-grammar', 'Grammar: sentence, fragment or run-on?', 'This is a...'))
  + ACT('bl-navy', '4', '🔠 Spelling: Syllable Types', 'Name the kind of syllable',
   P('You know open and closed. Here are the other four kinds, too. Look them over. Then try the words.') + SIX
   + SEC('What kind is it?') + P('Say the word. Look at the bold syllable. Tap its kind.')
   + PICKS(PICK('<strong>har</strong>-bor', (RC, True, 'The r comes right after the a and changes its sound.'), (OP, False, 'Har doesn’t end in a vowel. What letter comes after the a?'), (VT, False, 'A vowel team needs two vowels together. Har has only one.')),
           PICK('can-<strong>dle</strong>', (CL, False, 'It ends in e, and you can’t hear the e. Look at the last three letters.'), (CLE, True, 'A consonant, then le, right at the end of the word.'), (OP, False, 'You don’t hear the e at all. Look at the last three letters together.')))
   + PICKS(PICK('a-<strong>wake</strong>', (CL, False, 'Listen to the a. It says its name. What’s making it do that?'), (VT, False, 'The a and the e aren’t side by side. There’s a k between them.'), (VCE, True, 'The e is quiet, and it makes the a say its name.')),
           PICK('<strong>cray</strong>-on', (CL, False, 'Cray ends in y, and the a says its name. Which two letters are working together?'), (VT, True, 'A and y work together to make one long a sound.'), (RC, False, 'There’s an r, but it comes before the vowel. It has to come after to change the sound.'))))
  + RWM('“The sails sagged limp and soundless, and the <em>Dolphin</em> rolled sickeningly in midstream.”', '— Chapter 2',
    '<div class="rwm-step-text">There’s no wind, and the ship is stuck. How would it feel to be on board? Say your answer out loud.</div>',
    '<div class="rwm-step-text">Speare is only describing the setting here. But the setting is the problem. Which two words make this place feel bad? Write them in your reading journal.</div>',
    '<div class="rwm-step-text">Write your own sentence in your reading journal. Make a place cause a problem. Use this frame:</div><div class="rwm-frame">The ___ [did something], and the ___ [had a problem].</div><div class="rwm-step-text">For example: The snow piled up past the window, and the front door wouldn’t open.</div>')
  + NEXT('reading', '📖 Reading', 'You’re ready for the river.'),
 reading=ACT('bl-navy', '📖', '📖 Reading · Chapter Introduction', 'Becalmed on the river',
   P('Wethersfield is only forty-three miles up the river, but there’s no wind. The <em>Dolphin</em> can hardly move. Kit is stuck on board with Goodwife Cruff, little Prudence, John Holbrook and Nat.')
   + CALL('<strong>Before you read:</strong> In this chapter, Nat and Kit argue about slavery. Kit’s grandfather owned enslaved people, and Kit has never questioned it. Nat describes the ships that carried people from Africa, and what he says is hard to read. He’s right that it was a terrible wrong.', '💛')
   + CALL('<strong>Pause &amp; Think after the argument:</strong> Why is Nat proud of a ship that smells like horses?', '⏸️')
   + CALL('<strong>Pause &amp; Think after Kit reads out loud:</strong> John is amazed that she can read. What does he think books are for?', '⏸️'))
  + NEXT('assignment', '📬 Assignment', 'Now write about what you noticed on the river.'),
 qs=Q(1, 'The trip up the river takes nine days. Kit can’t stand it, but John Holbrook doesn’t seem to mind. What does this show about each of them?', 'Use at least 1 detail for Kit and 1 for John.', 'Q1: Kit, John and the delay', 'Kit can’t stand the delay because...')
  + Q(2, 'Kit complains about the smell of the ship. What does Nat’s answer tell you about what his family believes?', 'Name what the Eatons believe. Use a detail from the argument.', 'Q2: What the Eatons believe', 'Nat’s answer shows that his family...')
  + Q(3, 'John is shocked that Kit has read plays. How is the world Kit comes from different from the one she’s entering?', 'Tell what reading was for in Kit’s home. Then tell what John thinks reading is for.', 'Q3: Two ideas about books', 'In Kit’s home, reading was...'),
 wwtitle='Part C: Writer’s Workshop', wwsub='First impressions: draft', checks=['I answered all 3 chapter questions with details from the book.', 'I finished the Grammar Show What You Know.', 'I wrote my first impression in Writer’s Workshop.', 'I copied my work and pasted it in Canvas.'])
D[2] = dict(
 listen=dict(warmup=dict(text='Today Kit is on a ship that won’t move. There’s no wind, and she’s stuck with people who don’t like her. Fix a sentence first. Then read a short poem about the tide, and think about what never changes, even for Kit.'),
  words=dict(text='Some vowels don’t get to work alone. In the word barn, the r grabs the a and changes its sound. In the word bone, the quiet e at the end makes the o say its name. So when you sort syllables today, find the vowel. Then look at the letter that comes after it.'),
  reading=dict(text='Read Chapter 2. Kit and Nat have an argument about slavery, and some of it is hard to read. Take your time with that part. Notice what Nat is ashamed of, and what he’s proud of. When you finish, do the Virtue Watch.'),
  assignment=dict(text='Two of today’s questions ask you to compare people. Find a detail for each person before you write. Then, in Writer’s Workshop, you’ll tell what you think of Kit’s new world, and prove it. Alex has an old photo to show you first.')),
 how=[dict(match='What Good Readers Do', do=WLENS, why='On this trip, Kit learns the rules of her new world one talk at a time.'),
  dict(match='Daily Oral Language', do=['Tap each gold word.', 'Type the second sentence with every mistake fixed.', 'Tap Check My Work.'], why='Names and opening phrases come up in almost every answer you write.'),
  dict(match='Poetry Corner', do=['Read the poem two times.', 'Think about the question.', 'Say your answer out loud.'], why='The poem is about a traveler and the sea, and so is this book.'),
  dict(match='Morphology', do=['Read each word out loud.', 'Tap the piece that does the job.'], why='Yesterday you named the pieces. Today you say what each one does.'),
  dict(match='Vocabulary', do=['Read each line from the book.', 'Tap what the word means.', 'Match all four words.'], why='All four are in Chapter 2.'),
  dict(match='Grammar', do=['Read the rule.', 'Tap what each one is.', 'Answer Show What You Know in the box.'], why='When you can spot a run-on, you can fix your own.'),
  dict(match='Spelling', do=['Look over the six kinds.', 'Say each word.', 'Tap the kind of syllable.'], why='Knowing all six kinds helps you read long words you’ve never seen.'),
  dict(match='Chapter Introduction', do=['Read the chapter introduction below.', 'Open your book and read Chapter 2.', 'Then do the Virtue Watch at the end of this tab.']),
  dict(match='Chapter Thinking', do=['Read Chapter 2 first.', 'Answer each question in 2 or more sentences.', 'Use details from the book.'], why='Today’s questions ask what a person’s words tell you about them.'),
  dict(match='Workshop', do=['Listen to today’s goal.', 'Play Alex’s demo and answer the question.', 'Try the practice question.', 'Write your first impression in the box.', 'Tap the three check lines.'], why='You’ll make this same paragraph stronger next time.')],
 glossary=[dict(word='evidence', meaning='proof; details from the book that show you’re right')],
 virtue=dict(name='compassion', kind='log', title='The kindest moment', intro='Here are three small moments from Chapter 2. Tap the one that shows the most compassion.', options=[dict(t='Prudence isn’t given much to eat. Her father secretly slips her some extra food.'), dict(t='Kit sees Prudence standing alone and moves closer. They watch a crane fly together.'), dict(t='Kit talks about her grandfather. John says gently that it must have been hard to lose him.')],
  line='Why did you choose that one? Finish the sentence.', placeholder='It shows compassion because...'),
 game=dict(type='haul', title='Haul the Dolphin', sub='This week’s word game · 6 pulls today', after='Spelling', total=24,
  look='The crew is still pulling the ship up the river. Today’s words use the three kinds of syllables you just practiced.', how=dict(do=['Say the word out loud.', 'Look at the gold syllable.', 'Tap what kind of syllable it is.', 'Tap Next pull.'], why='New words show whether you really know the kinds.'),
  doneLine='You’re halfway up the river when all twelve pulls are done.', items=[
  dict(w='corner', parts=['cor', 'ner'], hot=0, opts=[RC, VCE, VT], a=0, yes='The r comes after the o and changes its sound.', no={'1': 'There’s no e at the end of cor. What letter comes after the o?', '2': 'Cor has only one vowel. A team needs two.'}),
  dict(w='escape', parts=['es', 'cape'], hot=1, opts=[RC, VCE, VT], a=1, yes='The e is quiet, and the a says its name.', no={'0': 'There’s no r in cape. Listen to the a.', '2': 'The a and e aren’t side by side. There’s a p between them.'}),
  dict(w='sailor', parts=['sail', 'or'], hot=0, opts=[RC, VCE, VT], a=2, yes='The a and i work together to say long a.', no={'0': 'The r is in the other syllable. Look only at sail.', '1': 'Sail doesn’t end in e. Which two letters make the long a?'}),
  dict(w='turnip', parts=['tur', 'nip'], hot=0, opts=[RC, VCE, VT], a=0, yes='The r comes after the u and changes its sound.', no={'1': 'There’s no quiet e in tur. What’s right after the u?', '2': 'Tur has one vowel. What’s changing how it sounds?'}),
  dict(w='mistake', parts=['mis', 'take'], hot=1, opts=[RC, VCE, VT], a=1, yes='The quiet e makes the a say its name.', no={'0': 'There’s no r in take. What does the last letter do?', '2': 'A k comes between the a and the e, so they aren’t a team.'}),
  dict(w='raincoat', parts=['rain', 'coat'], hot=1, opts=[RC, VCE, VT], a=2, yes='The o and a work together to say long o.', no={'0': 'There’s no r in coat. Which two vowels are side by side?', '1': 'Coat ends in t. Look at the two letters in the middle.'})]))

# ═════════════════════════ LESSON 1.3 ═════════════════════════
w3 = dict(title='My first impression, revised', today='make your first impression stronger',
 example='When you revise, you fix one thing at a time. For example, I wrote: The castle is scary. I ask, what does scary look like? Then I change it. The castle has no windows, and something growls behind the door. The idea is the same. Now you can see it.',
 demo=dict(title='Alex makes a paragraph stronger', doc='My first impression of my great-grandma’s school is that it was cold. In the photo, every kid is wearing a coat inside, and there’s one little stove. This shows that it was cold.', moves=[
  A('none', 'This is my paragraph from last time. I’m checking it one line at a time.'),
  G('highlight', 'I like this part. I can see the coats and the stove.', 'every kid is wearing a coat inside'),
  G('highlight', 'But read me your first sentence. Now read me your last one.', 'This shows that it was cold.'),
  A('strike', 'Oh. I said cold two times. My last sentence doesn’t tell anything new.', ' This shows that it was cold.'),
  A('type', 'What does the photo really show? That kids had to keep themselves warm just to go to school.', 'one little stove.', ' This shows that a hundred years ago, kids had to work just to stay warm at school.'),
  A('replace', 'And I can make the stove clearer. One little stove, way in the back.', 'one little stove', 'one little stove, way in the back'),
  G('highlight', 'Now your last sentence teaches me something about that time.', 'a hundred years ago')],
  end='Now it’s your turn. Your paragraph is waiting in the box.',
  ask=ASK('What will you check first?', ('My first impression', 'Good. Is it one clear idea? Could you say it in one sentence?'), ('My detail', 'Look at it again. Could a friend picture it? If not, add one more thing.'),
          ('My “This shows” sentence', 'That was my problem, too. Make sure it tells something new.'), ('I’m not sure yet', 'Read it out loud. Stop at the first spot that sounds plain. Start there.'))),
 guessH='Try it together: which one is stronger?', guessSay='Tap the sentence that tells something new about the time.',
 guess=GUESS('An old letter took three weeks to arrive. Which sentence tells what that shows?', ('This shows that long ago, people waited weeks to hear from each other.', True, 'It takes one letter and tells you about life back then.'),
  ('This shows that the letter took three weeks.', False, 'It says the same thing over again. What did waiting that long mean for people?'), ('This shows that I like letters.', False, 'That’s about you. The sentence should tell about life long ago.')),
 turnH='Your turn: revise your first impression', turnSay='Make your changes right in the box.',
 prompt='Read your first impression out loud. Fix one thing at a time. Then add one detail from Chapter 3 that fits your idea, or change your idea if Chapter 3 changed your mind.',
 tip='Check these: one clear first impression, a detail with its chapter, and a “This shows” sentence that tells something new.', ph='My first impression of...',
 carry=[('1.2', 'My first impression')], fill=True,
 items=['I changed at least one thing right in the box.', 'I added a detail from Chapter 3.', 'My “This shows” sentence tells something new.'], next='Next time, you’ll write about what surprised Kit most.', min=60)
PG[3] = dict(file='lesson-1-3-witch-ch3.html', chapters='Chapter 3', ch='Ch. 3', quote=('I have come to stay with you.', '— Kit Tyler, ' + BOOK), swyk='journal-spelling', ww=w3,
 warmup=WGRD('Good readers watch how people react. Kit has just landed on her aunt’s doorstep, and nobody knew she was coming. Every person in the house shows you a rule of this new world. As you read, watch what each person looks at first: Kit’s face, her clothes or her trunks.', LENS, 'Step back and notice the world Kit is entering')
  + ACT('bl-teal', '✏️', 'Daily Oral Language', 'Study the model, then fix the sentence', DOL('Judith touched the gloves and smiled, but her father frowned.',
   {'Judith': 'A name always gets a capital letter.', 'smiled,': 'Two whole sentences are joined here, so a comma comes before but.', 'but': 'But joins the two sentences and shows a change.', 'frowned.': 'A period ends a sentence that tells something.'},
   'mercy stood up slowly and judith took kits cloak', 'Mercy stood up slowly, and Judith took Kit’s cloak.', 'All three names get capitals. A comma comes before and, because it joins two whole sentences. The cloak belongs to Kit, so Kit’s needs an apostrophe.'))
  + NEXT('words', '🔤 Word Study', 'Next, you’ll build some words yourself.'),
 words=ACT('bl-plum', '1', '🌱 Morphology: Morphemes', 'Put the pieces together',
   P('Now you put the pieces together. Say the whole word before you type it. For example, <strong>un + lock + ed = unlocked</strong>.')
   + FILL('All four words are built.', ('dis + respect + ful = {}', 'disrespectful', 'Check disrespectful: dis, then respect, then ful with one l. Leave nothing out.'.replace('disrespectful', 'the first word')), ('un + comfort + able = {}', 'uncomfortable', 'In the second word, write all of comfort. The t is still there.'),
     ('im + patient + ly = {}', 'impatiently', 'In the third word, write all of patient and then add ly. Don’t drop the t.'), ('dis + agree + ment = {}', 'disagreement', 'In the fourth word, agree keeps both of its e’s before ment.'))
   + ALOUD('Choose one of the words. Tell what each piece means.'))
  + ACT('bl-teal', '2', '🔤 Vocabulary: Use It', 'Words from Chapter 3',
   KC('📖 Today’s words', '<p><strong>settlement</strong>: a small new town where people have just begun to live</p><p><strong>clapboards</strong> (say KLAB-erds): thin boards that cover the outside of a house</p><p><strong>threshold</strong>: the doorway where you step into a house</p><p><strong>pewter</strong>: a dull gray metal used for cups and plates</p>')
   + SEC('Use the words') + P('Type the word that fits each sentence.')
   + FILL('All four fit. You’ll meet these words in Chapter 3.', ('A muddy road and a few farms made up the whole {}.', 'settlement', 'The first sentence needs a word for a small place where people live.'), ('Rain had turned the {} on the front of the house gray.', 'clapboards', 'The second sentence is about the outside of a house. Check the spelling, too.'),
     ('The visitor stopped on the {} and waited to be asked in.', 'threshold', 'The third sentence needs the spot where you step inside.'), ('She filled a {} mug with water.', 'pewter', 'The fourth sentence needs what the mug is made of.'))
   + ALOUD('Use one of the words in a sentence about your own home.'))
  + ACT('bl-gold', '3', '✏️ Grammar: Complete Sentences', 'Fix fragments and run-ons',
   P('A fragment needs its missing piece. A run-on needs a stop, or a comma and a joining word like <em>and</em>, <em>but</em> or <em>so</em>.')
   + PICKS(PICK('<strong>Fix it:</strong> The door creaked a dog barked.', ('The door creaked, and a dog barked.', True, 'The comma and the word and join the two sentences.'), ('The door creaked, a dog barked.', False, 'A comma can’t join two sentences alone. It needs a word like and beside it.'), ('The door creaked a dog and barked.', False, 'Now it sounds like the door did something to the dog. Find where the first sentence ends.')),
           PICK('<strong>Fix it:</strong> The man in the leather coat.', ('The man, in the leather coat.', False, 'A comma doesn’t tell what he did. What’s missing is an action.'), ('The tall man in the leather coat.', False, 'Now we know he’s tall. We still don’t know what he did.'), ('The man in the leather coat pointed down the road.', True, 'Now we know who, and what he did.')))
   + PICKS(PICK('<strong>Fix it:</strong> The trunks were heavy the sailors carried them anyway.', ('The trunks were heavy, but the sailors carried them anyway.', True, 'But shows the surprise: they were heavy, and the sailors did it anyway.'), ('The trunks were heavy but, the sailors carried them anyway.', False, 'The comma is close. It goes before the joining word.'), ('The trunks were heavy so the sailors, carried them anyway.', False, 'The comma splits the sailors from what they did. It goes before the joining word.')))
   + JOURNAL('Write this run-on as two sentences: <em>The kettle boiled the kitchen filled with steam.</em>'))
  + ACT('bl-navy', '4', '🔠 Spelling: Syllable Types', 'Split the words',
   P('First, find where each word splits. Say it slowly, and listen for the beats.')
   + PICKS(PICK('<strong>threshold</strong>', ('thresh · old', True, 'Thresh is one beat. The s and h stay together.'), ('thre · shold', False, 'Say thre. Did you mean to say thresh? Keep the sh with the first beat.')), PICK('<strong>fireplace</strong>', ('fi · replace', False, 'That says replace. Look for two smaller words inside.'), ('fire · place', True, 'It’s two words put together, so it splits between them.')), PICK('<strong>wooden</strong>', ('woo · den', False, 'Woo and wood sound different. Which one do you hear?'), ('wood · en', True, 'Wood is the base word, so keep it together.')))
   + SEC('The six kinds') + SIX
   + SWYK('Spelling', 'Write one word for each kind of syllable: closed, open, silent e, vowel team, r-controlled and consonant-le.', 'Write six words and label each one. Use new words, not the ones on this page. For example: stone, silent e. You can look in Chapter 3.', 'journal-spelling', 'Spelling: one word for each kind of syllable', 'closed: ...'))
  + RWM('“High Street indeed! No more than a cow path!”', '— Chapter 3',
    '<div class="rwm-step-text">Kit is on her way to her uncle’s house. What did she think High Street would look like? What does she find? Say your answer out loud.</div>',
    '<div class="rwm-step-text">Speare describes a muddy road, but she lets you hear Kit’s voice. How does Kit feel about her new town? Which word tells you? Write it in your reading journal.</div>',
    '<div class="rwm-step-text">Write two short sentences in your reading journal about a place that let you down. Let us hear how you feel. For example: Water park indeed! One slide and a puddle!</div>')
  + NEXT('reading', '📖 Reading', 'Kit is almost at her aunt’s door.'),
 reading=ACT('bl-navy', '📖', '📖 Reading · Chapter Introduction', 'Arrival in Wethersfield',
   P('Kit walks to her uncle’s house in wet shoes, with sailors carrying her trunks. Her aunt and uncle don’t know she’s coming. In this chapter, you’ll meet Aunt Rachel, Uncle Matthew and Kit’s cousins, Judith and Mercy.')
   + CALL('<strong>Before you read:</strong> Kit tells how she paid for her trip. She sold an enslaved girl who had been with her for twelve years. The book uses an old word for Black people here that we don’t use today. Kit talks about the girl as something she had to give up. The girl was a person, and nobody asked her.', '💛')
   + CALL('<strong>Pause &amp; Think after Rachel says “Margaret!”:</strong> Who does she think she sees?', '⏸️')
   + CALL('<strong>Pause &amp; Think after Matthew shakes Kit’s hand:</strong> He tells her she’s welcome. Why doesn’t she believe him?', '⏸️'))
  + NEXT('assignment', '📬 Assignment', 'You’ve met the Wood family. Now write about them.'),
 qs=Q(1, 'When Rachel opens the door, she whispers, “Margaret!” What does this moment tell you about Rachel and the years since she left England?', 'Use at least 2 details from the chapter.', 'Q1: Rachel and “Margaret!”', 'This moment shows that Rachel...')
  + Q(2, 'Compare the way Judith and Mercy act when they meet Kit. What does it tell you about each of them?', 'Use at least 1 detail for each cousin.', 'Q2: Judith and Mercy', 'When Judith meets Kit, she...')
  + Q(3, 'Matthew says Kit is welcome, but he isn’t warm to her. Why do you think he acts this way?', 'Use at least 1 detail about what he says, does or looks at.', 'Q3: Matthew’s welcome', 'I think Matthew acts this way because...'),
 wwtitle='Part C: Writer’s Workshop', wwsub='First impressions: revise', checks=['I answered all 3 chapter questions with details from the book.', 'I finished the Spelling Show What You Know.', 'I revised my first impression in Writer’s Workshop.', 'I copied my work and pasted it in Canvas.'])
D[3] = dict(
 listen=dict(warmup=dict(text='Kit is about to knock on her aunt’s door, and nobody knows she’s coming. How would you feel? Warm up with one sentence, and choose a lens. Today, watch what each person looks at first. It might be a face. It might be a dress.'),
  words=dict(text='Read this out loud with me. The dog barked the baby woke up. Did you run out of breath? That’s two sentences stuck together. Put a period after barked, and each one gets its own turn. Do that today. Read it out loud, and listen for the spot where you want to stop.'),
  reading=dict(text='Read Chapter 3. You’ll meet four new people in one kitchen, so go slowly. Kit also tells how she paid for her trip, and it’s a hard part to read. When you finish, there’s a Virtue Watch at the end of this tab.'),
  assignment=dict(text='You’ve got three questions about the Wood family. After that, your first impression from last time is already in the Writer’s Workshop box. Chapter 3 may have changed your mind. That’s fine. Change it, and keep the parts that still fit.')),
 how=[dict(match='What Good Readers Do', do=WLENS, why='The first thing a person looks at tells you what matters to them.'),
  dict(match='Daily Oral Language', do=['Tap each gold word.', 'Type the second sentence with every mistake fixed.', 'Tap Check My Work.'], why='You’ll need this comma to fix run-ons today.'),
  dict(match='Morphology', do=['Say each word out loud.', 'Type the whole word.', 'Tap Check My Work.'], why='If you can build a long word, you can spell it.'),
  dict(match='Vocabulary', do=['Read today’s words.', 'Type the word that fits.', 'Tap Check My Work.'], why='These words help you picture Kit’s new home.'),
  dict(match='Grammar', do=['Read each broken sentence.', 'Tap the best way to fix it.', 'Fix one in your journal.'], why='You’ll use these fixes when you revise today.'),
  dict(match='Spelling', do=['Tap where each word splits.', 'Look over the six kinds.', 'Answer Show What You Know in the box.'], why='Finding your own words shows that you know the kinds.'),
  dict(match='Chapter Introduction', do=['Read the chapter introduction below.', 'Open your book and read Chapter 3.', 'Then do the Virtue Watch at the end of this tab.']),
  dict(match='Chapter Thinking', do=['Read Chapter 3 first.', 'Answer each question in 2 or more sentences.', 'Use details from the book.'], why='You’re learning about people by watching what they do.'),
  dict(match='Workshop', do=['Listen to today’s goal.', 'Play Alex’s demo and answer the question.', 'Try the practice question.', 'Make your changes right in the box.', 'Tap the three check lines.'], why='Real writers change their work more than once.')],
 glossary=[dict(word='react', **{'in': 'What Good Readers Do'}, meaning='what a person does or feels because something happened')],
 virtue=dict(name='compassion', kind='meter', title='How much compassion?', intro='', moment='Matthew is asking Kit hard questions. Rachel puts a hand on Kit’s arm. She’s timid with her husband, but she speaks up. She tells him that they’re the only family Kit has.', ask='How much compassion does Rachel show here?',
  scale=['None', 'A little', 'Some', 'A lot', 'As much as she can'], line='Why did you choose that? Finish the sentence.', placeholder='I chose this because...', take='I’d put it pretty high. Rachel is nervous around her husband, and she still speaks up for Kit. It’s harder to be kind when someone is frowning at you.'),
 game=dict(type='haul', title='Haul the Dolphin', sub='This week’s word game · 6 pulls today', after='Spelling', total=24,
  look='You’ve got a long rope and a strong crew. Today you’ll mix consonant-le with open and closed syllables.', how=dict(do=['Say the word out loud.', 'Look at the gold syllable.', 'Tap what kind of syllable it is.', 'Tap Next pull.'], why='Mixing the kinds makes you look at every word closely.'),
  doneLine='You can almost see the landing at Wethersfield.', items=[
  dict(w='kettle', parts=['ket', 'tle'], hot=1, opts=[OP, CL, CLE], a=2, yes='A t, then le, at the end of the word.', no={'0': 'You can’t hear the e. Look at all three letters.', '1': 'It doesn’t end in a consonant. Look at all three letters.'}),
  dict(w='music', parts=['mu', 'sic'], hot=0, opts=[OP, CL, CLE], a=0, yes='Mu ends in u, and the u says its name.', no={'1': 'What letter does mu end with? Is anything closing it?', '2': 'Consonant-le comes at the end of a word. This is the beginning.'}),
  dict(w='sunset', parts=['sun', 'set'], hot=0, opts=[OP, CL, CLE], a=1, yes='Sun ends in n, and the u is short.', no={'0': 'Sun ends in n. Is n a vowel?', '2': 'There’s no le here. What letter does sun end with?'}),
  dict(w='puddle', parts=['pud', 'dle'], hot=1, opts=[OP, CL, CLE], a=2, yes='A d, then le, at the end of the word.', no={'0': 'The e is quiet. Look at the last three letters.', '1': 'It ends in e, not a consonant. Look at the last three letters.'}),
  dict(w='cradle', parts=['cra', 'dle'], hot=0, opts=[OP, CL, CLE], a=0, yes='Cra ends in a, and the a says its name.', no={'1': 'Cra stops on the a. Nothing closes it.', '2': 'The dle is the other part. Look at the gold part.'}),
  dict(w='lantern', parts=['lan', 'tern'], hot=0, opts=[OP, CL, CLE], a=1, yes='Lan ends in n, and the a is short.', no={'0': 'Listen to the a in lan. Does it say its name?', '2': 'Look at the last letter of lan. There’s no le.'})]))

# ═════════════════════════ LESSON 1.4 ═════════════════════════
w4 = dict(title='What surprised Kit most', today='name one surprise and tell why it matters',
 example='Say what the surprise is. Then use because to tell why it matters. For example: The third pig was surprised when the wolf came down the chimney, because he thought his brick house was safe. Now you know what surprised him, and why.',
 demo=dict(title='Alex writes about the first day at a new school', doc='A lot of things surprised me at my new school.', moves=[
  A('none', 'This is about my first day at my new school.'),
  G('highlight', 'A lot of things? I can’t picture a lot of things. Which one surprised you most?', 'A lot of things'),
  A('replace', 'Lunch. It was at 10:30 in the morning! What surprised me most was that lunch was at 10:30.', 'A lot of things surprised me at my new school.', 'What surprised me most at my new school was that lunch was at 10:30.'),
  G('none', 'That’s early! Why did that matter to you?'),
  A('type', 'It mattered because I wasn’t hungry, and then I was starving by math.', 'was at 10:30.', ' It mattered because I wasn’t hungry yet, and I was starving by math.'),
  A('type', 'And it made me feel like I didn’t know the rules there.', 'starving by math.', ' It made me feel like everyone knew the rules except me.'),
  G('highlight', 'So it wasn’t really about lunch. You felt new. That’s the part that matters.', 'everyone knew the rules except me')],
  end='Now it’s your turn. Pick one surprise from Kit’s first day.',
  ask=ASK('Where will you look for Kit’s surprise?', ('The part with the trunks', 'Good. What did she think would happen when she gave her cousins presents?'), ('The part with the work', 'Smart. Who did the work in the house where she grew up?'),
          ('The end of the chapter', 'Oh, that part’s sad. What does she hear on the stairs?'), ('I’m not sure yet', 'Flip through Chapter 4. Stop when Kit looks shocked, hurt or confused.'))),
 guessH='Try it together: find the why', guessSay='Tap the sentence that tells why the surprise matters.',
 guess=GUESS('Cinderella was surprised when her coach turned back into a pumpkin. Which sentence tells why it matters?', ('It mattered because now she had to walk home in the dark.', True, 'It tells what the surprise did to her.'),
  ('The pumpkin was orange and round.', False, 'That tells what a pumpkin looks like. What did it change for Cinderella?'), ('She was very surprised.', False, 'We know that already. Look for the word because.')),
 turnH='Your turn: write about Kit’s surprise', turnSay='Write 2 or 3 sentences in the box.',
 prompt='Think about Kit’s first full day in the Wood household. What is one thing she has learned about her new life that she did not expect? Explain what surprised her most and why.',
 tip='Name something specific that surprised Kit, and explain why it matters. You can use the word because.', ph='What surprised Kit most was...',
 carry=[('1.3', 'My first impression, revised')],
 items=['I named one thing that surprised Kit.', 'I used a detail from Chapter 4.', 'I told why it matters to her.'], next='Next week, you’ll go to Meeting with Kit and write as her again.')
PG[4] = dict(file='lesson-1-4-witch-ch4.html', subs=[('utilize syllable types in a challenge', 'use syllable types'), (' to decode multisyllabic words.', ' to read long words.')], chapters='Chapter 4', ch='Ch. 4', quote=('you will fit yourself to our ways', '— Uncle Matthew, ' + BOOK), swyk='journal-vocab', ww=w4,
 warmup=WGRD('Good readers look back before they go on. You’ve watched Kit go from a ship to a muddy landing to her uncle’s kitchen. Each place had its own rules. As you read, watch for the moment Kit finds out what her new family expects from her.', LENS, 'Look back at the whole week')
  + ACT('bl-teal', '✏️', 'Daily Oral Language', 'Study the model, then fix the sentence', DOL('Kit’s trunks held silk dresses, soft gloves, and her grandfather’s things.',
   {'Kit’s': 'The trunks belong to Kit, so her name gets an apostrophe and an s.', 'dresses,': 'Commas go between the things in a list.', 'grandfather’s': 'The things belonged to her grandfather, so this word gets an apostrophe and an s.', 'things.': 'A period ends a sentence that tells something.'},
   'mercys new shawl was blue soft and warm', 'Mercy’s new shawl was blue, soft, and warm.', 'The shawl belongs to Mercy, so Mercy’s gets an apostrophe. Commas go between the three words in the list.'))
  + POEM('Sea Fever', 'John Masefield, second stanza', ['I must go down to the seas again, for the call of the running tide', 'Is a wild call and a clear call that may not be denied;', 'And all I ask is a windy day with the white clouds flying,', 'And the flung spray and the blown spume, and the sea-gulls crying.'],
   'The speaker misses the sea so much that it seems to call him. Which words show how strong that feeling is? What might Kit miss from her own island? Say your answer out loud.')
  + NEXT('words', '🔤 Word Study', 'Next is your last day with this week’s words.'),
 words=ACT('bl-plum', '1', '🌱 Morphology: Morpheme Launch', 'Explain how the pieces make the meaning',
   P('Use the pieces to work out each meaning. Tap a word. Then tap what it means.')
   + MATCH('All four are matched. The pieces told you the meaning.', ('disapproval', 'a feeling that something is wrong', 'Dis- means not. Approve means to think something is good. Put them together.'), ('uncomfortable', 'not at ease', 'Un- means not. What does comfort feel like?'), ('impatiently', 'in a way that can’t wait', 'The -ly means in a ___ way. What is a patient person good at?'), ('respectable', 'proper and well thought of', 'This one has no piece that means not. Find respect in it.'), order=[1, 3, 0, 2])
   + ALOUD('Choose one word. Tell how each piece helps make its meaning.'))
  + ACT('bl-teal', '2', '🔤 Vocabulary', 'Cloth words from Chapter 4',
   P('In Chapter 4, Kit opens her trunks. These five words are all about cloth. Try them before you read.')
   + PICKS(PICK('“...a bright peacock blue <strong>paduasoy</strong>”<br>What is paduasoy? (Say PAJ-uh-soy.)', ('a rich, heavy silk', True, 'It’s one of Kit’s fancy dresses, and it’s bright peacock blue.'), ('a kind of soup', False, 'Soy is a trick. Judith can’t take her eyes off it, and then she puts it on.'), ('a rough wool blanket', False, 'It comes out of Kit’s trunk of fine clothes. Would it be rough?')),
           PICK('“Dropping her own <strong>homespun</strong> skirt”<br>What is homespun?', ('plain cloth made at home', True, 'You can see both words: home and spun. Spinning is how thread is made.'), ('cloth from a fancy store', False, 'Look at the two small words inside it.'), ('a toy top', False, 'It does say spun, but Judith is wearing it.')))
   + SEC('Match them up') + P('Tap a word. Then tap its meaning.')
   + MATCH('All five are matched.', ('paduasoy', 'rich silk', 'This is what Judith’s blue dress is made of.'), ('homespun', 'plain cloth made in the home', 'Split it into two small words.'), ('calico', 'cotton cloth, often with a print', 'Kit puts this on to help with the work. It’s a light, everyday cloth.'), ('carding', 'combing wool before it’s spun', 'This one ends in -ing. It’s a job, not a cloth.'), ('indigo', 'a deep blue dye', 'This one is a color you can buy.'), order=[3, 0, 4, 2, 1])
   + SWYK('Vocabulary', 'Choose two of today’s words. Write a sentence with each one.', 'Put a clue in each sentence, so a reader could guess what the word means. For example: The pewter cup felt cold and heavy, like any metal cup.', 'journal-vocab', 'Vocabulary: two sentences', 'My first word is...'))
  + ACT('bl-gold', '3', '✏️ Grammar: Complete Sentences', 'Explain why it matters',
   KC('🔎 Two ways to say it', '<p><strong>Complete sentence:</strong> There were ribbons on every sleeve.</p><p><strong>Fragment:</strong> Ribbons everywhere!</p>')
   + P('Writers use complete sentences so their ideas are clear. Once in a while, they use a fragment on purpose. It sounds quick and surprised, the way people talk.')
   + PICKS(PICK('Your teacher asks why Matthew is angry. Which answer should you write?', ('Because of the dresses.', False, 'That’s a fragment. Your reader has to guess the rest.'), ('Matthew is angry because the dresses seem vain to him.', True, 'It tells who, and what he thinks. Nobody has to guess.'), ('The dresses, the ribbons, the gloves.', False, 'That’s only a list. What about them?')),
           PICK('In a story, a girl opens a box and gasps. Which line sounds the most surprised?', ('She saw that there was a kitten inside the box.', False, 'It’s complete, but it’s slow. Which one sounds like a gasp?'), ('A kitten!', True, 'It’s a fragment, and it works. You hear her surprise.'), ('The box contained one small kitten.', False, 'That sounds like a report. Which one sounds like a gasp?')))
   + ALOUD('Tell when you need a complete sentence, and when a fragment can work.'))
  + ACT('bl-navy', '4', '🔠 Spelling: Syllable Types', 'Break apart long words',
   P('Long words are easier one syllable at a time. Look at each bold syllable. Tap its kind.')
   + PICKS(PICK('plan-<strong>ta</strong>-tion', (OP, True, 'Ta ends in a, and the a says its name.'), (CL, False, 'What letter does ta end with?'), (RC, False, 'There’s no r here. Listen to the a.')), PICK('com-<strong>for</strong>-ta-ble', (VT, False, 'A team needs two vowels side by side. For has only one.'), (RC, True, 'The r comes after the o and changes its sound.'), (OP, False, 'For ends in r, not a vowel.')), PICK('dis-ap-<strong>point</strong>-ment', (CL, False, 'It does end in consonants. But look at the two vowels in the middle.'), (VT, True, 'The o and i work together to make one sound.'), (VCE, False, 'There’s no e at the end of point.')))
   + SEC('Split them yourself') + P('Type the first syllable of each word.')
   + FILL('All four are split.', ('punishment: {} · ish · ment', 'pun', 'For punishment, clap it. The first beat closes with n.'), ('human: {} · man', 'hu', 'For human, the first beat ends on the vowel.'), ('settlement: {} · tle · ment', 'set', 'For settlement, there are two t’s. One stays with each side.'), ('legal: {} · gal', 'le', 'For legal, listen to the e. It says its name, so nothing closes it.')))
  + NEXT('reading', '📖 Reading', 'It’s time for Kit’s first day with her new family.'),
 reading=ACT('bl-navy', '📖', '📖 Reading · Chapter Introduction', 'Kit settles into the Wood household',
   P('It’s still Kit’s first morning. Judith can’t stop looking at the seven trunks, so Kit opens them. She wants to share what she has. Then the door opens.')
   + CALL('<strong>Before you read:</strong> At the end of the chapter, Judith says something mean about Kit and slavery. People in this family disagree about Kit, and Kit hears them.', '💛')
   + CALL('<strong>Pause &amp; Think after Matthew comes in:</strong> He lets Mercy keep one thing. What does that tell you about him?', '⏸️')
   + CALL('<strong>Pause &amp; Think after Kit talks to Mercy:</strong> Why does Kit tell her secret to Mercy?', '⏸️'))
  + NEXT('assignment', '📬 Assignment', 'Kit’s first day is over. Now write about it.'),
 qs=Q(1, 'Matthew makes Judith give back the dress. He uses the words “frippery” and “vanity.” What does this tell you about what matters in this house?', 'Use at least 2 details from the chapter.', 'Q1: What matters in the Wood house', 'Matthew’s words show that...')
  + Q(2, 'Kit tells Mercy the real reason she left Barbados. Why does she trust Mercy and not the others?', 'Use at least 1 detail that shows what Mercy is like.', 'Q2: Why Kit trusts Mercy', 'Kit trusts Mercy because...')
  + Q(3, '<strong>Look back at the week.</strong> How have Kit’s ideas about Connecticut changed from Chapter 1 to Chapter 4?', 'Use 1 detail from an earlier chapter and 1 from Chapter 4.', 'Q3: How Kit’s ideas changed', 'At first, Kit thought...'),
 wwsub='A reflective response tied to the reading', checks=['I answered all 3 chapter questions with details from the book.', 'I finished the Vocabulary Show What You Know.', 'I wrote about Kit’s surprise in Writer’s Workshop.', 'I copied my work and pasted it in Canvas.'])
D[4] = dict(
 listen=dict(warmup=dict(text='It’s the last lesson of the week. You’ll read part of a poem by someone who misses the sea. Kit might know that feeling. Think about what she left behind when she got on that ship. What would you miss most?'),
  words=dict(text='Which one sounds more surprised? There is a mouse on my pillow. Or this: A mouse! On my pillow! The second one isn’t a complete sentence, and that’s why it jumps out at you. Writers do that on purpose sometimes. In Grammar today, you’ll decide when it works.'),
  reading=dict(text='Read Chapter 4. Kit wants her new family to like her, so she opens her trunks. Watch what each person does with a present. Not everyone says thank you. Then think back over the week, and finish with the Virtue Watch.'),
  assignment=dict(text='The last question asks about the whole week, so look back at an earlier chapter. Then you’ll write about what surprised Kit most. Pick one surprise, and tell why it matters to her. When you’re done, the Check-In is all that’s left.')),
 how=[dict(match='What Good Readers Do', do=WLENS, why='Looking back shows you how much Kit has learned in one week.'),
  dict(match='Daily Oral Language', do=['Tap each gold word.', 'Type the second sentence with every mistake fixed.', 'Tap Check My Work.'], why='You’ll write about things that belong to people in this story.'),
  dict(match='Poetry Corner', do=['Read the poem two times.', 'Think about the questions.', 'Say your answer out loud.'], why='The poem helps you think about what Kit misses.'),
  dict(match='Morphology', do=['Use the pieces to find the meaning.', 'Match all four words.', 'Explain one word out loud.'], why='When you can explain it, you know it.'),
  dict(match='Vocabulary', do=['Tap what each word means.', 'Match all five words.', 'Answer Show What You Know in the box.'], why='Clothes start a fight in this chapter, so the cloth words matter.'),
  dict(match='Grammar', do=['Read the two examples.', 'Tap the best answer.', 'Explain it out loud.'], why='Good writers know the rule and know when to break it.'),
  dict(match='Spelling', do=['Tap the kind of each bold syllable.', 'Type the first syllable.', 'Tap Check My Work.'], why='You can read a very long word one syllable at a time.'),
  dict(match='Chapter Introduction', do=['Read the chapter introduction below.', 'Open your book and read Chapter 4.', 'Then do the Virtue Watch at the end of this tab.']),
  dict(match='Chapter Thinking', do=['Read Chapter 4 first.', 'Answer each question in 2 or more sentences.', 'For Question 3, look back at an earlier chapter.'], why='Question 3 brings the whole week together.'),
  dict(match='Writer’s Workshop', do=['Listen to today’s goal.', 'Play Alex’s demo and answer the question.', 'Try the practice question.', 'Write about Kit’s surprise in the box.', 'Tap the three check lines.'], why='A surprise shows you what a character expected.')],
 glossary=[dict(word='expects', **{'in': 'What Good Readers Do'}, meaning='thinks something should happen')],
 virtue=dict(name='compassion', kind='best', title='Compassion this week', intro='You’ve watched for compassion in four chapters. Here are three moments from Chapter 4. Tap the one you’d put at the top.', options=[dict(t='Rachel stops her own work to take corn bread to a sick widow.'), dict(t='Kit finds a soft blue shawl in her trunk and puts it on Mercy’s shoulders.'), dict(t='Kit asks if she was wrong to come. Mercy tells her she did exactly right.')],
  line='What makes it stand out? Finish the sentence.', placeholder='This one stands out because...'),
 game=dict(type='haul', title='Haul the Dolphin', sub='This week’s word game · the last 6 pulls', after='Spelling', total=24,
  look='Wethersfield is just ahead. Today’s words can be any of the six kinds.', how=dict(do=['Say the word out loud.', 'Look at the gold syllable.', 'Tap what kind of syllable it is.', 'Tap Next pull.'], why='This is the whole week’s spelling in one game.'),
  doneLine='If you’ve done all four days, the Dolphin is at Wethersfield.', items=[
  dict(w='turtle', parts=['tur', 'tle'], hot=1, opts=[RC, CLE, OP], a=1, yes='A t, then le, at the end of the word.', no={'0': 'The r is in the other part. Look at the gold part.', '2': 'You can’t hear the e. Look at all three letters.'}),
  dict(w='beneath', parts=['be', 'neath'], hot=1, opts=[VT, CL, VCE], a=0, yes='The e and a work together to say long e.', no={'1': 'It ends in th, but look at the two vowels side by side.', '2': 'It doesn’t end in e. Which two vowels are together?'}),
  dict(w='compete', parts=['com', 'pete'], hot=1, opts=[CL, VT, VCE], a=2, yes='The last e is quiet, and the first e says its name.', no={'0': 'Listen to the first e. It says its name. What makes it do that?', '1': 'The two e’s aren’t side by side.'}),
  dict(w='garden', parts=['gar', 'den'], hot=0, opts=[OP, RC, CL], a=1, yes='The r comes after the a and changes its sound.', no={'0': 'Gar ends in r. Is r a vowel?', '2': 'It does end in a consonant. But that a isn’t short. Which letter changes it?'}),
  dict(w='zero', parts=['ze', 'ro'], hot=0, opts=[OP, CL, RC], a=0, yes='Ze ends in e, and the e says its name.', no={'1': 'Nothing comes after the e in ze.', '2': 'The r is in the next syllable. Look at the gold part.'}),
  dict(w='insect', parts=['in', 'sect'], hot=0, opts=[VT, OP, CL], a=2, yes='In ends in n, and the i is short.', no={'0': 'A team needs two vowels. In has one.', '1': 'What letter does in end with?'})]))

C = 'https://commons.wikimedia.org/wiki/File:'
def ART(f, title, alt, look, btn, who, date, lic, url): return dict(tab='top', file='assets/art/witch/' + f, title=title, alt=alt, look=look, lookBtn=btn, creator=who, date=date, license=lic, url=C + url)
D[1]['art'] = ART('van-de-velde-calm.jpg', 'Calm: Dutch Ships Coming to Anchor', 'A painting of tall wooden sailing ships with gray sails on smooth water, with small rowboats beside them.',
 'Willem van de Velde painted these Dutch ships about twenty years before Kit’s story. The small boats carry people between the ships and the shore. Kit’s ship has a boat like that, too. Watch for what happens in it.', 'Tap to learn about these ships', 'Willem van de Velde the Younger', 'about 1665–1670', 'Public domain, via Wikimedia Commons', 'Willem_van_de_Velde_(II)_-_Calm_-_Dutch_Ships_Coming_to_Anchor_-_WGA24523.jpg')
D[2]['art'] = ART('cole-oxbow.jpg', 'The Oxbow (The Connecticut River near Northampton)', 'A painting of a wide river curving through yellow fields, seen from a dark green hill with a broken tree.',
 'This is the same river Kit sails on. Thomas Cole painted it in 1836, about 150 years after the story. This spot is in Massachusetts, farther up the river than Kit goes. Notice how much the river bends.', 'Tap to learn about this river', 'Thomas Cole', '1836', 'Public domain (The Metropolitan Museum of Art, via Wikimedia Commons)', 'Cole_Thomas_The_Oxbow_(The_Connecticut_River_near_Northampton_1836).jpg')
D[3]['art'] = ART('hobbema-avenue-middelharnis.jpg', 'The Avenue at Middelharnis', 'A painting of a muddy dirt road with wheel tracks, running between tall thin trees toward a small village.',
 'Meindert Hobbema painted this village road in the Netherlands in 1689, two years after Kit’s story takes place. Look at the tracks in the dirt. Even a main road could look like this. Kit has to walk up one in wet shoes.', 'Tap to learn about this road', 'Meindert Hobbema', '1689', 'Public domain, via Wikimedia Commons', 'Meindert_Hobbema_001.jpg')
D[4]['art'] = ART('de-hooch-linen-cupboard.jpg', 'Interior with Women beside a Linen Cupboard (part of the painting)', 'A painting of two women in long skirts putting folded white cloth into a tall wooden cupboard.',
 'Pieter de Hooch painted this home in the Netherlands in 1663. Good cloth cost a lot and took a long time to make, so people folded it and kept it safe. Think about that when Kit opens her trunks.', 'Tap to learn about this cupboard', 'Pieter de Hooch', '1663', 'CC0 (Rijksmuseum, via Wikimedia Commons); cropped', 'Binnenhuis_met_vrouwen_bij_een_linnenkast,_SK-C-1191.jpg')

# ═════════════════════════ build ═════════════════════════
os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
SW = {'journal-morph': 'MORPHOLOGY', 'journal-grammar': 'GRAMMAR', 'journal-spelling': 'SPELLING', 'journal-vocab': 'VOCABULARY'}
for d in (1, 2, 3, 4):
    p, X = PG[d], PG[d]['ww']
    title = p.get('wwtitle', 'Part C: Writer’s Workshop')
    panels = dict(warmup=p['warmup'], words=p['words'], reading=p['reading'],
        assignment=ACT('bl-teal', 'A', 'Part A: Chapter Thinking', 'Answer in complete sentences. Use evidence from the text.', p['qs']) + WW(title, p['wwsub'], PATH, d, X) + FINISH(p['checks']))
    ww = title.split(': ')[1].upper()
    build(os.path.join(SRC, p['file']), os.path.join(OUT, p['file']), dict(panels=panels, quote=p['quote'], boxes=[p['swyk'], 'journal-q1', 'journal-q2', 'journal-q3', 'journal-writing'],
        gather=('LESSON 1.%d: THE WITCH OF BLACKBIRD POND, %s' % (d, p['chapters']), [('SHOW WHAT YOU KNOW: ' + SW[p['swyk']], [p['swyk']]), ('CHAPTER THINKING', ['journal-q1', 'journal-q2', 'journal-q3']), (ww, ['journal-writing'])]),
        subs=p.get('subs', [])))
    D[d]['ww'] = ww_data(X)
    json.dump(D[d], open(os.path.join(OUT, 'data', 'g5ela-1-%d.json' % d), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    lt = D[d]['listen']; lc = [len(lt[k]['text']) for k in ('warmup', 'words', 'reading', 'assignment')]
    wc = len(X['example']) + sum(len(m['say']) for m in X['demo']['moves']) + len(X['demo']['end']) + len(X['demo']['ask']['q']) + sum(len(o['reply']) for o in X['demo']['ask']['opts'])
    print('1.%d ok; Mr. Johnson %s = %d; workshop %d' % (d, lc, sum(lc), wc)); assert sum(lc) <= 950, sum(lc)
