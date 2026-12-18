import { checkFileSize } from '@webwriter/widget/messages/shared';
import type { MsgFn } from "@lit/localize";
import { str } from "@lit/localize";
import { LitElementWw } from '@webwriter/lit';
import { jsonData } from '@webwriter/lit/data';
import { localizer } from '@webwriter/lit/localize';
import { Permissions } from '@webwriter/lit/permissions';
import { Settings } from '@webwriter/lit/settings';
import { Shortcuts } from '@webwriter/lit/shortcuts';
import { PropertyValues, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { WwGeomToolbar } from '../components/toolbar/ww-geom-toolbar';
import CanvasManager, { CanvasData } from '../components/canvas-manager/canvas-manager';
import Objects from '../model/objects';
import { readFigure } from '../model/figure-json';
import { LitElement } from 'lit';

import '@webwriter/lit/shoelace.css';
import { sourceLocale, targetLocales } from '../../localization/generated/locale-codes.js';

/** What a drawer text reads from the widget: its catalog. */
type Texts = { msg: MsgFn };

/**
 * A geometry figure for "find the missing value" exercises: polygons, segments, points and dashed divider lines on a 1000 × 700 canvas, labeled with measured lengths, angles, area and perimeter, or with letters (`a`, `α`) for learners to work out. Ask for the missing values in the text or with a quiz widget next to it: this widget has no answer input and checks nothing. Its only child is the data block `<script type="application/json" slot="data">` with the figure. Authors draw and restyle the figure with the toolbar on the canvas; readers see a static picture.
 *
 * @data {schemas/figure.schema.json} - The figure: shapes made of points and lines, and divider lines, in canvas units.
 *
 * @slot data - Holds the data block; the widget shows nothing else from its children.
 *
 * @cssprop --ww-text-color - Color of the widget text; the drawn objects keep their own colors.
 * @cssprop --ww-font-family - Font of the labels on the canvas.
 * @cssprop --ww-theme-accent-1 - Color of the selection, the keyboard cursor and the focus ring.
 *
 * @part canvas - The drawing area.
 */
@customElement('ww-geometry-cloze')
export class WwGeometryCloze extends Settings(LitElementWw, {
  // Lit lowercased the attribute names of these properties; documents keep them.
  /** Hides the background grid (cells of 50 units), which readers and print otherwise show too. Exported pictures never contain it. */
  hideGrid: { type: "checkbox", attribute: 'hidegrid', label: (widget: Texts) => widget.msg('Hide grid') },
  /** Editor only: new and moved points no longer snap to the 50-unit grid (holding Alt does the same for one drag). Stored coordinates and the reader view are unaffected. */
  disableSnapping: { type: "checkbox", attribute: 'disablesnapping', label: (widget: Texts) => widget.msg('Disable snapping') },
  /** Angle marks (`showLabel` on a point) of 90° become a small square, without arc and without the value or letter. */
  abstractRightAngle: { type: "checkbox", attribute: 'abstractrightangle', label: (widget: Texts) => widget.msg('Abstract right angle') },
  /** Unit of the shown lengths, areas and perimeters: one grid cell (50 units) counts as `scale`, so a 200-unit side shows `4` at 1, `8` at 2 and `1` at 0.25; areas use the square. Other values move to the nearest listed one. */
  scale: {
    type: "range", default: 1, min: 0.01, max: 10,
    steps: [0.01, 0.1, 0.125, 0.25, 0.75, 1, 1.5, 2, 3, 5, 10],
    label: (widget: Texts) => widget.msg('Scale'),
    description: (widget: Texts) => widget.msg('Scales labels for lengths and sizes.')
  }
}) {
  static styles = css`
    :host {
      position: relative;
      display: block;

      width: 100%;
      min-width: 300px;
      max-width: 2100px;
      min-height: 12rem;

      color: var(--ww-text-color, var(--sl-color-neutral-900));
      font-family: var(--ww-font-family, inherit);
      background-color: var(--sl-color-neutral-0);

      border: solid 1px var(--sl-color-neutral-300);
      border-radius: var(--sl-border-radius-medium);
      box-sizing: border-box;

      overflow: hidden;
      z-index: 10000000;

      outline: none;
    }
    ww-geom-toolbar {
      border-bottom: solid 1px var(--sl-color-neutral-300);
    }
    canvas {
      display: block;
      width: 100%;
      aspect-ratio: 10 / 7;
    }
    canvas:focus {
      outline: none;
    }
    canvas:focus-visible {
      outline: 2px solid var(--ww-theme-accent-1, var(--sl-focus-ring-color));
      outline-offset: -2px;
    }
    /* Only the editing canvas starts drags; a reader can scroll the page over it. */
    canvas.editing {
      touch-action: none;
    }
    .status {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media print {
      :host {
        min-width: 0;
        max-width: none;
        break-inside: avoid;
        z-index: auto;
      }
      ww-geom-toolbar,
      .status {
        display: none;
      }
    }
  `;

  /** @internal */
  public static get scopedElements() {
    return {
      'ww-geom-toolbar': WwGeomToolbar
    };
  }

  /** @internal */
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true
  };

  static conversions = { img: { to: 'toImage' } };

  override get options() {
    return {
      ...super.options,
      importJson: { type: "file" as const, accept: ".json", label: { _: "Import JSON", de: "JSON importieren" } },
      exportSvg: { type: "button" as const, label: { _: "Export SVG", de: "SVG exportieren" } },
      exportJson: { type: "button" as const, label: { _: "Export JSON", de: "JSON exportieren" } },
      selectTool: { type: "button" as const, label: 'Select and move objects', shortcut: 'S', can: 'edit', hidden: true },
      createTool: { type: "button" as const, label: 'Create and connect objects', shortcut: 'C', can: 'edit', hidden: true },
      dividerTool: { type: "button" as const, label: 'Create divider lines', shortcut: 'D', can: 'edit', hidden: true },
      deleteSelection: { type: "button" as const, label: 'Delete selected objects', shortcut: ['Delete', 'Backspace'], can: 'edit', hidden: true },
      cancel: { type: "button" as const, label: 'Cancel the current step', shortcut: 'Escape', can: 'edit', hidden: true },
      selectAll: { type: "button" as const, label: 'Select all objects', shortcut: 'Shift+A', can: 'edit', hidden: true },
      clear: {
        type: "button" as const,
        label: this.msg('Clear canvas'),
        confirm: this.msg('Remove all objects from the canvas?'),
        intent: 'danger' as const,
        can: 'edit'
      },
    };
  }

  protected localize = localizer(this, {
    sourceLocale,
    targetLocales,
    load: (locale) => import(`../../localization/generated/${locale}.ts`)
  });
  /**
   * The message catalog of the widget, in its language; the option labels read it.
   * @internal
   */
  public readonly msg = this.localize.msg;

  #permissions = new Permissions(this);
  #data = jsonData(this, {
    defaults: { elements: [] as CanvasData['children'] },
    changed: () => this.syncElements()
  });
  #shortcuts = new Shortcuts(this);

  /**
   * The `elements` list of the data block: shapes (`"_type": "element"`) and
   * divider lines (`"_type": "divider-line"`), as schemas/figure.schema.json
   * describes them.
   */
  private get elements(): CanvasData['children'] {
    const { elements } = this.#data.get();
    return Array.isArray(elements) ? elements : [];
  }

  /**
   * Author toolbar tool, set by the widget when an author switches tools; it does not change the figure, so leave it out. `select`: move and restyle objects; `create`: add and connect points; `divider`: draw divider lines.
   */
  @property({
    attribute: true,
    reflect: true,
    type: String
  })
  accessor mode: 'select' | 'create' | 'divider' = 'select';

  @query('canvas') private accessor canvas!: HTMLCanvasElement;

  private manager: CanvasManager | null = null;

  private locale = this.localize.getLocale();

  #lifetime = new AbortController();

  @state() private accessor status = '';

  connectedCallback() {
    if (this.#lifetime.signal.aborted) this.#lifetime = new AbortController();
    super.connectedCallback();
    this.ownerDocument.defaultView?.addEventListener('beforeprint', this.onBeforePrint, { signal: this.#lifetime.signal });
    this.ownerDocument.defaultView?.addEventListener('afterprint', this.onAfterPrint, { signal: this.#lifetime.signal });
    // After the Shortcuts listener of the host, which skips a key that is already handled.
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('keyup', this.onKeyUp);
    if (this.hasUpdated) this.setupCanvas();
  }

  firstUpdated() {
    this.setupCanvas();
  }

  protected updated(
    changedProperties: PropertyValues
  ): void {
    if (!this.manager) return;
    if (this.locale !== this.localize.getLocale()) {
      this.locale = this.localize.getLocale();
      this.manager.requestRedraw();
    }
    if (changedProperties.has('scale')) this.manager.setScale(this.scale ?? 1);

    if (changedProperties.has('mode') && this.mode !== this.manager.mode)
      this.manager.mode = this.mode;

    if (
      changedProperties.has('abstractRightAngle') &&
      this.abstractRightAngle !== this.manager.abstractRightAngle
    )
      this.manager.abstractRightAngle = this.abstractRightAngle;

    if (
      changedProperties.has('hideGrid') &&
      this.hideGrid !== !this.manager.showGrid
    )
      this.manager.toggleGrid(!this.hideGrid);

    if (
      changedProperties.has('disableSnapping') &&
      this.disableSnapping !== !this.manager.snapping
    )
      this.manager.toggleSnapping(!this.disableSnapping);
  }

  disconnectedCallback(): void {
    this.removeEventListener('keydown', this.onKeyDown);
    this.removeEventListener('keyup', this.onKeyUp);
    this.#lifetime.abort();
    if (this.manager) {
      this.manager.removeEventListener('dataupdate', this.onCanvasValueChange);
      this.manager.removeEventListener('selectionupdate', this.onSelectionAnnounce);
      this.manager.removeEventListener('modeupdate', this.onModeAnnounce);
      this.manager.unmount();
      this.manager = null;
    }
    super.disconnectedCallback();
  }

  private setupCanvas() {
    if (this.canvas) {
      if (this.manager) return;
      this.manager = new CanvasManager(this.canvas, this.msg);
      this.requestUpdate();
      this.manager.addEventListener('dataupdate', this.onCanvasValueChange);
      this.manager.addEventListener('selectionupdate', this.onSelectionAnnounce);
      this.manager.addEventListener('modeupdate', this.onModeAnnounce);

      this.manager.import({
        children: this.elements || [],
        mode: this.mode,
        abstractRightAngle: this.abstractRightAngle,
        showGrid: !this.hideGrid,
        snapping: !this.disableSnapping,
        scaleFactor: this.scale ?? 1
      });
    }
  }

  private syncElements() {
    if (!this.manager) return;
    const children = this.elements;
    if (!Objects.deepEqual(this.manager.export().children, children)) {
      this.manager.import({ children });
    }
  }

  /** Switches the author toolbar to the select tool (shortcut S). */
  selectTool() { if (this.manager) this.manager.mode = 'select'; }
  /** Switches the author toolbar to the tool that adds and connects points (shortcut C). */
  createTool() { if (this.manager) this.manager.mode = 'create'; }
  /** Switches the author toolbar to the divider line tool (shortcut D). */
  dividerTool() { if (this.manager) this.manager.mode = 'divider'; }
  /** Deletes the selected objects (Delete or Backspace). */
  deleteSelection() { this.manager?.deleteSelection(); }
  /** Cancels the current drawing step (Escape). */
  cancel() { this.manager?.cancel(); }
  /** Selects every object on the canvas (Shift+A). */
  selectAll() { this.manager?.selectAll(); }

  /** Removes all objects: the data block keeps an empty `elements` list. */
  clear() {
    this.#data.set({ elements: [] });
    this.syncElements();
  }

  /** The objects as drawn now; the data block lags the canvas by a short delay. */
  private currentElements(): NonNullable<CanvasData['children']> {
    return this.manager?.export().children ?? this.elements ?? [];
  }

  /** The figure as an SVG file of 1000 × 700 units without grid or selection; null for an empty canvas. */
  exportSvg(): File | null {
    const manager = this.manager;
    if (!manager || !this.currentElements().length) return null;
    return new File([manager.toSvg()], 'geometry-cloze.svg', {
      type: 'image/svg+xml'
    });
  }

  /** An `img` element showing the SVG picture as a data URL; null for an empty canvas. */
  toImage(): HTMLImageElement | null {
    const manager = this.manager;
    if (!manager || !this.currentElements().length) return null;
    const image = document.createElement('img');
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(manager.toSvg());
    image.alt = this.msg('Geometry canvas');
    image.style.maxWidth = '100%';
    image.style.height = 'auto';
    return image;
  }

  /** A `.json` file with `{"elements":[…]}` as drawn now. */
  exportJson(): File {
    return new File(
      [JSON.stringify({ elements: this.currentElements() }, null, 2)],
      'geometry-cloze.json',
      { type: 'application/json' }
    );
  }

  /**
   * Reads a `.json` file holding `{"elements":[…]}` or the list alone and
   * returns a function that replaces the figure with it. Rejects text that is
   * not JSON or does not describe a figure.
   */
  async importJson([file]: File[]): Promise<() => void> {
    await checkFileSize(this, file);
    const figure = readFigure(await file.text());
    if ('error' in figure)
      throw new Error(
        figure.error === 'syntax'
          ? this.msg('The file is not valid JSON.')
          : this.msg('The file does not describe a geometry figure.')
      );
    const elements = figure.elements as CanvasData['children'];
    if (!CanvasManager.accepts(elements, this.msg))
      throw new Error(this.msg('The file does not describe a geometry figure.'));
    return () => {
      this.#data.set({ elements });
      this.syncElements();
    };
  }

  private onCanvasValueChange: EventListener = (event: Event) => {
    const value = (event as CustomEvent<CanvasData>).detail;
    if (!Objects.deepEqual(this.elements, value.children)) {
      this.#data.set({ elements: value.children });
    }
    this.mode = value.mode;
    this.abstractRightAngle = value.abstractRightAngle;
    this.hideGrid = !value.showGrid;
    this.disableSnapping = !value.snapping;
    this.scale = value.scaleFactor as this['scale'];
  };

  private onBeforePrint = () => this.manager?.beginPrint();
  private onAfterPrint = () => this.manager?.endPrint();

  private onSelectionAnnounce: EventListener = (event: Event) => {
    const count = (event as CustomEvent<unknown[]>).detail.length;
    this.status = count ? this.msg(str`${count} objects selected`) : '';
  };

  private onModeAnnounce: EventListener = (event: Event) => {
    const texts = {
      select: this.msg('Select and move objects'),
      create: this.msg('Create and connect objects'),
      divider: this.msg('Create divider lines')
    };
    this.status = texts[(event as CustomEvent<CanvasData['mode']>).detail] ?? '';
  };

  /**
   * Keeps the modifier keys for snapping and multi-select, and keeps a key
   * that is pressed on the canvas away from the editor, as before. Tab and the
   * keys of the toolbar controls keep their own behavior. Ctrl/Cmd+Z stays
   * with the editor.
   */
  private onKeyDown = (event: KeyboardEvent) => {
    const path = event.composedPath();
    if (!path.includes(this.renderRoot)) return;
    if (event.key === 'Tab') return;
    if (event.key.toLowerCase() === 'z' && (event.ctrlKey || event.metaKey))
      return;
    event.stopPropagation();
    if (path[0] !== this.canvas) return;
    event.preventDefault();
    this.manager?.setKeys(event);
    if (this.#permissions.editing) this.manager?.handleKey(event);
  };

  private onKeyUp = (event: KeyboardEvent) => {
    if (event.composedPath().includes(this.renderRoot))
      this.manager?.setKeys(event);
  };

  render() {
    const editing = this.#permissions.editing;
    return html` ${editing
        ? html`<ww-geom-toolbar
            .manager=${this.manager}></ww-geom-toolbar>`
        : nothing}
      <canvas
        part="canvas"
        class=${editing ? 'editing' : ''}
        tabindex="0"
        role=${editing ? 'application' : 'img'}
        aria-label=${this.msg('Geometry canvas')}
        @blur=${() => this.manager?.hideKeyboardCursor()}
        data-ww-can="edit"
        data-ww-can-mode="disable"></canvas>
      <output class="status" aria-live="polite">${this.status}</output>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ww-geometry-cloze': WwGeometryCloze;
  }
}

