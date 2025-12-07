import { EditableLayer } from '../types';
import { rgbToHex, hexToRgb, interpolateColor } from '../utils/colorUtils';

// --- MOCK DATA GENERATORS ---
const createSpinner = () => ({
  v: "5.5.7", fr: 60, ip: 0, op: 60, w: 200, h: 200, nm: "Spinner",
  layers: [{
    ty: 4, nm: "Arc", 
    ks: { o: {a:0,k:100}, r: {a:1,k:[{t:0,s:0},{t:60,s:360}]}, p: {a:0,k:[100,100,0]}, s: {a:0,k:[100,100,100]}, a: {a:0,k:[0,0,0]} },
    shapes: [{
      ty: "gr", it: [
        { ty: "el", s: {a:0,k:[120,120]}, p: {a:0,k:[0,0]} },
        { ty: "st", c: {a:0,k:[0.2,0.8,0.6]}, w: {a:0,k:12}, o: {a:0,k:100} },
        { ty: "tr", o: {a:0,k:100}, r: {a:0,k:0}, p: {a:0,k:[0,0]}, a: {a:0,k:[0,0]}, s: {a:0,k:[100,100]} },
        { ty: "tm", s: {a:0,k:0}, e: {a:0,k:75}, o: {a:0,k:0}, m: 1 } // Trim Path
      ]
    }]
  }]
});

const createBounce = (color: number[]) => ({
  v: "5.5.7", fr: 60, ip: 0, op: 60, w: 200, h: 200, nm: "Bounce",
  layers: [{
    ty: 4, nm: "Circle", 
    ks: { 
        o: {a:0,k:100}, r: {a:0,k:0}, a: {a:0,k:[0,0,0]},
        p: {a:1,k:[{t:0,s:[100,150,0],i:{x:0.6,y:1},o:{x:0.3,y:0}},{t:30,s:[100,50,0],i:{x:0.6,y:1},o:{x:0.3,y:0}},{t:60,s:[100,150,0]}]}, 
        s: {a:1,k:[{t:0,s:[100,100,100]},{t:30,s:[120,80,100]},{t:60,s:[100,100,100]}]} 
    },
    shapes: [{ 
        ty: "gr", it: [
            { ty: "el", s: {a:0,k:[80,80]}, p: {a:0,k:[0,0]} }, 
            { ty: "fl", c: {a:0,k:color}, o: {a:0,k:100} },
            { ty: "tr", o: {a:0,k:100}, r: {a:0,k:0}, p: {a:0,k:[0,0]}, a: {a:0,k:[0,0]}, s: {a:0,k:[100,100]} }
        ]
    }]
  }]
});

const createRects = () => ({
    v: "5.5.7", fr: 60, ip: 0, op: 90, w: 200, h: 200, nm: "Rects",
    layers: [{
        ty: 4, nm: "Rotating Square",
        ks: {o:{a:0,k:100}, r:{a:1,k:[{t:0,s:0},{t:90,s:90}]}, p:{a:0,k:[100,100,0]}, s:{a:0,k:[100,100,100]}, a:{a:0,k:[0,0,0]}},
        shapes: [{
            ty: "gr", it: [
                {ty:"rc", s:{a:0,k:[100,100]}, p:{a:0,k:[0,0]}, r:{a:0,k:0}}, 
                {ty:"fl", c:{a:0,k:[0.9,0.3,0.3]}, o:{a:0,k:100}},
                {ty:"tr", o:{a:0,k:100}, r:{a:0,k:0}, p:{a:0,k:[0,0]}, a:{a:0,k:[0,0]}, s:{a:0,k:[100,100]}}
            ]
        }]
    }]
});

export const LottieService = {
  // 1. Parse File JSON & Extract Layers
  parseLottieJSON: async (fileOrJson: File | any): Promise<{ layers: EditableLayer[], json: any }> => {
    return new Promise((resolve, reject) => {
      const processJSON = (json: any) => {
        const layers: EditableLayer[] = [];
        let idCounter = 0;

        // Helper to extract editable properties from a list of layers
        const extractFromLayerList = (layerList: any[], contextPrefix: string) => {
            layerList.forEach((layer: any) => {
                const layerName = layer.nm || 'Layer';
                const displayName = contextPrefix ? `${contextPrefix} › ${layerName}` : layerName;

                // Shape Layer (Type 4)
                if (layer.ty === 4 && layer.shapes) {
                    const traverseShapes = (shapes: any[], parentName: string) => {
                        shapes.forEach((shape) => {
                            if (shape.ty === 'gr') { // Group
                                if (shape.it) traverseShapes(shape.it, parentName);
                            } else if (shape.ty === 'fl' || shape.ty === 'st') { // Fill or Stroke
                                // Only support static colors (k is array of numbers)
                                if (shape.c && shape.c.k && Array.isArray(shape.c.k) && typeof shape.c.k[0] === 'number') {
                                    const [r, g, b] = shape.c.k;
                                    layers.push({
                                        id: `shape_${idCounter++}`,
                                        name: `${parentName}`, // Just the layer name, type is visually shown
                                        type: 'shape',
                                        value: rgbToHex(r, g, b),
                                        property: shape.ty === 'fl' ? 'fill' : 'stroke',
                                        ref: shape.c // Reference to the color object
                                    });
                                }
                            }
                        });
                    };
                    traverseShapes(layer.shapes, displayName);
                }
                
                // Text Layer (Type 5)
                if (layer.ty === 5 && layer.t?.d) {
                   let textValue: string | undefined;
                   
                   // Case 1: Keyframed (Standard) - 'k' is array
                   if (Array.isArray(layer.t.d.k) && layer.t.d.k.length > 0) {
                       textValue = layer.t.d.k[0].s?.t;
                   } 
                   // Case 2: Static object (Non-standard but possible)
                   else if (layer.t.d.k && typeof layer.t.d.k === 'object' && !Array.isArray(layer.t.d.k)) {
                       textValue = layer.t.d.k.t;
                   }

                   if (textValue !== undefined) {
                       console.log(`[LottieParser] Found Text Layer: "${textValue}"`);
                       layers.push({
                        id: `text_${idCounter++}`,
                        name: displayName,
                        type: 'text',
                        value: textValue,
                        property: 'content',
                        ref: layer.t.d // Reference to the Document Data container (parent of k)
                       });
                   }
                }

                // Image Layer (Type 2)
                if (layer.ty === 2) {
                     const asset = json.assets?.find((a: any) => a.id === layer.refId);
                     if (asset && !asset.layers) {
                         layers.push({
                             id: `image_${idCounter++}`,
                             name: displayName,
                             type: 'image',
                             value: asset.p,
                             property: 'source',
                             ref: asset
                         });
                     }
                }
            });
        };

        if (json.layers) {
            extractFromLayerList(json.layers, '');
        }

        if (json.assets) {
            json.assets.forEach((asset: any) => {
                if (asset.layers) {
                    const precompName = asset.nm || 'Comp';
                    extractFromLayerList(asset.layers, precompName);
                }
            });
        }

        resolve({ layers, json });
      };

      if (fileOrJson instanceof File) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const json = JSON.parse(e.target?.result as string);
            processJSON(json);
          } catch (err) {
            reject(new Error("Invalid Lottie JSON file"));
          }
        };
        reader.readAsText(fileOrJson);
      } else {
        processJSON(fileOrJson);
      }
    });
  },

  getTemplateData: (id: string): any => {
      if (id === 'i1') return createSpinner(); 
      if (id === 'i2') return createBounce([0.2, 0.8, 0.4]); 
      if (id.startsWith('i')) return createBounce([0.3, 0.5, 0.9]); 
      if (id.startsWith('l')) return createRects(); 
      return createBounce([0.5, 0.5, 0.5]); 
  },

  loadTemplate: async (id: string): Promise<{ layers: EditableLayer[], json: any }> => {
      const json = LottieService.getTemplateData(id);
      return LottieService.parseLottieJSON(json);
  },

  updateLayer: (json: any, layerId: string, newValue: string, layers: EditableLayer[]): any => {
    const layer = layers.find(l => l.id === layerId);
    
    if (layer && layer.ref) {
       console.log(`[Debug] Updating Layer ID: ${layerId}, Type: ${layer.type}, New Value: ${newValue.substring(0, 20)}`);

       if (layer.type === 'shape' && (layer.property === 'fill' || layer.property === 'stroke')) {
          layer.ref.k = hexToRgb(newValue);
       } 
       else if (layer.type === 'text') {
          const docData = layer.ref;
          
          if (docData.x) {
              console.log('[Debug] Removed expression from text layer to enable editing.');
              delete docData.x;
          }

          if (Array.isArray(docData.k)) {
              let updatedCount = 0;
              docData.k.forEach((kf: any) => {
                  if (kf.s && typeof kf.s === 'object') {
                      kf.s.t = newValue;
                      updatedCount++;
                  }
              });
              console.log(`[Debug] Updated ${updatedCount} text keyframes.`);
          } else if (docData.k && typeof docData.k === 'object') {
              docData.k.t = newValue;
              console.log(`[Debug] Updated static text value.`);
          }
       } 
       else if (layer.type === 'image') {
          layer.ref.p = newValue;
          layer.ref.u = '';
          layer.ref.e = 1;
       }
    } else {
        console.warn(`[Debug] Layer not found or invalid ref for ID: ${layerId}`);
    }
    
    return { ...json };
  },

  applyPaletteToJSON: (json: any, layers: EditableLayer[], colors: string[]): any => {
     const shapeLayers = layers.filter(l => l.type === 'shape' && l.ref && l.property === 'fill');
     shapeLayers.forEach((layer, idx) => {
        const color = colors[idx % colors.length];
        layer.ref.k = hexToRgb(color);
     });
     return { ...json };
  },

  updateAllLayerColors: (json: any, layers: EditableLayer[], property: 'fill' | 'stroke', newColor: string): { json: any, updatedLayers: EditableLayer[] } => {
      const updatedLayers = layers.map(l => {
          if (l.type === 'shape' && l.property === property) {
              return { ...l, value: newColor };
          }
          return l;
      });

      const targets = updatedLayers.filter(l => l.type === 'shape' && l.property === property && l.ref);
      targets.forEach(layer => {
          layer.ref.k = hexToRgb(newColor);
      });

      return { json: { ...json }, updatedLayers };
  },

  applyGradientRamp: (json: any, layers: EditableLayer[], property: 'fill' | 'stroke', startColor: string, endColor: string): { json: any, updatedLayers: EditableLayer[] } => {
      const targets = layers.filter(l => l.type === 'shape' && l.property === property && l.ref);
      if (targets.length === 0) return { json, updatedLayers: layers };
      
      const updatedLayers = [...layers];

      targets.forEach((layer, index) => {
          const factor = targets.length > 1 ? index / (targets.length - 1) : 0;
          const newColor = interpolateColor(startColor, endColor, factor);
          layer.ref.k = hexToRgb(newColor);

          const layerIndex = updatedLayers.findIndex(l => l.id === layer.id);
          if (layerIndex > -1) {
              updatedLayers[layerIndex] = { ...updatedLayers[layerIndex], value: newColor };
          }
      });

      return { json: { ...json }, updatedLayers };
  },

  replaceImage: async (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  },

  generateJSONBlob: (json: any) => {
    const str = JSON.stringify(json, null, 2);
    return new Blob([str], { type: 'application/json' });
  }
};