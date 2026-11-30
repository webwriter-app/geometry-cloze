<!-- webwriter:metadata:start -->
# Geometry Cloze (`@webwriter/geometry-cloze@3.2.0`)
[License: MIT](LICENSE) · Version 3.2.0 · `npm install @webwriter/geometry-cloze`

Create and view geometry exercises with coloring, styling and labeling options.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
Write the figure in the data block as its schema describes. This part explains how to get the values a task needs.

### Values and labels

Labels are computed from the coordinates and rounded to one decimal, dropping a trailing `.0`: lengths, areas and perimeters as plain numbers without units (name the unit, such as m, in the task text), angles in degrees (`53.1°`, `50°`). A length counts grid cells (50 units) times `scale`: a 200-unit side shows `4` at the default scale 1, and a 200 × 100 rectangle has the area `8`. So choose coordinates that produce the numbers the task needs: legs of 150 and 200 units give a right triangle with sides `3`, `4` and `5`. For a polygon given by its side lengths, walk around it from one corner, moving each side's length × 50 ÷ `scale` units, and check before writing that every side measures what the task states. One unit of the task, such as 1 m, is one grid cell at scale 1. The canvas is 20 × 14 cells; for larger values set a larger `scale`: at 2, a 30 m side is 750 units.

Compute positions to two decimals rather than rounding to whole units: one unit off can turn `70°` into `70.1°`. A triangle with angle α at the left and β at the right end of a horizontal base of length b from (x0, y0) has its apex at x = x0 + b·tan β / (tan α + tan β), y = y0 − (x − x0)·tan α. For example, the corners (200,550), (618.48,51.28), (800,550) show `50°`, `60°` and `70°` in that order.

### Naming vertices

A label on a corner is always an angle mark. To name a vertex (A, B, C), add a separate shape with one point just outside the corner, with `"fill":"transparent"`, `"showLabel":true`, `"labelStyle":"name"` and the `labelName`.

### Editing

Authors draw with the toolbar and the pointer; a long touch press acts as a right click. With the keyboard, Tab reaches the toolbar and the canvas. On the canvas, the arrow keys move the selection, or a cursor when nothing is selected, in steps of the snapping grid (Alt for fine steps). Enter or Space clicks at the cursor, and Page Up and Page Down step through the objects. Print hides the toolbar.

Circles, arcs and free text boxes are not available.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/geometry-cloze/dist/widgets/ww-geometry-cloze.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/geometry-cloze/dist/widgets/ww-geometry-cloze.js"></script>
<ww-geometry-cloze></ww-geometry-cloze>
```

With a bundler, run `npm install @webwriter/geometry-cloze` and import `@webwriter/geometry-cloze/widgets/ww-geometry-cloze.js`.

## `WwGeometryCloze` (`<ww-geometry-cloze>`)

A geometry figure for "find the missing value" exercises: polygons, segments, points and dashed divider lines on a 1000 × 700 canvas, labeled with measured lengths, angles, area and perimeter, or with letters (`a`, `α`) for learners to work out. Ask for the missing values in the text or with a quiz widget next to it: this widget has no answer input and checks nothing. Its only child is the data block `<script type="application/json" slot="data">` with the figure. Authors draw and restyle the figure with the toolbar on the canvas; readers see a static picture.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `mode` | `'select' \| 'create' \| 'divider'` | Author toolbar tool, set by the widget when an author switches tools; it does not change the figure, so leave it out. `select`: move and restyle objects; `create`: add and connect points; `divider`: draw divider lines. | `'select'` |
| `hidegrid` | `boolean` | Hides the background grid (cells of 50 units), which readers and print otherwise show too. Exported pictures never contain it. | - |
| `disablesnapping` | `boolean` | Editor only: new and moved points no longer snap to the 50-unit grid (holding Alt does the same for one drag). Stored coordinates and the reader view are unaffected. | - |
| `abstractrightangle` | `boolean` | Angle marks (`showLabel` on a point) of 90° become a small square, without arc and without the value or letter. | - |
| `scale` | `0.01 \| 0.1 \| 0.125 \| 0.25 \| 0.75 \| 1 \| 1.5 \| 2 \| 3 \| 5 \| 10` | Unit of the shown lengths, areas and perimeters: one grid cell (50 units) counts as `scale`, so a 200-unit side shows `4` at 1, `8` at 2 and `1` at 0.25; areas use the square. Other values move to the nearest listed one. From 0.01 to 10. | `1` |

**Data block:** The figure: shapes made of points and lines, and divider lines, in canvas units.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geometry-cloze@3/schemas/figure.schema.json",
  "title": "Geometry Cloze figure",
  "description": "The objects of the figure. Positions are canvas units: x from 0 (left) to 1000, y from 0 (top) to 700, growing downward; a grid cell is 50 units. Coordinates may be decimals and are kept as written; only a point that an author drags snaps to the grid. The widget rewrites the block after each edit. A `.json` file that the widget imports or exports has the same form; an imported file may also hold the `elements` list alone.",
  "type": "object",
  "properties": {
    "elements": {
      "type": "array",
      "description": "The shapes and divider lines. The first object is drawn on top. Missing: an empty canvas.",
      "items": {
        "oneOf": [
          {
            "$ref": "#/$defs/shape"
          },
          {
            "$ref": "#/$defs/dividerLine"
          }
        ]
      }
    }
  },
  "$defs": {
    "id": {
      "type": "integer",
      "minimum": 1,
      "description": "Identifies the object, unique in the figure across shapes, points, lines and divider lines. Numbering the objects 1, 2, 3, … in order is simplest."
    },
    "color": {
      "type": "string",
      "description": "A CSS color. The editor's palette: black #131316, red #dc2626, orange #ea580c, yellow #ca8a04, lime #65a30d, green #16a34a, cyan #0891b2, blue #2563eb, violet #7c3aed, pink #db2777.",
      "examples": [
        "#2563eb",
        "transparent"
      ]
    },
    "labelStyle": {
      "enum": [
        "value",
        "name"
      ],
      "default": "value",
      "description": "What a shown label says: `value`, the measured value; `name`, the `labelName`."
    },
    "labelName": {
      "type": "string",
      "description": "The text of a label whose `labelStyle` is `name`, shown as written. Without `\"labelStyle\":\"name\"` the label shows the measured value instead. The editor offers a–z for lines and Greek letters (α, β, γ, …) for corners.",
      "examples": [
        "a",
        "α"
      ]
    },
    "labelColor": {
      "$ref": "#/$defs/color",
      "description": "Color of the label text, and of an angle mark. Default #131316."
    },
    "lineWidth": {
      "type": "number",
      "exclusiveMinimum": 0,
      "default": 3,
      "description": "Stroke width in canvas units. The editor offers 1, 2, 3, 5 and 7."
    },
    "shadow": {
      "type": "boolean",
      "default": false,
      "description": "Adds a soft drop shadow."
    },
    "reference": {
      "type": "object",
      "description": "A line end at a point of the same shape; the line follows the point.",
      "required": [
        "_type",
        "id"
      ],
      "properties": {
        "_type": {
          "const": "reference",
          "description": "Marks a reference."
        },
        "id": {
          "$ref": "#/$defs/id",
          "description": "The `id` of a point among the children of the same shape."
        }
      }
    },
    "absolute": {
      "type": "object",
      "description": "A line end at a fixed position.",
      "required": [
        "_type",
        "x",
        "y"
      ],
      "properties": {
        "_type": {
          "const": "absolute",
          "description": "Marks a fixed position."
        },
        "x": {
          "type": "number",
          "description": "Horizontal position in canvas units."
        },
        "y": {
          "type": "number",
          "description": "Vertical position in canvas units, growing downward."
        }
      }
    },
    "point": {
      "type": "object",
      "title": "Point",
      "description": "A corner or end of a shape, or a single point, drawn as a dot.",
      "required": [
        "_type",
        "id",
        "x",
        "y"
      ],
      "properties": {
        "_type": {
          "const": "point",
          "description": "Marks a point."
        },
        "id": {
          "$ref": "#/$defs/id"
        },
        "x": {
          "type": "number",
          "description": "Horizontal position in canvas units, 0 (left) to 1000."
        },
        "y": {
          "type": "number",
          "description": "Vertical position in canvas units, 0 (top) to 700."
        },
        "fill": {
          "$ref": "#/$defs/color",
          "description": "Color of the dot. Default #131316; `transparent` hides it."
        },
        "size": {
          "type": "number",
          "exclusiveMinimum": 0,
          "default": 7,
          "description": "Radius of the dot in canvas units."
        },
        "showLabel": {
          "type": "boolean",
          "default": false,
          "description": "Marks the angle at a corner joined by two lines: an arc with the measured angle in degrees, or the `labelName`. With the widget's `abstractrightangle`, a corner of 90° gets a small square without text instead. A point without two lines shows only a `name` label, starting 10 units right of and above the point."
        },
        "showOutsideAngle": {
          "type": "boolean",
          "default": false,
          "description": "Marks the outside angle, 360° minus the inside one."
        },
        "labelStyle": {
          "$ref": "#/$defs/labelStyle"
        },
        "labelName": {
          "$ref": "#/$defs/labelName"
        },
        "labelColor": {
          "$ref": "#/$defs/labelColor"
        },
        "shadow": {
          "$ref": "#/$defs/shadow"
        }
      }
    },
    "line": {
      "type": "object",
      "title": "Line",
      "description": "A side of a shape between two of its points.",
      "required": [
        "_type",
        "id",
        "start",
        "end"
      ],
      "properties": {
        "_type": {
          "const": "line",
          "description": "Marks a line."
        },
        "id": {
          "$ref": "#/$defs/id"
        },
        "start": {
          "oneOf": [
            {
              "$ref": "#/$defs/reference"
            },
            {
              "$ref": "#/$defs/absolute"
            }
          ],
          "description": "One end, normally a `reference` to one of the two points around the line, in either order."
        },
        "end": {
          "oneOf": [
            {
              "$ref": "#/$defs/reference"
            },
            {
              "$ref": "#/$defs/absolute"
            }
          ],
          "description": "The other end."
        },
        "stroke": {
          "$ref": "#/$defs/color",
          "description": "Line color. Default #131316."
        },
        "lineWidth": {
          "$ref": "#/$defs/lineWidth"
        },
        "dashed": {
          "type": "boolean",
          "default": false,
          "description": "Draws the line dashed."
        },
        "showLabel": {
          "type": "boolean",
          "default": false,
          "description": "Shows a label beside the middle of the line, outside the shape: its length in grid cells times the widget's `scale`, or the `labelName`. A value label gives the length away, so a side whose length learners work out gets no label or a `name` label."
        },
        "labelStyle": {
          "$ref": "#/$defs/labelStyle"
        },
        "labelName": {
          "$ref": "#/$defs/labelName"
        },
        "labelColor": {
          "$ref": "#/$defs/labelColor"
        },
        "shadow": {
          "$ref": "#/$defs/shadow"
        }
      }
    },
    "shape": {
      "type": "object",
      "title": "Shape",
      "description": "A polygon, an open path, a segment or a single point.",
      "required": [
        "_type",
        "id",
        "children"
      ],
      "properties": {
        "_type": {
          "const": "element",
          "description": "Marks a shape."
        },
        "id": {
          "$ref": "#/$defs/id"
        },
        "children": {
          "type": "array",
          "description": "Points and lines in turn: point, line, point, line, …, where each line joins the points before and after it; a polygon ends with the line from the last point back to the first. One point alone is a single point; point, line, point is a segment. List the corners of a polygon clockwise as seen on screen, starting at any corner, such as left base corner, apex, right base corner; otherwise each angle label shows the outside angle, such as 270° for a right angle.",
          "items": {
            "oneOf": [
              {
                "$ref": "#/$defs/point"
              },
              {
                "$ref": "#/$defs/line"
              }
            ]
          }
        },
        "closed": {
          "type": "boolean",
          "description": "Whether the points form a polygon that can be filled. With three or more children it defaults to true, so a segment or an open path needs false; below three children it is always false."
        },
        "fill": {
          "$ref": "#/$defs/color",
          "description": "Fill of a closed polygon. Default transparent; the editor writes a palette color with alpha 50, a light tint such as #16a34a50 for light green."
        },
        "showLabel": {
          "type": "boolean",
          "default": false,
          "description": "Shows a label at the center of the points: the values that `showArea` and `showPerimeter` select, or the `labelName`. An area alone is a bare number; otherwise each value gets the prefix Area: or Perimeter: in the widget's language, one per row."
        },
        "showArea": {
          "type": "boolean",
          "default": false,
          "description": "Shows the area of the polygon in the value label, in square grid cells times `scale` squared. Needs `showLabel`."
        },
        "showPerimeter": {
          "type": "boolean",
          "default": false,
          "description": "Shows the perimeter in the value label, including the side from the last point back to the first. Needs `showLabel`."
        },
        "labelStyle": {
          "$ref": "#/$defs/labelStyle"
        },
        "labelName": {
          "$ref": "#/$defs/labelName"
        },
        "labelColor": {
          "$ref": "#/$defs/labelColor"
        }
      }
    },
    "dividerLine": {
      "type": "object",
      "title": "Divider line",
      "description": "A free line that belongs to no shape, always dashed and faint, for example to split a composite shape into parts. To split a right-angled polygon with an inner (reflex) corner into rectangles, continue an edge of that corner straight across the inside to the opposite side; a divider on an existing side splits nothing.",
      "required": [
        "_type",
        "id",
        "start",
        "end"
      ],
      "properties": {
        "_type": {
          "const": "divider-line",
          "description": "Marks a divider line."
        },
        "id": {
          "$ref": "#/$defs/id"
        },
        "start": {
          "$ref": "#/$defs/absolute",
          "description": "One end."
        },
        "end": {
          "$ref": "#/$defs/absolute",
          "description": "The other end."
        },
        "stroke": {
          "$ref": "#/$defs/color",
          "description": "Line color. Default #131316; a hex color (#rrggbb or #rrggbbaa) is drawn with alpha 50."
        },
        "lineWidth": {
          "$ref": "#/$defs/lineWidth"
        },
        "showLabel": {
          "type": "boolean",
          "default": false,
          "description": "Shows its length, or the `labelName`, at the middle of the line."
        },
        "labelStyle": {
          "$ref": "#/$defs/labelStyle"
        },
        "labelName": {
          "$ref": "#/$defs/labelName"
        },
        "labelColor": {
          "$ref": "#/$defs/labelColor"
        },
        "shadow": {
          "$ref": "#/$defs/shadow"
        }
      }
    }
  }
}
```

</details>

**Slots:**
- `data`: Holds the data block; the widget shows nothing else from its children.

**CSS parts:**
- `canvas`: The drawing area.

**CSS properties:**
- `--ww-text-color`: Color of the widget text; the drawn objects keep their own colors.
- `--ww-font-family`: Font of the labels on the canvas.
- `--ww-theme-accent-1`: Color of the selection, the keyboard cursor and the focus ring.

**Methods:**
- `selectTool()`: Switches the author toolbar to the select tool (shortcut S).
- `createTool()`: Switches the author toolbar to the tool that adds and connects points (shortcut C).
- `dividerTool()`: Switches the author toolbar to the divider line tool (shortcut D).
- `deleteSelection()`: Deletes the selected objects (Delete or Backspace).
- `cancel()`: Cancels the current drawing step (Escape).
- `selectAll()`: Selects every object on the canvas (Shift+A).
- `clear()`: Removes all objects: the data block keeps an empty `elements` list.
- `exportSvg()`: The figure as an SVG file of 1000 × 700 units without grid or selection; null for an empty canvas.
- `toImage()`: An `img` element showing the SVG picture as a data URL; null for an empty canvas.
- `exportJson()`: A `.json` file with `{"elements":[…]}` as drawn now.
- `importJson(file)`: Reads a `.json` file holding `{"elements":[…]}` or the list alone and returns a function that replaces the figure with it. Rejects text that is not JSON or does not describe a figure.

**Editing config:** `label: Geometry Cloze` · `importFormats: .json` · `exportFormats: image/svg+xml, .json`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Geometry Cloze: <code>&lt;ww-geometry-cloze&gt;</code></summary>

```html
<ww-geometry-cloze><script type="application/json" slot="data">{"elements":[
{"_type":"element","id":1,"children":[
  {"_type":"point","id":2,"x":200,"y":200},
  {"_type":"line","id":3,"start":{"_type":"reference","id":2},"end":{"_type":"reference","id":4}},
  {"_type":"point","id":4,"x":500,"y":200},
  {"_type":"line","id":5,"start":{"_type":"reference","id":4},"end":{"_type":"reference","id":6}},
  {"_type":"point","id":6,"x":600,"y":300},
  {"_type":"line","id":7,"start":{"_type":"reference","id":6},"end":{"_type":"reference","id":8}},
  {"_type":"point","id":8,"x":500,"y":500},
  {"_type":"line","id":9,"start":{"_type":"reference","id":8},"end":{"_type":"reference","id":10}},
  {"_type":"point","id":10,"x":200,"y":500},
  {"_type":"line","id":11,"start":{"_type":"reference","id":10},"end":{"_type":"reference","id":2}}
],"closed":true}
]}</script></ww-geometry-cloze>
```

</details>

<details>
<summary>Polygon: <code>&lt;ww-geometry-cloze&gt;</code></summary>

```html
<ww-geometry-cloze><script type="application/json" slot="data">{"elements":[
{"_type":"element","id":1,"children":[
  {"_type":"point","id":2,"x":150,"y":150},
  {"_type":"line","id":3,"showLabel":true,"start":{"_type":"reference","id":2},"end":{"_type":"reference","id":4}},
  {"_type":"point","id":4,"x":600,"y":150},
  {"_type":"line","id":5,"showLabel":true,"labelColor":"#2563eb","labelStyle":"name","labelName":"b","start":{"_type":"reference","id":4},"end":{"_type":"reference","id":6}},
  {"_type":"point","id":6,"x":600,"y":250},
  {"_type":"line","id":7,"showLabel":true,"start":{"_type":"reference","id":6},"end":{"_type":"reference","id":8}},
  {"_type":"point","id":8,"x":400,"y":250},
  {"_type":"line","id":9,"showLabel":true,"start":{"_type":"reference","id":8},"end":{"_type":"reference","id":10}},
  {"_type":"point","id":10,"x":400,"y":400},
  {"_type":"line","id":11,"start":{"_type":"reference","id":10},"end":{"_type":"reference","id":12}},
  {"_type":"point","id":12,"x":500,"y":400},
  {"_type":"line","id":13,"showLabel":true,"start":{"_type":"reference","id":12},"end":{"_type":"reference","id":14}},
  {"_type":"point","id":14,"x":500,"y":550},
  {"_type":"line","id":15,"showLabel":true,"labelColor":"#2563eb","labelStyle":"name","labelName":"a","start":{"_type":"reference","id":14},"end":{"_type":"reference","id":16}},
  {"_type":"point","id":16,"x":150,"y":550},
  {"_type":"line","id":17,"showLabel":true,"start":{"_type":"reference","id":16},"end":{"_type":"reference","id":2}}
],"closed":true},
{"_type":"divider-line","id":18,"start":{"_type":"absolute","x":400,"y":250},"end":{"_type":"absolute","x":400,"y":150}},
{"_type":"divider-line","id":19,"start":{"_type":"absolute","x":400,"y":400},"end":{"_type":"absolute","x":400,"y":550}}
]}</script></ww-geometry-cloze>
```

</details>

<details>
<summary>Right Triangle: <code>&lt;ww-geometry-cloze&gt;</code></summary>

```html
<ww-geometry-cloze abstractrightangle=""><script type="application/json" slot="data">{"elements":[
{"_type":"element","id":1,"children":[
  {"_type":"point","id":2,"showLabel":true,"x":100,"y":250},
  {"_type":"line","id":3,"showLabel":true,"start":{"_type":"reference","id":2},"end":{"_type":"reference","id":4}},
  {"_type":"point","id":4,"showLabel":true,"x":600,"y":250},
  {"_type":"line","id":5,"start":{"_type":"reference","id":4},"end":{"_type":"reference","id":6}},
  {"_type":"point","id":6,"x":600,"y":400},
  {"_type":"line","id":7,"start":{"_type":"reference","id":2},"end":{"_type":"reference","id":6}}
],"closed":true}
]}</script></ww-geometry-cloze>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Geometry Cloze (`@webwriter/geometry-cloze/snippets/geometry-cloze.html`), Polygon (`@webwriter/geometry-cloze/snippets/polygon.html`), Right Triangle (`@webwriter/geometry-cloze/snippets/right-triangle.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
