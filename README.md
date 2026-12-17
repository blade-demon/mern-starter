# MERN

[![Known Vulnerabilities](https://snyk.io/test/github/blade-demon/mern-starter/badge.svg?targetFile=package.json)](https://snyk.io/test/github/blade-demon/mern-starter?targetFile=package.json) [![JavaScript Style Guide: Good Parts](https://img.shields.io/badge/code%20style-goodparts-brightgreen.svg?style=flat)](https://github.com/dwyl/goodparts "JavaScript The Good Parts") [![contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg?style=flat)](https://github.com/dwyl/esta/issues) [![start with why](https://img.shields.io/badge/start%20with-why%3F-brightgreen.svg?style=flat)](http://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action) [![Build Status](https://travis-ci.com/blade-demon/mern-starter.svg?branch=master)](https://travis-ci.com/blade-demon/mern-starter)
[![Node version](https://img.shields.io/node/v/mongoose.svg?style=flat)](https://npmjs.org/package/mongoose)
[![NPM version](https://img.shields.io/npm/v/mongoose.svg)](https://npmjs.org/package/mongoose)

## What?这是啥？

使用 MongoDB，Express, React, Nodejs 技术栈开发的全栈开发环境，代码部署在 Heroku。

# 本地运行

需要 Node.js 22 或更高版本。

```bash
cp .env.example .env
npm install
npm run dev
```

服务端从 `.env` 读取 MongoDB、Cookie、GitHub、Google 和 Stripe。`.env.example` 里是变量名，不要把密钥写回源码。

# 如何部署

使用 Heroku 部署

```bash
heroku create
git remote add heroku https://git.heroku.com/vast-cove-51363.git
git push heroku master
heroku open
```
