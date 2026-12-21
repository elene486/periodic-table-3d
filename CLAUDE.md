@AGENTS.md

# Project rules

A 3D periodic table, built with Next.js, React Three Fiber and drei.

1. **One element at a time.** Only work on the element the user asked for. Don't start another one, or change the home page, until they say so.
2. **Shapes are made in code.** No downloaded 3D models and no AI-generated models.
3. **Every fact needs a source.** Give the source for any fact about an element. If you can't find one, leave the fact out and say so.
4. **Never guess numbers.** Look up scientific values (atomic number, density, melting point and so on) and cite where they came from. Visual settings chosen by eye are fine, but must not be presented as measurements.
5. **Write explanations yourself.** Use your own simple words. Don't copy text from sources.
6. **Check visual changes with Playwright screenshots.** Look at the front, the back, zoomed in and a phone-sized window before saying a visual change is done.

## Where things are

- Each element has its own folder: `app/element/<name>/`.
- Its look settings (colors, roughness, tarnish, bumps, patina) belong in one file, such as `app/element/copper/copperSettings.ts`. Don't put look values in the material file.
- Copper keeps `SHOW_PATINA = false` unless the user asks for the green spots.
- Photos to compare against are in `reference/`.
