# SONIQ Audio Reactive Waveform
1. Build a single hero component that feels like a waveform control room.
2. Palette must stay limited to black, white, and layered grays for depth.
3. Visual treatment should echo synthwave hardware but with modern minimalism.
4. Reference inspiration: dotted concentric waves with motion from center outward.
5. Keep the animation procedural so it looks alive without real audio yet.
6. Motion should read as a waveform, not a particle cloud or abstract art.
7. Lines should have crisp corners and sharp inflections, not perfect circles.
8. Dot fields give parallax and texture; avoid overfilling the canvas.
9. Balance negative space so the waveform can breathe.
10. This module will power a future soniqaudio brand experience.
11. The eventual idea is to feed an audio file and render reactive layers.
12. Current focus is on nailing the visual system before building audio plumbing.
13. Canvas should remain square-ish with soft outer radius.
14. All typography is removed; the waveform is the entire presentation.
15. Animation directionality: energy traveling from inside to outside.
16. Inner core should glow subtly but never blow out the whites.
17. Outer rim dotted orbits should feel smooth and continuous.
18. Keep performance in mind for a future open-source app.
19. Use math-based modulation so designers can tweak parameters easily.
20. Layers should not overlap too tightly; leave gaps between rings.
21. Swap in different modulation formulas to mimic real EQ reactions later.
22. Provide hooks to map real amplitude data once audio input is ready.
23. Keep the component self-contained for easy embedding.
24. Consider SSR-friendly setup (no direct window usage outside effects).
25. Do not rely on external shader frameworks; pure Canvas 2D for now.
26. Provide a focused README/Project doc to explain vision (this file).
27. Future upgrades: waveform snapshots, export to PNG, audio scrubbing.
28. Potential controls: track selector, play/pause, capture screenshot.
29. Maintain responsive sizing from 320px up to ~600px square.
30. Use ResizeObserver so the canvas stays crisp on hi-dpi screens.
31. Animation loop should be light enough for laptops.
32. Avoid color usage so users can overlay brand gradients later.
33. Document modulation constants to make tuning simple.
34. Keep code commented only where logic is complex.
35. The hero should inspire a polished product-ready look immediately.
36. Deliver something that feels premium-level “v0 design engineer.”
37. Mock animation can be random but must look intentional.
38. Provide clear run instructions (pnpm dev, visits default Next port 3000).
39. When open-sourcing, package the component as the default export.
40. Treat the waveform as the face of the soniqaudio identity.
41. Product codename: **Spectral** – first member of the SoniqAudio open-source suite.
42. Ship two distinct presets first: **Saw Pulse** (sharp stacked waveform) and **Particle Drift** (freeform dotted field, not circular halo).
43. Presets share a unified rendering foundation (resize, timing, gradient handling) so UI controls behave consistently.
44. Each preset defines its own `drawLayers()` function but consumes shared helpers for gradient, amplitude, and noise.
45. Accent color pickers feed a three-stop gradient applied to lines, dots, and glow for every preset.
46. Sliders/toggles should map to normalized params (`intensity`, `motionSpeed`, etc.) so future UI additions stay simple.
47. Track future presets (Ribbon, Spoked Halo) in this doc once Saw + Particle feel polished.
