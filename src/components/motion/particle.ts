import {prismPoints} from './geometry';
const vert=`
attribute vec3 position;
uniform float turn, spread, aspect, density, time;
uniform vec2 cursor;
varying float shade;
void main(){
 float c=cos(turn),s=sin(turn);
 vec3 r=vec3(position.x*c-position.z*s,position.y*.88+position.z*.32,position.x*s+position.z*c);
 r.y+=sin(r.x*7.0+time)*.014;
 float depth=2.6-r.z;
 vec2 projected=r.xy/depth*1.65;
 projected.x/=aspect;
 vec2 d=projected-cursor;
 float impulse=max(0.0,1.0-length(d)*3.0);
 vec2 dir=normalize(d+vec2(.0001));
 float noise=fract(sin(dot(position,vec3(12.9898,78.233,37.719)))*43758.5453);
 projected+=dir*impulse*(.1+noise*.35)*spread;
 projected+=vec2(sin(noise*78.0),cos(noise*63.0))*impulse*spread*.19;
 shade=clamp(.5+r.z*.52+noise*.24,0.0,1.0);
 gl_Position=vec4(projected,0.0,1.0);
 gl_PointSize=clamp(density*(1.15+shade),1.0,3.0);
}`;
const frag=`
precision mediump float;
varying float shade;
void main(){vec2 p=gl_PointCoord-.5;float a=1.0-smoothstep(.24,.5,length(p));vec3 color=mix(vec3(.08,.34,.37),vec3(.72,.98,.78),shade);gl_FragColor=vec4(color,a*.72);}
`;
export function makeParticles(canvas:HTMLCanvasElement,count:number){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:false});
 if(!gl)return null;
 const shader=(type:number,source:string)=>{const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
 const vs=shader(gl.VERTEX_SHADER,vert),fs=shader(gl.FRAGMENT_SHADER,frag),program=gl.createProgram(),buffer=gl.createBuffer();
 if(!vs||!fs||!program||!buffer){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);if(program)gl.deleteProgram(program);if(buffer)gl.deleteBuffer(buffer);return null}
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
 gl.deleteShader(vs);gl.deleteShader(fs);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteBuffer(buffer);return null}
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,prismPoints(count),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
 const uniforms=Object.fromEntries(['turn','spread','aspect','density','time','cursor'].map(k=>[k,gl.getUniformLocation(program,k)]));
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 return {draw(turn:number,spread:number,x:number,y:number,time:number,density:number){
  if(gl.isContextLost())return;
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.turn,turn);gl.uniform1f(uniforms.spread,spread);gl.uniform1f(uniforms.aspect,canvas.width/Math.max(canvas.height,1));gl.uniform1f(uniforms.density,density);gl.uniform1f(uniforms.time,time);gl.uniform2f(uniforms.cursor,x,y);gl.drawArrays(gl.POINTS,0,count);
 },dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program)}};
}
