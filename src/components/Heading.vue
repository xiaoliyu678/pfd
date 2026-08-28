<template>
  <div :style="containerStyle">
    <canvas
      ref="backgroundCanvas"
      :width="width"
      :height="canvasHeight"
      :style="backgroundStyle"
    ></canvas>
    <div v-if="command !== null" :style="commandStyle">
      {{ Math.round(clipAngle360(command)) }}
    </div>
  </div>
</template>

<script>
import { clipAngle180, clipAngle360, diffAngle180 } from '../utils/common.js';

export default {
  name: 'HeadingIndicator',
  props: {
    heading: {
      type: Number,
      default: 0
    },
    course: {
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
      height: 0,
      width: 400,
      indicatorRange: 25,
      indicatorRange2: 50,
      indicatorMarksNum: 0,
      angle2width: 0,
      linesLength: 0,
      linesLength2: 0,
      lineWidth1: 1,
      lineWidth2: 1,
      lineWidth3: 1,
      headingValuesTxt: {},
      courseMarkOriginal: [],
      courseMarkColor: '#23FF00',
      commandMarkOriginal: [],
      commandMarkColor: '#F000FF',
      centralMark: [],
      backgroundColor: 'rgba(100, 100, 100, 0.78)',
      barMaxHeading: 0,
      currentHeading: 0,
      currentCourse: 0,
      currentCommand: null
    };
  },
  computed: {
    containerStyle() {
      return {
        position: 'absolute',
        left: `${this.position.x}px`,
        top: `${this.position.y}px`,
        transform: 'translate(-50%, 0)'
      };
    },
    canvasHeight() {
      return this.height + Math.ceil(this.height / 3);
    },
    backgroundStyle() {
      return {
        position: 'absolute',
        left: 0,
        top: 0
      };
    },
    commandStyle() {
      const fontSize = Math.floor(this.size / 10.5);
      const separation = Math.floor(this.size / 50.0);
      return {
        position: 'absolute',
        right: `${this.width / 2 + separation - 200}px`,
        top: `${-fontSize + 50}px`,
        fontSize: `${fontSize}px`,
        color: this.commandMarkColor,
        fontFamily: 'helvetica',
        textAlign: 'right',
        whiteSpace: 'nowrap'
      };
    }
  },
  mounted() {
    this.initialize();
    this.buildConstantElements();
    this.update(this.heading, this.course, this.command);
    this.draw();
  },
  watch: {
    heading: {
      handler(newVal) {
        this.update(newVal, this.course, this.command);
        this.draw();
      },
      immediate: true
    },
    course: {
      handler(newVal) {
        this.update(this.heading, newVal, this.command);
        this.draw();
      },
      immediate: true
    },
    command: {
      handler(newVal) {
        this.update(this.heading, this.course, newVal);
        this.draw();
      },
      immediate: true
    },
    size() {
      this.initialize();
      this.buildConstantElements();
      this.update(this.heading, this.course, this.command);
      this.draw();
    }
  },
  methods: {
    clipAngle180,
    clipAngle360,
    diffAngle180,
    initialize() {
      this.height = this.size / 6;
      this.width = this.size;
      this.indicatorMarksNum = Math.floor(this.indicatorRange2 / 5) + 1;
      this.angle2width = this.width / this.indicatorRange2;
      this.linesLength = this.height / 5;
      this.linesLength2 = this.linesLength * 2;
      this.lineWidth1 = Math.max(1, Math.floor(1 + this.size / 800));
      this.lineWidth2 = Math.max(1, Math.floor(1 + this.size / 400));
      this.lineWidth3 = Math.max(1, Math.floor(1 + this.size / 200));
    },
    buildConstantElements() {
      const hmid = this.width / 2;
      
      // Heading values text
      this.headingValuesTxt = {};
      for (let headingValue = 10; headingValue <= 360; headingValue += 10) {
        let text;
        if (headingValue === 360) {
          text = 'N';
        } else if (headingValue === 90) {
          text = 'E';
        } else if (headingValue === 180) {
          text = 'S';
        } else if (headingValue === 270) {
          text = 'W';
        } else {
          text = `${headingValue}`;
        }
        this.headingValuesTxt[headingValue] = text;
      }
      
      // Course mark
      this.courseMarkOriginal = [
        [hmid - this.height / 6, this.height / 3],
        [hmid, 0.0],
        [hmid + this.height / 6, this.height / 3]
      ];
      
      // Command mark
      this.commandMarkOriginal = [
        [hmid - this.height / 3, 0],
        [hmid - this.height / 3, -this.height / 4],
        [hmid - this.height / 6, -this.height / 4],
        [hmid, 0],
        [hmid + this.height / 6, -this.height / 4],
        [hmid + this.height / 3, -this.height / 4],
        [hmid + this.height / 3, 0]
      ];
      
      // Central mark
      this.centralMark = [
        [hmid - this.height / 6, -this.height / 3],
        [hmid, 0],
        [hmid + this.height / 6, -this.height / 3]
      ];
    },
    drawLines(ctx) {
      const hmid = this.width / 2;
      const maxHeadingMark = Math.floor(this.barMaxHeading / 5) * 5;
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth2;
      const fontSize = Math.floor(this.size / 16.5);
      ctx.font = `${fontSize}px helvetica`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      
      for (let kk = 0; kk < this.indicatorMarksNum; kk++) {
        const mark = this.diffAngle180(maxHeadingMark, 5.0 * kk);
        const angDiff = this.diffAngle180(this.currentHeading, mark);
        const incx = angDiff * this.angle2width;
        const displayMark = this.clipAngle360(mark);
        
        const p1x = hmid - incx;
        const p1y = 0;
        
        if (displayMark % 10 === 0) {
          const p2x = hmid - incx;
          const p2y = this.linesLength2;
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.stroke();
          
          const text = this.headingValuesTxt[displayMark] || `${displayMark}`;
          ctx.fillText(text, p2x, p2y);
        } else {
          const p2x = hmid - incx;
          const p2y = this.linesLength;
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.stroke();
        }
      }
    },
    drawCourseMark(ctx) {
      const angDiff = this.diffAngle180(this.currentHeading, this.currentCourse);
      const incx = angDiff * this.angle2width;
      const courseMark = this.courseMarkOriginal.map(p => [p[0] - incx, p[1]]);
      
      ctx.strokeStyle = this.courseMarkColor;
      ctx.fillStyle = this.courseMarkColor;
      ctx.lineWidth = this.lineWidth3;
      ctx.beginPath();
      ctx.moveTo(courseMark[0][0], courseMark[0][1]);
      for (let i = 1; i < courseMark.length; i++) {
        ctx.lineTo(courseMark[i][0], courseMark[i][1]);
      }
      ctx.closePath();
      ctx.stroke();
    },
    drawCommandMark(ctx) {
      if (this.currentCommand === null) return;
      const angDiff = this.diffAngle180(this.currentHeading, this.currentCommand);
      if (Math.abs(angDiff) < this.indicatorRange) {
        const incx = angDiff * this.angle2width;
        const commandMark = this.commandMarkOriginal.map(p => [p[0] - incx, p[1]]);
        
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
    drawCentralMark(ctx) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth3;
      ctx.beginPath();
      ctx.moveTo(this.centralMark[0][0], this.centralMark[0][1]);
      for (let i = 1; i < this.centralMark.length; i++) {
        ctx.lineTo(this.centralMark[i][0], this.centralMark[i][1]);
      }
      ctx.closePath();
      ctx.stroke();
    },
    drawBorderLines(ctx) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth3;
      
      // Top border
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.width, 0);
      ctx.stroke();
      
      // Right border
      ctx.beginPath();
      ctx.moveTo(this.width, 0);
      ctx.lineTo(this.width, this.height);
      ctx.stroke();
      
      // Left border
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, this.height);
      ctx.stroke();
    },
    update(heading, course, command) {
      this.currentHeading = this.clipAngle180(heading);
      this.currentCourse = this.clipAngle180(course);
      this.currentCommand = command !== null && command !== undefined ? this.clipAngle180(command) : null;
      this.barMaxHeading = this.clipAngle180(this.currentHeading + this.indicatorRange);
    },
    draw() {
      const canvas = this.$refs.backgroundCanvas;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      const topPad = Math.ceil(this.height / 3);
      const totalH = this.height + topPad;
      ctx.clearRect(0, 0, this.width, totalH);
      ctx.fillStyle = this.backgroundColor;
      ctx.fillRect(0, 0, this.width, totalH);
      
      ctx.save();
      ctx.translate(0, topPad);
      this.drawLines(ctx);
      this.drawCourseMark(ctx);
      this.drawBorderLines(ctx);
      this.drawCentralMark(ctx);
      this.drawCommandMark(ctx);
      ctx.restore();
    }
  }
};
</script>
