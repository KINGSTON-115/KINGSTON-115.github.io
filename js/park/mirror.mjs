import * as T from 'three';

// Mirror the eye, not the scenery. Reuse a low-resolution colour buffer;
// the fixed lakeside bench can reuse frames, the travelling boat cannot.
export function lakeMirror(scene,water){
  const eye=new T.PerspectiveCamera(),plane=new T.Plane(),normal=new T.Vector3(0,1,0);
  const clip=new T.Vector4(),corner=new T.Vector4();
  const {reflection,reflecting}=water.material.uniforms;
  let film,previous=-1,hour,rain;
  const reflect=(renderer,camera,t,enabled,sky)=>{
    reflecting.value=!!enabled&&camera.rotation.x<Math.atan(1/camera.projectionMatrix.elements[5]);
    if(!reflecting.value){previous=-1;return;}
    const w=384,h=Math.min(640,Math.round(w/camera.aspect));
    if(!sky.moving&&previous>=0&&t-previous<.097&&t>=previous&&(t!==0||hour===sky.hour&&rain===sky.rain)&&eye.aspect===camera.aspect&&
       eye.rotation.y===camera.rotation.y&&eye.rotation.x===-camera.rotation.x)return;
    previous=t;hour=sky.hour;rain=sky.rain;
    film??=new T.WebGLRenderTarget(w,h);film.setSize(w,h);
    eye.copy(camera);eye.position.y=2*water.position.y-camera.position.y;
    eye.rotation.x=-camera.rotation.x;eye.updateMatrixWorld();
    // Oblique near plane at the waterline: the underside of the pier and
    // submerged hulls must not be projected in front of the landscape.
    plane.set(normal,-water.position.y).applyMatrix4(eye.matrixWorldInverse);
    clip.set(...plane.normal,plane.constant);
    corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(eye.projectionMatrixInverse);
    clip.multiplyScalar(2/clip.dot(corner));
    const p=eye.projectionMatrix.elements;
    p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;
    const old=renderer.getRenderTarget();
    water.visible=false;
    try{
      renderer.setRenderTarget(film);renderer.render(scene,eye);reflection.value=film.texture;
    }finally{renderer.setRenderTarget(old);water.visible=true;}
  };
  reflect.dispose=()=>{film?.dispose();reflection.value=null;};
  return reflect;
}
