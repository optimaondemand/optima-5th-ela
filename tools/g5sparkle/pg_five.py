#!/usr/bin/env python3
"""Family guides, weeks 18-24: Read Like a Writer is no longer turned in (it goes in the reading journal). Safe to run again.
    python3 tools/g5sparkle/pg_five.py <folder> 18 19 ..."""
import sys, os, re
for w in sys.argv[2:]:
    f = os.path.join(sys.argv[1], 'parent-guide-week-%s.html' % w); s = open(f, encoding='utf8', newline='').read()
    if 'reading journal, a notebook' in s: print(w, 'done already'); continue
    Q = "(?:’|&rsquo;)"
    s, a = re.subn(r"the grammar response, the Read Like a Writer box and (that day" + Q + "s Writer" + Q + "s Workshop step)", r"the grammar response, and \1", s)
    s, b = re.subn(r"<strong>Days 2 and 3:</strong> the Read Like a Writer responses on a sentence from the book", "<strong>Not turned in:</strong> Read Like a Writer on Days 2 and 3, and the word sentences on Day 4. They go in a reading journal, a notebook of any kind", s)
    s, c = re.subn(r"(Every day also has a <strong>Read Like a Writer</strong> box (?:(?!</p>).)*?)(</p>)", r"\1 Your student answers in a reading journal, a notebook of any kind, along with the word sentences on Day 4. These aren’t turned in.\2", s, flags=re.S)
    assert (a, b, c) in ((1, 0, 1), (0, 1, 0)), (w, a, b, c); open(f, 'w', encoding='utf8', newline='').write(s); print(w, 'updated')
