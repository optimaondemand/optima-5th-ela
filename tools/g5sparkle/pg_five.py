#!/usr/bin/env python3
"""Family guides, weeks 18-32: five boxes a lesson are turned in; Read Like a Writer and other writing go in a reading journal. Safe to run again.
    python3 tools/g5sparkle/pg_five.py <folder> 18 19 ..."""
import sys, os, re
Q = "(?:’|&rsquo;)"
for w in sys.argv[2:]:
    f = os.path.join(sys.argv[1], 'parent-guide-week-%s.html' % w); s = o = open(f, encoding='utf8', newline='').read()
    s = re.sub(r"Every answer goes on the page\.</strong> There" + Q + r"s a box for each one(?:, including the Daily Oral Language sentence)?\.", "Graded answers go on the page.</strong> Each lesson has five boxes to turn in. Other writing goes in a reading journal, a notebook of any kind.", s)
    assert 'Each lesson has five boxes to turn in' in s, w
    if "These aren’t turned in" not in s and 'Not turned in:' not in s:
        if int(w) >= 25:
            s, a = re.subn(r"response, the Read Like a Writer box and (the Writer" + Q + "s Workshop step|that day" + Q + "s part of the essay)", r"response, and \1", s)
            s, b = re.subn(r'(<div class="box-label">📖 Read Like a Writer[^<]*</div>(?:(?!</div>).)*)(</div>)', r"\1 Your student answers in the reading journal. These aren’t turned in.\2", s, flags=re.S); assert (a, b) == (0 if w == "32" else 1, 1), (w, a, b)
        else:
            s, a = re.subn(r"the grammar response, the Read Like a Writer box and (that day" + Q + "s Writer" + Q + "s Workshop step)", r"the grammar response, and \1", s)
            s, b = re.subn(r"<strong>Days 2 and 3:</strong> the Read Like a Writer responses on a sentence from the book", "<strong>Not turned in:</strong> Read Like a Writer on Days 2 and 3, and the word sentences on Day 4. They go in a reading journal, a notebook of any kind", s)
            s, c = re.subn(r"(Every day also has a <strong>Read Like a Writer</strong> box (?:(?!</p>).)*?)(</p>)", r"\1 Your student answers in a reading journal, a notebook of any kind, along with the word sentences on Day 4. These aren’t turned in.\2", s, flags=re.S); assert (a, b, c) in ((1, 0, 1), (0, 1, 0)), (w, a, b, c)
    if s != o: open(f, 'w', encoding='utf8', newline='').write(s)
    print(w, 'updated' if s != o else 'already done')
