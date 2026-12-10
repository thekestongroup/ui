---
"@thekestongroup/ui": minor
---

ImageCropper: choose the part of a picture to keep before uploading it. Drag the picture to move it, zoom with the slider, scroll or a pinch, and drag the crop box's corners and edges to crop. `aspect` locks the shape (1 for a square), and `overlay="circle"` shows how a round profile picture will look, with the corners outside the circle darkened a little. Works by keyboard and with screen readers. `v-model:crop` gives the crop in the picture's pixels, and `toBlob()` / `getCanvas()` the cropped picture; `cropImage()` and `canvasToBlob()` do the same outside the component.
