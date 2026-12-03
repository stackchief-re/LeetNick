/* Живой фон: Paper Shaders, mesh gradient.
   Библиотека грузится с CDN, поэтому при отсутствии сети остаётся
   статичный градиент из styles.css. */

const host = document.getElementById("bg");

if (host) {
  import("https://esm.sh/@paper-design/shaders@0.0.84")
    .then(({ ShaderMount, meshGradientFragmentShader, getShaderColorFromString, ShaderFitOptions }) => {
      const shader = new ShaderMount(
        host,
        meshGradientFragmentShader,
        {
          u_colors: ["#0a0a0e", "#141d09", "#5b7018", "#0b0b10"].map(getShaderColorFromString),
          u_colorsCount: 4,
          u_distortion: 1,
          u_swirl: 0.35,
          u_grainMixer: 0.08,
          u_grainOverlay: 0.06,
          u_fit: ShaderFitOptions.cover,
          u_scale: 1.25,
          u_rotation: 0,
          u_offsetX: 0,
          u_offsetY: 0,
          u_originX: 0.5,
          u_originY: 0.5,
          u_worldWidth: 0,
          u_worldHeight: 0
        },
        undefined,
        0.8
      );

      host.classList.add("is-live");

      window.addEventListener(
        "pagehide",
        () => {
          if (typeof shader.dispose === "function") shader.dispose();
        },
        { once: true }
      );
    })
    .catch((error) => {
      console.warn("Фон Paper Shaders недоступен:", error);
    });
}
