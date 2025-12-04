import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 验证打包结果...');

const requiredFiles = [
    'lib/index.js',
    'lib/material/index.js',
    'lib/material/ModelMaterial.js',
    'lib/model/index.js',
    'lib/model/ModelControl.js',
    'lib/model/EnvironmentMapping.js',
    'lib/model/ModelLoading.js',
    'lib/special/index.js',
    'lib/special/ModelSpecial.js'
];

let allExists = true;

requiredFiles.forEach(file => {
    if (!fs.existsSync(file)) {
        console.error(`❌ 缺失: ${file}`);
        allExists = false;
    } else {
        console.log(`✅ 存在: ${file}`);
    }
});

if (allExists) {
    console.log('🎉 所有文件打包成功！');
    
    // 检查文件内容
    try {
        const indexContent = fs.readFileSync('lib/index.js', 'utf8');
        if (indexContent.includes('export')) {
            console.log('✅ 入口文件导出正常');
        } else {
            console.error('❌ 入口文件可能有问题');
        }
    } catch (error) {
        console.error('❌ 无法读取入口文件');
    }
} else {
    console.error('❌ 打包验证失败');
    process.exit(1);
}