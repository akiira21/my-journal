"use client";

import { useEffect, useRef } from "react";
import { drawSakura } from "./sakura-scenery";
import { fragmentShader, SCENE_HEIGHT } from "./sakura-shader";

const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
const PIXEL = 2; // screen pixels per scene pixel

/** Animated cover image. A pink gradient shows if WebGL is not available. */
export default function SakuraBanner({ speed = 1 }: { speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Sakura shader failed", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // One triangle that covers the whole canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const textures = [gl.createTexture(), gl.createTexture()];

    const resize = () => {
      const width = Math.ceil(canvas.parentElement!.clientWidth / PIXEL);
      canvas.width = width;
      canvas.height = SCENE_HEIGHT;
      canvas.style.width = `${width * PIXEL}px`;
      canvas.style.height = `${SCENE_HEIGHT * PIXEL}px`;
      gl.viewport(0, 0, width, SCENE_HEIGHT);
      gl.uniform1f(uniform("W"), width);

      const { back, sway } = drawSakura(width);
      [back, sway].forEach((image, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
        for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      });
      gl.uniform1i(uniform("u_back"), 0);
      gl.uniform1i(uniform("u_sway"), 1);
    };

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let time = 8;
    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      time += Math.min((now - last) / 1000, 0.1) * speed * (calm ? 0.35 : 1);
      last = now;
      gl.uniform1f(uniform("u_t"), time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas.parentElement!);
    // Stop animating while the banner is scrolled out of view.
    const viewObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    viewObserver.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [speed]);

  return <canvas ref={ref} aria-hidden="true" className="absolute bottom-0 left-0 [image-rendering:pixelated]" />;
}
