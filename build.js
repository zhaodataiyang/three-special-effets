import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 在 ES6 模块中获取 __dirname 的等效值
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BuildTool {
    constructor() {
        this.sourceDir = './src';
        this.buildDir = './lib';
    }

    // 清空构建目录
    clean() {
        console.log('🧹 清理构建目录...');
        if (fs.existsSync(this.buildDir)) {
            fs.rmSync(this.buildDir, { recursive: true });
        }
        fs.mkdirSync(this.buildDir);
    }

    // 复制文件到构建目录
    copySourceFiles() {
        console.log('📁 打包源代码文件...');
        this._copyDirectory(this.sourceDir, this.buildDir);
    }

    // 递归复制目录
    _copyDirectory(src, dest) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }

        const files = fs.readdirSync(src);

        files.forEach(file => {
            const srcPath = path.join(src, file);
            const destPath = path.join(dest, file);
            const stat = fs.statSync(srcPath);

            if (stat.isDirectory()) {
                this._copyDirectory(srcPath, destPath);
            } else if (file.endsWith('.js')) {
                fs.copyFileSync(srcPath, destPath);
                console.log(`   📄 打包: ${file}`);
            }
        });
    }

    // 验证打包结果
    validateBuild() {
        console.log('🔍 验证打包结果...');
        const requiredFiles = [
            'index.js',
            'material/index.js',
            'material/ModelMaterial.js',
            'model/index.js',
            'model/ModelControl.js',
            'model/EnvironmentMapping.js',
            'model/ModelLoading.js',
            'special/index.js',
            'special/ModelSpecial.js'
        ];

        let missingFiles = [];

        requiredFiles.forEach(file => {
            const filePath = path.join(this.buildDir, file);
            if (!fs.existsSync(filePath)) {
                missingFiles.push(file);
            }
        });

        if (missingFiles.length > 0) {
            console.error('❌ 缺失文件:', missingFiles);
            process.exit(1);
        }

        console.log('✅ 所有文件打包完成');
        console.log(`📊 打包文件数量: ${this._countFiles(this.buildDir)}`);
    }

    // 统计文件数量
    _countFiles(dir) {
        let count = 0;
        const files = fs.readdirSync(dir);

        files.forEach(file => {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);

            if (stat.isDirectory()) {
                count += this._countFiles(filePath);
            } else if (file.endsWith('.js')) {
                count++;
            }
        });

        return count;
    }

    // 构建流程
    build() {
        console.log('🚀 开始打包 three-special-effects...');

        this.clean();
        this.copySourceFiles();
        this.validateBuild();

        console.log('🎉 打包完成！');
        console.log('📍 输出目录: ./lib');
        console.log('📤 发布命令: npm publish');
    }
}

// 执行构建
new BuildTool().build();