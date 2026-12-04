"""Design-time generation of original chromatic editorial textures (NumPy/Pillow).
The website consumes only the two compressed WebP assets, never runs this code."""
from pathlib import Path
import numpy as np
from PIL import Image
W,H=1280,960
y,x=np.mgrid[0:1:complex(H),0:1:complex(W)]
def rgb(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)
def glow(cx,cy,sx,sy): return np.exp(-0.5*((x-cx)/sx)**2-0.5*((y-cy)/sy)**2)
# A luminous pearl substrate with distinct mineral-color pools.
base=np.broadcast_to(rgb('f6f8fa'),(H,W,3)).copy()
for color,cx,cy,sx,sy,strength in [
 ('9bb7ef',.16,.15,.24,.25,.90), # mineral periwinkle
 ('85cce8',.83,.14,.25,.27,.95), # glacial blue
 ('c4aee8',.70,.52,.21,.28,.78), # lavender haze
 ('83cdbd',.18,.72,.29,.26,.94), # sea glass
 ('f3bd85',.90,.87,.25,.26,.91), # warm champagne
 ('94b5e8',.49,.89,.22,.20,.75),
 ('ffffff',.48,.34,.20,.16,.83),
 ('fff3e0',.53,.66,.19,.13,.60),
]:
 a=(glow(cx,cy,sx,sy)*strength)[...,None]
 base=base*(1-a)+rgb(color)*a
# Organic silk highlights and refraction, baked into the image — no runtime blur.
for phase,amp,offset in [(0,.10,.32),(1.6,.16,.58),(3.1,.11,.81)]:
 curve=offset+amp*np.sin(x*5.2+phase)+.05*np.sin(x*11+phase)
 d=y-curve
 a=(np.exp(-.5*(d/.035)**2)*(.22+.09*np.sin(x*3.1+phase)**2))[...,None]
 base=base*(1-a)+rgb('ffffff')*a
 a=(np.exp(-.5*((d-.065)/.12)**2)*.125)[...,None]
 base=base*(1-a)+rgb('a3bfdb')*a
# A tiny fixed dither avoids gradient banding; no visual noise animation.
rng=np.random.default_rng(20261204)
base=np.clip(base+rng.normal(0,.30,(H,W,1)),0,255).astype('uint8')
root=Path(__file__).resolve().parents[1]/'public'/'editorial'
Image.fromarray(base,'RGB').save(root/'chromatic-field.webp',quality=92,method=6)
# Sparse transparent, curving opalescent ribbons with broad feathered edges.
premul=np.zeros((H,W,3));alpha=np.zeros((H,W))
for color,phase,offset,width,strength in [
 ('ffffff',.2,.22,.038,.31),('7896cb',.8,.33,.022,.13),
 ('ffffff',1.8,.56,.063,.30),('97bccb',2.1,.62,.019,.12),
 ('fff3da',3.2,.78,.052,.35),('ffffff',3.8,.86,.027,.20),
]:
 wave=offset+.12*np.sin(x*5.7+phase)+.042*np.cos(x*10+phase)
 a=np.exp(-.5*((y-wave)/width)**2)*strength*(.5+.5*np.sin(x*np.pi)**2)
 premul=premul*(1-a[...,None])+rgb(color)*a[...,None]
 alpha=alpha*(1-a)+a
out=np.zeros((H,W,4),dtype=np.uint8)
out[:,:,:3]=np.clip(premul/np.maximum(alpha[...,None],1e-9),0,255).astype('uint8')
out[:,:,3]=np.clip(alpha*255,0,255).astype('uint8')
Image.fromarray(out,'RGBA').save(root/'chromatic-veil.webp',quality=90,method=6)
