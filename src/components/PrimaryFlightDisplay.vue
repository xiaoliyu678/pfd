<template>
  <div :style="containerStyle">
    <Attitude
      :roll="state.roll"
      :pitch="state.pitch"
      :size="attitudeSize"
    />
    <Airspeed
      :airspeed="state.airspeed"
      :command="state.airspeed_cmd"
      :size="componentSize"
      :position="airspeedPosition"
    />
    <Altitude
      :altitude="state.altitude"
      :command="state.altitude_cmd"
      :size="componentSize"
      :position="altitudePosition"
    />
    <VerticalSpeed
      :vspeed="state.vspeed"
      :size="vspeedSize"
      :position="vspeedPosition"
    />
    <Heading
      :heading="state.heading"
      :course="state.course"
      :command="state.heading_cmd"
      :size="componentSize"
      :position="headingPosition"
    />
    <div v-if="showFps" :style="fpsStyle">
      FPS: {{ Math.round(fps) }}
    </div>
  </div>
</template>

<script>
import Attitude from './Attitude.vue';
import Airspeed from './Airspeed.vue';
import Altitude from './Altitude.vue';
import VerticalSpeed from './VerticalSpeed.vue';
import Heading from './Heading.vue';
import { AircraftState } from '../models/AircraftState.js';

export default {
  name: 'PrimaryFlightDisplay',
  components: {
    Attitude,
    Airspeed,
    Altitude,
    VerticalSpeed,
    Heading
  },
  props: {
    state: {
      type: Object,
      default: () => new AircraftState()
    },
    resolution: {
      type: Object,
      default: () => ({ width: 1000, height: 800 })
    },
    maxFps: {
      type: Number,
      default: 60
    },
    masked: {
      type: Boolean,
      default: false
    },
    showFps: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      fps: 0,
      lastTime: 0,
      frameCount: 0,
      fpsUpdateInterval: 0
    };
  },
  computed: {
    containerStyle() {
      return {
        position: 'relative',
        width: `${this.resolution.width}px`,
        height: `${this.resolution.height}px`,
        backgroundColor: '#000000',
        overflow: 'hidden'
      };
    },
    size() {
      return Math.min(this.resolution.width, this.resolution.height);
    },
    unit() {
      return this.size / 16;
    },
    attitudeSize() {
      return this.masked ? this.resolution.height / 2 : this.size / 2;
    },
    componentSize() {
      return this.size / 2;
    },
    vspeedSize() {
      return this.size / 2.5;
    },
    airspeedPosition() {
      return {
        x: this.resolution.width / 2 - this.unit * 5 - 80,
        y: this.resolution.height / 2 - 200
      };
    },
    altitudePosition() {
      return {
        x: this.resolution.width / 2 + this.unit * 5 - 25 ,
        y: this.resolution.height / 2 - 200
      };
    },
    vspeedPosition() {
      // Position after altitude indicator
      const altX = this.resolution.width / 2 + this.unit * 5;
      const altWidth = this.componentSize / 5;
      const boxSize = altWidth * (3 / 5);
      return {
        x: altX + altWidth + boxSize * 0.33 + this.size / 100 , 
        y: this.resolution.height / 2
      };
    },
    headingPosition() {
      return {
        x: this.resolution.width / 2 - 218,
        y: this.resolution.height / 2 + this.unit * 5
      };
    },
    fpsStyle() {
      return {
        position: 'absolute',
        left: '12px',
        top: '12px',
        color: this.masked ? '#FFFFFF' : '#000000',
        fontFamily: 'helvetica',
        fontSize: '24px',
        zIndex: 100
      };
    }
  },
  mounted() {
    this.lastTime = performance.now();
    this.fpsUpdateInterval = setInterval(() => {
      this.updateFps();
    }, 1000);
  },
  beforeUnmount() {
    if (this.fpsUpdateInterval) {
      clearInterval(this.fpsUpdateInterval);
    }
  },
  methods: {
    updateFps() {
      const now = performance.now();
      const deltaTime = now - this.lastTime;
      if (deltaTime > 0) {
        this.fps = (this.frameCount * 1000) / deltaTime;
        this.frameCount = 0;
        this.lastTime = now;
      }
    },
    tick() {
      this.frameCount++;
      if (this.maxFps) {
        const targetFrameTime = 1000 / this.maxFps;
        const now = performance.now();
        const elapsed = now - this.lastTime;
        if (elapsed < targetFrameTime) {
          setTimeout(() => {
            this.tick();
          }, targetFrameTime - elapsed);
        } else {
          this.tick();
        }
      }
    }
  }
};
</script>
