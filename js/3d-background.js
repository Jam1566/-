/**
 * 诂论 Gulun — 3D 山水背景
 * Three.js 程序化生成中国山水画风格的3D场景
 * 层叠山峰 · 云雾 · 水面 · 自动旋转
 *
 * 优化：Three.js 按需动态加载（仅首页 hero 出现时加载）
 */
(function() {
  'use strict';

  /* ========== 简易噪声函数 ========== */
  function noise2D(x, y) {
    var n = Math.sin(x * 1.73 + 0.5) * Math.cos(y * 2.31 + 1.2) * 0.55;
    n += Math.sin(x * 3.17 + 1.8) * Math.cos(y * 4.73 + 0.4) * 0.28;
    n += Math.sin(x * 5.91 + 3.1) * Math.cos(y * 1.37 + 2.5) * 0.14;
    n += Math.sin(x * 8.43 + 0.7) * Math.cos(y * 6.61 + 1.9) * 0.07;
    return n;
  }

  /* ========== 全局状态 ========== */
  var animFrameId = null;
  var renderer = null;
  var scene = null;
  var camera = null;
  var mountainsGroup = null;
  var cloudsGroup = null;
  var _isPageVisible = true;
  var observer = null;
  var _pendingInit = false;

  /* ========== 页面可见性管理 ========== */
  function onVisibilityChange() {
    _isPageVisible = !document.hidden;
    if (_isPageVisible && _pendingInit) {
      _pendingInit = false;
      var hero = document.querySelector('.hero');
      if (hero && !hero.querySelector('.hero-3d-canvas')) {
        // 使用全局共享 Three.js 加载器
        if (window.Gulun && window.Gulun.loadThreeJS) {
          window.Gulun.loadThreeJS(function() {
            if (typeof THREE !== 'undefined') initScene(hero);
          });
        }
      }
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange);
  // 使用 pagehide 替代 beforeunload 以确保清理
  window.addEventListener('pagehide', cleanup);

  // Three.js 动态加载已统一由 window.Gulun.loadThreeJS() 管理

  /* ========== 山体生成 ========== */
  function createMountainGeometry(radius, height, radialSegments, heightSegments, noiseStrength) {
    var geom = new THREE.ConeGeometry(radius, height, radialSegments, heightSegments);
    var positions = geom.attributes.position.array;

    for (var i = 0; i < positions.length; i += 3) {
      var x = positions[i];
      var y = positions[i + 1];
      var z = positions[i + 2];
      var dist = Math.sqrt(x * x + z * z);
      var heightRatio = Math.max(0, (y + height / 2) / height);

      if (dist > 0.001) {
        var nx = x / dist;
        var nz = z / dist;
        var radialShift = noise2D(x * 1.8, z * 1.8) * noiseStrength * heightRatio;
        positions[i] += nx * radialShift;
        positions[i + 2] += nz * radialShift;
      }
      positions[i + 1] += noise2D(x * 2.2, z * 2.2) * noiseStrength * 0.4 * heightRatio;
    }

    geom.computeVertexNormals();
    return geom;
  }

  function createMountains() {
    var group = new THREE.Group();

    var defs = [
      // 主峰群（前景，深色）
      { x: 0, z: -0.8, r: 1.6, h: 5.5, color: '#1e3a24', seg: 36, noise: 0.45 },
      { x: 2.0, z: -0.3, r: 1.2, h: 4.2, color: '#253d2a', seg: 30, noise: 0.40 },
      { x: -1.8, z: -0.2, r: 1.35, h: 4.6, color: '#223a27', seg: 32, noise: 0.42 },
      { x: 1.0, z: 1.2, r: 0.95, h: 3.4, color: '#2e452e', seg: 26, noise: 0.35 },
      { x: -1.0, z: 1.0, r: 1.05, h: 3.7, color: '#2a402a', seg: 28, noise: 0.38 },

      // 侧峰（中景，稍浅）
      { x: 3.2, z: 1.8, r: 0.75, h: 2.5, color: '#3d523d', seg: 22, noise: 0.30 },
      { x: -3.0, z: 1.5, r: 0.8, h: 2.8, color: '#384d38', seg: 24, noise: 0.32 },
      { x: 2.6, z: -2.5, r: 0.7, h: 2.0, color: '#4a5d4a', seg: 20, noise: 0.25 },
      { x: -2.4, z: -2.2, r: 0.72, h: 2.3, color: '#455a45', seg: 22, noise: 0.28 },

      // 远景山峰（更浅更小）
      { x: 0.5, z: 3.5, r: 1.8, h: 2.8, color: '#5a6e5a', seg: 30, noise: 0.20 },
      { x: -2.2, z: 3.8, r: 1.4, h: 2.2, color: '#607460', seg: 26, noise: 0.18 },
      { x: 2.8, z: 4.0, r: 1.3, h: 2.0, color: '#667a66', seg: 24, noise: 0.16 },
      { x: -0.8, z: 5.0, r: 2.0, h: 2.4, color: '#6e826e', seg: 32, noise: 0.14 }
    ];

    defs.forEach(function(def) {
      var geom = createMountainGeometry(def.r, def.h, def.seg, 10, def.noise);
      var mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(def.color),
        roughness: 0.75,
        metalness: 0.02,
        flatShading: true
      });
      var mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(def.x, def.h / 2 - 1.8, def.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    return group;
  }

  /* ========== 云雾粒子 ========== */
  function createClouds() {
    var group = new THREE.Group();
    var cloudCount = 45;

    for (var i = 0; i < cloudCount; i++) {
      var cluster = new THREE.Group();
      var puffCount = 4 + Math.floor(Math.random() * 9);

      for (var j = 0; j < puffCount; j++) {
        var radius = 0.15 + Math.random() * 0.55;
        var geom = new THREE.SphereGeometry(radius, 6, 5);
        var mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color().setHSL(0.12, 0.05, 0.85 + Math.random() * 0.15),
          roughness: 1,
          metalness: 0,
          transparent: true,
          opacity: 0.55 + Math.random() * 0.35,
          depthWrite: false
        });
        var puff = new THREE.Mesh(geom, mat);
        puff.position.set(
          (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.5) * 0.7,
          (Math.random() - 0.5) * 1.6
        );
        puff.scale.set(
          0.5 + Math.random() * 0.8,
          0.25 + Math.random() * 0.35,
          0.5 + Math.random() * 0.8
        );
        cluster.add(puff);
      }

      var angle = Math.random() * Math.PI * 2;
      var dist = 2.2 + Math.random() * 6.5;
      cluster.position.set(
        Math.cos(angle) * dist,
        0.8 + Math.random() * 3.8,
        Math.sin(angle) * dist
      );
      cluster.userData = {
        baseY: cluster.position.y,
        baseX: cluster.position.x,
        baseZ: cluster.position.z,
        speed: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2
      };

      group.add(cluster);
    }

    return group;
  }

  /* ========== 水面/地面 ========== */
  function createGround() {
    var group = new THREE.Group();

    // 主地面
    var groundGeom = new THREE.PlaneGeometry(22, 22);
    groundGeom.rotateX(-Math.PI / 2);
    var groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2ddd0'),
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      opacity: 0.4,
      depthWrite: false
    });
    var groundPlane = new THREE.Mesh(groundGeom, groundMat);
    groundPlane.position.y = -2.4;
    groundPlane.renderOrder = 1;
    group.add(groundPlane);

    // 水面反光层
    var waterGeom = new THREE.PlaneGeometry(14, 14);
    waterGeom.rotateX(-Math.PI / 2);
    var waterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d5cfc0'),
      roughness: 0.5,
      metalness: 0.2,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
    var waterPlane = new THREE.Mesh(waterGeom, waterMat);
    waterPlane.position.y = -2.35;
    waterPlane.renderOrder = 0;
    group.add(waterPlane);

    // 前景小丘
    for (var i = 0; i < 15; i++) {
      var r = 0.25 + Math.random() * 0.7;
      var h = 0.15 + Math.random() * 0.5;
      var hillGeom = new THREE.SphereGeometry(r, 8, 6, 0, Math.PI * 2, 0, Math.PI / 3);
      var hillMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.3, 0.3, 0.25 + Math.random() * 0.15),
        roughness: 0.9,
        metalness: 0,
        flatShading: true
      });
      var hill = new THREE.Mesh(hillGeom, hillMat);
      hill.position.set(
        (Math.random() - 0.5) * 9,
        -2.45,
        (Math.random() - 0.5) * 9
      );
      hill.scale.set(1, h / r, 1);
      group.add(hill);
    }

    return group;
  }

  /* ========== 场景初始化 ========== */
  function initScene(hero) {
    cleanup();

    var width = hero.clientWidth;
    var height = hero.clientHeight;

    // 场景
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#ece8dc', 0.0003);

    // 相机
    camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.5, 60);
    camera.position.set(7, 4.5, 9);
    camera.lookAt(0, 1.2, 0);

    // 渲染器
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    // 兼容旧版 Three.js (0.150 使用 outputEncoding)
    if (renderer.outputEncoding !== undefined) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    } else if (renderer.outputColorSpace !== undefined) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    var canvas = renderer.domElement;
    canvas.classList.add('hero-3d-canvas');
    hero.insertBefore(canvas, hero.firstChild);

    // 文字遮罩层
    if (!hero.querySelector('.hero-text-overlay')) {
      var overlay = document.createElement('div');
      overlay.classList.add('hero-text-overlay');
      hero.insertBefore(overlay, hero.firstChild);
    }

    // 光照
    scene.add(new THREE.AmbientLight('#ece4d8', 1.8));
    scene.add(new THREE.HemisphereLight('#faf8f5', '#3a4d3a', 0.9));

    var sun = new THREE.DirectionalLight('#ffeedd', 5.5);
    sun.position.set(12, 10, 3);
    scene.add(sun);

    var fill = new THREE.DirectionalLight('#ddeeff', 0.8);
    fill.position.set(-5, 2, -4);
    scene.add(fill);

    // 创建场景元素
    mountainsGroup = createMountains();
    scene.add(mountainsGroup);

    cloudsGroup = createClouds();
    scene.add(cloudsGroup);

    scene.add(createGround());

    // 开始动画
    animate();
  }

  /* ========== 动画循环（含页面可见性检查） ========== */
  function animate() {
    animFrameId = requestAnimationFrame(animate);

    // 页面不可见时跳过渲染，节省 GPU/CPU
    if (!_isPageVisible || !renderer || !scene || !camera) return;

    var time = performance.now() * 0.001;

    // 相机缓慢环绕
    var orbitRadius = 11;
    var orbitSpeed = 0.12;
    var angle = time * orbitSpeed;
    camera.position.x = Math.sin(angle) * orbitRadius;
    camera.position.z = Math.cos(angle) * orbitRadius;
    camera.position.y = 3.8 + Math.sin(time * 0.08) * 0.6;
    camera.lookAt(0, 1.3, 0);

    // 云雾飘动
    if (cloudsGroup) {
      cloudsGroup.children.forEach(function(cluster) {
        var ud = cluster.userData;
        cluster.position.y = ud.baseY + Math.sin(time * ud.speed + ud.phase) * 0.4;
        cluster.position.x = ud.baseX + Math.cos(time * ud.speed * 0.7 + ud.phase) * 0.3;
      });
    }

    renderer.render(scene, camera);
  }

  /* ========== 清理 ========== */
  function cleanup() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (renderer) {
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      renderer = null;
    }
    if (scene) {
      scene.traverse(function(obj) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(function(m) { m.dispose(); });
          } else {
            obj.material.dispose();
          }
        }
      });
      scene = null;
    }
    mountainsGroup = null;
    cloudsGroup = null;
    camera = null;
  }

  /* ========== 窗口大小响应 ========== */
  function onResize() {
    var hero = document.querySelector('.hero');
    if (!hero || !renderer || !camera) return;
    var w = hero.clientWidth;
    var h = hero.clientHeight;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  /* ========== 观察 Hero 元素出现（按需加载 Three.js） ========== */

  function checkAndInit() {
    var hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.hero-3d-canvas')) return;

    // 页面隐藏时不初始化，标记待处理
    if (document.hidden) {
      _pendingInit = true;
      return;
    }

    // 使用全局共享 Three.js 加载器
    if (window.Gulun && window.Gulun.loadThreeJS) {
      window.Gulun.loadThreeJS(function() {
        if (typeof THREE !== 'undefined' && hero && hero.parentNode) {
          initScene(hero);
        }
      });
    }
  }

  function startWatching() {
    var appEl = document.getElementById('app') || document.body;
    observer = new MutationObserver(function() {
      checkAndInit();
    });
    observer.observe(appEl, { childList: true, subtree: true });
    // 延迟 100ms 检查，等初始 DOM 渲染完成
    setTimeout(checkAndInit, 100);
  }

  // 启动
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startWatching);
  } else {
    startWatching();
  }

  // 全局 resize 监听
  window.addEventListener('resize', onResize);

})();
