# G5 ELA week 1 films (The Witch of Blackbird Pond Ch. 1-4), Mr. Johnson. Each film reuses that lesson's own Listen clip.
# Fresh examples only: unlucky is not a word on any week 1 page, in DATA, or on the Check-In.
def LAB(t): return '<div class="lab">%s</div>' % t
def ASK(t): return '<div class="ask">%s</div>' % t
def SAY(t): return '<div class="say">%s</div>' % t
def WD(t, c=''): return '<div class="wd %s">%s</div>' % (c, t)
def ROW(*h): return '<div class="parts">%s</div>' % ''.join(h)
def DEF(w, m): return '<div class="def"><b>%s</b><span>%s</span></div>' % (w, m)
TILE = lambda t, k='': '<span class="tile %s" style="font-size:56px">%s</span>' % (k, t)
PIC = lambda f, w=640, pos='center': '<div style="width:%dpx;height:330px;border-radius:18px;border:6px solid #C7922C;background:url(%s) %s/cover;box-shadow:0 10px 24px rgba(31,42,68,.25)"></div>' % (w, f, pos)
CARD = lambda n, t: '<div style="width:270px;height:190px;background:#fff;border:4px solid #D9CBEF;border-radius:18px;padding:20px;text-align:center;font:700 30px Lora,serif;color:#1F2A44"><i style="display:block;width:52px;height:52px;line-height:52px;margin:0 auto 14px;border-radius:50%%;background:#C7922C;color:#fff;font:700 28px Poppins">%s</i>%s</div>' % (n, t)
V = {}
V['g5ela-1-1-listen-words'] = dict(title='Word Study', sub='Take a word apart', scenes=[
 dict(at=None, items=[(None, LAB('A long word is small pieces')), ('Take the word', WD('unlucky', 'big'))]),
 dict(at='Luck is the base', items=[(None, ROW(TILE('luck', 'key'))), ('base word', LAB('Base word: it can stand alone'))]),
 dict(at='Add a y', items=[(None, ROW(TILE('luck', 'key'), TILE('y'))), ('lucky means', DEF('lucky', 'you have luck'))]),
 dict(at='Put un in front', items=[(None, ROW(TILE('un'), TILE('luck', 'key'), TILE('y'))), ('now you don', DEF('unlucky', 'you don’t have luck'))]),
 dict(at='In Word Study today', items=[(None, LAB('Find the base word first')), ('find the base', ROW(TILE('?'), TILE('base word', 'key'), TILE('?')))]),
])
V['g5ela-1-1-listen-warmup'] = dict(title='Warm-Up', sub='Before you read', scenes=[
 dict(at=None, items=[(None, SAY('Hi, I’m <b>Mr. Johnson</b>.')), ('This year', LAB('I’ll read along with you.'))]),
 dict(at='Our first book', items=[(None, PIC('ship.jpg')), ('sixteen', WD('1687'))]),
 dict(at='A girl named Kit', items=[(None, ASK('Kit Tyler, age 16')), ('looks at America', SAY('She sees America for the first time.')), ('and she isn', SAY('She isn’t impressed.'))]),
 dict(at='Choose a reading lens', items=[(None, LAB('🔍 Choose a reading lens')), (None, ROW(CARD('1', 'Notice the details'), CARD('2', 'Compare worlds'), CARD('3', 'Predict trouble')))]),
])
