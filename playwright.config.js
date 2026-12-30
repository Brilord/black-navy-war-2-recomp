import {defineConfig,devices} from '@playwright/test';
const custom=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:undefined;
export default defineConfig({testDir:'./tests',testMatch:'*.spec.js',timeout:75000,workers:2,use:{headless:true,launchOptions:custom},projects:[
{name:'desktop',use:{viewport:{width:1280,height:800}}},
{name:'pixel-portrait',use:{...devices['Pixel 7'],viewport:{width:412,height:915}}},
{name:'pixel-landscape',use:{...devices['Pixel 7'],viewport:{width:915,height:412},screen:{width:915,height:412}}},
{name:'compact',use:{...devices['Pixel 5'],viewport:{width:360,height:640}}}
]});
