# Residential Vastu

## During a consultation

1. Open **Vastu**. The sample apartment uses fictional details. Choose **Upload plan** to start from an image, or **New property** to start with a name. A client label is optional. Birth details are unnecessary.
2. Use a straight, flat plan in JPG, PNG or WebP. **Set centre** lets you mark the actual centre of the home. The starting point is the image midpoint, which can include margins. **Set north** lets you tap along the north arrow from that centre. The degree button also accepts north clockwise from the top of the image and centre coordinates as percentages. Up is 0°, right is 90°.
3. Select **Main entrance** and tap the middle of the doorway. Choose **Add room**, select its use, and tap the centre of the room. The expand button opens a larger view with zoom, scrolling and point selection. A point at the centre has no direction.
4. For a manual measurement, select the room and **Edit bearing**. Measure clockwise from north at the centre of the home towards the selected location. The direction the door faces can differ from its position. Selecting a sector fills in its midpoint. A tap on the compass outside the image also sets a manual bearing.
5. Recalibration updates points on the image. Manual bearings stay fixed and appear on a common radius for reference. They do not measure distance. **Vastu reference** lets you inspect every sector for a particular use without changing the property.
6. Optionally add rectangular dimensions in feet and whole inches. Edit the property to record consultation notes. **Print** includes every placement, the displayed plan, dimensions and notes in the active language.

## Storage

**Save** keeps the property label, client label, placements, alignment, dimensions and notes in unencrypted local storage on this browser. The property book is independent of saved birth records. Anyone with access to the same browser profile can read it. Delete saved properties through **Properties**. Deleting a saved copy leaves the open review in memory until you change properties or reload.

Images stay in memory. They are never uploaded or written to local storage. When reopening a review, reattach the same image with the same crop and orientation to restore the overlay. An aspect ratio check catches some mismatches, but cannot verify image identity. Attaching a different plan or removing a plan preserves the measured bearings and clears the old point coordinates. Recheck the centre and north after changing images.

## Calculation conventions

- Project each point relative to the selected centre, scaling the horizontal distance by image width divided by height. Compute the clockwise angle from the upward axis, subtract the page angle of north and wrap into [0°, 360°). Bearings use points supplied by the practitioner. The app does not detect rooms, building outlines, magnetic declination or north automatically.
- The inner ring divides the circle into sixteen 22.5° zones. North runs from 348.75° through zero up to 11.25°. The outer ring has 32 equal 11.25° entrance sectors. E1 starts at 45°, S1 at 135°, W1 at 225° and N1 at 315°. This follows the equal-division lesson where individual workbook endpoints overlap or leave gaps. Each sector includes its start and excludes its end. A boundary warning identifies the neighbouring sector. Classifications use unrounded bearings.
- The room table has nine activities. Missing rules remain unlisted, including the NNW activity cells. The northeast kitchen and toilet have conflicting guidance. Ambiguous combined drawing room and storage labels in NNE and NE require review. The reference offers alternatives only where the notes explicitly agree.
- The entrance lesson favours E3, E4, E5, S3, S4, W3, W4, W5, N3, N4, N5 and N8. E5 and S3 conflict with the entrance worksheet and display as mixed. Other sectors invite review. The Devta names and themes are traditional associations.
- Element membership follows the listed zones. The timing lesson supplies the SE and SSE themes where the summary sheet reverses them. Traditional time periods start at midnight in north and advance by 90 minutes per zone. These are symbolic times, independent of sunrise and time zone.
- For a rectangle, Aaya is the remainder of the square-foot area divided by eight. Vyaya is the remainder of three times that area divided by eight. The calculation uses whole square inches internally. Compare zero as zero. The direction table uses E, SE, S, SW, W, NW, N, NE for 1 through 8, mapping zero to 8 only for that lookup. No direction is inferred from a fractional remainder. The small-measure alternative using different units is outside this calculation.

Use this as a traditional discussion aid. It does not predict personal outcomes or assess construction safety. This version covers one residential plan at a time. Industrial layouts, land selection, remedies and ritual procedures are outside this release.
