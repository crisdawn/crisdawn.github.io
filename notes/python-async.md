---
title: "Python 异步编程：asyncio 实用指南"
date: "2026-02-20"
tags: [Python, 异步, 并发]
author: 段忆冰
---

## 为什么需要异步？

Python 的 GIL 限制了真正的多线程 CPU 并行，但对于 **I/O 密集型** 任务（网络请求、数据库查询、文件读写），异步编程可以极大提升吞吐量。

---

## 基础概念

| 概念 | 说明 |
|------|------|
| `coroutine` | 用 `async def` 定义的函数 |
| `event loop` | 调度和运行协程的循环 |
| `await` | 挂起当前协程，让出控制权 |
| `Task` | 包装协程，允许并发运行 |

---

## 最小示例

```python
import asyncio

async def fetch_data(url: str) -> str:
    # 模拟 I/O 等待
    await asyncio.sleep(1)
    return f"data from {url}"

async def main():
    # 并发执行三个请求
    results = await asyncio.gather(
        fetch_data("https://api.example.com/a"),
        fetch_data("https://api.example.com/b"),
        fetch_data("https://api.example.com/c"),
    )
    for r in results:
        print(r)

asyncio.run(main())
```

> `asyncio.gather` 是并发执行多个协程最常用的方式，总耗时 ≈ 最慢那个任务的耗时。

---

## 实际场景：并发 HTTP 请求

```python
import asyncio
import httpx

async def get_json(client: httpx.AsyncClient, url: str) -> dict:
    resp = await client.get(url, timeout=10)
    resp.raise_for_status()
    return resp.json()

async def fetch_all(urls: list[str]) -> list[dict]:
    async with httpx.AsyncClient() as client:
        tasks = [get_json(client, url) for url in urls]
        return await asyncio.gather(*tasks, return_exceptions=True)
```

---

## 常见陷阱

### 1. 在 async 函数中调用阻塞操作

```python
# ❌ 错误：time.sleep 会阻塞事件循环
async def bad():
    time.sleep(1)

# ✅ 正确：使用 asyncio.sleep
async def good():
    await asyncio.sleep(1)
```

### 2. 在同步代码中运行协程

```python
# ❌ 直接调用协程不会执行
result = my_coroutine()

# ✅ 用 asyncio.run 运行入口
result = asyncio.run(my_coroutine())
```

### 3. 忘记 await

```python
# ❌ 返回的是协程对象，不是结果
data = fetch_data(url)

# ✅
data = await fetch_data(url)
```

---

## 与 FastAPI 结合

FastAPI 原生支持 async：

```python
from fastapi import FastAPI
import httpx

app = FastAPI()

@app.get("/proxy")
async def proxy(url: str):
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
    return resp.json()
```

---

## 小结

- 异步适合 **I/O 密集型**任务，CPU 密集型请用 `multiprocessing`
- `asyncio.gather` 并发，`asyncio.wait` 更灵活
- 生产环境推荐 `httpx` 替代 `requests`，`asyncpg` 替代同步数据库驱动
