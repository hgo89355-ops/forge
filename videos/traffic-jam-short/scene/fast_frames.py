"""time several animation frames in one go: scene stays loaded, camera moves"""
import sys,time,re
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))
src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'stills3.py')).read().replace("sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))","sys.path.insert(0, D)")
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))
src=src.rsplit('sc.render.filepath = outp',1)[0]
w,out,res,spp,mode=sys.argv[1:6]; sys.argv=['x',w,out,res,spp]; t=time.time(); exec(src)
sc.render.use_persistent_data=True
if mode=='fast':
    sc.cycles.max_bounces=3; sc.cycles.diffuse_bounces=1; sc.cycles.glossy_bounces=2; sc.cycles.transmission_bounces=0; sc.cycles.transparent_max_bounces=4; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.06; sc.cycles.adaptive_min_samples=4; sc.cycles.denoising_prefilter='FAST'
print('T build',round(time.time()-t,1),flush=True)
for f in range(3):
    t=time.time(); sc.camera.location.y+=.15*(f>0); sc.render.filepath=f'{out}_{f}.png'; bpy.ops.render.render(write_still=True); print('T frame',f,round(time.time()-t,1),flush=True)
