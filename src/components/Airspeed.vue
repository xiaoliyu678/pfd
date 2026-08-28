<template>
  <div :style="containerStyle">
    <canvas
      ref="backgroundCanvas"
      :width="width"
      :height="height"
      :style="backgroundStyle"
    ></canvas>
    <canvas
      ref="digitsCanvas"
      :width="digitsCanvasWidth"
      :height="boxSize"
      :style="digitsStyle"
    ></canvas>
    <canvas
      v-if="currentCommand !== null"
      ref="commandCanvas"
      :width="boxSize * 1.5"
      :height="height + 100"
      :style="commandCanvasStyle"
    ></canvas>
    <div v-if="currentCommand !== null" :style="commandStyle">
      {{ Math.round(currentCommand) }}
    </div>
  </div>
</template>

<script>
import { quitOutRange, getDigit } from '../utils/common.js';

export default {
  name: 'AirspeedIndicator',
  props: {
    airspeed: {
      type: Number,
      default: 0
    },
    command: {
      type: Number,
      default: null
    },
    size: {
      type: Number,
      default: 400
    },
    position: {
      type: Object,
      default: () => ({ x: 0, y: 0 })
    }
  },
  data() {
    return {
      height: 400,
      width: 80,
      indicatorRange: 60,
      indicatorRange2: 120,
      linesLength: 0,
      airspeed2height: 0,
      lineWidth1: 1,
      lineWidth2: 1,
      lineWidth3: 1,
      boxSize: 0,
      boxPoly: [],
      boxPolyDigits: [],
      digit3Pos: [0, 0],
      digit2Pos: [0, 0],
      digit1Pos: [0, 0],
      commandMarkOriginal: [],
      commandMarkColor: '#F000FF',
      backgroundColor: 'rgba(100, 100, 100, 0.78)',
      barMinAirspeed: 0,
      barMaxAirspeed: 0,
      currentAirspeed: 0,
      currentCommand: null
    };
  },
  computed: {
    containerStyle() {
      return {
        position: 'absolute',
        left: `${this.position.x}px`,
        top: `${this.position.y}px`,
        transform: 'translate(-100%, -50%)'
      };
    },
    backgroundStyle() {
      return {
        position: 'absolute',
        left: 0,
        top: 0
      };
    },
    digitsCanvasWidth() {
      return this.boxSize * (4 / 3);
    },
    digitsStyle() {
      return {
        position: 'absolute',
        left: '0px',
        top: `${(this.height - this.boxSize) / 2}px`
      };
    },
    commandCanvasStyle() {
      return {
        position: 'absolute',
        left: `${-this.boxSize * 0.75 + 70}px`,
        top: `${-50}px`,
        pointerEvents: 'none'
      };
    },
    commandStyle() {
      const fontSize = Math.floor(this.size / 10.5);
      const separation = Math.floor(this.size / 100.0);
      return {
        position: 'absolute',
        left: `${this.width - 70}px`,
        top: `${-fontSize - separation}px`,
        fontSize: `${fontSize}px`,
        color: this.commandMarkColor,
        fontFamily: 'helvetica',
        textAlign: 'center',
        whiteSpace: 'nowrap',
        pointerEvents: 'none'
      };
    }
  },
  mounted() {
    this.initialize();
    this.buildConstantElements();
    this.update(this.airspeed, this.command);
    this.draw();
  },
  watch: {
    airspeed: {
      handler(newVal) {
        this.update(newVal, this.command);
        this.draw();
      },
      immediate: true
    },
    command: {
      handler(newVal) {
        this.update(this.airspeed, newVal);
        this.draw();
      },
      immediate: true
    },
    size() {
      this.initialize();
      this.buildConstantElements();
      this.update(this.airspeed, this.command);
      this.draw();
    }
  },
  methods: {
    initialize() {
      this.height = this.size;
      this.width = this.size / 5;
      this.linesLength = this.width / 5;
      this.airspeed2height = this.height / this.indicatorRange2;
      this.lineWidth1 = Math.max(1, Math.floor(1 + this.size / 800));
      this.lineWidth2 = Math.max(1, Math.floor(1 + this.size / 400));
      this.lineWidth3 = Math.max(1, Math.floor(1 + this.size / 200));
    },
    buildConstantElements() {
      this.boxSize = this.width * (3 / 5);
      const vmid = this.height / 2;
      // 组件/背景画布坐标（用于 command 等）
      this.boxPoly = [
        [0, vmid - this.boxSize / 2],
        [this.boxSize, vmid - this.boxSize / 2],
        [this.boxSize, vmid - this.boxSize / 4],
        [this.boxSize * (1 + 1 / 3), vmid],
        [this.boxSize, vmid + this.boxSize / 4],
        [this.boxSize, vmid + this.boxSize / 2],
        [0, vmid + this.boxSize / 2]
      ];
      // digitsCanvas 局部坐标：原点在框左侧，宽 boxSize*4/3，高 boxSize
      this.boxPolyDigits = [
        [0, 0],
        [this.boxSize, 0],
        [this.boxSize, this.boxSize / 4],
        [this.boxSize * (4 / 3), this.boxSize / 2],
        [this.boxSize, (3 * this.boxSize) / 4],
        [this.boxSize, this.boxSize],
        [0, this.boxSize]
      ];
      this.digit3Pos = [this.boxSize * 0.25, this.boxSize * 0.5 - 3];
      this.digit2Pos = [this.boxSize * 0.50, this.boxSize * 0.5 - 3];
      this.digit1Pos = [this.boxSize * 0.75, this.boxSize * 0.5 - 3];
      
      // Command mark original positions (relative to background canvas right edge)
      // In original code, these are relative to background_rect.left + box_size * multiplier
      // Since we draw on background canvas, we need positions relative to canvas
      this.commandMarkOriginal = [
        [this.width + this.boxSize * 2.33, vmid - this.boxSize / 4],
        [this.width + this.boxSize * 1.67, vmid - this.boxSize / 4],
        [this.width + this.boxSize * 1.33, vmid],
        [this.width + this.boxSize * 1.67, vmid + this.boxSize / 4],
        [this.width + this.boxSize * 2.33, vmid + this.boxSize / 4]
      ];
    },
    update(airspeed, command) {
      this.currentAirspeed = Math.max(0, airspeed);
      this.currentCommand = command !== null && command !== undefined ? Math.max(0, command) : null;
      this.barMinAirspeed = this.currentAirspeed - this.indicatorRange;
      this.barMaxAirspeed = this.currentAirspeed + this.indicatorRange;
    },
    drawLines(ctx) {
      const vmid = this.height / 2;
      const maxAirspeedMark = Math.round(this.barMaxAirspeed / 10) * 10;
      const marks = [];
      for (let i = 0; i <= maxAirspeedMark + 10; i += 10) {
        marks.push(i);
      }
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth2;
      const fontSize = Math.floor(this.size / 16.5);
      ctx.font = `${fontSize}px helvetica`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      
      for (const mark of quitOutRange(marks, this.barMinAirspeed, this.barMaxAirspeed)) {
        const incy = (this.currentAirspeed - mark) * this.airspeed2height;
        const p1x = this.width;
        const p1y = vmid + incy;
        const p2x = this.width - this.linesLength;
        const p2y = vmid + incy;
        
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
        
        if (mark % 20 === 0) {
          ctx.fillText(`${Math.round(mark)}`, p2x - this.linesLength * 0.5, p2y);
        }
      }
    },
    drawDigitsDisplay(ctx) {
      const poly = this.boxPolyDigits && this.boxPolyDigits.length ? this.boxPolyDigits : this.boxPoly;
      // Draw box background（使用 digits 画布局部坐标）
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
      ctx.fill();
      
      // Draw digits
      ctx.fillStyle = '#FFFFFF';
      const fontSize = Math.floor(this.size / 15.0);
      ctx.font = `${fontSize}px helvetica`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const digit1Value = getDigit(this.currentAirspeed, 0);
      const digit2Value = getDigit(this.currentAirspeed, 1);
      const digit3Value = getDigit(this.currentAirspeed, 2);
      
      ctx.fillText(`${digit3Value}`, this.digit3Pos[0], this.digit3Pos[1]);
      ctx.fillText(`${digit2Value}`, this.digit2Pos[0], this.digit2Pos[1]);
      
      // Animated digit1
      const fractPart = this.currentAirspeed % 1;
      for (let num = digit1Value - 2; num <= digit1Value + 2; num++) {
        let displayNum = num;
        if (num < 0) displayNum += 10;
        if (num > 9) displayNum -= 10;
        const incy = (fractPart + digit1Value - num) * 0.5;
        ctx.fillText(`${displayNum}`, this.digit1Pos[0], this.boxSize * (0.5 + incy) - 3);
      }
      
      // Draw box border（使用 digits 画布局部坐标）
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth3;
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
      ctx.stroke();
    },
    drawCommandMark(ctx) {
      if (this.currentCommand === null) return;
      if (this.barMinAirspeed < this.currentCommand && this.currentCommand < this.barMaxAirspeed) {
        const canvasVmid = ctx.canvas.height / 2;
        const incy = (this.currentAirspeed - this.currentCommand) * this.airspeed2height;
        // Command mark is drawn on command canvas, need to adjust coordinates
        // Original positions are relative to background_rect.left, which is at boxSize * 0.75 offset in command canvas
        const offsetX = this.boxSize * 0.75 + this.width;
        const commandMark = this.commandMarkOriginal.map(p => [
          p[0] - offsetX - 5,
          p[1] - this.height / 2 + canvasVmid + incy
        ]);
        
        ctx.strokeStyle = this.commandMarkColor;
        ctx.fillStyle = this.commandMarkColor;
        ctx.lineWidth = this.lineWidth3;
        ctx.beginPath();
        ctx.moveTo(commandMark[0][0], commandMark[0][1]);
        for (let i = 1; i < commandMark.length; i++) {
          ctx.lineTo(commandMark[i][0], commandMark[i][1]);
        }
        ctx.closePath();
        ctx.stroke();
      }
    },
    drawBorderLines(ctx) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth3;
      
      // Right border
      ctx.beginPath();
      ctx.moveTo(this.width, 0);
      ctx.lineTo(this.width, this.height);
      ctx.stroke();
      
      // Top border
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.width, 0);
      ctx.stroke();
      
      // Bottom border
      ctx.beginPath();
      ctx.moveTo(0, this.height);
      ctx.lineTo(this.width, this.height);
      ctx.stroke();
    },
    draw() {
      const bgCanvas = this.$refs.backgroundCanvas;
      const digitsCanvas = this.$refs.digitsCanvas;
      const commandCanvas = this.$refs.commandCanvas;
      if (!bgCanvas || !digitsCanvas) return;
      
      const bgCtx = bgCanvas.getContext('2d');
      const digitsCtx = digitsCanvas.getContext('2d');
      
      // Draw background
      bgCtx.fillStyle = this.backgroundColor;
      bgCtx.fillRect(0, 0, this.width, this.height);
      this.drawLines(bgCtx);
      this.drawBorderLines(bgCtx);
      
      // Draw digits
      digitsCtx.clearRect(0, 0, digitsCanvas.width, digitsCanvas.height);
      this.drawDigitsDisplay(digitsCtx);
      
      // Draw command mark on command canvas
      if (commandCanvas && this.currentCommand !== null) {
        const commandCtx = commandCanvas.getContext('2d');
        commandCtx.clearRect(0, 0, commandCanvas.width, commandCanvas.height);
        this.drawCommandMark(commandCtx);
      }
    }
  }
};
</script>
