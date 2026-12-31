import * as T from 'three'

// Draw the three Stavio slashes and their reflections behind one sheet of fluted glass.
export function flutedGlass(layout: 'hero' | 'receipt' = 'hero') {
  const uniforms = {
    pointer: { value: new T.Vector2() },
    flexAmount: { value: 0 },
    tint: { value: new T.Color(0) },
    viewport: { value: new T.Vector2() },
    reveal: { value: 1 },
  }
  const glass = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      defines: { RECEIPT: layout === 'receipt' },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
        varying vec2 screen;
        void main() {
          screen = vec2(uv.x, 1. - uv.y);
          gl_Position = vec4(position.xy, 0., 1.);
        }`,
      fragmentShader: `
        varying vec2 screen;
        uniform vec3 tint;
        uniform vec2 pointer;
        uniform vec2 viewport;
        uniform float reveal, flexAmount;

        float glow(float d) { return exp(-d*d); }

        // A polished bevel, a broad reflection and a thin band of transmitted light.
        vec3 pane(vec2 p, float layer) {
          #ifdef RECEIPT
          // A pulse writes each slash from its left tip, starting with the warm one.
          float age = clamp((reveal - .13*(1.-layer))/.72, 0., 1.);
          if (age <= 0.) return vec3(0.);
          float lift = (1.-age)*(1.-age);
          p += vec2(.15, -.095 + .12*p.x)*lift;
          #else
          // Each pane slides under the stationary flutes, top to bottom.
          float travel = clamp((1. - reveal - .14*(layer+1.))*1.55,0.,1.);
          p.x -= .56 * travel;
          #endif
          float h = .094;
          float w = .362 - .037*max(layer, 0.);
          p -= vec2(-.113*layer, .267*layer);
          float x = p.x + .69*p.y;
          vec2 sides = abs(vec2(x,p.y)) - vec2(w,h);
          float d = min(max(sides.x, sides.y),0.) + length(max(sides,0.));
          float u = .5+.5*x/w;
          float v = .5+.5*p.y/h;
          float heat = .42 + layer*.35 + .74*(u-.5) + .17*(v-.5);
          vec3 dye = mix(vec3(.016,.16,.99), vec3(.07,.62,1.), glow((heat-.03)/.2));
          dye = mix(dye, vec3(.42,.12,.87), smoothstep(.16,.38,heat));
          dye = mix(dye, vec3(1.,.04,.26), smoothstep(.34,.58,heat));
          dye = mix(dye, vec3(1.,.31,.048), smoothstep(.55,.88,heat));
          float streak = v - .5 + .52*sin(3.9*u+layer*.85);
          float centre = u-.55-.23*layer;
          float power = .45+.62*glow(centre/.38)+.34*glow((u-.92)/.18);
          float spec = .62*glow(streak/.31)+.33*glow(streak/.12);
          float edge = glow(d/.012);
          float inner = .10 + spec + .52*glow((v-.93)/.15)+.17*glow(v/.18);
          vec3 face = dye*inner*power;
          face += .38*dye.bgr*glow((u-.09)/.14)*glow((v-.78)/.34);
          face += vec3(.55,.73,1.)*glow((u-.78+.23*v)/.19)*.15;
          face += (dye+.23)*(.25*glow(d/.014)+edge*.13);
          vec3 surface = face * (1.-smoothstep(-.02,.024,d)) + dye*power*(.24*glow(d/.066)+.075*glow(d/.29));
          #ifdef RECEIPT
          // The leading edge picks up the bevel. Leave a softer reflection
          // travelling through the ribs after the coloured face has settled.
          float front = mix(-.28, 1.52, 1.-lift);
          float gap = front - u - .14*(v-.5);
          float ink = smoothstep(-.12, .23, gap);
          float glint = glow(gap/.105) * (1.3*edge + .55*glow(d/.085));
          float reflection = glow((u - 1.8*age + .16 + .17*v)/.23);
          surface += (.46*dye + .28)*reflection*glow(d/.09);
          return (surface*ink + (dye+.38)*glint)*smoothstep(0., .15, age);
          #else
          return surface * (1. - travel*travel);
          #endif
        }

        vec3 prism(vec2 p, float t) {
          float f=t-.5;
          p.x += .018*sin(3.1*f)+.00092*f/(.526-abs(f));
          p.y += .005*cos(6.283*t);
          p = mat2(.998,.064,-.064,.998)*p;
          vec3 light = pane(p,-1.) + pane(p,0.) + pane(p,1.);
          float specular = .62+.42*glow((t-.3)/.32)+.33*glow((t-.12)/.12)+.26*glow(t/.046);
          float edge = .06*glow(t/.037)+.04*glow((t-.15)/.23);
          return (light*specular+edge*sqrt(light))*.79;
        }

        void main() {
          #ifdef RECEIPT
          // The receipt has its own canvas. Match the static artwork's viewBox.
          vec2 centre = viewport * .5;
          float extent = min(viewport.x / 1.53, viewport.y / 1.24);
          #else
          float wash = .24 * glow(length((screen - vec2(.92,.08))*vec2(2.8,3.6)))
                     + .15 * glow(length((screen - vec2(.03,.86))*vec2(3.,3.6)));
          if (reveal <= 0.) {
            gl_FragColor = vec4(tint, wash);
            return;
          }
          // Position in CSS pixels to keep the artwork clear of the header and copy.
          bool portrait = viewport.x <= .85*viewport.y || (viewport.x < 560. && viewport.y > 510.);
          vec2 centre = viewport*.5 + vec2(min(.23*viewport.x,384.), .01*viewport.y);
          float extent = min(min(.465*viewport.x,.8*viewport.y),780.);
          if (portrait) {
            centre = vec2(.485*viewport.x, max(.3*viewport.y, .19*viewport.y+80.));
            extent = min(.74*viewport.x, min(.405*viewport.y, .63*viewport.y-193.));
          }
          #endif
          vec2 offset = (screen-pointer)*viewport/viewport.y;
          float flex = flexAmount * glow(length(offset)*5.);
          vec2 p = (screen*viewport-centre)/extent;
          p.y -= flex*.022;
          #ifndef RECEIPT
          p.y += .28*(1.-reveal);
          #endif
          float phase = (p.x+.5)*38. - offset.x*12.*flex;
          #ifdef RECEIPT
          // A ripple in the lens follows the light diagonally up the mark.
          float wave = glow((p.x - .58*p.y + 1.05 - 2.45*reveal)/.32);
          phase += .48*wave;
          p.y -= .024*wave;
          #endif
          float t = fract(phase);
          vec3 color = prism(p,t);
          #ifdef RECEIPT
          // Emit only light. No background colour or opaque rectangle at the
          // canvas boundary, even as the page behind it changes colour.
          color *= 1. + .24*flex;
          color += vec3(.028,.062,.105)*flex*glow((t-.24)/.42);
          vec2 halo = vec2(p.x+.32*p.y, p.y) / vec2(.72, .61);
          color *= 1.-smoothstep(.78, 1., length(halo));
          float alpha = min(1., max(color.r, max(color.g, color.b)));
          gl_FragColor = vec4(color / max(.001,alpha), alpha);
          #else
          color += vec3(.012,.065,.17)*glow(length(p+vec2(.31,.28))/.43);
          color += vec3(.13,.01,.037)*glow(length(p-vec2(.28,.28))/.42);
          // Let a dim, blue reflection skim the opposite edge of the glass.
          float rim = glow((screen.y+.22*screen.x-.33)/.22) * glow(screen.x/.42);
          color += vec3(.022,.055,.13) * rim * (.42+.58*glow((t-.18)/.28));
          color *= (1.+.22*flex);
          color += vec3(.028,.062,.105)*flex*glow((t-.24)/.42);
          color += vec3(.018,.019,.025);
          if (viewport.y <= 510. && viewport.x <= 700.) {
            color *= .2+.8*smoothstep(78.,130.,screen.y*viewport.y);
          }
          float alpha = mix(wash,1.,reveal);
          gl_FragColor = vec4(mix(tint*wash,color,reveal) / max(.001,alpha),alpha);
          #endif
        }`,
    }),
  )
  glass.frustumCulled = false
  return glass
}
