# OpenFX Panels

Use panel.png for static interfaces. For animation, import sheet.png and atlas.json. Each frame uses the same local origin. Coordinates are integer pixels measured from the top left. Use nearest sampling and integer scaling. Single PNG export saves only the displayed image.

## Slot layout

The layout.slots array in atlas.json provides usable interior rectangles, excluding bevels. Indices start at zero within each role. Grove Bar uses 0 and 10 for F and E. Deck cards use shearX pixels per row relative to the vertical center. Draw cards in index order. In OpenFX, click a numbered well or card to focus it. Choose Bare layout to hide labels and selection. Sample items uses placeholder art. The panels are images with placement guides. Gameplay and inventory logic belong to your game.

## Border Atlas

The four rows are bevel, scroll, zigzag and scallop. The default columns are gold, violet, cyan, bronze, slate, blue, crimson and green. The first column can be recolored. Each borders/ PNG is 32 × 32 with a transparent center. Use cuts at 8 and 24 along both axes. Keep the four 8 × 8 corners intact. Repeat the 16 × 8 and 8 × 16 edge strips. For complete ornament repeats, use dimensions of 16 + 16n pixels. The layout.borders array gives sheet positions and insets. Only the borders are nine-slice assets. Complete inventories and bars use fixed layouts.
