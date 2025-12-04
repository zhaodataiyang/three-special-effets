#!/usr/bin/env node
import * as THREE from 'three';
//保留原始材质

export const MaterialManager = {
    materialMap: new Map(), // 使用Map存储对象和材质的映射

    // 保存对象的原始材质
    saveOriginalMaterial(object) {
        if (object && object.material) {
            this.materialMap.set(object, object.material);
            console.log(`保存了对象的原始材质:`, object);
            return true;
        }
        console.warn('对象或材质不存在，保存失败');
        return false;
    },

    // 恢复对象的原始材质
    restoreOriginalMaterial(object) {
        if (this.materialMap.has(object)) {
            const originalMaterial = this.materialMap.get(object);
            object.material = originalMaterial;
            this.materialMap.delete(object); // 恢复后删除记录
            console.log(`恢复了对象的原始材质:`, object);
            return true;
        }
        console.warn('未找到该对象的保存材质');
        return false;
    },

    // 获取对象的原始材质（不恢复，只获取）
    getOriginalMaterial(object) {
        return this.materialMap.get(object);
    },

    // 检查是否保存了对象的材质
    hasMaterial(object) {
        return this.materialMap.has(object);
    },

    // 清空所有保存的材质
    clearAll() {
        this.materialMap.clear();
        console.log('已清空所有保存的材质');
    },

    // 获取保存的对象数量
    getSavedCount() {
        return this.materialMap.size;
    },

    // 打印所有保存的对象
    printSavedObjects() {
        console.log(`当前保存了 ${this.materialMap.size} 个对象的材质:`);
        this.materialMap.forEach((material, object) => {
            console.log('- 对象:', object, '材质:', material);
        });
    }
};

// 保存多个对象的原始材质
export function saveOriginalMaterials(objects) {
    if (Array.isArray(objects)) {
        // 如果是数组，保存每个对象
        objects.forEach(obj => {
            MaterialManager.saveOriginalMaterial(obj);
        });
        console.log(`批量保存了 ${objects.length} 个对象的材质`);
    } else {
        // 如果是单个对象
        MaterialManager.saveOriginalMaterial(objects);
    }
}

// 恢复多个对象的原始材质
export function restoreOriginalMaterials(objects) {
    if (Array.isArray(objects)) {
        objects.forEach(obj => {
            MaterialManager.restoreOriginalMaterial(obj);
        });
        console.log(`批量恢复了 ${objects.length} 个对象的材质`);
    } else {
        MaterialManager.restoreOriginalMaterial(objects);
    }
}
// 统一材质管理器
export const color_material = {
  // 基础颜色材质
  green_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x00ff00,
      emissive: 0x00ff00,
    });
  },
  
  red_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
    });
  },
  
  blue_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x0000ff,
      emissive: 0x0000ff,
    });
  },
  
  yellow_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
    });
  },
  
  white_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
    });
  },
  
  black_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x000000,
      emissive: 0x000000,
    });
  },
  
  gray_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x808080,
      emissive: 0x808080,
    });
  },
  
  orange_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffa500,
      emissive: 0xffa500,
    });
  },
  
  purple_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x800080,
      emissive: 0x800080,
    });
  },
  
  pink_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffc0cb,
      emissive: 0xffc0cb,
    });
  },
  
  brown_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xa52a2a,
      emissive: 0xa52a2a,
    });
  },
  
  cyan_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
    });
  },
  
  silver_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xc0c0c0,
      emissive: 0xc0c0c0,
    });
  },
  
  gold_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffd700,
      emissive: 0xffd700,
    });
  },
  
  // 特殊效果材质
  transparent_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      transparent: true,
      opacity: 0.5,
    });
  },
  
  emissive_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0xffff00,
      emissiveIntensity: 1,
    });
  },
  
  wireframe_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      wireframe: true,
    });
  },
  
  reflective_material(objects) {
    const cubeTextureLoader = new THREE.CubeTextureLoader();
    const envMap = cubeTextureLoader.load([
      'posx.jpg',
      'negx.jpg',
      'posy.jpg',
      'negy.jpg',
      'posz.jpg',
      'negz.jpg',
    ]);
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      envMap: envMap,
      reflectivity: 1,
    });
  },
  
  emissive_wireframe_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0x00ff00,
      emissiveIntensity: 1,
      wireframe: true,
    });
  },
  
  semi_transparent_material(objects) {
    objects.material = new THREE.MeshPhongMaterial({
      color: 0x0000ff,
      emissive: 0x0000ff,
      transparent: true,
      opacity: 0.5,
    });
  },
  
  // 物理材质
  metallic_material(objects) {
    objects.material = new THREE.MeshStandardMaterial({
      color: 0xaaaaaa,
      metalness: 1,
      roughness: 0.2,
    });
  },
  
  plastic_material(objects) {
    objects.material = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      metalness: 0.3,
      roughness: 0.7,
    });
  },
  
  wood_material(objects) {
    const textureLoader = new THREE.TextureLoader();
    const woodTexture = textureLoader.load('wood.jpg');
    objects.material = new THREE.MeshStandardMaterial({
      map: woodTexture,
      metalness: 0.2,
      roughness: 0.8,
    });
  },
  
  glass_material(objects) {
    objects.material = new THREE.MeshPhysicalMaterial({
      color: 0x88ccee,
      metalness: 0,
      roughness: 0,
      transmission: 1,
      thickness: 0.5,
    });
  },
  
  rubber_material(objects) {
    objects.material = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0,
      roughness: 1,
    });
  },
  
  leather_material(objects) {
    const textureLoader = new THREE.TextureLoader();
    const leatherTexture = textureLoader.load('leather.jpg');
    objects.material = new THREE.MeshStandardMaterial({
      map: leatherTexture,
      metalness: 0.1,
      roughness: 0.9,
    });
  },
  
  marble_material(objects) {
    const textureLoader = new THREE.TextureLoader();
    const marbleTexture = textureLoader.load('marble.jpg');
    objects.material = new THREE.MeshStandardMaterial({
      map: marbleTexture,
      metalness: 0.3,
      roughness: 0.7,
    });
  },

  // ============ 新增材质 ============

  /**
   * 自定义颜色材质 - 支持任意颜色和发光强度
   * @param {THREE.Mesh} objects - 目标对象
   * @param {number|string} color - 颜色值 (0xff0000 或 '#ff0000')
   * @param {Object} options - 可选配置
   */
  custom_material(objects, color, options = {}) {
    const {
      emissive = true,
      emissiveIntensity = 0.5,
      opacity = 1.0,
      transparent = false,
      wireframe = false,
      metalness = 0,
      roughness = 0.5,
      useStandard = false
    } = options;

    if (useStandard) {
      objects.material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: emissive ? color : 0x000000,
        emissiveIntensity: emissiveIntensity,
        transparent: transparent,
        opacity: opacity,
        wireframe: wireframe,
        metalness: metalness,
        roughness: roughness
      });
    } else {
      objects.material = new THREE.MeshPhongMaterial({
        color: color,
        emissive: emissive ? color : 0x000000,
        emissiveIntensity: emissiveIntensity,
        transparent: transparent,
        opacity: opacity,
        wireframe: wireframe
      });
    }
  },

  /**
   * X光透视材质 - 模拟X光效果
   */
  xray_material(objects, options = {}) {
    const { color = 0x00ffff, intensity = 1.0 } = options;
    
    objects.material = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(color) },
        intensity: { value: intensity }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
          float a = pow(abs(dot(vNormal, vPositionNormal)), 1.5);
          gl_FragColor = vec4(glowColor, (1.0 - a) * intensity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
  },

  /**
   * 全息材质 - 科幻全息投影效果
   */
  hologram_material(objects, options = {}) {
    const { 
      color = 0x00ffff, 
      scanlineSpeed = 2.0,
      scanlineCount = 50.0,
      flickerSpeed = 10.0,
      opacity = 0.7
    } = options;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(color) },
        scanlineCount: { value: scanlineCount },
        scanlineSpeed: { value: scanlineSpeed },
        flickerSpeed: { value: flickerSpeed },
        opacity: { value: opacity }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color;
        uniform float scanlineCount;
        uniform float scanlineSpeed;
        uniform float flickerSpeed;
        uniform float opacity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          // 扫描线效果
          float scanline = sin((vPosition.y + time * scanlineSpeed) * scanlineCount) * 0.5 + 0.5;
          scanline = pow(scanline, 0.8);
          
          // 边缘发光
          vec3 viewDir = normalize(cameraPosition - vPosition);
          float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), 2.0);
          
          // 闪烁效果
          float flicker = sin(time * flickerSpeed) * 0.1 + 0.9;
          
          // 组合效果
          float alpha = (scanline * 0.3 + fresnel * 0.7) * flicker * opacity;
          vec3 finalColor = color * (1.0 + fresnel * 0.5);
          
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    objects.material = material;
    
    // 返回更新函数用于动画
    return {
      update: (deltaTime) => {
        material.uniforms.time.value += deltaTime;
      },
      material: material
    };
  },

  /**
   * 渐变材质 - 从一个颜色渐变到另一个颜色
   */
  gradient_material(objects, options = {}) {
    const {
      colorTop = 0xff0000,
      colorBottom = 0x0000ff,
      direction = 'vertical' // 'vertical', 'horizontal', 'radial'
    } = options;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        colorTop: { value: new THREE.Color(colorTop) },
        colorBottom: { value: new THREE.Color(colorBottom) },
        direction: { value: direction === 'vertical' ? 0 : direction === 'horizontal' ? 1 : 2 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 colorTop;
        uniform vec3 colorBottom;
        uniform int direction;
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          float mixFactor;
          if (direction == 0) {
            mixFactor = vUv.y;
          } else if (direction == 1) {
            mixFactor = vUv.x;
          } else {
            mixFactor = length(vUv - vec2(0.5)) * 2.0;
          }
          vec3 color = mix(colorBottom, colorTop, mixFactor);
          gl_FragColor = vec4(color, 1.0);
        }
      `
    });

    objects.material = material;
    return material;
  },

  /**
   * 菲涅尔边缘发光材质
   */
  fresnel_material(objects, options = {}) {
    const {
      baseColor = 0x000000,
      fresnelColor = 0x00ffff,
      fresnelPower = 2.0,
      opacity = 1.0
    } = options;

    objects.material = new THREE.ShaderMaterial({
      uniforms: {
        baseColor: { value: new THREE.Color(baseColor) },
        fresnelColor: { value: new THREE.Color(fresnelColor) },
        fresnelPower: { value: fresnelPower },
        opacity: { value: opacity }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 baseColor;
        uniform vec3 fresnelColor;
        uniform float fresnelPower;
        uniform float opacity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), fresnelPower);
          vec3 color = mix(baseColor, fresnelColor, fresnel);
          gl_FragColor = vec4(color, opacity);
        }
      `,
      transparent: true
    });
  },

  /**
   * 溶解材质 - 模型溶解消失效果
   * @param {Object} options.autoPlay - 是否自动播放溶解动画，默认 true
   * @param {Object} options.duration - 溶解动画持续时间（秒），默认 2.0
   * @param {Object} options.reverse - 是否反向（从消失到出现），默认 false
   */
  dissolve_material(objects, options = {}) {
    const {
      color = 0xffffff,
      edgeColor = 0xff5500,
      noiseScale = 3.0,
      edgeWidth = 0.15,
      autoPlay = true,
      duration = 2.0,
      reverse = false
    } = options;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        progress: { value: reverse ? 1.0 : 0.0 },
        color: { value: new THREE.Color(color) },
        edgeColor: { value: new THREE.Color(edgeColor) },
        noiseScale: { value: noiseScale },
        edgeWidth: { value: edgeWidth }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float progress;
        uniform vec3 color;
        uniform vec3 edgeColor;
        uniform float noiseScale;
        uniform float edgeWidth;
        varying vec2 vUv;
        varying vec3 vPosition;
        
        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        
        float noise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        
        void main() {
          float n = noise(vPosition * noiseScale);
          if (n < progress) discard;
          float edge = smoothstep(progress, progress + edgeWidth, n);
          vec3 finalColor = mix(edgeColor, color, edge);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });

    // 应用材质
    if (objects.isMesh) {
      objects.material = material;
    } else if (objects.traverse) {
      objects.traverse((child) => {
        if (child.isMesh) {
          child.material = material;
        }
      });
    }
    
    // 动画控制
    let animationId = null;
    let isPlaying = false;
    let startTime = 0;
    let currentDirection = reverse ? -1 : 1;
    
    function animate() {
      if (!isPlaying) return;
      
      const elapsed = (Date.now() - startTime) / 1000;
      let progress;
      
      if (currentDirection > 0) {
        progress = Math.min(elapsed / duration, 1.0);
      } else {
        progress = Math.max(1.0 - elapsed / duration, 0.0);
      }
      
      material.uniforms.progress.value = progress;
      
      if ((currentDirection > 0 && progress >= 1.0) || (currentDirection < 0 && progress <= 0.0)) {
        isPlaying = false;
        return;
      }
      
      animationId = requestAnimationFrame(animate);
    }
    
    if (autoPlay) {
      isPlaying = true;
      startTime = Date.now();
      animate();
    }
    
    return {
      setProgress: (value) => {
        isPlaying = false;
        if (animationId) cancelAnimationFrame(animationId);
        material.uniforms.progress.value = Math.max(0, Math.min(1, value));
      },
      getProgress: () => material.uniforms.progress.value,
      dissolve: () => {
        currentDirection = 1;
        isPlaying = true;
        startTime = Date.now() - material.uniforms.progress.value * duration * 1000;
        animate();
      },
      appear: () => {
        currentDirection = -1;
        isPlaying = true;
        startTime = Date.now() - (1 - material.uniforms.progress.value) * duration * 1000;
        animate();
      },
      stop: () => {
        isPlaying = false;
        if (animationId) cancelAnimationFrame(animationId);
      },
      reset: () => {
        isPlaying = false;
        if (animationId) cancelAnimationFrame(animationId);
        material.uniforms.progress.value = reverse ? 1.0 : 0.0;
      },
      material: material
    };
  }
};

// 
// 调用绿色材质：
// color_material.green_material(mesh);
// 
// 调用金属材质：
// color_material.metallic_material(mesh);
// 
// 调用透明材质：
// color_material.transparent_material(mesh);