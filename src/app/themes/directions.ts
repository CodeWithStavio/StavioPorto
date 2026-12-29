export type Direction = {
  name: string
  layout:
    | 'split'
    | 'masthead'
    | 'index'
    | 'press'
    | 'poster'
    | 'rail'
    | 'stage'
    | 'ledger'
    | 'cover'
    | 'wide'
  type: 'grotesk' | 'sans' | 'book' | 'heavy' | 'display' | 'mono'
  flow: 'gallery' | 'focus' | 'list' | 'reel' | 'columns'
  object: string
  paper: string
  ink: string
  accent: string
  alloy: string
  lead: number
}

// Each entry pairs a cover, an interactive sculpture and a way to browse the ten projects.
function art(
  name: string,
  layout: Direction['layout'],
  type: Direction['type'],
  flow: Direction['flow'],
  object: string,
  palette: string,
  lead = 0,
): Direction {
  const [paper, ink, accent, alloy] = palette.split(' ').map((value) => '#' + value)
  return { name, layout, type, flow, object, paper, ink, accent, alloy, lead }
}
export const directions = [
  art('Aperture', 'split', 'grotesk', 'gallery', 'iris', '101112 f6f5f0 ff643f c9cfd4'),
  art('Edition', 'masthead', 'book', 'columns', 'folio', 'f3ede0 241f1a a13720 bd4f28', 2),
  art('Cobalt', 'poster', 'heavy', 'reel', 'loop', '1b32df fffdf9 fcfd98 d8e4ff', 1),
  art('Signal', 'ledger', 'mono', 'list', 'signal', '0c1420 e5efff 84caff a4baff', 7),
  art('Vessel', 'press', 'display', 'focus', 'porcelain', 'efeae5 37241e 9d433c f7ece2', 2),
  art('Axon', 'index', 'sans', 'list', 'blocks', 'ecf0f3 161b24 124fe2 3a65cd', 3),
  art('Afterimage', 'wide', 'grotesk', 'reel', 'light', '100c18 fef1fd ff8bce e87eff', 4),
  art('Calibre', 'rail', 'heavy', 'focus', 'turbine', 'ff5328 1b1110 24110d 323232', 9),
  art('Strata', 'cover', 'book', 'gallery', 'strata', '222320 f6f2de f4c982 d89755', 5),
  art('Eclipse', 'stage', 'sans', 'columns', 'eclipse', '07080b f8f8ff b2bfff cddcff', 7),
  art('Contour', 'split', 'book', 'list', 'contour', 'f6f5ee 182332 1740b7 324e8d', 0),
  art('Punch', 'masthead', 'heavy', 'reel', 'punch', 'ffda28 1e1b16 231b15 e84925', 6),
  art('Relay', 'index', 'mono', 'focus', 'relay', '101016 f3f2fb ffb760 cecbd7', 1),
  art('Pavilion', 'press', 'sans', 'columns', 'tower', 'dfdfd8 201f1d 923500 af9982', 3),
  art('Carbon', 'poster', 'grotesk', 'list', 'carbon', '161718 f7f7f6 ff9971 c5c6c7', 8),
  art('Satin', 'cover', 'display', 'focus', 'silk', 'f9e4e6 461936 983065 d96291', 2),
  art('Spectrum', 'rail', 'sans', 'gallery', 'spectrum', '0a0c11 f3f3fc 7bd5ff 955aff', 7),
  art('Transit', 'ledger', 'grotesk', 'columns', 'track', 'f3f1e7 20232b c93519 ed542c', 9),
  art('Tidal', 'wide', 'book', 'gallery', 'wave', '081833 e2f3ff 85d3ff 6397ff', 7),
  art('Spindle', 'stage', 'heavy', 'reel', 'spindle', 'e6e2fc 231746 5526b8 784be9', 4),
  art('Offset', 'index', 'display', 'gallery', 'offset', 'f3ebe0 26221e 9c351e fa532c', 5),
  art('Alloy', 'split', 'heavy', 'focus', 'alloy', '222426 fdfaf1 ffc23e ece7da', 0),
  art('Meridian', 'press', 'book', 'list', 'globe', '101820 ece9df f2ac5d e4d9bc', 1),
  art('Fracture', 'masthead', 'sans', 'reel', 'crystal', 'e6f4ff 0d254d 164fe3 7dafef', 8),
  art('Parallax', 'rail', 'mono', 'columns', 'ribbon', '230d12 fff2ea ff996b f54132', 6),
]
export const number = (id: number) => String(id + 1).padStart(2, '0')
