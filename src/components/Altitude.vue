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
    <div v-if="currentCommand !== null" :style="commandStyle">
      {{ formatAltitude(currentCommand) }}
    </div>
  </div>
</template>

<script>
import { quitOutRange, getDigit } from '../utils/common.js';

export default {
  name: 'AltitudeIndicator',
  props: {
    altitude: {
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
      indicatorRange: 500,
      indicatorRange2: 1000,
      altitude2height: 0,
      linesLength: 0,
      linesLength2: 0,
      lineWidth1: 1,
      lineWidth2: 1,
      lineWidth3: 1,
      lineWidth4: 1,
      boxSize: 0,
      boxPoly: [],
      boxPolyDigits: [],
      digitsCanvasPad: 0,
      digit5Pos: [0, 0],
      digit4Pos: [0, 0],
      digit3Pos: [0, 0],
      digit12Pos: [0, 0],
      commandMarkOriginal: [],
      commandMarkColor: '#F000FF',
      backgroundColor: 'rgba(100, 100, 100, 0.78)',
      barMinAltitude: 0,
      barMaxAltitude: 0,
      currentAltitude: 0,
      currentCommand: null
    };
  },
  computed: {
    containerStyle() {
      return {
        position: 'absolute',
        left: `${this.position.x}px`,
        top: `${this.position.y}px`,
        transform: 'translate(0, -50%)'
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
      const pad = this.digitsCanvasPad || Math.abs(Math.min(0, this.linesLength - (this.width - this.boxSize)));
      return this.boxSize * (4 / 3) + pad * 2;
    },

    digitsStyle() {
      const pad = this.digitsCanvasPad || 0;
      return {
        position: 'absolute',
        left: `${this.width - this.boxSize - pad}px`,
        top: `${(this.height - this.boxSize) / 2}px`
      };
    },
    commandStyle() {
      const fontSize = Math.floor(this.size / 10.5);
      const separation = Math.floor(this.size / 9.0);
      return {
        position: 'absolute',
        left: `${this.width + Math.floor(this.size / 100.0) - 100}px`,
        top: `${-separation}px`,
        fontSize: `${fontSize}px`,
        color: this.commandMarkColor,
        fontFamily: 'helvetica',
        textAlign: 'left',
        whiteSpace: 'nowrap'
      };
    }
  },
  mounted() {
    this.initialize();
    this.buildConstantElements();
    this.update(this.altitude, this.command);
    this.draw();
  },
  watch: {
    altitude: {
      handler(newVal) {
        this.update(newVal, this.command);
        this.draw();
      },
      immediate: true
    },
    command: {
      handler(newVal) {
        this.update(this.altitude, newVal);
        this.draw();
      },
      immediate: true
    },
    size() {
      this.initialize();
      this.buildConstantElements();
      this.update(this.altitude, this.command);
      this.draw();
    }
  },
  methods: {
    initialize() {
      this.height = this.size;
      this.width = this.size / 5;
      this.linesLength = this.width / 5;
      this.linesLength2 = this.linesLength * 1.2;
      this.altitude2height = this.height / this.indicatorRange2;
      this.lineWidth1 = Math.max(1, Math.floor(1 + this.size / 800));
      this.lineWidth2 = Math.max(1, Math.floor(1 + this.size / 400));
      this.lineWidth3 = Math.max(1, Math.floor(1 + this.size / 200));
      this.lineWidth4 = Math.max(1, Math.floor(1 + this.size / 100));
    },
    buildConstantElements() {
      const vmid = this.height / 2;
      this.boxSize = this.width * (3 / 5);
      
      this.boxPoly = [
        [this.width + this.boxSize / 3, vmid - this.boxSize / 2],
        [this.width - this.boxSize, vmid - this.boxSize / 2],
        [this.width - this.boxSize, vmid - this.boxSize / 4],
        [this.linesLength, vmid],
        [this.width - this.boxSize, vmid + this.boxSize / 4],
        [this.width - this.boxSize, vmid + this.boxSize / 2],
        [this.width + this.boxSize / 3, vmid + this.boxSize / 2]
      ];

      // digitsCanvas 局部坐标下的多边形（尖角可能伸出左侧，留出边距）
      const tipX = Math.min(0, this.linesLength - (this.width - this.boxSize));
      const pad = Math.abs(tipX);
      this.digitsCanvasPad = pad;
      this.boxPolyDigits = [
        [this.boxSize * (4 / 3) + pad, 0],
        [pad, 0],
        [pad, this.boxSize / 4],
        [this.linesLength - (this.width - this.boxSize) + pad, this.boxSize / 2],
        [pad, (3 * this.boxSize) / 4],
        [pad, this.boxSize],
        [this.boxSize * (4 / 3) + pad, this.boxSize]
      ];
      this.digit5Pos = [pad + this.boxSize * 0.25, this.boxSize * 0.5 - 3];
      this.digit4Pos = [pad + this.boxSize * 0.5, this.boxSize * 0.5 - 3];
      this.digit3Pos = [pad + this.boxSize * 0.725, this.boxSize * 0.5 - 3];
      this.digit12Pos = [pad + this.boxSize * 1.0, this.boxSize * 0.5 - 3];
      
      
      this.commandMarkOriginal = [
        [this.width + this.boxSize * 0.33, vmid - this.boxSize / 2],
        [this.width - this.boxSize * 0.33, vmid - this.boxSize / 2],
        [this.width - this.boxSize * 0.33, vmid - this.boxSize / 4],
        [this.width, vmid],
        [this.width - this.boxSize * 0.33, vmid + this.boxSize / 4],
        [this.width - this.boxSize * 0.33, vmid + this.boxSize / 2],
        [this.width + this.boxSize * 0.33, vmid + this.boxSize / 2]
      ];
    },
    formatAltitude(altitude) {
      altitude = Math.round(altitude / 100) * 100;
      const thousands = Math.floor(altitude / 1000);
      const hundreds = altitude - thousands * 1000;
      return `${thousands}${String(Math.round(hundreds)).padStart(3, '0')}`;
    },
    drawAltitudeNumber(ctx, altitude, size, x, y, color) {
      altitude = Math.round(altitude / 100) * 100;
      const thousands = Math.floor(altitude / 1000);
      const hundreds = altitude - thousands * 1000;
      
      ctx.fillStyle = color;
      ctx.font = `${size}px helvetica`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${thousands}`, x, y);
      
      ctx.font = `${size * 0.8}px helvetica`;
      const thousandsWidth = ctx.measureText(`${thousands}`).width;
      ctx.fillText(`${String(Math.round(hundreds)).padStart(3, '0')}`, x + thousandsWidth, y + size / 16);
    },
    drawLines(ctx) {
      const vmid = this.height / 2;
      const minAltitudeMark = Math.round(this.barMinAltitude / 100) * 100;
      const maxAltitudeMark = Math.round(this.barMaxAltitude / 100) * 100;
      const marks = [];
      for (let i = minAltitudeMark; i <= maxAltitudeMark + 100; i += 100) {
        marks.push(i);
      }
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth2;
      const fontSize = Math.floor(this.size / 15.5);
      const separation = Math.floor(this.size / 31.0) + 1;
      
      for (const mark of quitOutRange(marks, this.barMinAltitude, this.barMaxAltitude)) {
        const incy = (this.currentAltitude - mark) * this.altitude2height;
        const p1x = 0;
        const p1y = vmid + incy;
        let markColor = '#FFFFFF';
        let displayMark = mark;
        
        if (mark <= 0) {
          displayMark = Math.abs(mark);
          markColor = '#FF0000';
        }
        
        if (mark % 1000 === 0) {
          ctx.lineWidth = this.lineWidth4;
          ctx.strokeStyle = markColor;
        } else {
          ctx.lineWidth = this.lineWidth2;
          ctx.strokeStyle = markColor;
        }
        
        const p2x = this.linesLength2;
        const p2y = vmid + incy;
        
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
        
        if (mark % 200 === 0) {
          this.drawAltitudeNumber(ctx, displayMark, fontSize, this.linesLength * 1.5, p1y - separation, markColor);
        }
      }
    },
    drawDigitsDisplay(ctx) {
      const altitudeAbs = this.currentAltitude;
      let digitsColor = '#FFFFFF';
      let displayAltitude = altitudeAbs;
      
      if (this.currentAltitude <= 0.0) {
        displayAltitude = Math.abs(altitudeAbs);
        digitsColor = '#FF0000';
      }
      
      // Draw box background（使用 digits 画布局部坐标）
      const poly = this.boxPolyDigits || this.boxPoly;
      
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
      ctx.fill();
      
      // Draw digits
      ctx.fillStyle = digitsColor;
      const fontSize1 = Math.floor(this.size / 15.5);
      const fontSize2 = Math.floor(this.size / 19.5);
      ctx.font = `${fontSize1}px helvetica`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const digit2Value = getDigit(displayAltitude, 1);
      const digit3Value = getDigit(displayAltitude, 2);
      const digit4Value = getDigit(displayAltitude, 3);
      const digit5Value = getDigit(displayAltitude, 4);
      
      ctx.fillText(`${digit5Value}`, this.digit5Pos[0], this.digit5Pos[1]);
      ctx.fillText(`${digit4Value}`, this.digit4Pos[0], this.digit4Pos[1]);
      
      ctx.font = `${fontSize2}px helvetica`;
      ctx.fillText(`${digit3Value}`, this.digit3Pos[0], this.digit3Pos[1]);
      
      // Animated digit12
      const digit12Value = Math.floor(digit2Value / 2) * 20;
      const fractPart = (displayAltitude * 0.05) % 1;
      for (let num = digit12Value - 40; num <= digit12Value + 40; num += 20) {
        let displayNum = num;
        if (num < 0) displayNum += 100;
        if (num > 90) displayNum -= 100;
        const incy = (fractPart + (digit12Value - num) * 0.05) * 0.36;
        ctx.fillText(`${String(displayNum).padStart(2, '0')}`, this.digit12Pos[0], this.boxSize * (0.5 + incy) - 3);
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
      if (this.barMinAltitude < this.currentCommand && this.currentCommand < this.barMaxAltitude) {
        const incy = (this.currentAltitude - this.currentCommand) * this.altitude2height;
        const commandMark = this.commandMarkOriginal.map(p => [p[0] - 60, p[1] + incy]);
        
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
      
      // Left border
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, this.height);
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
    update(altitude, command) {
      this.currentAltitude = altitude;
      this.currentCommand = command !== null && command !== undefined ? command : null;
      this.barMinAltitude = this.currentAltitude - this.indicatorRange;
      this.barMaxAltitude = this.currentAltitude + this.indicatorRange;
    },
    draw() {
      const bgCanvas = this.$refs.backgroundCanvas;
      const digitsCanvas = this.$refs.digitsCanvas;
      if (!bgCanvas || !digitsCanvas) return;
      
      const bgCtx = bgCanvas.getContext('2d');
      const digitsCtx = digitsCanvas.getContext('2d');
      
      // Draw background
      bgCtx.fillStyle = this.backgroundColor;
      bgCtx.fillRect(0, 0, this.width, this.height);
      this.drawLines(bgCtx);
      this.drawBorderLines(bgCtx);
      this.drawCommandMark(bgCtx);
      
      // Draw digits
      digitsCtx.clearRect(0, 0, digitsCanvas.width, digitsCanvas.height);
      this.drawDigitsDisplay(digitsCtx);
    }
  }
};
</script>
