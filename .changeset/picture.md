---
"@thekestongroup/ui": minor
---

New `Picture`: a picture that keeps its space and, while it loads, shows a very blurry version of itself (from a ThumbHash the server makes), which fades away as the picture arrives. While it's loading, a soft streak of light sweeps across now and then to show it's on its way (a gentle pulse with reduced motion). Leave out `src` to hold it back, with a button over the blur. Also exports `thumbHashToDataURL`.
