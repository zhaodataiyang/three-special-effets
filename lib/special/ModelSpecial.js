#!/usr/bin/env node
//传入的模型材质反复渐变特效
import * as THREE from 'three';
export function applyPulsingEffect(object, color1, color2, speed, options = {}) {
    if (!object || !object.material) {
        console.warn('对象或材质不存在，无法应用渐变特效');
        return null;
    }

    const {
        cloneMaterial = true, // 是否克隆材质（避免影响其他共享材质的对象）
        restoreOnStop = true  // 停止时是否恢复原始状态
    } = options;

    // 保存原始状态
    const originalMaterial = object.material;
    let currentMaterial;

    if (cloneMaterial) {
        // 克隆材质以避免影响其他对象
        currentMaterial = originalMaterial.clone();
        object.material = currentMaterial;
    } else {
        currentMaterial = originalMaterial;
    }

    const originalColor = currentMaterial.color.clone();
    const originalEmissive = currentMaterial.emissive ? currentMaterial.emissive.clone() : null;
    const originalEmissiveIntensity = currentMaterial.emissiveIntensity || 0;

    let elapsedTime = 0;
    let animationId = null;
    const clock = new THREE.Clock();
    const startColor = new THREE.Color(color1);
    const endColor = new THREE.Color(color2);

    function animate() {
        animationId = requestAnimationFrame(animate);

        const deltaTime = clock.getDelta();
        elapsedTime += deltaTime * speed;

        const t = (Math.sin(elapsedTime) + 1) / 2;
        currentMaterial.color.copy(startColor).lerp(endColor, t);

        if (currentMaterial.isMeshStandardMaterial && currentMaterial.emissive) {
            currentMaterial.emissive.copy(startColor).lerp(endColor, t);
            currentMaterial.emissiveIntensity = 0.3;
        }

        currentMaterial.needsUpdate = true;
    }

    function stop() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        if (restoreOnStop) {
            if (cloneMaterial) {
                // 恢复原始材质
                object.material = originalMaterial;
            } else {
                // 恢复原始颜色
                currentMaterial.color.copy(originalColor);

                if (currentMaterial.isMeshStandardMaterial && currentMaterial.emissive && originalEmissive) {
                    currentMaterial.emissive.copy(originalEmissive);
                    currentMaterial.emissiveIntensity = originalEmissiveIntensity;
                }

                currentMaterial.needsUpdate = true;
            }
        }

        console.log('脉冲效果已停止' + (restoreOnStop ? '，恢复到原始状态' : ''));
    }

    function pause() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    function resume() {
        if (!animationId) {
            clock.getDelta(); // 重置时钟
            animate();
        }
    }

    // 开始动画
    animate();

    return {
        stop,
        pause,
        resume,
        isRunning: () => animationId !== null,
        getOriginalMaterial: () => originalMaterial
    };
}
/*
// 基本使用
const effect1 = applyPulsingEffect(object1, '#ff0000', '#0000ff', 1.0);

// 使用选项
const effect2 = applyPulsingEffect(object2, '#00ff00', '#ffff00', 2.0, {
    cloneMaterial: true,    // 克隆材质（推荐）
    restoreOnStop: true     // 停止时恢复原始状态
});

// 在需要的时候停止
effect1.stop(); // 恢复到原始样子
effect2.stop(); // 恢复到原始样子
*/

// 粒子流动特效
export function createParticleTransferEffect(startObject, endObject, options = {}) {
    if (!startObject || !endObject) {
        console.warn('起始对象或结束对象不存在');
        return null;
    }

    // 默认配置
    const config = {
        particleCount: 50,
        particleSize: 0.5,
        color: 0xff0000,
        speed: 10,
        curveHeight: 3.0,
        trailLength: 0.3, // 新增：粒子拖尾效果
        sizeVariation: 0.5, // 新增：大小变化范围
        colorVariation: 0.2, // 新增：颜色变化范围
        fadeInOut: true, // 新增：淡入淡出效果
        ...options
    };

    console.log('创建粒子特效，配置:', config);

    // 获取世界坐标
    const startWorldPos = new THREE.Vector3();
    const endWorldPos = new THREE.Vector3();
    startObject.getWorldPosition(startWorldPos);
    endObject.getWorldPosition(endWorldPos);

    console.log('起始位置:', startWorldPos);
    console.log('结束位置:', endWorldPos);

    // 计算距离和方向
    const distance = startWorldPos.distanceTo(endWorldPos);
    const direction = new THREE.Vector3().subVectors(endWorldPos, startWorldPos).normalize();

    // 创建粒子几何体
    const geometry = new THREE.BufferGeometry();

    // 初始化位置、颜色、大小、透明度数据
    const positions = new Float32Array(config.particleCount * 3);
    const colors = new Float32Array(config.particleCount * 3);
    const sizes = new Float32Array(config.particleCount);
    const alphas = new Float32Array(config.particleCount); // 新增：透明度属性

    // 粒子状态数据
    const particleData = [];

    // 预计算颜色变化
    const baseColor = new THREE.Color(config.color);

    for (let i = 0; i < config.particleCount; i++) {
        // 初始位置设为起始点
        positions[i * 3] = startWorldPos.x;
        positions[i * 3 + 1] = startWorldPos.y;
        positions[i * 3 + 2] = startWorldPos.z;

        // 颜色 - 添加随机变化
        const colorVariation = (Math.random() - 0.5) * config.colorVariation;
        const color = baseColor.clone();
        if (config.colorVariation > 0) {
            color.r = Math.max(0, Math.min(1, color.r + colorVariation));
            color.g = Math.max(0, Math.min(1, color.g + colorVariation));
            color.b = Math.max(0, Math.min(1, color.b + colorVariation));
        }

        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        // 大小 - 添加随机变化
        const baseSize = config.particleSize * (1 + (Math.random() - 0.5) * config.sizeVariation);
        sizes[i] = baseSize;

        // 透明度
        alphas[i] = 0;

        // 粒子状态
        particleData.push({
            progress: Math.random() * config.trailLength, // 使用trailLength控制初始分布
            speed: config.speed * (Math.random() * 0.4 + 0.8),
            size: baseSize,
            delay: Math.random() * 1,
            color: color
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1)); // 新增透明度属性

    // 创建优化的粒子纹理
    const createParticleTexture = () => {
        const canvas = document.createElement('canvas');
        const size = 32; // 减小纹理尺寸以提高性能
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');

        // 清除画布
        context.clearRect(0, 0, size, size);

        // 绘制圆形粒子 - 优化渐变
        const center = size / 2;
        const gradient = context.createRadialGradient(center, center, 0, center, center, center);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.7, `rgba(255, 100, 100, 0.4)`);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        context.fillStyle = gradient;
        context.fillRect(0, 0, size, size);

        return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createParticleTexture();

    // 创建优化的粒子材质
    const material = new THREE.ShaderMaterial({
        uniforms: {
            pointTexture: { value: particleTexture },
            globalAlpha: { value: 1.0 }
        },
        vertexShader: `
            attribute float size;
            attribute float alpha;
            varying float vAlpha;
            
            void main() {
                vAlpha = alpha;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = size * (300.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform sampler2D pointTexture;
            varying float vAlpha;
            
            void main() {
                vec4 texColor = texture2D(pointTexture, gl_PointCoord);
                gl_FragColor = vec4(texColor.rgb, texColor.a * vAlpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true
    });

    // 创建粒子系统
    const particleSystem = new THREE.Points(geometry, material);
    particleSystem.name = 'particleTransferEffect';
    particleSystem.userData.particleData = particleData;
    particleSystem.userData.startPos = startWorldPos.clone();
    particleSystem.userData.endPos = endWorldPos.clone();
    particleSystem.userData.config = config;

    // 场景处理函数
    const getScene = () => {
        if (options.scene) return options.scene;
        if (window.scene) return window.scene;

        // 尝试从对象获取场景
        let obj = startObject;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (scene && scene.add) {
        scene.add(particleSystem);
        console.log('粒子系统已添加到场景');
    } else {
        console.error('无法找到场景，粒子系统未添加');
        return null;
    }

    let isRunning = true;
    const clock = new THREE.Clock();

    // 优化的更新函数
    function update() {
        if (!isRunning) return;

        const deltaTime = Math.min(clock.getDelta(), 0.1);
        const positions = geometry.attributes.position.array;
        const sizesAttr = geometry.attributes.size;
        const alphasAttr = geometry.attributes.alpha;

        const startPos = particleSystem.userData.startPos;
        const endPos = particleSystem.userData.endPos;

        let activeParticles = 0;

        for (let i = 0; i < config.particleCount; i++) {
            const data = particleData[i];

            // 处理延迟
            if (data.delay > 0) {
                data.delay -= deltaTime;
                alphasAttr.array[i] = 0;
                continue;
            }

            // 更新进度
            data.progress += deltaTime * data.speed / distance;

            if (data.progress > 1.0) {
                // 重置粒子
                data.progress = 0;
                data.delay = Math.random() * 0.5;

                positions[i * 3] = startPos.x;
                positions[i * 3 + 1] = startPos.y;
                positions[i * 3 + 2] = startPos.z;

                sizesAttr.array[i] = 0;
                alphasAttr.array[i] = 0;
                continue;
            }

            activeParticles++;

            // 计算贝塞尔曲线位置
            const t = data.progress;

            // 控制点高度 - 基于距离动态调整
            const midPoint = new THREE.Vector3().lerpVectors(startPos, endPos, 0.5);
            const dynamicCurveHeight = config.curveHeight * (distance / 10); // 基于距离调整曲线高度
            midPoint.y += dynamicCurveHeight;

            // 二次贝塞尔曲线
            const point = new THREE.Vector3();
            point.addScaledVector(startPos, Math.pow(1 - t, 2));
            point.addScaledVector(midPoint, 2 * (1 - t) * t);
            point.addScaledVector(endPos, t * t);

            // 更新粒子位置
            positions[i * 3] = point.x;
            positions[i * 3 + 1] = point.y;
            positions[i * 3 + 2] = point.z;

            // 更新粒子大小（中间大，两头小）
            const sizeScale = 1.0 - Math.pow(Math.abs(t - 0.5) * 2, 2);
            sizesAttr.array[i] = data.size * sizeScale;

            // 更新透明度（淡入淡出效果）
            if (config.fadeInOut) {
                let alpha = 1.0;
                if (t < 0.2) alpha = t / 0.2; // 淡入
                else if (t > 0.8) alpha = (1 - t) / 0.2; // 淡出
                alphasAttr.array[i] = alpha;
            } else {
                alphasAttr.array[i] = 1.0;
            }
        }

        // 批量更新属性
        geometry.attributes.position.needsUpdate = true;
        sizesAttr.needsUpdate = true;
        alphasAttr.needsUpdate = true;

        // 如果没有活动粒子且需要自动停止，可以添加停止逻辑
        // if (activeParticles === 0 && config.autoStop) {
        //     stop();
        //     return;
        // }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    // 增强的停止函数
    function stop(immediate = false) {
        isRunning = false;

        if (immediate) {
            // 立即移除
            if (scene && particleSystem.parent) {
                scene.remove(particleSystem);
            }
            dispose();
        } else {
            // 淡出效果
            const fadeOut = () => {
                material.uniforms.globalAlpha.value -= 0.05;
                if (material.uniforms.globalAlpha.value <= 0) {
                    if (scene && particleSystem.parent) {
                        scene.remove(particleSystem);
                    }
                    dispose();
                    return;
                }
                requestAnimationFrame(fadeOut);
            };
            fadeOut();
        }

        console.log('粒子传输特效已停止');
    }

    // 资源释放函数
    function dispose() {
        geometry.dispose();
        material.dispose();
        particleTexture.dispose();
    }

    // 重置函数
    function reset() {
        const positions = geometry.attributes.position.array;
        const startPos = particleSystem.userData.startPos;

        for (let i = 0; i < config.particleCount; i++) {
            positions[i * 3] = startPos.x;
            positions[i * 3 + 1] = startPos.y;
            positions[i * 3 + 2] = startPos.z;
            particleData[i].progress = Math.random() * config.trailLength;
            particleData[i].delay = Math.random() * 1;
        }

        geometry.attributes.position.needsUpdate = true;
    }

    // 更新目标位置
    function updateTarget(newStartObject, newEndObject) {
        if (newStartObject) {
            newStartObject.getWorldPosition(particleSystem.userData.startPos);
        }
        if (newEndObject) {
            newEndObject.getWorldPosition(particleSystem.userData.endPos);
        }
    }

    // 开始更新
    update();
    console.log('粒子特效开始运行');

    return {
        stop,
        reset,
        updateTarget,
        particleSystem,
        isRunning: () => isRunning,
        setSpeed: (speed) => { config.speed = speed; },
        setColor: (color) => {
            config.color = color;
            baseColor.set(color);
            // 可以添加颜色更新逻辑
        }
    };
}
export function createBurntSmokeEffect(targetModule, options = {}) {
    if (!targetModule) {
        console.warn('目标模块不存在');
        return null;
    }

    // 默认配置
    const config = {
        smokeParticleCount: 50,
        smokeColor: 0x333333,
        smokeSize: 0.8,
        smokeRiseSpeed: 0.02,
        smokeSpread: 0.01,
        smokeLife: 3.0,
        emissionIntensity: 0.1,
        spawnInterval: 0.1,
        ...options
    };

    console.log('创建烧焦冒烟特效，目标:', targetModule.name);

    // 立即将模块设置为焦黑色
    targetModule.traverse((child) => {
        if (child.isMesh && child.material) {
            if (child.material.isMeshStandardMaterial || child.material.isMeshPhysicalMaterial) {
                // 保存原始材质属性
                if (!child.userData.originalMaterialState) {
                    child.userData.originalMaterialState = {
                        color: child.material.color ? child.material.color.clone() : new THREE.Color(0x888888),
                        emissive: child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0x000000),
                        emissiveIntensity: child.material.emissiveIntensity || 0,
                        roughness: child.material.roughness || 0.5,
                        metalness: child.material.metalness || 0
                    };
                }

                // 设置为焦黑色材质
                child.material.color.set(0x111111);
                child.material.emissive.set(0x220000);
                child.material.emissiveIntensity = config.emissionIntensity;
                child.material.roughness = 0.9;
                child.material.metalness = 0.1;

                child.material.needsUpdate = true;
            }
        }
    });

    // 创建烟雾粒子系统的内部函数
    const createSmokeParticleSystem = () => {
        const geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(config.smokeParticleCount * 3);
        const colors = new Float32Array(config.smokeParticleCount * 3);
        const sizes = new Float32Array(config.smokeParticleCount);
        const alphas = new Float32Array(config.smokeParticleCount);
        const phases = new Float32Array(config.smokeParticleCount);

        // 粒子状态数据
        const particleStates = [];

        const smokeColor = new THREE.Color(config.smokeColor);

        for (let i = 0; i < config.smokeParticleCount; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = -1000;
            positions[i * 3 + 2] = 0;

            const colorVar = Math.random() * 0.2;
            colors[i * 3] = smokeColor.r + colorVar;
            colors[i * 3 + 1] = smokeColor.g + colorVar;
            colors[i * 3 + 2] = smokeColor.b + colorVar;

            sizes[i] = config.smokeSize * (Math.random() * 0.5 + 0.75);
            alphas[i] = 0;
            phases[i] = Math.random() * Math.PI * 2;

            particleStates.push({
                active: false,
                life: 0,
                maxLife: config.smokeLife * (Math.random() * 0.5 + 0.75),
                startSize: sizes[i],
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * config.smokeSpread,
                    config.smokeRiseSpeed * (Math.random() * 0.3 + 0.85),
                    (Math.random() - 0.5) * config.smokeSpread
                ),
                startPosition: new THREE.Vector3()
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
        geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1));

        // 创建烟雾纹理
        const createSmokeTexture = () => {
            const canvas = document.createElement('canvas');
            const size = 128;
            canvas.width = size;
            canvas.height = size;
            const context = canvas.getContext('2d');

            context.clearRect(0, 0, size, size);

            const center = size / 2;
            const gradient = context.createRadialGradient(center, center, 0, center, center, center);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
            gradient.addColorStop(0.2, 'rgba(200, 200, 200, 0.8)');
            gradient.addColorStop(0.5, 'rgba(150, 150, 150, 0.4)');
            gradient.addColorStop(0.8, 'rgba(100, 100, 100, 0.2)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            context.fillStyle = gradient;
            context.fillRect(0, 0, size, size);

            return new THREE.CanvasTexture(canvas);
        };

        const texture = createSmokeTexture();

        // 烟雾粒子材质
        const material = new THREE.ShaderMaterial({
            uniforms: {
                pointTexture: { value: texture },
                time: { value: 0 },
                windStrength: { value: 0.1 }
            },
            vertexShader: `
                attribute float size;
                attribute float alpha;
                attribute float phase;
                varying float vAlpha;
                varying float vPhase;
                
                void main() {
                    vAlpha = alpha;
                    vPhase = phase;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (400.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform sampler2D pointTexture;
                uniform float time;
                uniform float windStrength;
                varying float vAlpha;
                varying float vPhase;
                
                void main() {
                    vec2 coord = gl_PointCoord;
                    float wave = sin(time * 2.0 + vPhase) * 0.1 * windStrength;
                    coord.x += wave;
                    
                    vec4 texColor = texture2D(pointTexture, coord);
                    float alpha = texColor.a * vAlpha;
                    gl_FragColor = vec4(texColor.rgb * 0.8, alpha);
                }
            `,
            transparent: true,
            blending: THREE.NormalBlending,
            depthWrite: false
        });

        const particleSystem = new THREE.Points(geometry, material);
        particleSystem.userData.particleStates = particleStates;
        particleSystem.userData.lastSpawnTime = 0;
        particleSystem.userData.activeCount = 0;

        return particleSystem;
    };

    // 创建烟雾粒子系统
    const smokeParticles = createSmokeParticleSystem();

    // 获取场景
    const getScene = () => {
        let obj = targetModule;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (scene) {
        scene.add(smokeParticles);
        console.log('烟雾粒子系统已添加到场景');
    } else {
        console.error('无法找到场景，烟雾效果无法显示');
        return null;
    }

    let isRunning = true;
    const clock = new THREE.Clock();

    // 在模块上方生成烟雾粒子的位置
    function getSmokeSpawnPosition() {
        const bbox = new THREE.Box3().setFromObject(targetModule);
        const center = bbox.getCenter(new THREE.Vector3());
        const size = bbox.getSize(new THREE.Vector3());

        return new THREE.Vector3(
            center.x + (Math.random() - 0.5) * size.x * 0.8,
            center.y + size.y * 0.5,
            center.z + (Math.random() - 0.5) * size.z * 0.8
        );
    }

    // 激活一个烟雾粒子
    function activateParticle(index) {
        const states = smokeParticles.userData.particleStates;
        const positions = smokeParticles.geometry.attributes.position.array;
        const alphas = smokeParticles.geometry.attributes.alpha.array;

        if (index < states.length && !states[index].active) {
            const spawnPos = getSmokeSpawnPosition();

            states[index].active = true;
            states[index].life = 0;
            states[index].startPosition.copy(spawnPos);

            positions[index * 3] = spawnPos.x;
            positions[index * 3 + 1] = spawnPos.y;
            positions[index * 3 + 2] = spawnPos.z;

            alphas[index] = 0;

            smokeParticles.userData.activeCount++;
        }
    }

    // 查找可用的粒子索引
    function findAvailableParticle() {
        const states = smokeParticles.userData.particleStates;
        for (let i = 0; i < states.length; i++) {
            if (!states[i].active) {
                return i;
            }
        }
        return -1;
    }

    // 更新函数
    function update() {
        if (!isRunning) return;

        const deltaTime = Math.min(clock.getDelta(), 0.1);
        const currentTime = clock.getElapsedTime();

        // 更新着色器时间
        smokeParticles.material.uniforms.time.value = currentTime;

        // 生成新粒子
        if (currentTime - smokeParticles.userData.lastSpawnTime > config.spawnInterval) {
            const availableIndex = findAvailableParticle();
            if (availableIndex !== -1) {
                activateParticle(availableIndex);
                smokeParticles.userData.lastSpawnTime = currentTime;
            }
        }

        // 更新所有粒子
        const positions = smokeParticles.geometry.attributes.position.array;
        const alphas = smokeParticles.geometry.attributes.alpha.array;
        const sizes = smokeParticles.geometry.attributes.size.array;
        const states = smokeParticles.userData.particleStates;

        for (let i = 0; i < states.length; i++) {
            const state = states[i];

            if (!state.active) continue;

            state.life += deltaTime;
            const lifeProgress = state.life / state.maxLife;

            if (lifeProgress >= 1.0) {
                // 粒子生命周期结束，重置
                state.active = false;
                positions[i * 3 + 1] = -1000;
                alphas[i] = 0;
                smokeParticles.userData.activeCount--;
                continue;
            }

            // 更新位置
            positions[i * 3] += state.velocity.x;
            positions[i * 3 + 1] += state.velocity.y;
            positions[i * 3 + 2] += state.velocity.z;

            // 更新透明度
            let alpha = 1.0;
            if (lifeProgress < 0.2) {
                alpha = lifeProgress / 0.2;
            } else if (lifeProgress > 0.6) {
                alpha = (1 - lifeProgress) / 0.4;
            }
            alphas[i] = alpha;

            // 粒子逐渐变大
            sizes[i] = state.startSize * (1 + lifeProgress * 0.8);
        }

        // 标记需要更新
        smokeParticles.geometry.attributes.position.needsUpdate = true;
        smokeParticles.geometry.attributes.alpha.needsUpdate = true;
        smokeParticles.geometry.attributes.size.needsUpdate = true;

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    // 停止函数
    function stop(restoreOriginal = false) {
        isRunning = false;

        if (restoreOriginal) {
            // 恢复原始材质
            targetModule.traverse((child) => {
                if (child.isMesh && child.material && child.userData.originalMaterialState) {
                    const original = child.userData.originalMaterialState;
                    child.material.color.copy(original.color);
                    if (child.material.emissive) {
                        child.material.emissive.copy(original.emissive);
                    }
                    child.material.emissiveIntensity = original.emissiveIntensity;
                    child.material.roughness = original.roughness;
                    child.material.metalness = original.metalness;
                    child.material.needsUpdate = true;
                }
            });
        }

            // 移除烟雾粒子
        if (smokeParticles && scene) {
            scene.remove(smokeParticles);
            smokeParticles.geometry.dispose();
            smokeParticles.material.dispose();
            if (smokeParticles.material.uniforms.pointTexture.value) {
                smokeParticles.material.uniforms.pointTexture.value.dispose();
            }
        }

        console.log('烧焦冒烟特效已停止');
    }

    // 设置烟雾强度
    function setSmokeIntensity(intensity) {
        intensity = Math.max(0, Math.min(1, intensity));
        config.spawnInterval = Math.max(0.05, 0.3 - intensity * 0.25);
    }

    // 开始更新
    update();
    console.log('烧焦冒烟特效开始运行');

    return {
        stop,
        setSmokeIntensity,
        isRunning: () => isRunning,
        getActiveParticleCount: () => smokeParticles.userData.activeCount || 0
    };
}
//光圈特效
export function createSurroundingAuraEffect(targetModule, options = {}) {
    if (!targetModule || !targetModule.isObject3D) {
        console.warn('目标模块不存在或不是有效的Object3D');
        return null;
    }

    // 默认配置
    const config = {
        layerCount: 4,           // 光圈层数
        baseColor: 0x00ff00,     // 基础颜色
        colorVariation: 0.3,     // 颜色变化范围
        innerRadius: 0.8,        // 内圈半径（相对于模块大小）
        outerRadius: 2.0,        // 外圈半径
        pulseSpeed: 1.0,         // 脉冲速度
        opacity: 0.7,            // 透明度
        height: 0.1,             // 光圈高度（圆柱体高度）
        waveEffect: true,        // 波动效果
        waveSpeed: 1.5,          // 波动速度
        growFromCenter: true,    // 从中心向外生长
        followModule: true,      // 跟随模块移动
        ...options
    };

    console.log(`创建包围模型的光圈特效，${config.layerCount}层光圈`);

    // 获取模块的包围盒
    const boundingBox = new THREE.Box3().setFromObject(targetModule);
    const size = new THREE.Vector3();
    boundingBox.getSize(size);
    const center = new THREE.Vector3();
    boundingBox.getCenter(center);

    // 计算基础半径（使用模块在XZ平面的最大维度）
    const baseRadius = Math.max(size.x, size.z) * 0.5;
    const innerRadius = baseRadius * config.innerRadius;
    const outerRadius = baseRadius * config.outerRadius;

    // 创建光圈容器
    const auraContainer = new THREE.Group();
    auraContainer.name = 'surroundingAuraEffect';
    auraContainer.position.copy(center);

    // 存储所有光圈对象
    const auraLayers = [];
    const baseColor = new THREE.Color(config.baseColor);

    // 创建多层光圈
    for (let i = 0; i < config.layerCount; i++) {
        const layer = createAuraLayer(i, baseColor, innerRadius, outerRadius);
        if (layer) {
            auraContainer.add(layer);
            auraLayers.push(layer);
        }
    }

    // 创建单个光圈层的函数 - 使用圆柱体包围模型
    function createAuraLayer(layerIndex, baseColor, innerRadius, outerRadius) {
        // 计算该层的参数
        const layerProgress = layerIndex / (config.layerCount - 1 || 1);
        const radius = innerRadius + (outerRadius - innerRadius) * layerProgress;
        
        // 颜色变化（内层到外层颜色渐变）
        const color = baseColor.clone();
        if (config.colorVariation > 0) {
            const hueVariation = (layerProgress - 0.5) * config.colorVariation;
            color.offsetHSL(hueVariation, 0.1, 0);
        }

        // 创建圆柱体几何体（空心圆柱，形成光圈）
        const segments = 32;
        const geometry = new THREE.CylinderGeometry(
            radius,     // 上半径
            radius,     // 下半径
            config.height, // 高度
            segments,   // 径向分段
            1,          // 高度分段
            true        // 是否开放（形成空心）
        );

        // 移除顶部和底部面片，只保留侧面
        geometry.deleteAttribute('normal');
        geometry.deleteAttribute('uv');
        
        // 重新计算面片索引，只保留侧面
        const positionAttribute = geometry.getAttribute('position');
        const newIndices = [];
        const vertexCount = positionAttribute.count;
        
        // 只保留侧面的三角形
        for (let i = 0; i < segments; i++) {
            const nextIndex = (i + 1) % segments;
            // 侧面四边形分成两个三角形
            newIndices.push(
                i, i + segments, nextIndex,
                nextIndex, i + segments, nextIndex + segments
            );
        }
        
        geometry.setIndex(newIndices);
        geometry.computeVertexNormals();

        // 创建材质
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: config.opacity * (1 - layerProgress * 0.4),
            side: THREE.DoubleSide,
            depthWrite: false
        });

        // 创建光圈网格
        const auraMesh = new THREE.Mesh(geometry, material);
        auraMesh.name = `surroundingAuraLayer_${layerIndex}`;
        
        // 定位在模块底部
        auraMesh.position.y = -size.y * 0.5 + config.height * 0.5;

        auraMesh.userData = {
            layerIndex: layerIndex,
            baseRadius: radius,
            baseOpacity: config.opacity * (1 - layerProgress * 0.4),
            phaseOffset: (layerIndex / config.layerCount) * Math.PI * 2,
            currentScale: 1.0
        };

        return auraMesh;
    }

    // 获取场景
    let scene;
    function findScene(object) {
        let obj = object;
        while (obj.parent) {
            obj = obj.parent;
            if (obj.isScene) {
                return obj;
            }
        }
        return null;
    }

    scene = findScene(targetModule);
    if (!scene) {
        console.error('无法找到场景');
        return null;
    }

    // 添加到场景
    scene.add(auraContainer);

    let isRunning = true;
    const clock = new THREE.Clock();

    // 更新函数 - 处理所有动画效果
    function update() {
        if (!isRunning) return;

        const elapsedTime = clock.getElapsedTime();

        // 更新每个光圈层
        auraLayers.forEach((layer, index) => {
            const userData = layer.userData;
            const layerProgress = index / (config.layerCount - 1 || 1);
            
            // 脉冲效果 - 大小变化
            if (config.pulseSpeed > 0) {
                const pulse = Math.sin(elapsedTime * config.pulseSpeed + userData.phaseOffset) * 0.15 + 1;
                userData.currentScale = pulse;
                layer.scale.set(pulse, 1, pulse);
            }

            // 波动效果 - 透明度变化
            if (config.waveEffect) {
                const wave = (Math.sin(elapsedTime * config.waveSpeed * 2 + userData.phaseOffset * 1.5) + 1) * 0.5;
                layer.material.opacity = userData.baseOpacity * (0.4 + wave * 0.6);
                layer.material.needsUpdate = true;
            }

            // 从中心向外生长的效果
            if (config.growFromCenter) {
                const growWave = (Math.sin(elapsedTime * config.waveSpeed + userData.phaseOffset) + 1) * 0.5;
                layer.material.opacity *= growWave;
            }
        });

        // 同步位置和旋转（如果模块移动）
        if (config.followModule) {
            const newBoundingBox = new THREE.Box3().setFromObject(targetModule);
            const newCenter = new THREE.Vector3();
            newBoundingBox.getCenter(newCenter);
            const newSize = new THREE.Vector3();
            newBoundingBox.getSize(newSize);
            
            auraContainer.position.copy(newCenter);
            auraContainer.rotation.copy(targetModule.rotation);
            
            // 更新每个光圈在模块底部的位置
            auraLayers.forEach(layer => {
                layer.position.y = -newSize.y * 0.5 + config.height * 0.5;
            });
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    // 开始更新
    update();

    // 更新光圈大小（当模块大小变化时调用）
    function updateAuraSize() {
        const newBoundingBox = new THREE.Box3().setFromObject(targetModule);
        const newSize = new THREE.Vector3();
        newBoundingBox.getSize(newSize);
        const newCenter = new THREE.Vector3();
        newBoundingBox.getCenter(newCenter);

        const baseRadius = Math.max(newSize.x, newSize.z) * 0.5;
        const innerRadius = baseRadius * config.innerRadius;
        const outerRadius = baseRadius * config.outerRadius;

        // 更新每个光圈层的大小
        auraLayers.forEach((layer, index) => {
            const layerProgress = index / (config.layerCount - 1 || 1);
            const newRadius = innerRadius + (outerRadius - innerRadius) * layerProgress;
            
            // 创建新的几何体
            const oldGeometry = layer.geometry;
            const newGeometry = new THREE.CylinderGeometry(
                newRadius,
                newRadius,
                config.height,
                32,
                1,
                true
            );
            
            // 同样的几何体处理
            newGeometry.deleteAttribute('normal');
            newGeometry.deleteAttribute('uv');
            const positionAttribute = newGeometry.getAttribute('position');
            const newIndices = [];
            const segments = 32;
            
            for (let i = 0; i < segments; i++) {
                const nextIndex = (i + 1) % segments;
                newIndices.push(
                    i, i + segments, nextIndex,
                    nextIndex, i + segments, nextIndex + segments
                );
            }
            
            newGeometry.setIndex(newIndices);
            newGeometry.computeVertexNormals();
            
            layer.geometry = newGeometry;
            oldGeometry.dispose();

            layer.userData.baseRadius = newRadius;
            layer.position.y = -newSize.y * 0.5 + config.height * 0.5;
        });

        auraContainer.position.copy(newCenter);
    }

    // 停止函数
    function stop() {
        isRunning = false;
        if (scene && auraContainer.parent) {
            scene.remove(auraContainer);
        }
        
        // 清理所有几何体和材质
        auraLayers.forEach(layer => {
            if (layer.geometry) layer.geometry.dispose();
            if (layer.material) layer.material.dispose();
        });
        
        console.log('包围模型光圈特效已停止');
    }

    // 更新配置
    function updateConfig(newConfig) {
        const oldLayerCount = config.layerCount;
        Object.assign(config, newConfig);
        
        // 如果层数变化，重新创建光圈
        if (newConfig.layerCount !== undefined && newConfig.layerCount !== oldLayerCount) {
            // 先移除旧的光圈
            auraLayers.forEach(layer => {
                auraContainer.remove(layer);
                if (layer.geometry) layer.geometry.dispose();
                if (layer.material) layer.material.dispose();
            });
            auraLayers.length = 0;
            
            // 重新计算半径
            const baseRadius = Math.max(size.x, size.z) * 0.5;
            const innerRadius = baseRadius * config.innerRadius;
            const outerRadius = baseRadius * config.outerRadius;
            const baseColor = new THREE.Color(config.baseColor);
            
            // 创建新的光圈层
            for (let i = 0; i < config.layerCount; i++) {
                const layer = createAuraLayer(i, baseColor, innerRadius, outerRadius);
                if (layer) {
                    auraContainer.add(layer);
                    auraLayers.push(layer);
                }
            }
        }
        
        // 更新颜色
        if (newConfig.baseColor !== undefined) {
            const baseColor = new THREE.Color(config.baseColor);
            auraLayers.forEach((layer, index) => {
                const layerProgress = index / (config.layerCount - 1 || 1);
                const color = baseColor.clone();
                if (config.colorVariation > 0) {
                    const hueVariation = (layerProgress - 0.5) * config.colorVariation;
                    color.offsetHSL(hueVariation, 0.1, 0);
                }
                layer.material.color.copy(color);
                layer.material.needsUpdate = true;
            });
        }
    }

    return {
        stop,
        updateAuraSize,
        updateConfig,
        auraContainer,
        isRunning: () => isRunning,
        getLayerCount: () => auraLayers.length,
        getAuraRadius: () => outerRadius
    };
} // <--- 添加了缺失的闭合括号

// ============ 新增特效 ============

/**
 * 电流/闪电特效 - 在两个对象之间创建电弧效果
 * @param {THREE.Object3D} startObject - 起始对象
 * @param {THREE.Object3D} endObject - 结束对象
 * @param {Object} options - 配置选项
 */
export function createElectricArcEffect(startObject, endObject, options = {}) {
    if (!startObject || !endObject) {
        console.warn('起始对象或结束对象不存在');
        return null;
    }

    const config = {
        color: 0x00ffff,
        secondaryColor: 0xffffff,
        segments: 20,
        amplitude: 0.5,
        frequency: 15,
        thickness: 0.05,
        branchCount: 3,
        branchProbability: 0.3,
        updateInterval: 0.05,
        glowIntensity: 2.0,
        ...options
    };

    // 获取世界坐标
    const startPos = new THREE.Vector3();
    const endPos = new THREE.Vector3();
    startObject.getWorldPosition(startPos);
    endObject.getWorldPosition(endPos);

    // 创建闪电线条组
    const arcGroup = new THREE.Group();
    arcGroup.name = 'electricArcEffect';

    // 创建主闪电
    function createLightningBolt(start, end, isMain = true) {
        const points = [];
        const direction = new THREE.Vector3().subVectors(end, start);
        const length = direction.length();
        direction.normalize();

        // 创建垂直于方向的两个向量
        const up = new THREE.Vector3(0, 1, 0);
        const perpendicular1 = new THREE.Vector3().crossVectors(direction, up).normalize();
        if (perpendicular1.length() < 0.1) {
            perpendicular1.set(1, 0, 0);
        }
        const perpendicular2 = new THREE.Vector3().crossVectors(direction, perpendicular1).normalize();

        const segmentLength = length / config.segments;
        const amp = isMain ? config.amplitude : config.amplitude * 0.5;

        for (let i = 0; i <= config.segments; i++) {
            const t = i / config.segments;
            const basePoint = new THREE.Vector3().lerpVectors(start, end, t);

            if (i > 0 && i < config.segments) {
                // 添加随机偏移
                const offset1 = (Math.random() - 0.5) * 2 * amp * Math.sin(t * Math.PI);
                const offset2 = (Math.random() - 0.5) * 2 * amp * Math.sin(t * Math.PI);
                basePoint.addScaledVector(perpendicular1, offset1);
                basePoint.addScaledVector(perpendicular2, offset2);
            }

            points.push(basePoint);
        }

        return points;
    }

    // 创建闪电几何体
    function createBoltGeometry(points) {
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        return geometry;
    }

    // 闪电材质
    const boltMaterial = new THREE.LineBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: 0.9,
        linewidth: 2
    });

    const glowMaterial = new THREE.LineBasicMaterial({
        color: config.secondaryColor,
        transparent: true,
        opacity: 0.5,
        linewidth: 4
    });

    // 存储所有闪电线条
    let bolts = [];

    // 更新闪电形状
    function updateBolts() {
        // 清除旧的闪电
        bolts.forEach(bolt => {
            arcGroup.remove(bolt);
            bolt.geometry.dispose();
        });
        bolts = [];

        // 更新位置
        startObject.getWorldPosition(startPos);
        endObject.getWorldPosition(endPos);

        // 创建主闪电
        const mainPoints = createLightningBolt(startPos, endPos, true);
        const mainGeometry = createBoltGeometry(mainPoints);
        const mainBolt = new THREE.Line(mainGeometry, boltMaterial);
        arcGroup.add(mainBolt);
        bolts.push(mainBolt);

        // 创建发光效果
        const glowBolt = new THREE.Line(mainGeometry.clone(), glowMaterial);
        arcGroup.add(glowBolt);
        bolts.push(glowBolt);

        // 创建分支闪电
        for (let i = 0; i < config.branchCount; i++) {
            if (Math.random() < config.branchProbability) {
                const branchStart = Math.floor(Math.random() * (mainPoints.length - 2)) + 1;
                const branchStartPoint = mainPoints[branchStart].clone();
                
                // 分支终点
                const branchDirection = new THREE.Vector3(
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2
                ).normalize();
                const branchLength = startPos.distanceTo(endPos) * (0.2 + Math.random() * 0.3);
                const branchEndPoint = branchStartPoint.clone().addScaledVector(branchDirection, branchLength);

                const branchPoints = createLightningBolt(branchStartPoint, branchEndPoint, false);
                const branchGeometry = createBoltGeometry(branchPoints);
                const branchBolt = new THREE.Line(branchGeometry, boltMaterial.clone());
                branchBolt.material.opacity = 0.6;
                arcGroup.add(branchBolt);
                bolts.push(branchBolt);
            }
        }
    }

    // 获取场景
    const getScene = () => {
        let obj = startObject;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (scene) {
        scene.add(arcGroup);
    } else {
        console.error('无法找到场景');
        return null;
    }

    let isRunning = true;
    const clock = new THREE.Clock();
    let lastUpdateTime = 0;

    function update() {
        if (!isRunning) return;

        const currentTime = clock.getElapsedTime();
        
        if (currentTime - lastUpdateTime > config.updateInterval) {
            updateBolts();
            lastUpdateTime = currentTime;
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    function stop() {
        isRunning = false;
        bolts.forEach(bolt => {
            arcGroup.remove(bolt);
            bolt.geometry.dispose();
            bolt.material.dispose();
        });
        if (scene) {
            scene.remove(arcGroup);
        }
        console.log('电弧特效已停止');
    }

    // 初始化并开始
    updateBolts();
    update();
    console.log('电弧特效开始运行');

    return {
        stop,
        isRunning: () => isRunning,
        setColor: (color) => {
            config.color = color;
            boltMaterial.color.set(color);
        },
        setAmplitude: (amp) => { config.amplitude = amp; },
        arcGroup
    };
}

/**
 * 爆炸粒子特效
 * @param {THREE.Vector3|THREE.Object3D} position - 爆炸位置或对象
 * @param {Object} options - 配置选项
 */
export function createExplosionEffect(position, options = {}) {
    const config = {
        particleCount: 100,
        particleSize: 0.3,
        color: 0xff5500,
        secondaryColor: 0xffff00,
        speed: 5,
        gravity: -2,
        lifetime: 2.0,
        spread: 1.0,
        smoke: true,
        smokeColor: 0x333333,
        flash: true,
        ...options
    };

    // 获取位置
    let explosionPos;
    if (position.isObject3D) {
        explosionPos = new THREE.Vector3();
        position.getWorldPosition(explosionPos);
    } else {
        explosionPos = position.clone();
    }

    // 创建爆炸组
    const explosionGroup = new THREE.Group();
    explosionGroup.name = 'explosionEffect';
    explosionGroup.position.copy(explosionPos);

    // 创建粒子几何体
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(config.particleCount * 3);
    const colors = new Float32Array(config.particleCount * 3);
    const sizes = new Float32Array(config.particleCount);
    const velocities = [];
    const lifetimes = [];

    const baseColor = new THREE.Color(config.color);
    const secondColor = new THREE.Color(config.secondaryColor);

    for (let i = 0; i < config.particleCount; i++) {
        positions[i * 3] = 0;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = 0;

        // 随机颜色混合
        const mixFactor = Math.random();
        const color = baseColor.clone().lerp(secondColor, mixFactor);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        sizes[i] = config.particleSize * (0.5 + Math.random());

        // 随机速度方向
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const speed = config.speed * (0.5 + Math.random() * 0.5);
        velocities.push(new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed * config.spread,
            Math.cos(phi) * speed,
            Math.sin(phi) * Math.sin(theta) * speed * config.spread
        ));

        lifetimes.push(config.lifetime * (0.5 + Math.random() * 0.5));
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // 粒子材质
    const material = new THREE.PointsMaterial({
        size: config.particleSize,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(geometry, material);
    explosionGroup.add(particles);

    // 闪光效果
    let flashLight = null;
    if (config.flash) {
        flashLight = new THREE.PointLight(config.color, 10, 20);
        flashLight.position.set(0, 0, 0);
        explosionGroup.add(flashLight);
    }

    // 获取场景
    const getScene = () => {
        // 如果传入的是 Object3D，从它获取场景
        if (position.isObject3D) {
            let obj = position;
            while (obj.parent) {
                obj = obj.parent;
            }
            return obj.isScene ? obj : null;
        }
        // 如果通过 options 传入了参考对象
        if (options.referenceObject && options.referenceObject.isObject3D) {
            let obj = options.referenceObject;
            while (obj.parent) {
                obj = obj.parent;
            }
            return obj.isScene ? obj : null;
        }
        return null;
    };

    const scene = getScene();
    if (!scene) {
        console.error('无法找到场景，请传入 Object3D 或在 options 中提供 referenceObject');
        return null;
    }
    scene.add(explosionGroup);

    let isRunning = true;
    const clock = new THREE.Clock();
    let elapsedTime = 0;

    function update() {
        if (!isRunning) return;

        const deltaTime = Math.min(clock.getDelta(), 0.1);
        elapsedTime += deltaTime;

        const posArray = geometry.attributes.position.array;
        const sizeArray = geometry.attributes.size.array;
        let allDead = true;

        for (let i = 0; i < config.particleCount; i++) {
            const lifetime = lifetimes[i];
            const progress = elapsedTime / lifetime;

            if (progress < 1) {
                allDead = false;

                // 更新位置
                velocities[i].y += config.gravity * deltaTime;
                posArray[i * 3] += velocities[i].x * deltaTime;
                posArray[i * 3 + 1] += velocities[i].y * deltaTime;
                posArray[i * 3 + 2] += velocities[i].z * deltaTime;

                // 缩小粒子
                sizeArray[i] = config.particleSize * (1 - progress) * (0.5 + Math.random() * 0.5);
            } else {
                sizeArray[i] = 0;
            }
        }

        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.size.needsUpdate = true;

        // 更新透明度
        material.opacity = Math.max(0, 1 - elapsedTime / config.lifetime);

        // 更新闪光
        if (flashLight) {
            flashLight.intensity = Math.max(0, 10 * (1 - elapsedTime * 5));
        }

        if (allDead || elapsedTime > config.lifetime * 1.5) {
            stop();
            return;
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    function stop() {
        isRunning = false;
        if (scene) {
            scene.remove(explosionGroup);
        }
        geometry.dispose();
        material.dispose();
        console.log('爆炸特效已结束');
    }

    update();
    console.log('爆炸特效开始');

    return {
        stop,
        isRunning: () => isRunning,
        explosionGroup
    };
}

/**
 * 扫描线特效 - 从上到下或从下到上的扫描效果
 * @param {THREE.Object3D} targetObject - 目标对象
 * @param {Object} options - 配置选项
 */
export function createScanLineEffect(targetObject, options = {}) {
    if (!targetObject) {
        console.warn('目标对象不存在');
        return null;
    }

    const config = {
        color: 0x00ff00,
        duration: 3.0, // 完成一次扫描的时间（秒）
        thickness: 0.1,
        opacity: 0.8,
        direction: 'down', // 'down', 'up', 'loop'
        glow: true,
        glowIntensity: 1.5,
        followTarget: true, // 是否跟随目标对象移动
        ...options
    };

    // 获取场景
    const getScene = () => {
        let obj = targetObject;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (!scene) {
        console.error('无法找到场景');
        return null;
    }

    // 计算包围盒（世界坐标）
    function updateBoundingBox() {
        const bbox = new THREE.Box3().setFromObject(targetObject);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        bbox.getSize(size);
        bbox.getCenter(center);
        return { bbox, size, center };
    }

    let { bbox, size, center } = updateBoundingBox();

    // 创建扫描平面 - 根据目标对象大小设置，略大一点确保覆盖
    let planeSizeX = size.x * 1.1;
    let planeSizeZ = size.z * 1.1;
    let planeGeometry = new THREE.PlaneGeometry(planeSizeX, planeSizeZ);
    const planeMaterial = new THREE.ShaderMaterial({
        uniforms: {
            color: { value: new THREE.Color(config.color) },
            opacity: { value: config.opacity },
            glowIntensity: { value: config.glowIntensity }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            uniform float opacity;
            uniform float glowIntensity;
            varying vec2 vUv;
            
            void main() {
                float dist = abs(vUv.y - 0.5) * 2.0;
                float alpha = (1.0 - dist) * opacity;
                vec3 finalColor = color * (1.0 + (1.0 - dist) * glowIntensity);
                gl_FragColor = vec4(finalColor, alpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
    });

    const scanPlane = new THREE.Mesh(planeGeometry, planeMaterial);
    scanPlane.rotation.x = -Math.PI / 2;
    
    // 初始位置
    scanPlane.position.set(center.x, bbox.max.y, center.z);
    
    scene.add(scanPlane);

    let isRunning = true;
    const clock = new THREE.Clock();
    let elapsedTime = 0;

    function update() {
        if (!isRunning) return;

        const deltaTime = clock.getDelta();
        elapsedTime += deltaTime;
        
        // 如果跟随目标，每帧更新包围盒和平面大小
        if (config.followTarget) {
            const updated = updateBoundingBox();
            bbox = updated.bbox;
            size = updated.size;
            center = updated.center;
            
            // 更新扫描平面的水平位置
            scanPlane.position.x = center.x;
            scanPlane.position.z = center.z;
            
            // 动态调整扫描平面大小以覆盖整个目标对象
            const newSizeX = size.x * 1.1;
            const newSizeZ = size.z * 1.1;
            if (Math.abs(newSizeX - planeSizeX) > 0.01 || Math.abs(newSizeZ - planeSizeZ) > 0.01) {
                planeSizeX = newSizeX;
                planeSizeZ = newSizeZ;
                const oldGeometry = scanPlane.geometry;
                scanPlane.geometry = new THREE.PlaneGeometry(planeSizeX, planeSizeZ);
                oldGeometry.dispose();
            }
        }
        
        // 计算扫描进度 - 基于 duration 时间，不受物体高度影响
        const cycleTime = elapsedTime % config.duration;
        const normalizedProgress = cycleTime / config.duration; // 0 到 1
        
        if (config.direction === 'down') {
            scanPlane.position.y = bbox.max.y - normalizedProgress * size.y;
        } else if (config.direction === 'up') {
            scanPlane.position.y = bbox.min.y + normalizedProgress * size.y;
        } else { // loop
            const loopProgress = (Math.sin(elapsedTime * Math.PI * 2 / config.duration) + 1) / 2;
            scanPlane.position.y = bbox.min.y + loopProgress * size.y;
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    function stop() {
        isRunning = false;
        if (scene) {
            scene.remove(scanPlane);
        }
        planeGeometry.dispose();
        planeMaterial.dispose();
        console.log('扫描线特效已停止');
    }

    update();
    console.log('扫描线特效开始运行');

    return {
        stop,
        isRunning: () => isRunning,
        setDuration: (duration) => { config.duration = duration; },
        setColor: (color) => { planeMaterial.uniforms.color.value.set(color); },
        scanPlane
    };
}

/**
 * 轮廓高亮特效 - 为对象添加发光轮廓
 * @param {THREE.Object3D} targetObject - 目标对象
 * @param {Object} options - 配置选项
 */
export function createOutlineEffect(targetObject, options = {}) {
    if (!targetObject) {
        console.warn('目标对象不存在');
        return null;
    }

    const config = {
        color: 0x00ffff,
        thickness: 0.03,
        opacity: 1.0,
        pulseSpeed: 0, // 0 = 不脉冲
        pulseMin: 0.5,
        pulseMax: 1.0,
        ...options
    };

    const outlineGroup = new THREE.Group();
    outlineGroup.name = 'outlineEffect';

    // 轮廓材质
    const outlineMaterial = new THREE.ShaderMaterial({
        uniforms: {
            color: { value: new THREE.Color(config.color) },
            thickness: { value: config.thickness },
            opacity: { value: config.opacity }
        },
        vertexShader: `
            uniform float thickness;
            void main() {
                vec3 newPosition = position + normal * thickness;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            uniform float opacity;
            void main() {
                gl_FragColor = vec4(color, opacity);
            }
        `,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false
    });

    // 为每个 mesh 创建轮廓
    const outlineMeshes = [];
    targetObject.traverse((child) => {
        if (child.isMesh && child.geometry) {
            const outlineMesh = new THREE.Mesh(child.geometry.clone(), outlineMaterial.clone());
            outlineMesh.position.copy(child.position);
            outlineMesh.rotation.copy(child.rotation);
            outlineMesh.scale.copy(child.scale);
            
            // 同步世界矩阵
            child.updateWorldMatrix(true, false);
            outlineMesh.applyMatrix4(child.matrixWorld);
            
            outlineGroup.add(outlineMesh);
            outlineMeshes.push({
                outline: outlineMesh,
                source: child
            });
        }
    });

    // 获取场景
    const getScene = () => {
        let obj = targetObject;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (scene) {
        scene.add(outlineGroup);
    } else {
        console.error('无法找到场景');
        return null;
    }

    let isRunning = true;
    const clock = new THREE.Clock();

    function update() {
        if (!isRunning) return;

        // 同步位置
        outlineMeshes.forEach(({ outline, source }) => {
            source.updateWorldMatrix(true, false);
            outline.matrix.copy(source.matrixWorld);
            outline.matrix.decompose(outline.position, outline.quaternion, outline.scale);
        });

        // 脉冲效果
        if (config.pulseSpeed > 0) {
            const pulse = (Math.sin(clock.getElapsedTime() * config.pulseSpeed) + 1) / 2;
            const opacity = config.pulseMin + pulse * (config.pulseMax - config.pulseMin);
            outlineMeshes.forEach(({ outline }) => {
                outline.material.uniforms.opacity.value = opacity;
            });
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    function stop() {
        isRunning = false;
        outlineMeshes.forEach(({ outline }) => {
            outlineGroup.remove(outline);
            outline.geometry.dispose();
            outline.material.dispose();
        });
        if (scene) {
            scene.remove(outlineGroup);
        }
        console.log('轮廓特效已停止');
    }

    update();
    console.log('轮廓特效开始运行');

    return {
        stop,
        isRunning: () => isRunning,
        setColor: (color) => {
            outlineMeshes.forEach(({ outline }) => {
                outline.material.uniforms.color.value.set(color);
            });
        },
        setThickness: (thickness) => {
            outlineMeshes.forEach(({ outline }) => {
                outline.material.uniforms.thickness.value = thickness;
            });
        },
        setOpacity: (opacity) => {
            config.opacity = opacity;
            outlineMeshes.forEach(({ outline }) => {
                outline.material.uniforms.opacity.value = opacity;
            });
        },
        outlineGroup
    };
}

/**
 * 漂浮粒子环境特效 - 在对象周围创建漂浮的粒子
 * @param {THREE.Object3D} targetObject - 目标对象
 * @param {Object} options - 配置选项
 */
export function createFloatingParticlesEffect(targetObject, options = {}) {
    if (!targetObject) {
        console.warn('目标对象不存在');
        return null;
    }

    const config = {
        particleCount: 80,
        particleSize: 0.08,
        color: 0x88ccff,
        secondaryColor: 0xffffff,
        radius: 2,
        speed: 0.3,
        opacity: 0.6,
        twinkle: true,
        twinkleSpeed: 1.5,
        verticalBias: 0.3, // 垂直方向偏移，让粒子更多分布在上方
        spiralEffect: true, // 螺旋上升效果
        ...options
    };

    // 获取对象中心（用于计算相对位置）
    function getTargetCenter() {
        const bbox = new THREE.Box3().setFromObject(targetObject);
        const center = new THREE.Vector3();
        bbox.getCenter(center);
        return center;
    }

    let currentCenter = getTargetCenter();

    // 创建粒子
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(config.particleCount * 3);
    const alphas = new Float32Array(config.particleCount);
    const phases = new Float32Array(config.particleCount);
    const particleData = [];

    for (let i = 0; i < config.particleCount; i++) {
        // 随机球形分布 - 存储相对于中心的偏移
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = config.radius * (0.5 + Math.random() * 0.5);

        // 相对偏移位置
        const relX = r * Math.sin(phi) * Math.cos(theta);
        const relY = r * Math.cos(phi);
        const relZ = r * Math.sin(phi) * Math.sin(theta);

        positions[i * 3] = currentCenter.x + relX;
        positions[i * 3 + 1] = currentCenter.y + relY;
        positions[i * 3 + 2] = currentCenter.z + relZ;

        alphas[i] = Math.random();
        phases[i] = Math.random() * Math.PI * 2;

        particleData.push({
            // 存储相对于目标中心的偏移
            relativeOffset: new THREE.Vector3(relX, relY, relZ),
            floatOffset: new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5
            ),
            speed: config.speed * (0.5 + Math.random())
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

    // 粒子材质
    const material = new THREE.PointsMaterial({
        color: config.color,
        size: config.particleSize,
        transparent: true,
        opacity: config.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(geometry, material);
    particles.name = 'floatingParticles';

    // 获取场景
    const getScene = () => {
        let obj = targetObject;
        while (obj.parent) {
            obj = obj.parent;
        }
        return obj.isScene ? obj : null;
    };

    const scene = getScene();
    if (scene) {
        scene.add(particles);
    } else {
        console.error('无法找到场景');
        return null;
    }

    let isRunning = true;
    const clock = new THREE.Clock();

    function update() {
        if (!isRunning) return;

        const time = clock.getElapsedTime();
        const posArray = geometry.attributes.position.array;
        const alphaArray = geometry.attributes.alpha.array;

        // 每帧获取目标对象的当前中心位置
        currentCenter = getTargetCenter();

        for (let i = 0; i < config.particleCount; i++) {
            const data = particleData[i];
            const phase = phases[i];

            // 螺旋上升效果
            let xOffset, yOffset, zOffset;
            if (config.spiralEffect) {
                const spiralTime = time * data.speed + phase;
                const spiralRadius = 0.3 * Math.sin(spiralTime * 0.5);
                xOffset = Math.sin(spiralTime) * spiralRadius + data.floatOffset.x * Math.sin(spiralTime * 0.3);
                yOffset = Math.sin(spiralTime * 0.5) * 0.2 + config.verticalBias * Math.sin(spiralTime * 0.2);
                zOffset = Math.cos(spiralTime) * spiralRadius + data.floatOffset.z * Math.cos(spiralTime * 0.3);
            } else {
                xOffset = Math.sin(time * data.speed + phase) * data.floatOffset.x;
                yOffset = Math.sin(time * data.speed * 0.7 + phase) * data.floatOffset.y;
                zOffset = Math.cos(time * data.speed + phase) * data.floatOffset.z;
            }

            posArray[i * 3] = currentCenter.x + data.relativeOffset.x + xOffset;
            posArray[i * 3 + 1] = currentCenter.y + data.relativeOffset.y + yOffset;
            posArray[i * 3 + 2] = currentCenter.z + data.relativeOffset.z + zOffset;

            // 柔和闪烁效果
            if (config.twinkle) {
                const twinkle = (Math.sin(time * config.twinkleSpeed + phase) + 1) / 2;
                const smoothTwinkle = 0.4 + twinkle * 0.6; // 最低40%亮度
                alphaArray[i] = smoothTwinkle * config.opacity;
            }
        }

        geometry.attributes.position.needsUpdate = true;
        if (config.twinkle) {
            geometry.attributes.alpha.needsUpdate = true;
        }

        if (isRunning) {
            requestAnimationFrame(update);
        }
    }

    function stop() {
        isRunning = false;
        if (scene) {
            scene.remove(particles);
        }
        geometry.dispose();
        material.dispose();
        console.log('漂浮粒子特效已停止');
    }

    update();
    console.log('漂浮粒子特效开始运行');

    return {
        stop,
        isRunning: () => isRunning,
        setColor: (color) => { material.color.set(color); },
        setOpacity: (opacity) => { 
            config.opacity = opacity;
            material.opacity = opacity; 
        },
        particles
    };
}