# spatter

Throw green drops at a wall, look only at the stains, and find the point in the air they came from.

![Stains on a wall and the paths traced back to their source](result.png)

This is a physics and learning project, not a forensic tool. So far it works on simulated drops.

**[Try it in your browser](https://hassanuwu.github.io/spatter/)**

## See it in 3D
Throw the drops, watch the program trace them back, and compare curved paths with straight strings.
To run it on your own computer:

```
python -m http.server 8124 --directory docs
```

Then open http://localhost:8124. The page is plain JavaScript without libraries, and a test checks that it finds
the same source as the Python code.

## How it works
1. **An oval is a clue.** A drop that hits straight on leaves a circle. At an angle it leaves a longer oval.
   Width divided by length gives the angle, and the long side gives the line it travelled along.
2. **Guess.** Start with any point in front of the wall and work out how each drop would have hit the wall from there.
3. **Compare.** The difference between those directions and the ovals is the error.
4. **Improve.** Find the gradient of the error, move the guess a little, and repeat 400 times.

The gradients come from `engine.py`, a tiny engine from my earlier project, inspired by
[karpathy/micrograd](https://github.com/karpathy/micrograd). No PyTorch, no NumPy.

## Why gravity matters
The classic method pulls straight strings back from the stains. Real drops fly in a curve, so the strings meet too high.
This finder also learns how much the paths bend, and that gives the speed of the drops as well.

## How wrong is it?
Distance between the found and the true source, over 40 secret sources (`accuracy.py`).
Each oval is measured with an error of about 2 degrees and 0.02 in width / length.

| Drops | Typical miss | 9 of 10 are under |
|---|---|---|
| Straight lines, 5 m/s | 24.7 cm | 47.6 cm |
| **With gravity, 5 m/s** | **2.6 cm** | **4.4 cm** |
| With gravity, 8 m/s | 1.3 cm | 2.8 cm |
| With gravity, 3 m/s | 5.6 cm | 16.8 cm |
| 5 m/s, speeds twice as mixed | 3.8 cm | 14.8 cm |
| 5 m/s, only 15 drops | 5.6 cm | 9.9 cm |

## What it assumes
- All drops of one flick leave at about the same speed. Without that, stains only give an upper limit for the height.
- No air resistance, and every drop comes from one point.
- The simulator and the finder share the same physics, so real drops will be harder than these numbers suggest.

## Run it
```
pip install matplotlib
python demo.py        # one flick, saves result.png
python demo.py 7      # another secret source
python accuracy.py    # the table above, takes about 4 minutes
python -m unittest    # needs Node for the 3D page tests
```
