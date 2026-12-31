const {defineConfig,devices}=require('@playwright/test')
module.exports=defineConfig({
  testDir:'.',testMatch:'**/*.pw.cjs',workers:2,timeout:25000,
  use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure',locale:'ru-RU'},
  projects:[
    {name:'Android',use:{...devices['Pixel 7'],browserName:'chromium',launchOptions:{executablePath:process.env.LOCAL_CHROME}}},
    {name:'iPhone',use:{...devices['iPhone 13'],browserName:'webkit'}},
    {name:'Desktop',use:{browserName:'firefox'}}
  ],
  reporter:[['list'],['html',{open:'never'}]],
  webServer:{command:'python3 -m http.server 4173 --bind 127.0.0.1 --directory .',url:'http://127.0.0.1:4173/'}
})
