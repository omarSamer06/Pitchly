from pathlib import Path

files = [
    Path(r"c:\Pitchly\frontend\src\components\ui\ErrorBoundary.jsx"),
    Path(r"c:\Pitchly\frontend\src\components\ui\PageSkeletons.jsx"),
]

for p in files:
    t = p.read_text(encoding="utf-8")
    t = t.replace("</motion.div>", "</div>")
    t = t.replace("<motion.div", "<motion.div")  # noop
    t = t.replace("<motion.div", "<div")
    p.write_text(t, encoding="utf-8")
    print("fixed", p.name)
