import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'tests',testMatch:'compat.spec.ts',workers:1,timeout:60000,
 use:{baseURL:'http://127.0.0.1:4173',headless:true},
 projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit'}}],
 webServer:{command:'python3 scripts/serve-preview.py',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI}
});
