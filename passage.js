import * as T from 'three';

// One shared wheel geometry, with open spaces between the spokes for the camera.
function wheelGeometry() {
  const shape = new T.Shape(), turn = 2 * Math.PI;
  for (let i = 0; i < 40; i++) {
    for (const [offset, r] of [[0,.93],[.13,1],[.52,1],[.65,.93]]) {
      const a = turn * (i + offset) / 40;
      shape[i || offset ? 'lineTo' : 'moveTo'](r*Math.cos(a), r*Math.sin(a));
    }
  }
  shape.closePath();
  for (let i = 0; i < 6; i++) {
    const a = i*turn/6, b = a+turn/6, hole = new T.Path();
    hole.absarc(0,0,.84,a+.045,b-.045,false);
    hole.absarc(0,0,.19,b-.18,a+.18,true);
    hole.closePath();
    shape.holes.push(hole);
  }
  return new T.ExtrudeGeometry(shape,{depth:.085,bevelThickness:.009,bevelSize:.007,bevelSegments:2,curveSegments:8});
}

export function passage(environment) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(68,1,.035,32);
  scene.background = new T.Color(0x130d0c);
  scene.fog = new T.FogExp2(0x130d0c,.13);
  scene.environment = environment;
  const brass = new T.MeshStandardMaterial({color:0xf1b55d,metalness:.87,roughness:.27});
  const steel = new T.MeshStandardMaterial({color:0xb9b6b3,metalness:.9,roughness:.2});
  const jewel = new T.MeshStandardMaterial({color:0x8f001f,roughness:.18});
  const wheel = new T.Mesh(wheelGeometry(),brass);
  const rim = new T.Mesh(new T.TorusGeometry(.88,.012,8,100),brass);
  rim.position.z=.096;
  const hub = new T.Mesh(new T.CylinderGeometry(.145,.145,.32,40),steel);
  hub.rotation.x=Math.PI/2;
  const pin = new T.Mesh(new T.SphereGeometry(.085,24,12),jewel);
  pin.position.z=.14;
  wheel.add(rim,hub,pin);
  const wheels=[];
  for(let i=0;i<8;i++) {
    const plane = new T.Group();
    plane.position.z = -i*1.42;
    plane.rotation.set(.15*Math.sin(i),.12*Math.cos(i),i*2.4+.6);
    for(const side of [-1,1]) {
      const mesh=wheel.clone();
      mesh.position.set(side*1.255,.48,0);
      mesh.scale.setScalar(1.3);
      plane.add(mesh);
      wheels.push(mesh);
    }
    scene.add(plane);
  }
  const light = new T.PointLight(0xffdeb0,10,8), fill = new T.DirectionalLight(0xffecd4,1.6);
  fill.position.set(-2,3,2);
  scene.add(light,fill);
  return (renderer,aspect,progress,time)=>{
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    camera.position.set(.09*Math.sin(progress*9),.06*Math.cos(progress*12),2.65-progress*9.6);
    camera.rotation.z=progress*1.35;
    light.position.set(.45,-.4,camera.position.z+.28);
    wheels.forEach((mesh,i)=>{
      const phase=progress*4+time*.23;
      mesh.rotation.z=i%2 ? -phase+.028 : phase;
    });
    renderer.render(scene,camera);
  };
}
