<template>
  <div id="app">
 

    <PrimaryFlightDisplay :state="aircraftState" :resolution="resolution" :max-fps="maxFps" :masked="masked"
      :show-fps="true" />
  </div>
</template>

<script>
import PrimaryFlightDisplay from './components/PrimaryFlightDisplay.vue';

export default {
  name: 'App',
  components: {
    PrimaryFlightDisplay
  },
  data() {
    return {
      resolution: { width: 1000, height: 800 },
      maxFps: 60,
      masked: true,
      isSimulating: false,
      aircraftState: {
        pitch: 0,
        roll: 0,
        airspeed: 250,
        airspeed_cmd: 250,
        vspeed: 0,
        altitude: 38000,
        altitude_cmd: 38000,
        heading: 20,
        heading_cmd: 20,
        course: 20
      },
      t0: 0,
      animationFrameId: null,
      f1: 1 / 90,
      f2: 1 / 60
    };
  },
  mounted() {
    this.startSimulation(); 
  },
  methods: {
    resetDefaults() {
      if (this.isSimulating) {
        return;
      }
      this.aircraftState = {
        pitch: 0,
        roll: 0,
        airspeed: 250,
        airspeed_cmd: 250,
        vspeed: 0,
        altitude: 38000,
        altitude_cmd: 38000,
        heading: 20,
        heading_cmd: 20,
        course: 20
      };
    },
    startSimulation() {
      if (this.isSimulating) return;
      this.isSimulating = true;
      this.t0 = performance.now() / 1000;
      this.animate();
    },
    stopSimulation() {
      this.isSimulating = false;
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    },
    animate() {
      if (!this.isSimulating) {
        return;
      }

      const now = performance.now() / 1000;
      const t = now - this.t0;

      // 与 example.py 相同的演示逻辑
      this.aircraftState = {
        pitch: 25.0 * Math.sin(2 * Math.PI * this.f1 * t),
        roll: 60.0 * Math.sin(2 * Math.PI * this.f2 * t),
        airspeed: 250.0 + 50.0 * Math.cos(2 * Math.PI * this.f1 * t), // knots
        airspeed_cmd: 250.0,
        vspeed: 4000.0 * Math.sin(2 * Math.PI * this.f1 * t), // feet per minute
        altitude:
          38000.0 -
          ((2000.0 * 1) / (2 * Math.PI * this.f1)) *
          Math.cos(2 * Math.PI * this.f1 * t), // feet
        altitude_cmd: 38000.0,
        heading: 20.0 - 20.0 * Math.cos(2 * Math.PI * this.f2 * t),
        heading_cmd: 20.0,
        course:
          20.0 -
          20.0 *
          Math.cos(2 * Math.PI * this.f2 * t) *
          Math.sin(2 * Math.PI * this.f1 * t)
      };

      this.animationFrameId = requestAnimationFrame(() => this.animate());
    },
  },
};
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  margin: 0;
  padding: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  gap: 16px;
  justify-content: center;
  align-items: center;
  background-color: #000000;
  overflow: hidden;
}

.controls {
  width: 320px;
  max-height: calc(100vh - 32px);
  overflow: auto;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(20, 20, 20, 0.9);
  color: #fff;
  border-radius: 8px;
}

.controls__title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
}

.controls__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

.controls__field {
  display: grid;
  gap: 6px;
  font-size: 12px;
}

.controls__field input {
  width: 100%;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  outline: none;
}

.controls__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
}

.controls__btn {
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}

.controls__toggle {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  user-select: none;
  font-size: 12px;
}

body {
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>
