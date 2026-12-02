import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const host=document.getElementById('car3d'),canvas=document.getElementById('car3dCanvas');
if(host&&canvas){
 const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x0b1117,9,22);
 const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(5.7,3.1,7.5);camera.lookAt(0,.85,0);
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 scene.add(new THREE.HemisphereLight(0xdce9f7,0x111820,2.0));
 const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(3,7,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0x9db8d2,2.5);rim.position.set(-5,3,-4);scene.add(rim);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x111820,metalness:.35,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
 const car=new THREE.Group();scene.add(car);
 const paint=new THREE.MeshPhysicalMaterial({color:0x9ba9b6,metalness:.88,roughness:.2,clearcoat:1,clearcoatRoughness:.08});
 const glass=new THREE.MeshPhysicalMaterial({color:0x172b3a,metalness:.45,roughness:.12,transparent:true,opacity:.88,clearcoat:1});
 const dark=new THREE.MeshStandardMaterial({color:0x080b0f,metalness:.35,roughness:.3});
 const chrome=new THREE.MeshStandardMaterial({color:0xc9d5df,metalness:1,roughness:.16});
 const bodyShape=new THREE.Shape();bodyShape.moveTo(-2.35,.52);bodyShape.lineTo(-2.18,.83);bodyShape.lineTo(-1.45,1.03);bodyShape.lineTo(-.92,1.48);bodyShape.quadraticCurveTo(-.72,1.62,-.35,1.62);bodyShape.lineTo(.85,1.56);bodyShape.quadraticCurveTo(1.15,1.52,1.42,1.22);bodyShape.lineTo(2.18,1.02);bodyShape.lineTo(2.4,.75);bodyShape.lineTo(2.3,.48);bodyShape.lineTo(-2.25,.42);bodyShape.closePath();
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(bodyShape,{depth:1.45,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.08,bevelThickness:.07}),paint);body.position.z=-.72;car.add(body);
 const cabinShape=new THREE.Shape();cabinShape.moveTo(-1.28,1.06);cabinShape.lineTo(-.78,1.49);cabinShape.quadraticCurveTo(-.62,1.55,-.34,1.54);cabinShape.lineTo(.78,1.49);cabinShape.lineTo(1.18,1.13);cabinShape.closePath();
 const cabin=new THREE.Mesh(new THREE.ExtrudeGeometry(cabinShape,{depth:1.12,bevelEnabled:true,bevelSegments:3,bevelSize:.035,bevelThickness:.04}),glass);cabin.position.z=-.56;car.add(cabin);
 const wheelGeo=new THREE.CylinderGeometry(.48,.48,.28,48),tireMat=new THREE.MeshStandardMaterial({color:0x080a0d,roughness:.82});
 for(const x of [-1.45,1.42])for(const z of [-.78,.78]){const wheel=new THREE.Mesh(wheelGeo,tireMat);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.48,z);car.add(wheel);const rimMesh=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.292,40),chrome);rimMesh.rotation.x=Math.PI/2;rimMesh.position.set(x,.48,z*1.015);car.add(rimMesh);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.3,24),dark);hub.rotation.x=Math.PI/2;hub.position.set(x,.48,z*1.03);car.add(hub);for(let i=0;i<10;i++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,.48,.035),chrome);spoke.position.set(x,.48,z*1.04);spoke.rotation.z=i*Math.PI/5;car.add(spoke);}}
 const headMat=new THREE.MeshStandardMaterial({color:0xeaf5ff,emissive:0x9cbad6,emissiveIntensity:1.6,metalness:.2,roughness:.15});
 for(const z of [-.48,.48]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.28,.08,.06),headMat);lamp.position.set(2.31,.86,z);car.add(lamp);}
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.045,.22,.62),dark);grille.position.set(2.39,.65,0);car.add(grille);
 const trim=new THREE.Mesh(new THREE.BoxGeometry(3.8,.025,1.5),chrome);trim.position.set(0,.62,0);car.add(trim);
 car.rotation.y=-.22;car.rotation.x=.015;
 const sparkleGroup=new THREE.Group();scene.add(sparkleGroup);
 for(let i=0;i<7;i++){const p=new THREE.PointLight(0xd9eaff,.45,2.8);p.position.set((i-3)*.95,1.6+Math.sin(i)*.3,1.15);sparkleGroup.add(p);}
 function resize(){const r=host.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(host);resize();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function render(t){if(!reduce){car.rotation.y=-.22+Math.sin(t*.00022)*.035;sparkleGroup.children.forEach((p,i)=>{p.intensity=.22+Math.max(0,Math.sin(t*.0014+i*1.7))*.75;});}renderer.render(scene,camera);requestAnimationFrame(render);}
 requestAnimationFrame(render);
}