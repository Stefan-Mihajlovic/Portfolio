// RGB light contributions shared by the WebGL shader and CPU renderer.
// Choose colors before compositing so the outgoing sky keeps its own hue.
const home = {
  cloud: [46, 32, 77], primary: [110, 53, 224], secondary: [205, 181, 232],
  plasma: [175, 128, 255], rim: [49, 29, 79],
};

function soft(cloud, primary, secondary) {
  return { cloud, primary, secondary, rim: cloud, plasma: primary.map(c => c * .66 + 72) };
}

const palettes = {
  blue: soft([31, 49, 66], [58, 131, 197], [167, 201, 221]),
  violet: soft([53, 34, 67], [157, 80, 195], [216, 183, 228]),
  orange: soft([65, 43, 32], [199, 112, 58], [229, 193, 162]),
  pink: soft([64, 34, 51], [194, 81, 126], [228, 177, 199]),
  silver: soft([47, 49, 59], [127, 142, 168], [196, 202, 218]),
  cobalt: soft([33, 38, 73], [76, 99, 215], [176, 189, 238]),
};

export const dustPalette = theme => palettes[theme] || home;
export const base = [10, 7, 18];
export const star = [255, 249, 255];
