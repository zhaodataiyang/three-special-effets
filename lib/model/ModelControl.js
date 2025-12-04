//增加threeJs创建出的资源清理功能
/**
  * threeJs资源清理工具类，threeJs创建出的资源如果不清理会占用大量内存，导致页面卡顿
  * @module ModelControl
  */
export class ThreeCleanup {
  /**
   * Vue 2/3 通用 Three.js 清理工具
   */
  
  // 清理级别枚举
  static LEVEL = {
    MINIMAL: 'minimal',      // 只停止动画和移除DOM
    BASIC: 'basic',          // 加上渲染器和控制器
    STANDARD: 'standard',    // 加上模型几何体和材质
    COMPLETE: 'complete',    // 清理所有资源
    CUSTOM: 'custom'         // 自定义清理
  };

  /**
   * 创建资源管理器
   * @param {Object} options 配置选项
   */
  static createManager(options = {}) {
    return new ThreeResourceManager(options);
  }

  /**
   * 快速清理函数（最简单用法）
   * @param {Object} resources 资源对象
   * @param {string} level 清理级别
   */
  static quickClean(resources, level = 'standard') {
    const report = {
      cleaned: [],
      warnings: [],
      errors: []
    };

    try {
      // 1. 停止所有动画
      if (resources.animationId) {
        cancelAnimationFrame(resources.animationId);
        resources.animationId = null;
        report.cleaned.push('动画循环');
      }

      // 2. 移除 canvas 元素
      if (resources.renderer?.domElement?.parentNode) {
        resources.renderer.domElement.parentNode.removeChild(resources.renderer.domElement);
        report.cleaned.push('Canvas 元素');
      }

      // 3. 清理渲染器
      if (resources.renderer?.dispose) {
        resources.renderer.dispose();
        report.cleaned.push('WebGLRenderer');
      }

      // 4. 根据级别清理其他资源
      if (level !== 'minimal') {
        if (resources.controls?.dispose) {
          resources.controls.dispose();
          report.cleaned.push('控制器');
        }

        if (resources.models || resources.scene) {
          this._cleanupModels(resources, report);
        }

        if (level === 'complete') {
          this._completeCleanup(resources, report);
        }
      }

      console.log('Three.js 快速清理完成', report);
      return report;

    } catch (error) {
      report.errors.push(`清理失败: ${error.message}`);
      console.error('Three.js 清理错误:', error);
      return report;
    }
  }

  /**
   * 清理模型
   */
  static _cleanupModels(resources, report) {
    // 清理场景
    if (resources.scene && resources.scene.isScene) {
      resources.scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(m => m.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      report.cleaned.push('场景对象');
    }

    // 清理模型数组
    if (Array.isArray(resources.models)) {
      resources.models.forEach((model, index) => {
        if (model) {
          this._disposeObject3D(model);
          report.cleaned.push(`模型${index}`);
        }
      });
    }
  }

  /**
   * 完整清理
   */
  static _completeCleanup(resources, report) {
    // 清理纹理
    this._cleanupTextures(resources, report);
    
    // 清理混合器
    if (resources.mixer?.stopAllAction) {
      resources.mixer.stopAllAction();
      report.cleaned.push('动画混合器');
    }

    // 清理光源
    if (Array.isArray(resources.lights)) {
      resources.lights.forEach(light => {
        if (light.dispose) light.dispose();
      });
      report.cleaned.push('光源');
    }
  }

  /**
   * 清理纹理
   */
  static _cleanupTextures(resources, report) {
    // 遍历对象查找纹理
    const findAndDisposeTextures = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      
      Object.values(obj).forEach(value => {
        if (value?.isTexture) {
          value.dispose();
          report.cleaned.push('纹理');
        } else if (value && typeof value === 'object') {
          findAndDisposeTextures(value);
        }
      });
    };
    
    findAndDisposeTextures(resources);
  }

  /**
   * 清理 Object3D
   */
  static _disposeObject3D(object) {
    if (!object) return;
    
    object.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
    
    if (object.parent) {
      object.parent.remove(object);
    }
  }
}