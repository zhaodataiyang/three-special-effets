# three-special-effects API 文档

## 概述

Three.js 材质管理器是一个功能完整的 Three.js 材质、特效管理器，提供了材质应用、原始材质保存和恢复等功能。支持多种基础颜色材质、特殊效果材质和物理材质。适合在三维场景中快速切换材质以实现高亮、临时效果或调试。

### 安装

```bash
npm install three-special-effects
```

### 快速开始

```javascript
import * as THREE from 'three';
import {
    MaterialManager,
    saveOriginalMaterials,
    restoreOriginalMaterials,
    color_material
} from 'three-special-effects/material';

// 创建一个示例 mesh
const geometry = new THREE.BoxGeometry();
const originalMaterial = new THREE.MeshStandardMaterial({ color: 0x808080 });
const mesh = new THREE.Mesh(geometry, originalMaterial);

// 保存原始材质并应用红色高亮
MaterialManager.saveOriginalMaterial(mesh);
color_material.red_material(mesh);

// 恢复原始材质
MaterialManager.restoreOriginalMaterial(mesh);
```

---

## 目录

- [MaterialManager 模块](#materialmanager-模块)
  - [saveOriginalMaterial](#saveoriginalmaterial)
  - [restoreOriginalMaterial](#restoreoriginalmaterial)
  - [getOriginalMaterial](#getoriginalmaterial)
  - [hasMaterial](#hasmaterial)
  - [clearAll](#clearall)
  - [getSavedCount](#getsavedcount)
  - [printSavedObjects](#printsavedobjects)
  - [saveOriginalMaterials](#saveoriginalmaterials)
  - [restoreOriginalMaterials](#restoreoriginalmaterials)
- [color_material 模块](#color_material-模块)
  - [基础颜色材质](#基础颜色材质)
  - [特殊效果材质](#特殊效果材质)
  - [物理材质](#物理材质)
  - [高级材质 (2.0.2新增)](#高级材质-202新增)
- [SpecialEffects 模块](#specialeffects-模块)
  - [applyPulsingEffect](#applypulsingeffect)
  - [createParticleTransferEffect](#createparticletransfereffect)
  - [createBurntSmokeEffect](#createburntsmokeeffect)
  - [createSurroundingAuraEffect](#createsurroundingauraeffect)
  - [createElectricArcEffect](#createelectricarceffect)
  - [createExplosionEffect](#createexplosioneffect)
  - [createScanLineEffect](#createscanlineeffect)
  - [createOutlineEffect](#createoutlineeffect)
  - [createFloatingParticlesEffect](#createfloatingparticleseffect)
- [Model 模块](#model-模块)
  - [ThreeCleanup](#threecleanup)

---

## MaterialManager 模块

材质管理器提供了保存和恢复对象原始材质的功能，避免永久覆盖材质。

### saveOriginalMaterial

保存对象的原始材质到内部 Map 中。在应用新材质之前调用此方法，可以确保后续能够恢复原始材质。

**语法**

```javascript
MaterialManager.saveOriginalMaterial(object)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要保存材质的对象，必须包含 material 属性 |

**返回值**

- `boolean` - 成功保存返回 `true`，失败返回 `false`

**示例**

```javascript
const mesh = new THREE.Mesh(geometry, material);
const success = MaterialManager.saveOriginalMaterial(mesh);
// 返回 true 表示保存成功，false 表示失败
```

---

### restoreOriginalMaterial

恢复对象的原始材质。如果之前保存过该对象的材质，则恢复并移除记录。

**语法**

```javascript
MaterialManager.restoreOriginalMaterial(object)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要恢复材质的对象 |

**返回值**

- `boolean` - 成功恢复返回 `true`，未找到保存的材质返回 `false`

**示例**

```javascript
MaterialManager.saveOriginalMaterial(mesh);
color_material.red_material(mesh);
// ... 使用红色材质一段时间后 ...
MaterialManager.restoreOriginalMaterial(mesh);
// 材质已恢复为原始材质
```

---

### getOriginalMaterial

获取对象的原始材质（不恢复，只获取）。用于查看保存的材质，但不会恢复它。

**语法**

```javascript
MaterialManager.getOriginalMaterial(object)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要获取材质的对象 |

**返回值**

- `THREE.Material \| undefined` - 返回保存的原始材质，如果不存在则返回 `undefined`

**示例**

```javascript
MaterialManager.saveOriginalMaterial(mesh);
const originalMaterial = MaterialManager.getOriginalMaterial(mesh);
console.log(originalMaterial);
// 材质仍然保存在 Map 中，可以继续使用
```

---

### hasMaterial

检查是否保存了对象的材质。

**语法**

```javascript
MaterialManager.hasMaterial(object)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要检查的对象 |

**返回值**

- `boolean` - 如果保存了材质返回 `true`，否则返回 `false`

**示例**

```javascript
if (MaterialManager.hasMaterial(mesh)) {
    console.log('该对象已保存材质');
}
```

---

### clearAll

清空所有保存的材质记录。

**语法**

```javascript
MaterialManager.clearAll()
```

**返回值**

- `void` - 无返回值

**示例**

```javascript
MaterialManager.clearAll();
console.log('已清空所有保存的材质');
```

---

### getSavedCount

获取当前保存的对象数量。

**语法**

```javascript
MaterialManager.getSavedCount()
```

**返回值**

- `number` - 返回保存的对象数量

**示例**

```javascript
const count = MaterialManager.getSavedCount();
console.log(`当前保存了 ${count} 个对象的材质`);
```

---

### printSavedObjects

打印所有保存的对象信息到控制台。用于调试。

**语法**

```javascript
MaterialManager.printSavedObjects()
```

**返回值**

- `void` - 无返回值

**示例**

```javascript
MaterialManager.saveOriginalMaterial(mesh1);
MaterialManager.saveOriginalMaterial(mesh2);
MaterialManager.printSavedObjects();
// 控制台输出：当前保存了 2 个对象的材质
```

---

### saveOriginalMaterials

批量保存多个对象的原始材质。可以传入单个对象或对象数组。

**语法**

```javascript
saveOriginalMaterials(objects)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| objects | `THREE.Mesh \| THREE.Object3D \| Array<THREE.Mesh \| THREE.Object3D>` | 单个对象或对象数组 |

**返回值**

- `void` - 无返回值

**示例**

```javascript
const objects = [mesh1, mesh2, mesh3];
saveOriginalMaterials(objects);
// 批量保存了 3 个对象的材质

// 或者单个对象
saveOriginalMaterials(mesh1);
```

---

### restoreOriginalMaterials

批量恢复多个对象的原始材质。可以传入单个对象或对象数组。

**语法**

```javascript
restoreOriginalMaterials(objects)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| objects | `THREE.Mesh \| THREE.Object3D \| Array<THREE.Mesh \| THREE.Object3D>` | 单个对象或对象数组 |

**返回值**

- `void` - 无返回值

**示例**

```javascript
const objects = [mesh1, mesh2, mesh3];
saveOriginalMaterials(objects);
objects.forEach(o => color_material.blue_material(o));
// ... 使用蓝色材质一段时间后 ...
restoreOriginalMaterials(objects);
// 批量恢复了 3 个对象的材质
```

---

## color_material 模块

提供多种预设材质，包括基础颜色材质、特殊效果材质和物理材质。

### 基础颜色材质

#### green_material

应用绿色发光材质到对象。使用 MeshPhongMaterial 创建绿色发光效果。

**语法**

```javascript
color_material.green_material(object)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要应用材质的对象 |

**示例**

```javascript
const mesh = new THREE.Mesh(geometry);
color_material.green_material(mesh);
```

#### red_material

应用红色发光材质到对象。

**语法**

```javascript
color_material.red_material(object)
```

#### blue_material

应用蓝色发光材质到对象。

**语法**

```javascript
color_material.blue_material(object)
```

#### yellow_material

应用黄色发光材质到对象。

**语法**

```javascript
color_material.yellow_material(object)
```

#### white_material

应用白色发光材质到对象。

**语法**

```javascript
color_material.white_material(object)
```

#### black_material

应用黑色发光材质到对象。

**语法**

```javascript
color_material.black_material(object)
```

#### gray_material

应用灰色发光材质到对象。

**语法**

```javascript
color_material.gray_material(object)
```

#### orange_material

应用橙色发光材质到对象。

**语法**

```javascript
color_material.orange_material(object)
```

#### purple_material

应用紫色发光材质到对象。

**语法**

```javascript
color_material.purple_material(object)
```

#### pink_material

应用粉色发光材质到对象。

**语法**

```javascript
color_material.pink_material(object)
```

#### brown_material

应用棕色发光材质到对象。

**语法**

```javascript
color_material.brown_material(object)
```

#### cyan_material

应用青色发光材质到对象。

**语法**

```javascript
color_material.cyan_material(object)
```

#### silver_material

应用银色发光材质到对象。

**语法**

```javascript
color_material.silver_material(object)
```

#### gold_material

应用金色发光材质到对象。

**语法**

```javascript
color_material.gold_material(object)
```

### 特殊效果材质

#### transparent_material

应用半透明材质到对象。透明度为 0.5。

**语法**

```javascript
color_material.transparent_material(object)
```

**示例**

```javascript
color_material.transparent_material(mesh);
```

#### emissive_material

应用发光材质到对象。使用黄色发光效果。

**语法**

```javascript
color_material.emissive_material(object)
```

#### wireframe_material

应用线框材质到对象。显示模型的线框结构。

**语法**

```javascript
color_material.wireframe_material(object)
```

#### reflective_material

应用反射材质到对象。需要环境贴图（cube map），会从 `posx.jpg`, `negx.jpg`, `posy.jpg`, `negy.jpg`, `posz.jpg`, `negz.jpg` 加载。

**语法**

```javascript
color_material.reflective_material(object)
```

**注意**：需要提供环境贴图文件。

**示例**

```javascript
// 确保环境贴图文件存在：posx.jpg, negx.jpg, posy.jpg, negy.jpg, posz.jpg, negz.jpg
color_material.reflective_material(mesh);
```

#### emissive_wireframe_material

应用发光线框材质到对象。结合了发光和线框效果，使用绿色发光。

**语法**

```javascript
color_material.emissive_wireframe_material(object)
```

#### semi_transparent_material

应用半透明蓝色材质到对象。透明度为 0.5，使用蓝色。

**语法**

```javascript
color_material.semi_transparent_material(object)
```

### 物理材质

#### metallic_material

应用金属材质到对象。使用 MeshStandardMaterial 创建金属效果。

**语法**

```javascript
color_material.metallic_material(object)
```

#### glass_material

应用玻璃材质到对象。使用 MeshPhysicalMaterial 创建透明玻璃效果。

**语法**

```javascript
color_material.glass_material(object)
```

#### plastic_material

应用塑料材质到对象。使用 MeshStandardMaterial 创建红色塑料效果，金属度为 0.3，粗糙度为 0.7。

**语法**

```javascript
color_material.plastic_material(object)
```

#### wood_material

应用木质材质到对象。需要 `wood.jpg` 纹理文件，使用 MeshStandardMaterial 创建木质效果。

**语法**

```javascript
color_material.wood_material(object)
```

**注意**：需要提供 `wood.jpg` 纹理文件。

**示例**

```javascript
// 确保 wood.jpg 文件存在
color_material.wood_material(mesh);
```

#### rubber_material

应用橡胶材质到对象。使用 MeshStandardMaterial 创建深灰色橡胶效果，金属度为 0，粗糙度为 1。

**语法**

```javascript
color_material.rubber_material(object)
```

#### leather_material

应用皮革材质到对象。需要 `leather.jpg` 纹理文件，使用 MeshStandardMaterial 创建皮革效果。

**语法**

```javascript
color_material.leather_material(object)
```

**注意**：需要提供 `leather.jpg` 纹理文件。

**示例**

```javascript
// 确保 leather.jpg 文件存在
color_material.leather_material(mesh);
```

#### marble_material

应用大理石材质到对象。需要 `marble.jpg` 纹理文件，使用 MeshStandardMaterial 创建大理石效果。

**语法**

```javascript
color_material.marble_material(object)
```

**注意**：需要提供 `marble.jpg` 纹理文件。

**示例**

```javascript
// 确保 marble.jpg 文件存在
color_material.marble_material(mesh);
```

---

## SpecialEffects 模块

提供高级特效功能，包括材质渐变和粒子流动效果。

### applyPulsingEffect

应用材质渐变特效到对象。材质颜色会在两个颜色之间平滑过渡，产生脉冲效果。

**语法**

```javascript
import { applyPulsingEffect } from 'three-special-effects/special';

applyPulsingEffect(object, color1, color2, speed, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| object | `THREE.Mesh \| THREE.Object3D` | 要应用特效的对象 |
| color1 | `string \| number` | 起始颜色，可以是十六进制字符串（如 `'#ff0000'`）或数字（如 `0xff0000`） |
| color2 | `string \| number` | 结束颜色 |
| speed | `number` | 渐变速度，数值越大变化越快 |
| options | `Object` | 可选配置对象 |
| options.cloneMaterial | `boolean` | 是否克隆材质（默认 `true`），避免影响其他共享材质的对象 |
| options.restoreOnStop | `boolean` | 停止时是否恢复原始状态（默认 `true`） |

**返回值**

返回控制对象，包含以下方法：
- `stop()` - 停止特效并恢复原始状态
- `pause()` - 暂停特效
- `resume()` - 继续特效
- `isRunning()` - 检查是否正在运行
- `getOriginalMaterial()` - 获取原始材质

**示例**

```javascript
import { applyPulsingEffect } from 'three-special-effects/special';

// 基本使用
const effect = applyPulsingEffect(mesh, '#ff0000', '#0000ff', 1.0);

// 使用选项
const effect2 = applyPulsingEffect(mesh2, '#00ff00', '#ffff00', 2.0, {
    cloneMaterial: true,    // 克隆材质（推荐）
    restoreOnStop: true       // 停止时恢复原始状态
});

// 在需要的时候停止
effect.stop(); // 恢复到原始样子
effect2.pause(); // 暂停
effect2.resume(); // 继续
```

---

### createParticleTransferEffect

创建粒子流动特效。在两个对象之间创建粒子流动效果，粒子沿着贝塞尔曲线路径移动。支持淡入淡出、颜色变化、大小变化等高级效果。

**语法**

```javascript
import { createParticleTransferEffect } from 'three-special-effects/special';

createParticleTransferEffect(startObject, endObject, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| startObject | `THREE.Object3D` | 粒子起始对象，粒子会从此对象的位置开始流动 |
| endObject | `THREE.Object3D` | 粒子目标对象，粒子会流向此对象的位置 |
| options | `Object` | 可选配置对象，所有参数都是可选的 |
| options.particleCount | `number` | 粒子数量（默认 `50`），数值越大粒子越多，性能消耗越大 |
| options.particleSize | `number` | 粒子基础大小（默认 `0.5`） |
| options.color | `number` | 粒子颜色，十六进制（默认 `0xff0000` 红色） |
| options.speed | `number` | 粒子速度（默认 `10`），数值越大移动越快 |
| options.curveHeight | `number` | 贝塞尔曲线高度（默认 `3.0`），控制粒子路径的弧度 |
| options.trailLength | `number` | 粒子拖尾长度（默认 `0.3`），控制粒子的初始分布范围 |
| options.sizeVariation | `number` | 大小变化范围（默认 `0.5`），粒子大小的随机变化幅度 |
| options.colorVariation | `number` | 颜色变化范围（默认 `0.2`），粒子颜色的随机变化幅度 |
| options.fadeInOut | `boolean` | 是否启用淡入淡出效果（默认 `true`），粒子在起点和终点会淡入淡出 |
| options.scene | `THREE.Scene` | 场景对象（可选），如果不提供会自动查找场景 |

**返回值**

返回控制对象，包含以下方法和属性：
- `stop(immediate)` - 停止特效，`immediate` 为 `true` 时立即停止，否则淡出
- `reset()` - 重置所有粒子到起始位置
- `updateTarget(start, end)` - 更新起始和目标对象
- `setSpeed(speed)` - 动态设置速度
- `setColor(color)` - 动态设置颜色
- `isRunning()` - 检查是否运行中
- `particleSystem` - 粒子系统对象

**示例**

```javascript
import { createParticleTransferEffect } from 'three-special-effects/special';

// 基础使用
const effect1 = createParticleTransferEffect(mesh1, mesh2);

// 完整配置
const effect2 = createParticleTransferEffect(mesh1, mesh2, {
    particleCount: 100,        // 100个粒子
    particleSize: 0.8,          // 粒子大小
    color: 0x00ff00,            // 绿色
    speed: 15,                  // 速度
    curveHeight: 5.0,           // 曲线高度
    trailLength: 0.5,            // 拖尾长度
    sizeVariation: 0.3,         // 大小变化
    colorVariation: 0.1,         // 颜色变化
    fadeInOut: true             // 淡入淡出
});

// 控制特效
effect2.stop();                    // 停止特效（淡出）
effect2.stop(true);                 // 立即停止
effect2.reset();                    // 重置所有粒子到起始位置
effect2.updateTarget(newStart, newEnd);  // 更新起始和目标对象
effect2.setSpeed(20);              // 动态设置速度
effect2.setColor(0xff0000);        // 动态设置颜色
console.log(effect2.isRunning());   // 检查是否运行中
```

---

### createBurntSmokeEffect

使目标模型进入“烧焦冒烟”状态：自动将网格材质调整为焦黑色、带红色余烬效果，并在模型顶部持续生成烟雾粒子。特效会跟随目标模块的真实尺寸，且可在停止时恢复原始材质。

**语法**

```javascript
import { createBurntSmokeEffect } from 'three-special-effects/special';

createBurntSmokeEffect(targetModule, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| targetModule | `THREE.Object3D` | 需要应用“烧焦冒烟”效果的对象（通常是一个包含 Mesh 的模型） |
| options | `Object` | 可选配置对象 |
| options.smokeParticleCount | `number` | 烟雾粒子数量（默认 `50`） |
| options.smokeColor | `number` | 烟雾颜色，十六进制（默认 `0x333333`） |
| options.smokeSize | `number` | 粒子基础大小（默认 `0.8`） |
| options.smokeRiseSpeed | `number` | 烟雾上升速度（默认 `0.02`） |
| options.smokeSpread | `number` | 烟雾横向扩散速度（默认 `0.01`） |
| options.smokeLife | `number` | 单个粒子的生命周期（默认 `3.0` 秒） |
| options.emissionIntensity | `number` | 余烬发光强度（默认 `0.1`） |
| options.spawnInterval | `number` | 粒子生成间隔（默认 `0.1` 秒） |

**返回值**

返回控制对象，包含以下方法和属性：
- `stop(restoreOriginal)`：停止效果；`restoreOriginal=true` 时恢复所有 Mesh 的原始材质
- `setSmokeIntensity(intensity)`：动态调整烟雾强度，0~1
- `isRunning()`：检查是否仍在运行
- `getActiveParticleCount()`：获取当前活跃的烟雾粒子数量

**示例**

```javascript
import { createBurntSmokeEffect } from 'three-special-effects/special';

const effect = createBurntSmokeEffect(robot, {
    smokeParticleCount: 80,
    smokeColor: 0x555555,
    emissionIntensity: 0.2
});

// 几秒后停止并恢复原始材质
setTimeout(() => effect.stop(true), 5000);
```

---

### createSurroundingAuraEffect

围绕目标模型生成多层光圈（圆柱形）特效，可自定义层数、颜色、半径、脉冲速度等，并支持跟随目标移动或更新尺寸。

**语法**

```javascript
import { createSurroundingAuraEffect } from 'three-special-effects/special';

createSurroundingAuraEffect(targetModule, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| targetModule | `THREE.Object3D` | 需要添加光圈的对象 |
| options | `Object` | 可选配置对象 |
| options.layerCount | `number` | 光圈层数（默认 `4`） |
| options.baseColor | `number` | 基础颜色（默认 `0x00ff00`） |
| options.colorVariation | `number` | 颜色变化范围（默认 `0.3`，0~1） |
| options.innerRadius | `number` | 内圈半径比例（默认 `0.8`，相对模型尺寸） |
| options.outerRadius | `number` | 外圈半径比例（默认 `2.0`） |
| options.pulseSpeed | `number` | 脉冲（缩放）速度（默认 `1.0`） |
| options.opacity | `number` | 基础透明度（默认 `0.7`） |
| options.height | `number` | 光圈高度/厚度（默认 `0.1`） |
| options.waveEffect | `boolean` | 是否启用透明度波动（默认 `true`） |
| options.waveSpeed | `number` | 波动速度（默认 `1.5`） |
| options.growFromCenter | `boolean` | 是否从中心向外生长（默认 `true`） |
| options.followModule | `boolean` | 是否跟随目标模块移动/旋转（默认 `true`） |

**返回值**

返回控制对象，包含以下方法和属性：
- `stop()`：移除光圈并释放资源
- `updateAuraSize()`：重新计算光圈尺寸（目标发生缩放/变形时调用）
- `updateConfig(newConfig)`：动态更新配置（层数、颜色、速度等）
- `auraContainer`：Three.js `Group`，可自行添加到不同父级
- `isRunning()`：检查是否仍在运行
- `getLayerCount()`：返回当前光圈层数
- `getAuraRadius()`：返回外圈半径

**示例**

```javascript
import { createSurroundingAuraEffect } from 'three-special-effects/special';

const aura = createSurroundingAuraEffect(building, {
    layerCount: 6,
    baseColor: 0x00ffff,
    outerRadius: 2.5,
    pulseSpeed: 1.2
});

// 随时间改变颜色
setTimeout(() => {
    aura.updateConfig({ baseColor: 0xff00ff });
}, 3000);
```

---

### createElectricArcEffect

在两个对象之间创建电流/闪电特效。

**语法**

```javascript
createElectricArcEffect(startObject, endObject, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| startObject | `THREE.Object3D` | 起始对象 |
| endObject | `THREE.Object3D` | 结束对象 |
| options | `Object` | 配置选项 |

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| color | `number` | `0x00ffff` | 电弧颜色 |
| segments | `number` | `20` | 电弧分段数 |
| amplitude | `number` | `0.5` | 电弧振幅 |
| speed | `number` | `10` | 闪烁速度 |

**示例**

```javascript
import { createElectricArcEffect } from 'three-special-effects/special';

const arc = createElectricArcEffect(tower1, tower2, {
    color: 0x00ffff,
    amplitude: 0.8,
    speed: 15
});

// 停止特效
arc.stop();
```

---

### createExplosionEffect

创建爆炸粒子特效，支持闪光和重力效果。

**语法**

```javascript
createExplosionEffect(position, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| position | `THREE.Vector3 \| THREE.Object3D` | 爆炸位置或对象 |
| options | `Object` | 配置选项 |

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| particleCount | `number` | `100` | 粒子数量 |
| color | `number` | `0xff5500` | 主颜色 |
| secondaryColor | `number` | `0xffff00` | 次要颜色 |
| speed | `number` | `5` | 爆炸速度 |
| gravity | `number` | `-2` | 重力 |
| lifetime | `number` | `2.0` | 生命周期（秒） |
| flash | `boolean` | `true` | 是否显示闪光 |
| referenceObject | `THREE.Object3D` | - | 用于获取场景的参考对象 |

**示例**

```javascript
import { createExplosionEffect } from 'three-special-effects/special';

// 在对象位置爆炸
createExplosionEffect(targetMesh, {
    particleCount: 150,
    color: 0xff0000,
    speed: 8
});

// 在指定位置爆炸
createExplosionEffect(new THREE.Vector3(0, 5, 0), {
    referenceObject: scene.children[0]  // 提供参考对象以获取场景
});
```

---

### createScanLineEffect

创建扫描线特效，从上到下或循环扫描目标对象。

**语法**

```javascript
createScanLineEffect(targetObject, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| targetObject | `THREE.Object3D` | 目标对象 |
| options | `Object` | 配置选项 |

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| color | `number` | `0x00ff00` | 扫描线颜色 |
| duration | `number` | `3.0` | 完成一次扫描的时间（秒） |
| direction | `string` | `'down'` | 扫描方向：`'down'`、`'up'`、`'loop'` |
| opacity | `number` | `0.8` | 透明度 |
| glowIntensity | `number` | `1.5` | 发光强度 |
| followTarget | `boolean` | `true` | 是否跟随目标移动 |

**返回值**

| 方法 | 说明 |
| --- | --- |
| `stop()` | 停止特效 |
| `setDuration(seconds)` | 设置扫描时间 |
| `setColor(color)` | 设置颜色 |

**示例**

```javascript
import { createScanLineEffect } from 'three-special-effects/special';

const scan = createScanLineEffect(building, {
    color: 0x00ff00,
    duration: 2.0,
    direction: 'loop'
});

// 动态修改
scan.setDuration(5.0);
scan.setColor(0xff0000);

// 停止
scan.stop();
```

---

### createOutlineEffect

为对象添加发光轮廓特效。

**语法**

```javascript
createOutlineEffect(targetObject, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| targetObject | `THREE.Object3D` | 目标对象 |
| options | `Object` | 配置选项 |

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| color | `number` | `0x00ffff` | 轮廓颜色 |
| thickness | `number` | `0.03` | 轮廓厚度 |
| opacity | `number` | `1.0` | 透明度 |
| pulseSpeed | `number` | `0` | 脉冲速度（0=不脉冲） |
| pulseMin | `number` | `0.5` | 脉冲最小透明度 |
| pulseMax | `number` | `1.0` | 脉冲最大透明度 |

**示例**

```javascript
import { createOutlineEffect } from 'three-special-effects/special';

const outline = createOutlineEffect(selectedObject, {
    color: 0xff0000,
    thickness: 0.05,
    pulseSpeed: 3
});

// 修改颜色
outline.setColor(0x00ff00);

// 停止
outline.stop();
```

---

### createFloatingParticlesEffect

在对象周围创建漂浮粒子环境特效。

**语法**

```javascript
createFloatingParticlesEffect(targetObject, options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| targetObject | `THREE.Object3D` | 目标对象 |
| options | `Object` | 配置选项 |

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| particleCount | `number` | `80` | 粒子数量 |
| particleSize | `number` | `0.08` | 粒子大小 |
| color | `number` | `0x88ccff` | 粒子颜色 |
| radius | `number` | `2` | 分布半径 |
| speed | `number` | `0.3` | 漂浮速度 |
| opacity | `number` | `0.6` | 透明度 |
| twinkle | `boolean` | `true` | 是否闪烁 |
| spiralEffect | `boolean` | `true` | 是否螺旋运动 |

**示例**

```javascript
import { createFloatingParticlesEffect } from 'three-special-effects/special';

const particles = createFloatingParticlesEffect(magicOrb, {
    particleCount: 100,
    color: 0xffaa00,
    radius: 3,
    spiralEffect: true
});

// 停止
particles.stop();
```

---

## 高级材质 (2.0.2新增)

### dissolve_material

溶解材质 - 模型溶解消失效果，支持自动动画。

**语法**

```javascript
color_material.dissolve_material(objects, options)
```

**options 配置**

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| color | `number` | `0xffffff` | 模型颜色 |
| edgeColor | `number` | `0xff5500` | 溶解边缘颜色 |
| noiseScale | `number` | `3.0` | 噪声缩放 |
| edgeWidth | `number` | `0.15` | 边缘宽度 |
| autoPlay | `boolean` | `true` | 是否自动播放 |
| duration | `number` | `2.0` | 动画持续时间（秒） |
| reverse | `boolean` | `false` | 是否反向（从消失到出现） |

**返回值**

| 方法 | 说明 |
| --- | --- |
| `dissolve()` | 播放溶解动画 |
| `appear()` | 播放出现动画（反向） |
| `setProgress(value)` | 手动设置进度 (0-1) |
| `getProgress()` | 获取当前进度 |
| `stop()` | 停止动画 |
| `reset()` | 重置到初始状态 |

**示例**

```javascript
import { color_material } from 'three-special-effects/material';

// 自动播放溶解动画
const dissolve = color_material.dissolve_material(mesh, {
    edgeColor: 0xff5500,
    duration: 3.0
});

// 手动控制
const dissolve2 = color_material.dissolve_material(mesh, { autoPlay: false });
dissolve2.dissolve();  // 开始溶解
dissolve2.appear();    // 反向出现
dissolve2.setProgress(0.5);  // 设置到50%
```

### hologram_material

全息材质 - 科幻全息投影效果。

**示例**

```javascript
const hologram = color_material.hologram_material(mesh, {
    color: 0x00ffff,
    scanlineSpeed: 2.0,
    flickerSpeed: 10.0
});

// 在动画循环中更新
function animate() {
    hologram.update(deltaTime);
}
```

### xray_material

X光透视材质。

**示例**

```javascript
color_material.xray_material(mesh, {
    color: 0x00ffff,
    intensity: 1.0
});
```

### fresnel_material

菲涅尔边缘发光材质。

**示例**

```javascript
color_material.fresnel_material(mesh, {
    baseColor: 0x000000,
    fresnelColor: 0x00ffff,
    fresnelPower: 2.0
});
```

### gradient_material

渐变材质。

**示例**

```javascript
color_material.gradient_material(mesh, {
    colorTop: 0xff0000,
    colorBottom: 0x0000ff,
    direction: 'vertical'  // 'vertical', 'horizontal', 'radial'
});
```

---

## Model 模块

提供 Three.js 资源管理和清理功能，避免内存泄漏。

### ThreeCleanup

Three.js 资源清理工具类，用于清理 Three.js 创建的资源（渲染器、场景、模型、纹理等），避免内存泄漏导致页面卡顿。

**导入**

```javascript
import { ThreeCleanup } from 'three-special-effects/model';
```

#### 清理级别

| 级别 | 说明 |
| --- | --- |
| `MINIMAL` | 只停止动画和移除 DOM |
| `BASIC` | 加上渲染器和控制器 |
| `STANDARD` | 加上模型几何体和材质（默认） |
| `COMPLETE` | 清理所有资源（包括纹理、光源、动画混合器） |
| `CUSTOM` | 自定义清理 |

#### quickClean

快速清理函数，一行代码完成资源清理。

**语法**

```javascript
ThreeCleanup.quickClean(resources, level)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| resources | `Object` | 资源对象，包含需要清理的 Three.js 资源 |
| level | `string` | 清理级别（默认 `'standard'`） |

**resources 对象属性**

| 属性名 | 类型 | 说明 |
| --- | --- | --- |
| animationId | `number` | requestAnimationFrame 返回的 ID |
| renderer | `THREE.WebGLRenderer` | 渲染器 |
| controls | `OrbitControls` 等 | 控制器 |
| scene | `THREE.Scene` | 场景 |
| models | `Array<THREE.Object3D>` | 模型数组 |
| mixer | `THREE.AnimationMixer` | 动画混合器 |
| lights | `Array<THREE.Light>` | 光源数组 |

**返回值**

返回清理报告对象：
- `cleaned` - 已清理的资源列表
- `warnings` - 警告信息
- `errors` - 错误信息

**示例**

```javascript
import { ThreeCleanup } from 'three-special-effects/model';

// Vue 组件销毁时清理
onUnmounted(() => {
    ThreeCleanup.quickClean({
        animationId: animationId,
        renderer: renderer,
        controls: controls,
        scene: scene,
        models: [model1, model2]
    }, 'complete');
});

// 最简用法
ThreeCleanup.quickClean({ renderer, scene });

// 使用清理级别常量
ThreeCleanup.quickClean(resources, ThreeCleanup.LEVEL.COMPLETE);
```

#### createManager

创建资源管理器实例。

**语法**

```javascript
ThreeCleanup.createManager(options)
```

**参数**

| 参数名 | 类型 | 说明 |
| --- | --- | --- |
| options | `Object` | 配置选项 |

**返回值**

- `ThreeResourceManager` - 资源管理器实例

---

## 注意事项

1. **贴图/环境贴图路径**：`wood.jpg`, `leather.jpg`, `marble.jpg`, cube map (`posx.jpg` 等) 等由库示例路径直接加载，实际项目中请提供正确的 URL 或使用打包器导入。

2. **性能**：频繁创建新材质会增加 GC 与显存占用，建议对共享材质复用或在不需要时手动调用 `material.dispose()`。

3. **引用语义**：MaterialManager 保存的是材质引用（非深拷贝）；如果在保存后修改了原始材质，会影响恢复效果。

4. **环境**：该库假定运行在浏览器或支持 WebGL 的环境中；Node.js 环境若没有 WebGL 也无法渲染材质相关效果。

5. **依赖**：该包声明了 `three` 为 peerDependency（>=0.153.0），请在项目中安装 Three.js：
   ```bash
   npm install three
   ```

---

## 更新日志

### 2.0.2 (2025年12月)

**新增材质：**
- `custom_material` - 自定义颜色材质，支持任意颜色和多种配置选项
- `xray_material` - X光透视材质，模拟X光扫描效果
- `hologram_material` - 全息材质，科幻全息投影效果（带扫描线和闪烁）
- `gradient_material` - 渐变材质，支持垂直/水平/径向渐变
- `fresnel_material` - 菲涅尔边缘发光材质
- `dissolve_material` - 溶解材质，模型溶解消失效果

**新增特效：**
- `createElectricArcEffect` - 电流/闪电特效，在两个对象之间创建电弧
- `createExplosionEffect` - 爆炸粒子特效，支持闪光和重力
- `createScanLineEffect` - 扫描线特效，从上到下或循环扫描
- `createOutlineEffect` - 轮廓高亮特效，为对象添加发光轮廓
- `createFloatingParticlesEffect` - 漂浮粒子环境特效

### 2.0.1 (2025年12月)
- 新增 `ThreeCleanup` 资源清理工具类，支持多级别清理
- 新增 `createBurntSmokeEffect` 烧焦冒烟特效
- 新增 `createSurroundingAuraEffect` 包围光圈特效
- 新增 `model` 模块导出

### 2.0.0 (2025年11月26日)
- 添加了新的材质类型：反射材质和折射材质。
- 添加了材质渐变特效，支持材质渐变色彩和渐变速度
- 添加了模块之间数据流向特效，支持自定义特效及速度
- 改进了材质管理器的性能。
- 修复了一些已知的bug。

### 2025年11月20日
- 增加了对新版本 Three.js 的支持。
- 更新了文档以包含新的示例。

---

## 许可

**作者**: zhaodataiyang  
**许可**: ISC

---

## 联系方式

催更、bug提交、改进建议请联系邮箱：bigsun0109@163.com  
预计两个工作日进行回复

