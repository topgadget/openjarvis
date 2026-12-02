/**
 * 站点基址单源（迁移准备）：域名不写进代码，由环境变量给（`.env.example` 里的 `BASE_URL`）。
 * 口径·canonical 与 OG 的绝对链接读这一个值；冒烟用的 `BASE` 是另一件事（它指"读哪台服务器"），
 * 两个数不能合并成一条：换主机时 BASE 变（测试目标），BASE_URL 变（对外域名）。
 */
export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
