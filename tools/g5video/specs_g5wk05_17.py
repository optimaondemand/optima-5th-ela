# G5 ELA Word Study films, weeks 5-17, Mr. Johnson. Each film reuses that lesson's own listen-words clip.
# Everything on screen comes from the clip itself, so no film gives away an answer.
# How to read it: "# lesson | subtitle", then scenes. "@ words" starts a scene when he says those words ("@ -" = the start).
# "words => X text" shows a line when he says those words; no "=>" shows it with the scene. *stars* = highlighted.
# X: S sentence, L purple label, A question or tip, W word card, T tiles (split with |), D word|meaning.
import re
SRC = '''
# 5.1 | Getting ready for the main part
@ -
S At noon, the whistle blew.
@ Which part could
A Which part can stand by itself?
The whistle blew. That => S *The whistle blew.*
the main part => L That’s the main part.
@ At noon only gets
T At noon|*,*|the whistle blew.
gets us ready => L It gets us ready.
one small step => A One small step before the news
# 5.2 | Any size, one comma
@ -
L Try this
My soup => S My soup got cold.
@ Now I’ll add
A Where was I?
In the long => S In the long line at the post office*,* my soup got cold.
@ That’s eight
S *In the long line at the post office,* my soup got cold.
in front of one => L Eight extra words, one comma
@ The introduction can
D Introduction|It can be any size.
The comma still => D Comma|It goes at the end of it.
# 5.3 | Tell me when
@ -
S The door creaked.
but it’s lonely => L A good sentence, but it’s lonely
@ I’d like to know
A When?
Just after => S *Just after midnight,* the door creaked.
@ Now I’m a little
S *Just after midnight,* the door creaked.
all I did => L Three words and a comma
@ Try that with
A ✏️ Try it with one of your own.
# 5.4 | So nobody has to read it twice
@ -
S As soon as I stopped the car started.
@ Did I stop the car
S As soon as I *stopped the car* started.
Or did I stop => S As soon as I *stopped* the car started.
@ Put a comma
S As soon as I stopped*,* the car started.
it’s clear => L ✅ Now it’s clear.
@ You already know
A Your reader shouldn’t have to read it twice.
# 6.1 | Is there only one?
@ -
S I went to a park.
Which park => A Which park?
It could be any => D park|any park
@ I went to Prospect
S I went to *P*rospect *P*ark.
one certain park => D Prospect Park|one certain park
@ Ask if there
A Is there only one?
If there is, => L Then it’s a name. Use capitals.
# 6.2 | When a title wears a name
@ -
S My *u*ncle is funny.
Lowercase => L lowercase
I called => S I called *U*ncle Ray.
Capital. => L capital
@ It’s the same word
A Same word. What changed?
is sitting right => T *Uncle*|Ray
like a hat => L 🎩 Like a hat
@ When a title wears
S *Uncle* + *Ray* = Uncle Ray
it gets a capital => L It gets a capital letter.
# 6.3 | Trade plain words for names
@ -
S Somebody ate a sandwich near a bridge.
That’s a pretty => L A dull story
@ Watch this
S *Mayor Dunn* ate a sandwich near the *Brooklyn Bridge*.
Now it’s news => L 📰 Now it’s news!
@ I traded two
T Somebody|→|*Mayor Dunn*
for two names => T a bridge|→|*Brooklyn Bridge*
each name brought => L Each name brought its own capitals.
# 6.4 | You have to see it
@ -
S My birthday is in May.
I may have => S I may have cake. 🎂
@ Did you hear
A 👂 Did you hear a difference?
You have to see => L 👀 You have to see it.
@ The month has
S My birthday is in *M*ay.
and the other one => S I *m*ay have cake.
@ Your voice can
A ✏️ Only your pencil can tell a reader.
# 7.1 | Who’s in the bathtub?
@ -
S My sister called my aunt while she was in the bathtub.
@ Who’s in the bathtub
S My sister called my aunt while *she* was in the bathtub.
I can’t tell => A 🛁 Who’s in the bathtub?
@ She could mean
T my sister|←|*she*|→|my aunt
@ When a pronoun
L Could it mean two people?
use a name => A Use a name.
# 7.2 | Who are you pointing at?
@ -
S The dog chased the squirrels until *it* got tired.
It means the dog => T *it*|→|the dog
@ The dog chased the squirrels until they
S The dog chased the squirrels until *they* got tired.
Now it’s the squirrels => T *they*|→|the squirrels
@ I changed one
T it|→|*they*
somebody else => L Now somebody else is out of breath.
@ Always check
A Who are you pointing at?
# 7.3 | Try a new order
@ -
S When Mom met the principal, she smiled.
She who? => A *She* who?
@ You can fix
L You can fix that.
Mom smiled when => S *Mom* smiled when she met the principal.
@ I just moved
S *Mom* smiled when *she* met the principal.
she has to be => T *she*|→|Mom
@ You don’t always
D More words|You don’t always need them.
a new order => D A new order|Sometimes, that’s all it takes.
# 7.4 | Read it again first
@ -
S Leave the key with the neighbor.
If she isn’t => S If she isn’t home, put *her* in the mailbox.
@ Her! I meant
A *Her?* I meant the key!
@ One wrong
T her|→|*it*
a neighbor in => L 📬 There’s a neighbor in the mailbox.
@ Read your notes
A Read it again before you hand it over.
# 8.1 | A sign before the turn
@ -
S I love soup. I ate a sandwich.
Those two don’t => A Do those go together?
@ Now watch
S I love soup, *but* I ate a sandwich.
@ One little word
T I love soup,|*but*|I ate a sandwich.
a turn is coming => L ↪️ A turn is coming.
@ Your reader can
A Give your reader a sign first.
# 8.2 | Did one thing make the other happen?
@ -
S I packed an umbrella. *Therefore,* it didn’t rain.
That’s silly => L That’s silly!
@ I packed an umbrella. However
S I packed an umbrella. *However,* it didn’t rain.
That makes => L ✅ That makes sense.
@ Before you choose
L Before you choose, ask:
if one thing => A Did one thing really make the other happen?
# 8.3 | Listen for the robot
@ -
S I was tired. I stayed up. I was hungry. I ate.
That sounds like => L 🤖 It sounds like a robot.
@ Try it this way
S *Although* I was tired, I stayed up.
Because I was => S *Because* I was hungry, I ate.
@ Two connecting
T *Although*|*Because*
turned a robot => L They turned a robot into a person.
@ Read your own
A Read your sentences. Is there a robot in there?
# 8.4 | One word changes the story
@ -
S He was scared, so he went home.
He was scared, but => S He was scared, but he went anyway.
@ Both of them
S *He was scared,* so he went home.
the same three words => S *He was scared,* but he went anyway.
@ Then one word
S He was scared, *so* he went home.
the kind of person => S He was scared, *but* he went anyway.
@ That’s how strong
T *so*|*but*
a tiny word => A Tiny words are strong.
# 9.1 | A second name for her
@ -
S Rosa is coming over.
Who’s Rosa => A Who’s Rosa?
@ Rosa, my cousin
S Rosa, *my cousin from Ohio*, is coming over.
@ I didn’t need
T Rosa|*my cousin from Ohio*
with a comma on => S Rosa*,* my cousin from Ohio*,* is coming over.
like a little => L Like a little pocket
# 9.2 | One person, two commas
@ -
S My brother the chess champion lost to a third grader.
@ Is that one person
A Is that one person?
or is my brother => A Or is he talking to a champion?
@ Two commas will
S My brother*,* the chess champion*,* lost to a third grader.
@ Now you know
T My brother|=|*the chess champion*
Poor guy => L Poor guy.
# 9.3 | Squeeze it
@ -
S Mr. Cole is our coach. Mr. Cole is a twin.
I hear his name => S *Mr. Cole* is our coach. *Mr. Cole* is a twin.
@ Let’s squeeze
L Let’s squeeze it.
Mr. Cole, our coach => S Mr. Cole, *our coach*, is a twin.
@ The second name
T Mr. Cole|*our coach*
It’s the same news => A The same news in half the time
# 9.4 | Let the funny part land last
@ -
S Duke is a hero.
Duke is a firehouse => S Duke is a firehouse dog.
Duke hates baths. Or => S Duke hates baths.
@ Or I could write
S Duke, *the hero of the firehouse*, hates baths.
@ Hear that
S Duke, the hero of the firehouse, *hates baths*.
gets to land => L 🛁 The funny part lands at the end.
@ The commas move
A The commas move the facts out of the way.
# 10.1 | Finished, or still going on?
@ -
S My tooth *fell* out in second grade.
That’s over => L That’s over.
@ A shark grows
S A shark *grows* new teeth all its life. 🦈
That’s still => L That’s still happening.
@ Two teeth
D fell|It’s finished.
two different times => D grows|It’s still going on.
@ When you write
A Is it finished, or still going on?
# 10.2 | Listen for the jump
@ -
L 👂 Listen for the jump
Last week => S Last week, my sister *baked* a pie, and she *drops* it on the dog.
@ Are we in last
D baked|last week
is a pie falling => D drops|right now
@ She baked it
S She *baked* it, and she *dropped* it.
The dog licked => S The dog *licked* it up. 🥧
@ Now we’re all
A The same kitchen, on the same day
# 10.3 | What time is it?
@ -
S Dinosaurs lived a long time ago.
Then a museum => S Then a museum digs one up, and people love it.
@ Did you get lost
A Did you get lost?
Lived is long => D lived|long ago
but digs is => D digs|right now
@ Try this
S A museum *dug* one up last year,
and people still => S and people still *love* it.
@ Every verb
A ⏰ Every verb knows what time it is.
# 10.4 | A change that isn’t a mistake
@ -
L Try this one
Shakespeare wrote => S Shakespeare *wrote* funny plays, and we still *laugh* at them.
@ Wrote is long
D wrote|long ago
and laugh is => D laugh|today
@ That’s a change
L ✅ It isn’t a mistake.
the time really => A The time really did change.
@ The word still
S and we *still* laugh at them
a heads-up => L “Still” tells your reader that it’s coming.
# 11.1 | Which man?
@ -
S The man is waving at us.
Which man => A Which man?
@ The man who has
S The man *who has a parrot on his head* is waving at us. 🦜
@ I told you which
T the man|*who*
because he’s a person => L “Who” is for a person.
The parrot would => T the parrot|*that*
# 11.2 | Hook them together
@ -
S A chef makes pancakes at our school.
She used to => S She used to be a wrestler.
@ I can hook
L Hook them together
A chef who => S A chef *who used to be a wrestler* makes pancakes at our school.
@ Now it’s one
L One sentence
you get the surprise => A The surprise is in the middle!
# 11.3 | Say it only once
@ -
S Rain ruined *my drawing*.
The drawing took => S *The drawing* took me a week.
@ I can put those
L Put them together
My drawing, which => S My drawing, *which took me a week*, was ruined by the rain.
@ Now it’s one
D 1 sentence|2 facts
It still hurts => L It still hurts, but it’s shorter.
# 11.4 | Two commas, two different floors
@ -
S The dogs*,* who had muddy feet*,* ran inside.
All of them => L 🐾 All of them had muddy feet.
@ Now this
S The dogs who had muddy feet ran inside.
The clean ones => L Only the muddy ones came in.
@ I took away
T *,*|*,*
a very different => A Two commas gone, and a very different floor
@ That’s a lot
S The dogs*,* who had muddy feet*,* ran inside.
of power => S The dogs who had muddy feet ran inside.
# 12.1 | Where to look first
@ -
S On top of the refrigerator, the cat is watching us. 🐈
@ Before I tell
S *On top of the refrigerator*, the cat is watching us.
I tell you where => L It tells you where to look.
The comma means => S On top of the refrigerator*,* the cat is watching us.
@ Now flip it
L Flip it
The cat is watching us on => S The cat is watching us *on top of the refrigerator*.
No comma => A No comma!
# 12.2 | Save the best part for the end
@ -
S My sister lost a tooth in the middle of a trumpet solo.
@ Now move
S My sister lost a tooth *in the middle of a trumpet solo*.
In the middle of a trumpet solo, my => S *In the middle of a trumpet solo,* my sister lost a tooth.
@ The tooth lands
S In the middle of a trumpet solo, my sister *lost a tooth*. 🎺
All it cost => L It only took one comma.
# 12.3 | Little openings that hook on
@ -
S I burned the pancakes. 🥞
@ Because of that
S *Because of that,* the smoke alarm went off.
After about => S *After about ten minutes,* the neighbors came over.
In the end => S *In the end,* we all went out for waffles.
@ Did you hear
L Three little openings
Each one hooks => A Each one hooks on to what came before it.
# 12.4 | The comma that saved Grandpa
@ -
S While we were cooking Grandpa fell asleep.
Who’s cooking => A Who’s cooking Grandpa?
@ While we were cooking, grandpa
S While we were cooking*,* Grandpa fell asleep.
He’s safe => L 🛋️ He’s safe on the couch.
@ It’s one tiny
T *,*
it just saved => A One comma saved Grandpa from the soup.
# 13.1 | Same soup, different direction
@ -
S The soup is hot.
I’m blowing on it. How => S I’m blowing on it.
How do those => A How do those go together?
@ The soup is hot, so
S The soup is hot, *so* I’m blowing on it.
I’m blowing on it because => S I’m blowing on it *because* the soup is hot.
@ It’s the same bowl
L 🍲 The same bowl of soup
But so and => T hot soup|*so →*|blowing
because point => T blowing|*← because*|hot soup
# 13.2 | The word that says “I’m surprised”
@ -
S My uncle is afraid of ducks. 🦆
He lives => S He lives next to a pond.
@ Although he
S *Although* he’s afraid of ducks, my uncle lives next to a pond.
@ That one word
D although|I’m surprised, too.
If I said because => D because|He moved there to scare himself?
# 13.3 | Can it stand up by itself?
@ -
S I love the beach. 🏖️
I hate sand. That => S I hate sand.
@ I love the beach, but
S I love the beach, *but* I hate sand.
That’s compound => L compound
@ If I had to live there, I
S *If I had to live there,* I’d wear boots.
That’s complex => L complex
@ If I had to live there can
S *If I had to live there*
stand up by => A It can’t stand up by itself.
# 13.4 | One word, a different goalie
@ -
S We won the game *because* Sam was the goalie. 🥅
go Sam => L Go, Sam!
@ Now I’ll change
L Change one word
We won the game although => S We won the game *although* Sam was the goalie.
Poor Sam => L Poor Sam!
@ It’s the same game
T because|although
Be careful => A Be careful with the word in the middle.
# 14.1 | Who’s hiding in the closet?
@ -
L 📝 A note from my neighbor
Water the plants feed => S Water the plants feed the cat is hiding in the closet.
@ Wait, who
A Who’s hiding?
She left out => L She left out every period!
@ Water the plants. Feed
S Water the plants*.*
Feed the cat. => S Feed the cat*.*
He’s hiding => S He’s hiding in the closet*.*
@ I’m glad I
S 🐈 That cat hates baths.
# 14.2 | Every comma has a reason
@ -
L Commas are like the pauses in a joke.
@ My brother
S My brother*,* who can’t cook*,* made a cake.
It was flat => S It was flat*,* so we used it as a frisbee.
By the end => S By the end of the day*,* the dog had buried it.
@ Every one of those
A Each comma has a different reason.
# 14.3 | All on the same day
@ -
S Yesterday, my uncle calls me and told me a joke.
@ Did you hear it
S Yesterday, my uncle *calls* me and *told* me a joke.
Calls is now => D calls|now
and told is then => D told|then
@ Yesterday, my uncle called
S Yesterday, my uncle *called* me and *told* me a joke.
All fixed => L ✅ All fixed
@ It was about
S 🦆 It was about a duck.
at least it all => A It all happened on the same day.
# 14.4 | Poor dogs
@ -
S No dogs please.
That sign => L A sign at the park
@ No dogs please? That
A 🐕 No dogs *please?*
I bet some => L I bet some dogs please very well.
@ What they needed
S No dogs*,* please.
One comma => L One comma, and they feel better.
# 15.1 | A fence around her words
@ -
L 👂 When you talk, I can hear you stop.
On paper => L 📄 On paper, I can’t.
So we use => A So we use little fences.
@ Say your sister
S that’s my sandwich
Put a fence => S *“*That’s my sandwich,*”*
@ Then tell me
S *“*That’s my sandwich,*”* said my sister.
Now nobody => L 🥪 Now nobody else gets blamed.
# 15.2 | A stop sign in the middle
@ -
L ✋ Put your hand up.
That’s a tag => A A tag in the middle of a sentence
@ I think, says
T “I think,”|*says Leo,*|“that we’re lost.”
@ He stopped for
S “I think,” *says Leo,* “that we’re lost.”
It’s all one => L It’s all one sentence.
@ so it needs
S “I think*,*” says Leo*,* “that we’re lost.”
on both sides => A A comma on both sides of the stop sign
# 15.3 | New person, new line
@ -
L ⚾ Two kids are tossing a ball.
You’re it. No, you => S “You’re it.” “No, you’re it.” “No, I was it last time.”
@ Can you still
A Who’s talking?
@ So a writer
S “You’re it.”
New person => S “No, you’re it.”
new line. It => S “No, I was it last time.”
@ It’s like moving
L New person, new line
to whoever => A Look at whoever has the ball.
# 15.4 | A comma is a door
@ -
A 🚪 Think of a comma as a door.
@ The talking’s in
T the talking|the tag
You need a door => T the talking|*,*|the tag
@ Who’s there, comma
T “Who’s there|*,”*|said the owl.
@ Check every
A 🦉 Check every wall for a door.
# 16.1 | One long, one short
@ -
S I like toast. I like jam. I like eggs. I like tea.
Are you asleep => L 😴 Are you asleep yet?
@ Now listen
S In the morning, I like toast with too much jam, two eggs and a pot of tea.
Then I nap => S Then I nap.
@ One long
D One long|In the morning, I like toast with too much jam…
one short => D One short|Then I nap.
That’s how you => L That’s how you keep people awake.
# 16.2 | Come in through a different door
@ -
S The cat sat on my keyboard. 🐈
@ Now start
L Start somewhere else
At midnight => S *At midnight,* the cat sat on my keyboard.
now it’s a mystery => L Now it’s a mystery.
@ Because I forgot
S *Because I forgot her dinner,* the cat sat on my keyboard.
Now it’s my => L Now it’s my fault!
@ It’s the same cat
L The same cat
I just came => A 🚪 A different door
# 16.3 | The hook between the train cars
@ -
L 🚃 Two train cars
It was raining. The => T It was raining.
The picnic was canceled. They => T The picnic was canceled.
@ So I hook
A Hook them together
Because it was => S *Because* it was raining, the picnic was canceled.
@ Now it’s a train
L 🚂 Now it’s going somewhere.
The hook is => T *because*
# 16.4 | What a short sentence does
@ -
L 👣 Try this with your feet.
Take five => S Take five slow steps, and then *stop*.
@ What do you notice
A What do you notice?
It’s quiet => S It’s quiet.
@ The long one keeps
D Long|It keeps you walking.
The short one => D Short|It makes you stand still.
@ Use it for
A Use it for the thing that matters.
# 17.1 | Change the glue
@ -
S Leo can’t come out.
That’s one => L One thought
@ Leo can’t come out until
S Leo can’t come out *until* he finds his other shoe.
until is the => L “Until” is the glue.
@ Change the glue
L Change the glue
Leo can’t come out because => S Leo can’t come out *because* he lost his shoe.
Same shoe => L 👟 Same shoe
# 17.2 | If the joining word goes first, you wait
@ -
S When the oven beeps, the cookies are done.
@ Did you hear me
S When the oven beeps*,* the cookies are done.
That’s the comma => L You wait at the comma.
@ Turn it around
S The cookies are done *when* the oven beeps.
No waiting => L No waiting, no comma
@ If the joining
A Does the joining word go first? Then you wait.
Now I want => S 🍪
# 17.3 | Friends or enemies?
@ -
S The baby slept. The dog howled.
Are those two => A Friends, or enemies?
@ The baby slept although
S The baby slept *although* the dog howled.
what a baby => L Wow, what a baby!
@ The baby slept until
S The baby slept *until* the dog howled.
Oh no => L Oh no.
@ One little word
T *although*|*until*
a whole different => A One word, and it’s a different night.
# 17.4 | Please check your commas
@ -
L 📝 A note to my friend
After we eat my => S After we eat my dog will do a trick.
@ He wrote back
A 😱 You’re going to eat your dog?
I forgot one => L No! I forgot one comma.
@ After we eat, comma
S After we eat*,* my dog will do a trick.
@ Please check
A Please check your commas.
My dog would => L 🐕 My dog would really appreciate it.
'''
HI = 'background:#F7D774;border-radius:8px;padding:0 6px;font-weight:700'
mark = lambda t: re.sub(r'\*(.+?)\*', r'<span style="%s">\1</span>' % HI, t)
def html(x):
    k, t = x[0], x[2:].strip()
    if k == 'S': return '<div class="say">%s</div>' % mark(t)
    if k == 'L': return '<div class="lab">%s</div>' % mark(t)
    if k == 'A': return '<div class="ask">%s</div>' % mark(t)
    if k == 'W': return '<div class="wd big">%s</div>' % mark(t)
    if k == 'D': return '<div class="def" style="padding:16px 34px"><b style="font-size:42px">%s</b><span style="font-size:28px;text-align:center">%s</span></div>' % tuple(t.split('|'))
    if k == 'T':
        o = [p.strip() for p in t.split('|')]; n = sum(len(p) for p in o); z = 52 if n <= 24 else 42 if n <= 32 else 34
        return '<div class="parts">%s</div>' % ''.join('<span class="glue" style="font-size:44px">%s</span>' % p if p in ('→', '←', '=') else '<span class="tile %s" style="font-size:%dpx">%s</span>' % ('key' if p[0] == '*' else '', z, p.strip('*')) for p in o)
    raise ValueError(x)
V = {}
for block in SRC.strip().split('\n# '):
    head, *rows = block.lstrip('# ').split('\n'); les, sub = [p.strip() for p in head.split('|')]; sc = []
    for r in rows:
        if r.startswith('@ '): sc.append(dict(at=None if r[2:].strip() == '-' else r[2:].strip(), items=[])); continue
        a, x = r.split(' => ') if ' => ' in r else (None, r); sc[-1]['items'].append((a, html(x)))
    V['g5ela-%s-listen-words' % les.replace('.', '-')] = dict(title='Word Study', sub=sub, scenes=sc)
assert len(V) == 52
