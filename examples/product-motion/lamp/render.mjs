import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)(
  process.env.COREWEB_PLAYWRIGHT_MODULE || "playwright",
);
const source = await readFile(new URL("lamp.frag", import.meta.url), "utf8");
const colors = {
  oxide: [0.53, 0.075, 0.028],
  pine: [0.025, 0.132, 0.097],
  cream: [0.9, 0.765, 0.535],
};
const preview = process.argv.includes("--preview");
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  await p.evaluate(
    ({ source, side }) => {
      const canvas = document.createElement("canvas");
      canvas.width = side;
      canvas.height = side;
      const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, alpha: false });
      if (!gl) throw new Error("WebGL 2 unavailable");
      const program = gl.createProgram();
      function attach(type, code) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      attach(
        gl.VERTEX_SHADER,
        `#version 300 es
   void main(){
    gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
   }`,
      );
      attach(gl.FRAGMENT_SHADER, source);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, "size"), side, side);
      window.draw = (color, wood) => {
        gl.uniform3fv(gl.getUniformLocation(program, "enamel"), color);
        gl.uniform1i(gl.getUniformLocation(program, "wood"), Number(wood));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const url = canvas.toDataURL("image/webp", 0.94);
        if (
          gl.isContextLost() ||
          gl.getError() !== gl.NO_ERROR ||
          !url.startsWith("data:image/webp;")
        )
          throw new Error("Rendering failed");
        return url.split(",")[1];
      };
    },
    { source, side: preview ? 512 : 960 },
  );
  for (const [name, rgb] of Object.entries(colors)) {
    for (const material of ["walnut", "stone"]) {
      const image = await p.evaluate(
        ([c, wood]) => window.draw(c, wood),
        [rgb, material === "walnut"],
      );
      const file = preview ? "preview.webp" : name + "-" + material + ".webp";
      const raw = Buffer.from(image, "base64");
      console.log(file, raw.length);
      await writeFile(file, raw);
      if (preview) break;
    }
    if (preview) break;
  }
} finally {
  await browser.close();
}
