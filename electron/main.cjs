const {app,BrowserWindow} = require('electron');
const path = require('node:path');
app.whenReady().then(()=>{const win=new BrowserWindow({width:1280,height:800,minWidth:360,minHeight:480,backgroundColor:'#08171d',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});win.setMenuBarVisibility(false);win.loadFile(path.join(__dirname,'../dist/index.html'));win.webContents.setWindowOpenHandler(()=>({action:'deny'}));});
app.on('window-all-closed',()=>app.quit());
