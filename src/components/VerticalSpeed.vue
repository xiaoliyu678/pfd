<template>
  <div :style="containerStyle">
    <canvas
      ref="canvas"
      :width="width"
      :height="height"
    ></canvas>
  </div>
</template>

<script>
export default {
  name: 'VerticalSpeed',
  props: {
    vspeed: {
      type: Number,
      default: 0
    },
    size: {
      type: Number,
      default: 300
    },
    position: {
      type: Object,
      default: () => ({ x: 0, y: 0 })
    }
  },
  data() {
    return {
      height: 300,
      width: 60,
      longLinesLength: 0,
      shortLinesLength: 0,
      longLinesNums: [6, 4, 2, 1, 0, -1, -2, -4, -6],
      shortLinesNums: [5, 3, 1.5, 0.5, -0.5, -1.5, -3, -5],
      heightScale: 0,
      longLines: [],
      shortLines: [],
      numsTxt: [],
      lineWidth1: 1,
      lineWidth2: 1,
      lineWidth3: 1,
      lineWidth4: 1,
      backgroundColor: 'rgba(100, 100, 100, 0.78)',
      displayVspeed: 0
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
    }
  },
  mounted() {
    this.initialize();
    this.buildLines();
    this.update(this.vspeed);
    this.draw();
  },
  watch: {
    vspeed() {
      this.update(this.vspeed);
      this.draw();
    },
    size() {
      this.initialize();
      this.buildLines();
      this.update(this.vspeed);
      this.draw();
    }
  },
  methods: {
    initialize() {
      this.height = this.size;
      this.width = this.size / 5;
      this.longLinesLength = this.width / 5;
      this.shortLinesLength = this.longLinesLength / 2;
      this.heightScale = this.height / 13;
      this.lineWidth1 = Math.max(1, Math.floor(1 + this.size / 800));
      this.lineWidth2 = Math.max(1, Math.floor(1 + this.size / 400));
      this.lineWidth3 = Math.max(1, Math.floor(1 + this.size / 200));
      this.lineWidth4 = Math.max(1, Math.floor(1 + this.size / 100));
    },
    vspeed2height(vspeed) {
      // Log scale
      return (3.1 * Math.log(Math.abs(vspeed) + 1) - 0.12) * Math.sign(vspeed) * this.heightScale;
    },
    buildLines() {
      const vmid = this.height / 2;
      
      this.longLines = [];
      this.numsTxt = [];
      
      for (const num of this.longLinesNums) {
        const posy = vmid - this.vspeed2height(num);
        this.longLines.push({
          p1: [this.width / 5, posy],
          p2: [this.width / 5 + this.longLinesLength, posy],
          num: num
        });
        this.numsTxt.push({
          text: `${Math.abs(num)}`,
          x: 2,
          y: posy
        });
      }
      
      this.shortLines = [];
      for (const num of this.shortLinesNums) {
        const posy = vmid - this.vspeed2height(num);
        this.shortLines.push({
          p1: [this.width / 5, posy],
          p2: [this.width / 5 + this.shortLinesLength, posy]
        });
      }
    },
    update(vspeed) {
      this.displayVspeed = vspeed / 1000.0;
    },
    drawLines(ctx) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth3;
      ctx.font = `${Math.floor(this.size / 16.0)}px helvetica`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      
      for (let i = 0; i < this.longLines.length; i++) {
        const line = this.longLines[i];
        ctx.beginPath();
        ctx.moveTo(line.p1[0], line.p1[1]);
        ctx.lineTo(line.p2[0], line.p2[1]);
        ctx.stroke();
        
        ctx.fillText(this.numsTxt[i].text, this.numsTxt[i].x, this.numsTxt[i].y);
      }
      
      for (const line of this.shortLines) {
        ctx.beginPath();
        ctx.moveTo(line.p1[0], line.p1[1]);
        ctx.lineTo(line.p2[0], line.p2[1]);
        ctx.stroke();
      }
    },
    drawHand(ctx) {
      const vmid = this.height / 2;
      const posy = vmid - this.vspeed2height(this.displayVspeed);
      
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = this.lineWidth4;
      ctx.beginPath();
      ctx.moveTo(this.width, vmid);
      ctx.lineTo(this.longLines[0].p2[0], posy);
      ctx.stroke();
    },
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.width, this.height);
      
      ctx.fillStyle = this.backgroundColor;
      ctx.fillRect(0, 0, this.width, this.height);
      
      this.drawLines(ctx);
      this.drawHand(ctx);
    }
  }
};
</script>
