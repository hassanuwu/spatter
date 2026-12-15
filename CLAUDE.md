# spatter: project brief

Throw green drops at a wall, look only at the stains, and find the point in the air they came from.
A physics and learning project, not a forensic tool. The engine (`engine.py`) is Musa's own, copied from `E:\my-micrograd`.
Musa's goal is to **understand how the system works**: what happens, in what order, and why.

## Two Claudes, one folder
| Where you are running | Your role |
|---|---|
| Claude desktop app | **Builder:** writes code, tests, commits |
| Terminal or VS Code | **Teacher:** explains and quizzes |

Musa can change your role at any time by saying so.

**Teacher rules**
- Do not edit files, commit or push.
- Musa does not want to write the code. Teach how it works, do not set coding homework.
- Teach one lesson at a time, in simple words, with small numbers worked out by hand. Let Musa guess before you run something.
- End each lesson with 2-3 quiz questions. Move on when the answers are right.
- Assume basic Python, no calculus and no physics. Lessons 1 to 3 of `E:\my-micrograd` come before lesson 3 here.

**Builder rules**
- One idea per commit. Simple code over clever code. Run the tests before every commit.
- Only green, never red. No people or crime scenes in pictures.
- Report the real errors in the README, also when they are bad.
- Only matplotlib besides the standard library.

## Commands (Windows: use `py`, not `python`)
- `py demo.py` throws one flick, finds the source and saves `result.png` (`py demo.py 7` picks another secret source)
- `py accuracy.py` measures the error on many secret sources
- `py -m unittest` runs the tests (needs Node)
- `py -m http.server 8124 --directory docs` runs the 3D page at http://localhost:8124

## Lessons
1. From drop to oval: why a round drop leaves a long stain, and why width / length gives the angle (`simulate.py`)
2. Gravity: why straight lines put the source too high
3. The finder: guess, compare, gradient, small step (`find_source.py`)
4. Why it learns the bend of the path and not the speed
5. How wrong it is, and when (`accuracy.py`)
6. The 3D page (`docs/`): how a point in a room becomes a spot on a flat screen (`scene.js`)

## Links
- **Repo:** https://github.com/hassanuwu/spatter
- **Live page:** https://hassanuwu.github.io/spatter/ (GitHub Pages, updates from `docs/` on every push to `main`)

## Plan
- **Done:** step 1, the simulator and the finder. Step 2, the 3D page in `docs/`: plain HTML, CSS and JavaScript, no libraries.
  `engine.js`, `simulate.js` and `find_source.js` are twins of the Python files: change both, `test_twin.py` compares them.
- **Next:** step 3, ovals from a real photo of green paint. Step 4, compare with a measured spot.
- **Decided:** drops of one flick are treated as equally fast. Without that the stains cannot give the height, only an upper limit.
- **Tried and rejected:** learning the speed itself. From a bad first guess it got stuck and missed by 50 cm.
