<template>
  <div class="optics">
    <svg
      viewBox="0 0 920 470"
      role="img"
      :aria-label="
        ru ? 'Объектив в разрезе вдоль оптической оси' : 'Lens assembly along its optical axis'
      "
    >
      <defs>
        <linearGradient id="barrel" x2="0" y2="1">
          <stop stop-color="#131a26" />
          <stop offset=".09" stop-color="#657186" />
          <stop offset=".18" stop-color="#384457" />
          <stop offset=".49" stop-color="#151b26" />
          <stop offset=".89" stop-color="#030409" />
          <stop offset="1" stop-color="#364251" />
        </linearGradient>
        <linearGradient id="brass" x2="0" y2="1">
          <stop stop-color="#8f4622" />
          <stop offset=".15" stop-color="#ffe4a3" />
          <stop offset=".55" stop-color="#bd6937" />
          <stop offset=".86" stop-color="#63301e" />
          <stop offset="1" stop-color="#f6bc7e" />
        </linearGradient>
        <radialGradient id="glass" cx=".62" cy=".35" r=".7">
          <stop stop-color="#01091b" />
          <stop offset=".43" stop-color="#0b182c" />
          <stop offset=".63" stop-color="#153367" />
          <stop offset=".72" stop-color="#298797" />
          <stop offset=".77" stop-color="#1b465e" />
          <stop offset=".9" stop-color="#391b4a" />
          <stop offset="1" stop-color="#080c19" />
        </radialGradient>
        <radialGradient id="light">
          <stop stop-color="#62718e" />
          <stop offset="1" stop-color="#121723" />
        </radialGradient>
      </defs>
      <rect width="920" height="470" fill="url(#light)" />
      <g transform="translate(460 235) rotate(-12)">
        <path d="M-470 0H470" stroke="#fff" stroke-dasharray="4 7" opacity=".45" />
        <g v-for="part in model" :key="part.id" :transform="'translate(' + part.x + ' 0)'">
          <path
            :d="part.shell"
            :fill="part.gold ? 'url(#brass)' : 'url(#barrel)'"
            stroke="#101620"
          />
          <path :d="part.ribs" stroke="#000" opacity=".45" stroke-width="2.2" fill="none" />
          <g :transform="'scale(' + depth + ' 1)'">
            <circle :r="part.radius" fill="#141a24" stroke="#aabacc" stroke-width="1.6" />
            <circle :r="part.radius - 5" fill="#080b13" stroke="#475365" stroke-width="3" />
            <circle :r="part.radius - 13" fill="#151d2b" stroke="#555f74" />
            <circle
              v-if="part.gold"
              :r="part.radius - 10"
              fill="none"
              stroke="#e4ab71"
              stroke-width="5"
            />
            <g :transform="'rotate(' + part.rotation + ')'">
              <circle
                :r="part.radius - 22"
                fill="none"
                stroke="#75859c"
                stroke-dasharray="1 6"
                stroke-width="5"
              />
              <circle
                v-for="angle in [0, 90, 180, 270]"
                :key="angle"
                :cx="part.radius - 9"
                cy="0"
                :transform="'rotate(' + angle + ')'"
                r="2.6"
                fill="#dae4ed"
              />
            </g>
            <circle :r="part.radius - 31" fill="url(#glass)" stroke="#02040e" stroke-width="5" />
            <circle :r="part.radius - 42" fill="none" stroke="#8bd3eb" opacity=".32" />
            <circle :r="part.radius * 0.31" fill="#020718" stroke="#253855" stroke-width="2" />
            <ellipse
              :cx="-part.radius * 0.22"
              :cy="-part.radius * 0.34"
              :rx="part.radius * 0.27"
              :ry="part.radius * 0.085"
              transform="rotate(-29)"
              fill="#b9f5ff"
              opacity=".47"
            />
            <circle cx="18" cy="-24" r="6" fill="#eefaff" opacity=".72" />
          </g>
        </g>
      </g>
    </svg>
    <div v-if="ready" class="optics__controls">
      <button type="button" @click="toggle">
        {{ playing ? (ru ? 'Пауза' : 'Pause') : ru ? 'Показать движение' : 'Play animation' }}
      </button>
      <label
        >{{ ru ? 'Расстояние между деталями' : 'Part spacing' }}
        <input v-model.number="percent" type="range" min="0" max="100" step="1" @input="stop" />
      </label>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
defineProps<{ ru: boolean }>();
const ready = ref(false);
const percent = ref(42);
const playing = ref(false);
let request = 0;
onMounted(() => {
  ready.value = true;
});
function stop() {
  playing.value = false;
  cancelAnimationFrame(request);
}
onBeforeUnmount(stop);
function toggle() {
  if (playing.value) {
    stop();
    return;
  }
  playing.value = true;
  const phase = Math.acos(1 - percent.value / 50);
  const start = performance.now();
  function draw(now: number) {
    const t = Math.max(0, now - start) / 6500;
    percent.value = Math.round(50 - 50 * Math.cos(phase + Math.PI * 2 * Math.min(1, t)));
    if (t >= 1) {
      stop();
      return;
    }
    request = requestAnimationFrame(draw);
  }
  request = requestAnimationFrame(draw);
}
const depth = computed(() => 0.65 - percent.value * 0.0038);
const parts = [
  { radius: 98, length: 54, ribbed: false, gold: false },
  { radius: 111, length: 22, ribbed: false, gold: true },
  { radius: 121, length: 98, ribbed: true, gold: false },
  { radius: 127, length: 32, ribbed: false, gold: false },
  { radius: 132, length: 14, ribbed: false, gold: true },
  { radius: 141, length: 103, ribbed: true, gold: false },
  { radius: 144, length: 26, ribbed: false, gold: false },
];
const model = computed(() => {
  // Orthographic projection of coaxial cylinders. The face radius stays constant.
  const scale = Math.sqrt(1 - depth.value ** 2);
  const gap = percent.value * 0.67;
  let x = -(parts.reduce((sum, p) => sum + p.length, 0) + gap * (parts.length - 1)) / 2;
  return parts.map(({ radius: r, length, ribbed, gold }, id) => {
    x += length;
    const w = length * scale;
    const arc = 'a' + r * depth.value + ' ' + r + ' 0 0 0 0 ' + 2 * r;
    const shell = 'M0 ' + -r + 'h' + -w + arc + 'h' + w + 'Z';
    const ribs = ribbed
      ? Array.from({ length: Math.floor(w / 5) }, (_, i) => 'M' + -i * 5 + ' ' + -r + arc).join(' ')
      : '';
    const face = {
      id,
      radius: r,
      x: x * scale,
      shell,
      ribs,
      gold,
      rotation: percent.value * (id % 2 ? 1 : -1),
    };
    x += gap;
    return face;
  });
});
</script>
<style scoped>
.optics {
  scroll-margin-top: 6rem;
  background: #121723;
  color: #f5f7fc;
  border-radius: 1rem;
  overflow: hidden;
}
.optics svg {
  display: block;
  width: 100%;
  height: auto;
}
.optics__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
}
.optics button {
  min-width: 12rem;
  background: #f9cb8b;
  color: #10131a;
  border: 0;
  border-radius: 2rem;
  padding: 0.8rem 1rem;
  cursor: pointer;
  font: inherit;
}
.optics label {
  display: grid;
  gap: 0.75rem;
  flex: 1 1 14rem;
  min-width: 0;
  font-size: 1rem;
}
.optics input {
  width: 100%;
  min-height: 44px;
  accent-color: #f9cb8b;
  cursor: pointer;
}
.optics :focus-visible {
  outline: 3px solid white;
  outline-offset: 3px;
}
</style>
