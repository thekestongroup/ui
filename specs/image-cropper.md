# ImageCropper

> Lets someone choose the part of a picture to keep before it's uploaded, such as a profile picture.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Form/ImageCropper

## When to use

- After someone chooses a picture to upload that will be shown at a set shape: a profile picture, an organisation's logo, a banner.
- When the picture is shown round (an Avatar): use `aspect` 1 and `overlay="circle"`, so they see how it will look.

## When not to use

- Attachments and photos shown as they are (a picture in a message): upload them without cropping.
- Editing pictures (rotating, filters, drawing): not what this is for.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| frame | Yes | A black box, card radius (`rounded-lg`), 1px `ink 10%` outline. As wide as its container and the crop's shape (between 3:4 and 16:9; 4:3 when free). |
| picture | Yes | Fits the frame at 100% zoom, with 16px kept clear round the edge for the handles. |
| crop box | Yes | A thin white line. Everything outside it is darkened (black at 60%). |
| circle | No | With `overlay="circle"`: a thin white circle, and the corners outside it darkened a little (black at 40%). |
| handles | Yes | White corner marks and edge bars, 32px targets (44px on touch screens). |
| thirds | No | Lines over the crop box while it's being moved or cropped. |
| zoom bar | Yes | Zoom out, a slider, zoom in, and Start again (ghost, small, square). |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| src | string | — | The picture, e.g. `URL.createObjectURL(file)`. |
| aspect | number | — | Keep the crop this shape (width ÷ height): 1 for a square. Free if left out. |
| overlay | `none` \| `circle` | `none` | `circle` for pictures shown round. Use with `aspect` 1. |
| label | string | "Crop picture" | The picture's accessible name, e.g. "Crop your profile picture". Not shown. |
| maxZoom | number | 4 | How far it zooms in, from fitting the frame. |
| crossorigin | string | — | For a picture from another site that allows it (CORS), so the cropped picture can be read. |
| crop | `{ x, y, width, height }` | — | `v-model:crop`: the part kept, in the picture's own pixels. Set it to start from an earlier crop. |

Events: `load` (the picture's size), `error`.

Methods (with a template ref): `toBlob({ type, quality, maxSize, width, height })` gives a file to upload; `getCanvas(…)` a canvas; `reset()` starts again. `cropImage(image, crop, options)` and `canvasToBlob(canvas, type, quality)` do the same outside the component.

## States

| State | Appearance | Notes |
|---|---|---|
| Loading | Spinner in the frame | The frame is `aria-busy`; the controls are off. |
| Ready | The whole picture, with the largest crop of the right shape in the middle | |
| Moving, cropping, pinching | Thirds over the crop box; the pointer is a closed hand | |
| Focused | Focus ring round the frame or the crop box | |
| Failed | "Couldn't load this picture" in the frame | The controls stay off. |

## Behaviour

- Pointer / touch: drag the picture to move it under the crop box. Drag a corner or edge of the box to crop. Scroll, or pinch with two fingers, to zoom round the pointer.
- Zooming keeps the crop box where it is, so zooming in crops more tightly. Zooming out until the box would be bigger than the picture makes the box smaller.
- With `aspect`, the box keeps its shape: a corner keeps the opposite corner still; an edge keeps the opposite edge still and changes evenly either side.
- The crop always stays inside the picture, and the box inside the frame. The box is never smaller than 40px.
- Keyboard: Tab to the picture (arrows move it, Shift for further; + and − zoom), the crop box (arrows move it; Shift and arrows make it bigger or smaller round its middle), the zoom buttons and slider (arrows 10%, Page Up / Page Down 50%, Home / End), and Start again.
- The crop is given out in whole pixels. `toBlob` with JPEG fills see-through parts with white. Animated GIFs come out as a still.

## Accessibility

- The picture is an `application` named by `label`, described by how to use it; the crop box is a `group` named "Crop area", described likewise.
- The zoom bar is a `slider` named "Zoom", read as a percentage.
- After keys, the new size and zoom are said politely ("300 by 300 pixels, zoom 150%").
- Handles are for pointers only (hidden from screen readers); the keyboard does the same with Shift and the arrows.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `ImageCropper.vue` | — |
| iOS (SwiftUI) | — | The system photo picker's crop where it fits; otherwise the same controls. |
| Android (Compose) | — | The same controls. |

## Tokens used

| Token | Used for |
|---|---|
| black | Frame background, and darkening outside the crop and circle |
| white | Crop line, circle, handles, thirds |
| ink 10% | Frame outline |
| accent, ink 15% | Zoom slider |
| focus | Focus rings |

## Do / Don't

| Do | Don't |
|---|---|
| Use `aspect` 1 and `overlay="circle"` for profile pictures | Crop a round picture with a free shape |
| Upload `toBlob({ maxSize })` at the size it's shown (e.g. 512px) | Upload the whole original and crop on every page |
| Let people skip back with Cancel | Upload before they've confirmed the crop |
