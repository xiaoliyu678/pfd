<template>
  <canvas
    ref="canvas"
    :width="size"
    :height="size"
    :style="canvasStyle"
  ></canvas>
</template>

<script>
import { quitOutRange } from '../utils/common.js';

export default {
  name: 'AttitudeIndicator',
  props: {
    roll: {
      type: Number,
      default: 0
    },
    pitch: {
      type: Number,
      default: 0
    },
    size: {
      type: Number,
      default: 400
    }
  },
  data() {
    return {
      angleRange: 45.0,
      renderAngle: 45.0 / 3,
      angle2height: 0,
      linesSize: 0,
      lines10deg: [],
      lines05deg: [],
      lines025deg: [],
      marks90deg: [-90.0, 90.0],
      rollArcRadius: 0,
      smallBankMarks: [-45, -20, -10, 10, 20, 45],
      bigBankMarks: [-60, -30, 30, 60],
      lineWidth1: 1,
      lineWidth2: 1,
      lineWidth3: 1,
      lineWidth4: 1,
      skyColor: '#008FFF',
      gndColor: '#934100',
      linesColor: '#FFFFFF',
      pitchValuesTxt: {},
      referenceCentralPoly: [],
      referenceRightPoly: [],
      referenceLeftPoly: [],
      rollPointerPoly: [],
      rollSmallMarksLines: [],
      rollBigMarksLines: [],
      rollArcRect: null,
      currentRoll: 0,
      currentPitch: 0
    };
  },
  computed: {
    canvasStyle() {
      return {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1
      };
    }
  },
  mounted() {
    this.initialize();
    this.buildConstantElements();
    this.update(this.roll, this.pitch);
    this.draw();
  },
  watch: {
    roll: {
      handler(newVal) {
        this.update(newVal, this.pitch);
        this.draw();
      },
      immediate: true
    },
    pitch: {
      handler(newVal) {
        this.update(this.roll, newVal);
        this.draw();
      },
      immediate: true
    },
    size() {
      this.initialize();
      this.buildConstantElements();
      this.update(this.roll, this.pitch);
      this.draw();
    }
  },
  methods: {
    initialize() {
      this.angle2height = this.size / this.angleRange;
      this.linesSize = this.size / 2;
      this.lines10deg = Array.from({ length: 17 }, (_, i) => -80 + i * 10).filter(v => v !== 0);
      this.lines05deg = Array.from({ length: 18 }, (_, i) => -85 + i * 10);
      this.lines025deg = Array.from({ length: 36 }, (_, i) => -87.5 + i * 5);
      this.rollArcRadius = this.size / 2.2;
      this.lineWidth1 = Math.max(1, Math.floor(1 + this.size / 800));
      this.lineWidth2 = Math.max(1, Math.floor(1 + this.size / 400));
      this.lineWidth3 = Math.max(1, Math.floor(1 + this.size / 200));
      this.lineWidth4 = Math.max(1, Math.floor(1 + this.size / 100));
    },
    buildConstantElements() {
      const ctx = this.$refs.canvas.getContext('2d');
      const centerX = this.size / 2;
      const centerY = this.size / 2;
      
      // Pre-render pitch values text
      const fontSize = Math.floor(this.size / 16.5);
      ctx.font = `${fontSize}px helvetica`;
      this.pitchValuesTxt = {};
      for (let ang = 10; ang <= 80; ang += 10) {
        const text = ctx.measureText(`${ang}`);
        this.pitchValuesTxt[ang] = { text: `${ang}`, width: text.width };
      }
      
      // Reference marks
      const refSize = this.size / 100;
      this.referenceCentralPoly = [
        [centerX - refSize, centerY - refSize],
        [centerX + refSize, centerY - refSize],
        [centerX + refSize, centerY + refSize],
        [centerX - refSize, centerY + refSize]
      ];
      this.referenceRightPoly = [
        [5 * refSize, centerY - refSize],
        [centerX - 20 * refSize, centerY - refSize],
        [centerX - 20 * refSize, centerY + 4 * refSize],
        [centerX - 22 * refSize, centerY + 4 * refSize],
        [centerX - 22 * refSize, centerY + refSize],
        [5 * refSize, centerY + refSize]
      ];
      this.referenceLeftPoly = [
        [this.size - 5 * refSize, centerY - refSize],
        [centerX + 20 * refSize, centerY - refSize],
        [centerX + 20 * refSize, centerY + 4 * refSize],
        [centerX + 22 * refSize, centerY + 4 * refSize],
        [centerX + 22 * refSize, centerY + refSize],
        [this.size - 5 * refSize, centerY + refSize]
      ];
      
      // Roll pointer
      const rollPointerHeight = this.size / 2 - this.rollArcRadius;
      const rollPointerWidth = 0.75 * rollPointerHeight;
      this.rollPointerPoly = [
        [centerX - rollPointerWidth, 0],
        [centerX, rollPointerHeight],
        [centerX + rollPointerWidth, 0]
      ];
      
      // Roll marks lines
      this.rollSmallMarksLines = this.smallBankMarks.map(ang => {
        const rad = ang * Math.PI / 180;
        const sin = Math.sin(rad);
        const cos = Math.cos(rad);
        return {
          p1: [centerX - this.rollArcRadius * sin, centerY - this.rollArcRadius * cos],
          p2: [centerX - (this.rollArcRadius + rollPointerHeight) * sin, centerY - (this.rollArcRadius + rollPointerHeight) * cos]
        };
      });
      
      this.rollBigMarksLines = this.bigBankMarks.map(ang => {
        const rad = ang * Math.PI / 180;
        const sin = Math.sin(rad);
        const cos = Math.cos(rad);
        return {
          p1: [centerX - this.rollArcRadius * sin, centerY - this.rollArcRadius * cos],
          p2: [centerX - (this.rollArcRadius + 2 * rollPointerHeight) * sin, centerY - (this.rollArcRadius + 2 * rollPointerHeight) * cos]
        };
      });
      
      this.rollArcRect = {
        x: centerX - this.rollArcRadius,
        y: centerY - this.rollArcRadius,
        radius: this.rollArcRadius
      };
    },
    update(roll, pitch) {
      this.currentRoll = Math.max(-180, Math.min(180, roll));
      this.currentPitch = Math.max(-90, Math.min(90, pitch));
      this.sinRoll = Math.sin(this.currentRoll * Math.PI / 180);
      this.cosRoll = Math.cos(this.currentRoll * Math.PI / 180);
      const screenRadius = Math.sqrt(this.size * this.size + this.size * this.size);
      this.rsinRoll = screenRadius * this.sinRoll;
      this.rcosRoll = screenRadius * this.cosRoll;
      this.incy = this.angle2height * this.currentPitch;
      this.pitchCenter = [
        this.size / 2 + this.incy * this.sinRoll,
        this.size / 2 + this.incy * this.cosRoll
      ];
    },
    drawBackground(ctx) {
      const centerX = this.size / 2;
      const centerY = this.size / 2;
      const screenRadius = Math.sqrt(this.size * this.size + this.size * this.size);
      
      const p1a = [this.pitchCenter[0] - this.rcosRoll, this.pitchCenter[1] + this.rsinRoll];
      const p1b = [this.pitchCenter[0] + this.rcosRoll, this.pitchCenter[1] - this.rsinRoll];
      
      const outterLineCenter = [
        centerX + screenRadius * this.sinRoll,
        centerY + screenRadius * this.cosRoll
      ];
      const p2a = [outterLineCenter[0] - this.rcosRoll, outterLineCenter[1] + this.rsinRoll];
      const p2b = [outterLineCenter[0] + this.rcosRoll, outterLineCenter[1] - this.rsinRoll];
      
      // Fill sky
      ctx.fillStyle = this.skyColor;
      ctx.fillRect(0, 0, this.size, this.size);
      
      // Draw ground
      ctx.fillStyle = this.gndColor;
      ctx.beginPath();
      ctx.moveTo(p1a[0], p1a[1]);
      ctx.lineTo(p2a[0], p2a[1]);
      ctx.lineTo(p2b[0], p2b[1]);
      ctx.lineTo(p1b[0], p1b[1]);
      ctx.closePath();
      ctx.fill();
      
      // Horizon line
      ctx.strokeStyle = this.linesColor;
      ctx.lineWidth = this.lineWidth2;
      ctx.beginPath();
      ctx.moveTo(p1a[0], p1a[1]);
      ctx.lineTo(p1b[0], p1b[1]);
      ctx.stroke();
    },
    drawWhiteLines(ctx) {
      const maxAng = this.currentPitch + this.renderAngle;
      const minAng = this.currentPitch - this.renderAngle;
      
      ctx.strokeStyle = this.linesColor;
      ctx.fillStyle = this.linesColor;
      const fontSize = Math.floor(this.size / 16.5);
      ctx.font = `${fontSize}px helvetica`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // 10 degree lines
      let lineRadius = this.linesSize * 0.5;
      let lsin = lineRadius * this.sinRoll;
      let lcos = lineRadius * this.cosRoll;
      let tsin = lineRadius * this.sinRoll * 1.2;
      let tcos = lineRadius * this.cosRoll * 1.2;
      
      for (const ang of quitOutRange(this.lines10deg, minAng, maxAng)) {
        const dist = this.angle2height * ang;
        const dsin = dist * this.sinRoll;
        const dcos = dist * this.cosRoll;
        const lineCenter = [this.pitchCenter[0] - dsin, this.pitchCenter[1] - dcos];
        const lineP1 = [lineCenter[0] - lcos, lineCenter[1] + lsin];
        const lineP2 = [lineCenter[0] + lcos, lineCenter[1] - lsin];
        
        ctx.lineWidth = this.lineWidth2;
        ctx.beginPath();
        ctx.moveTo(lineP1[0], lineP1[1]);
        ctx.lineTo(lineP2[0], lineP2[1]);
        ctx.stroke();
        
        // Draw pitch numbers
        const textP1 = [lineCenter[0] - tcos, lineCenter[1] + tsin];
        const textP2 = [lineCenter[0] + tcos, lineCenter[1] - tsin];
        ctx.save();
        ctx.translate(textP1[0], textP1[1]);
        ctx.rotate(this.currentRoll * Math.PI / 180);
        ctx.fillText(this.pitchValuesTxt[Math.abs(ang)].text, 0, 0);
        ctx.restore();
        ctx.save();
        ctx.translate(textP2[0], textP2[1]);
        ctx.rotate(this.currentRoll * Math.PI / 180);
        ctx.fillText(this.pitchValuesTxt[Math.abs(ang)].text, 0, 0);
        ctx.restore();
      }
      
      // 5 degree lines
      lineRadius = this.linesSize * 0.25;
      lsin = lineRadius * this.sinRoll;
      lcos = lineRadius * this.cosRoll;
      for (const ang of quitOutRange(this.lines05deg, minAng, maxAng)) {
        const dist = this.angle2height * ang;
        const dsin = dist * this.sinRoll;
        const dcos = dist * this.cosRoll;
        const lineCenter = [this.pitchCenter[0] - dsin, this.pitchCenter[1] - dcos];
        const lineP1 = [lineCenter[0] - lcos, lineCenter[1] + lsin];
        const lineP2 = [lineCenter[0] + lcos, lineCenter[1] - lsin];
        
        ctx.lineWidth = this.lineWidth2;
        ctx.beginPath();
        ctx.moveTo(lineP1[0], lineP1[1]);
        ctx.lineTo(lineP2[0], lineP2[1]);
        ctx.stroke();
      }
      
      // 2.5 degree lines
      lineRadius = this.linesSize * 0.125;
      lsin = lineRadius * this.sinRoll;
      lcos = lineRadius * this.cosRoll;
      for (const ang of quitOutRange(this.lines025deg, minAng, maxAng)) {
        const dist = this.angle2height * ang;
        const dsin = dist * this.sinRoll;
        const dcos = dist * this.cosRoll;
        const lineCenter = [this.pitchCenter[0] - dsin, this.pitchCenter[1] - dcos];
        const lineP1 = [lineCenter[0] - lcos, lineCenter[1] + lsin];
        const lineP2 = [lineCenter[0] + lcos, lineCenter[1] - lsin];
        
        ctx.lineWidth = this.lineWidth2;
        ctx.beginPath();
        ctx.moveTo(lineP1[0], lineP1[1]);
        ctx.lineTo(lineP2[0], lineP2[1]);
        ctx.stroke();
      }
      
      // 90 degree marks
      const markRadius = this.linesSize * 0.02;
      for (const ang of quitOutRange(this.marks90deg, minAng, maxAng)) {
        const dist = this.angle2height * ang;
        const dsin = dist * this.sinRoll;
        const dcos = dist * this.cosRoll;
        const lineCenter = [this.pitchCenter[0] - dsin, this.pitchCenter[1] - dcos];
        
        ctx.beginPath();
        ctx.arc(lineCenter[0], lineCenter[1], markRadius, 0, 2 * Math.PI);
        ctx.fill();
      }
    },
    drawRollMarks(ctx) {
      const centerX = this.size / 2;
      const centerY = this.size / 2;
      
      ctx.strokeStyle = this.linesColor;
      ctx.fillStyle = this.linesColor;
      ctx.lineWidth = this.lineWidth3;
      
      // Roll pointer
      ctx.beginPath();
      ctx.moveTo(this.rollPointerPoly[0][0], this.rollPointerPoly[0][1]);
      ctx.lineTo(this.rollPointerPoly[1][0], this.rollPointerPoly[1][1]);
      ctx.lineTo(this.rollPointerPoly[2][0], this.rollPointerPoly[2][1]);
      ctx.closePath();
      ctx.fill();
      
      // Small marks
      for (const line of this.rollSmallMarksLines) {
        ctx.beginPath();
        ctx.moveTo(line.p1[0], line.p1[1]);
        ctx.lineTo(line.p2[0], line.p2[1]);
        ctx.stroke();
      }
      
      // Big marks
      for (const line of this.rollBigMarksLines) {
        ctx.beginPath();
        ctx.moveTo(line.p1[0], line.p1[1]);
        ctx.lineTo(line.p2[0], line.p2[1]);
        ctx.stroke();
      }
      
      // Arc
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.rollArcRadius, -150 * Math.PI / 180, -30 * Math.PI / 180);
      ctx.stroke();
      
      // Roll pointer (rotated)
      const rollPointerHeight = this.size / 2 - this.rollArcRadius;
      const rollPointerWidth = 0.75 * rollPointerHeight;
      const h1sin = this.rollArcRadius * this.sinRoll;
      const h1cos = this.rollArcRadius * this.cosRoll;
      const h2sin = (this.rollArcRadius - rollPointerHeight) * this.sinRoll;
      const h2cos = (this.rollArcRadius - rollPointerHeight) * this.cosRoll;
      const wsin = rollPointerWidth * this.sinRoll;
      const wcos = rollPointerWidth * this.cosRoll;
      const p1 = [centerX - h1sin, centerY - h1cos];
      const p2 = [centerX - h2sin, centerY - h2cos];
      const p2a = [p2[0] - wcos, p2[1] + wsin];
      const p2b = [p2[0] + wcos, p2[1] - wsin];
      
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2a[0], p2a[1]);
      ctx.lineTo(p2b[0], p2b[1]);
      ctx.closePath();
      ctx.fill();
    },
    drawReferenceMarks(ctx) {
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = this.linesColor;
      ctx.lineWidth = this.lineWidth2;
      
      // Central mark
      ctx.beginPath();
      ctx.moveTo(this.referenceCentralPoly[0][0], this.referenceCentralPoly[0][1]);
      for (let i = 1; i < this.referenceCentralPoly.length; i++) {
        ctx.lineTo(this.referenceCentralPoly[i][0], this.referenceCentralPoly[i][1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Right mark
      ctx.beginPath();
      ctx.moveTo(this.referenceRightPoly[0][0], this.referenceRightPoly[0][1]);
      for (let i = 1; i < this.referenceRightPoly.length; i++) {
        ctx.lineTo(this.referenceRightPoly[i][0], this.referenceRightPoly[i][1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Left mark
      ctx.beginPath();
      ctx.moveTo(this.referenceLeftPoly[0][0], this.referenceLeftPoly[0][1]);
      for (let i = 1; i < this.referenceLeftPoly.length; i++) {
        ctx.lineTo(this.referenceLeftPoly[i][0], this.referenceLeftPoly[i][1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.size, this.size);
      
      this.drawBackground(ctx);
      this.drawWhiteLines(ctx);
      this.drawRollMarks(ctx);
      this.drawReferenceMarks(ctx);
    }
  }
};
</script>
