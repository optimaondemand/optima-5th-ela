#!/usr/bin/env python3
"""qti_checkin.py: build the Canvas quizzes for the G5 ELA weekly check-ins (classic quizzes, QTI 1.2). Run from the repo root.

    python tools/g5sparkle/qti_checkin.py OUTDIR                 all 32 weeks: one zip a week + one .imscc with all of them + one key
    python tools/g5sparkle/qti_checkin.py FILE.json OUT.zip      one week

Reads assessments/g5-ela-wkNN-checkin.json (questions with type, points, text, excerpt, options, answer / answers; optional
passage {before, title, text, cite}). One attempt, unpublished, answers not shown,
choices in a mixed order for each student (the right one was B too often), so the key gives the words, not a letter. The idents come from the JSON id, so an
import of a rebuilt file updates the same quiz instead of making a second one.
Dec 30 2026: the sentence a question is about (excerpt) was left out of every file built before this; it is in now.
Standards go in the question names and metadata (teachers see them, students never do), from the tags on the check-in page."""
import glob, hashlib, html, io, json, os, re, sys, zipfile
from xml.sax.saxutils import escape
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import tag_qti
e = lambda t: html.escape(t, quote=False)
num = lambda x: '%.1f' % x
field = lambda l, v: '<qtimetadatafield><fieldlabel>%s</fieldlabel><fieldentry>%s</fieldentry></qtimetadatafield>' % (l, escape(v))
Q = 'xmlns="http://www.imsglobal.org/xsd/ims_qtiasiv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/ims_qtiasiv1p2 http://www.imsglobal.org/xsd/ims_qtiasiv1p2p1.xsd"'

def lines(t): return ''.join('<p>%s</p>' % re.sub(r' {3,}', ' &nbsp;&nbsp;&nbsp;&nbsp; ', e(l)) for l in t.split('\n') if l.strip())

def build(d):
    """-> dict(week, title, gid, qti, cc, meta)"""
    week = int(re.search(r'wk(\d+)', d['id']).group(1)); book = d['title'].split('·', 1)[1].strip(); title = 'Week %d Check-In: %s' % (week, book)
    h = hashlib.md5(d['id'].encode()).hexdigest(); total = sum(q['points'] for q in d['questions']); items, ccs = [], []
    tags = tag_qti.page_tags(week); assert len(tags) == len(d['questions']), week
    for q, b in zip(d['questions'], tags):
        n, t = q['n'], q['type']; P = d.get('passage') or {}; body = ''
        if P.get('text') and P['before'] == n:
            body += '<p><strong>%s</strong></p><blockquote>%s</blockquote><p><em>%s</em></p><hr />' % (e(P['title']), lines(P['text']), e(P['cite']))
        body += '<p><strong>%s</strong>%s (%d point%s)</p><p>%s</p>' % (e(q['section']), ' · ' + e(q['label']) if q.get('label') else '', q['points'], '' if q['points'] == 1 else 's', e(q['text']))
        if q.get('excerpt'): body += '<blockquote>%s</blockquote>' % lines(q['excerpt'])
        std = ''.join(field('standards_' + s.lower(), ' '.join(b[s])) for s in tag_qti.STATES if isinstance(b.get(s), list) and b[s])
        ident = 'i' + hashlib.md5(('%s-%d' % (d['id'], n)).encode()).hexdigest()
        md = field('question_type', t) + field('points_possible', num(q['points'])); cc = {'multiple_choice_question': 'cc.multiple_choice.v0p1', 'multiple_answers_question': 'cc.multiple_response.v0p1', 'essay_question': 'cc.essay.v0p1'}[t]
        if 'options' in q:
            ids = [str(1000 + i) for i in range(len(q['options']))]; md += field('original_answer_ids', ','.join(ids)); one = t == 'multiple_choice_question'
            right = {q['answer']} if one else set(q['answers']); assert right and max(right) < len(ids)
            pres = '<response_lid ident="response1" rcardinality="%s"><render_choice>%s</render_choice></response_lid>' % ('Single' if one else 'Multiple', ''.join(
                '<response_label ident="%s"><material><mattext texttype="text/plain">%s</mattext></material></response_label>' % (i, escape(o)) for i, o in zip(ids, q['options'])))
            v = lambda i: '<varequal respident="response1">%s</varequal>' % ids[i]
            cond = v(q['answer']) if one else '<and>%s</and>' % ''.join(v(i) if i in right else '<not>%s</not>' % v(i) for i in range(len(ids)))
            proc = '<respcondition continue="No"><conditionvar>%s</conditionvar><setvar action="Set" varname="SCORE">100</setvar></respcondition>' % cond
        else:
            pres = '<response_str ident="response1" rcardinality="Single"><render_fib><response_label ident="answer1" rshuffle="No"/></render_fib></response_str>'
            proc = '<respcondition continue="No"><conditionvar><other/></conditionvar></respcondition>'
        it = ('<item ident="%s" title="%s"><itemmetadata><qtimetadata>@@MD@@</qtimetadata></itemmetadata><presentation><material><mattext texttype="text/html">%s</mattext></material>%s</presentation>'
              '<resprocessing><outcomes><decvar maxvalue="100" minvalue="0" varname="SCORE" vartype="Decimal"/></outcomes>%s</resprocessing></item>'
              % (ident, escape('Week %d Question %d · %s' % (week, n, ' + '.join(b['FL']))), escape(body), pres, proc))
        items.append(it.replace('@@MD@@', md + std)); ccs.append(it.replace('@@MD@@', field('cc_profile', cc) + field('cc_weighting', str(q['points'])) + std))
    doc = lambda its, extra='': '<?xml version="1.0" encoding="UTF-8"?>\n<questestinterop %s>\n<assessment ident="g%s" title="%s"><qtimetadata>%s%s</qtimetadata>\n<section ident="root_section">\n%s\n</section>\n</assessment>\n</questestinterop>\n' % (Q, h, escape(title, {'"': '&quot;'}), field('cc_maxattempts', '1'), extra, '\n'.join(its))
    meta = ('<?xml version="1.0" encoding="UTF-8"?>\n<quiz identifier="g%s" xmlns="http://canvas.instructure.com/xsd/cccv1p0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://canvas.instructure.com/xsd/cccv1p0 https://canvas.instructure.com/xsd/cccv1p0.xsd">'
            '<title>%s</title><description>%s</description><shuffle_answers>true</shuffle_answers><scoring_policy>keep_highest</scoring_policy><quiz_type>assignment</quiz_type><points_possible>%s</points_possible><allowed_attempts>1</allowed_attempts>'
            '<one_question_at_a_time>false</one_question_at_a_time><show_correct_answers>false</show_correct_answers><available>false</available><assignment identifier="a%s"><title>%s</title><points_possible>%s</points_possible><grading_type>points</grading_type>'
            '<submission_types>online_quiz</submission_types><workflow_state>unpublished</workflow_state></assignment></quiz>\n') % (h, escape(title), escape('<p>%s</p>' % e(d['description'])), num(total), h, escape(title), num(total))
    return dict(week=week, title=title, h=h, qti=doc(items), cc=doc(ccs, field('qmd_assessmenttype', 'Examination')), meta=meta, d=d)

NS = 'xmlns="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"'
def week_zip(b, out):
    g, r = 'g' + b['h'], 'r' + b['h']
    man = ('<?xml version="1.0" encoding="UTF-8"?>\n<manifest identifier="m%s" %s xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1 http://www.imsglobal.org/xsd/imscp_v1p1.xsd"><metadata><schema>IMS Content</schema><schemaversion>1.1.3</schemaversion></metadata>'
           '<organizations/><resources><resource identifier="%s" type="imsqti_xmlv1p2"><file href="%s/%s.xml"/><dependency identifierref="%s"/></resource><resource identifier="%s" type="associatedcontent/imscc_xmlv1p1/learning-application-resource" href="%s/assessment_meta.xml">'
           '<file href="%s/assessment_meta.xml"/></resource></resources></manifest>\n') % (b['h'], NS, g, g, g, r, r, g, g)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('imsmanifest.xml', man); z.writestr('%s/%s.xml' % (g, g), b['qti']); z.writestr('%s/assessment_meta.xml' % g, b['meta'])
def cartridge(bs, out, title):
    res = ''.join('<resource identifier="g%s" type="imsqti_xmlv1p2/imscc_xmlv1p1/assessment"><file href="g%s/assessment_qti.xml"/><dependency identifierref="r%s"/></resource><resource identifier="r%s" type="associatedcontent/imscc_xmlv1p1/learning-application-resource" href="g%s/assessment_meta.xml">'
                  '<file href="g%s/assessment_meta.xml"/><file href="non_cc_assessments/g%s.xml.qti"/></resource>' % ((b['h'],) * 7) for b in bs)
    man = ('<?xml version="1.0" encoding="UTF-8"?>\n<manifest identifier="m%s" %s xmlns:lom="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource" xmlns:lomimscc="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/manifest" xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_imscp_v1p2_v1p0.xsd">'
           '<metadata><schema>IMS Common Cartridge</schema><schemaversion>1.1.0</schemaversion><lomimscc:lom><lomimscc:general><lomimscc:title><lomimscc:string>%s</lomimscc:string></lomimscc:title></lomimscc:general></lomimscc:lom></metadata><organizations/><resources>%s</resources></manifest>\n') % (hashlib.md5(title.encode()).hexdigest(), NS, escape(title), res)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('imsmanifest.xml', man)
        for b in bs: z.writestr('g%s/assessment_qti.xml' % b['h'], b['cc']); z.writestr('g%s/assessment_meta.xml' % b['h'], b['meta']); z.writestr('non_cc_assessments/g%s.xml.qti' % b['h'], b['qti'])
def key(bs, out):
    o = []
    for b in bs:
        d = b['d']; o.append('<h2 id="w%d">%s</h2>' % (b['week'], e(b['title'])))
        for q in d['questions']:
            a = '<b>%s</b>' % ' and '.join('“%s”' % e(q['options'][i]) for i in ([q['answer']] if 'answer' in q else q['answers'])) if 'options' in q else e(q['key'])
            o.append('<div class="q"><p><b>%d.</b> %s <i>(%s, %d pt%s)</i></p>%s<p class="a">%s %s</p></div>' % (q['n'], e(q['text']), 'grades itself' if 'options' in q else 'you grade', q['points'], '' if q['points'] == 1 else 's', '<blockquote>%s</blockquote>' % lines(q['excerpt']) if q.get('excerpt') else '', '✅' if 'options' in q else '✏️', a))
    io.open(out, 'w', encoding='utf-8').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>G5 ELA Check-In Answer Key, Weeks 1–32</title><style>body{font:17px/1.5 system-ui,sans-serif;max-width:860px;margin:0 auto;padding:20px;color:#0E1C42}'
        'h2{border-bottom:3px solid #C7922C;margin-top:44px}.q{border-bottom:1px solid #D9E0F0;padding:4px 0}blockquote{margin:6px 0 6px 18px;padding-left:12px;border-left:4px solid #D9E0F0}.a{background:#F3F6FC;padding:8px 12px;border-radius:8px}nav a{display:inline-block;padding:4px 10px;margin:3px;border:1px solid #C9D3EA;border-radius:8px;color:#0E1C42;text-decoration:none}@media print{nav{display:none}.q{break-inside:avoid}h2{break-before:page}}</style></head><body>'
        '<h1>G5 ELA Check-In Answer Key, Weeks 1–32</h1><p>For teachers only. Each check-in is worth 14 points. Multiple choice grades itself in Canvas. You grade the written answers. Canvas mixes the order of the choices for each student, so the key gives the words of the right answer.</p><nav>%s</nav>%s</body></html>' % (''.join('<a href="#w%d">Week %d</a>' % (b['week'], b['week']) for b in bs), ''.join(o)))
load = lambda f: build(json.load(io.open(f, encoding='utf-8')))
if __name__ == '__main__':
    if len(sys.argv) == 3: b = load(sys.argv[1]); week_zip(b, sys.argv[2]); print('wrote', sys.argv[2], b['title'])
    else:
        out = sys.argv[1]; os.makedirs(out, exist_ok=True); bs = [load('assessments/g5-ela-wk%02d-checkin.json' % w) for w in range(1, 33)]
        for b in bs: week_zip(b, os.path.join(out, 'g5-ela-week-%02d-checkin-qti.zip' % b['week']))
        cartridge(bs, os.path.join(out, 'g5-ela-checkins-wk01-32.imscc'), '5th Grade ELA: Check-Ins, Weeks 1-32'); key(bs, os.path.join(out, 'g5-ela-checkins-answer-key.html')); print(len(bs), 'quizzes ->', out)
