---
title: "示例笔记：Markdown 渲染效果测试"
date: "2026-01-15"
tags: [示例, Markdown]
author: 段忆冰
---

## 前言

这是一篇示例笔记，用于验证 `notes.html` 页面的 Markdown 渲染效果。你可以参考本文件的格式来编写自己的笔记。

---

## 文字样式

普通文本支持 **加粗**、*斜体*、~~删除线~~，以及行内代码 `const x = 42`。

也可以插入 [超链接](https://github.com)。

---

## 代码块

```python
# 一个简单的 RAG 检索示例
from langchain.vectorstores import Chroma
from langchain.embeddings import OpenAIEmbeddings

vectorstore = Chroma(embedding_function=OpenAIEmbeddings())
docs = vectorstore.similarity_search("什么是向量数据库？", k=3)

for doc in docs:
    print(doc.page_content)
```

```typescript
// TypeScript 类型示例
interface Note {
  title: string;
  date: string;
  tags: string[];
  excerpt?: string;
}

const renderNote = (note: Note): string =>
  `<h1>${note.title}</h1>`;
```

---

## 引用

> 好的工程师不只是会写代码，更懂得**什么时候不写代码**。
> — 某位前辈

---

## 列表

**无序列表：**

- 向量数据库选型（Chroma / Qdrant / Weaviate）
- Embedding 模型对比
- Chunk 策略与 Overlap 设置
- Reranker 的使用时机

**有序列表：**

1. 数据预处理与清洗
2. 文档切分（Chunking）
3. Embedding 生成
4. 向量存储与索引
5. 检索 + 重排（Retrieval + Rerank）
6. 生成（Generation）

---

## 表格

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|---------|
| Chroma | 本地部署简单 | 扩展性一般 | 原型 / 小规模 |
| Qdrant | 性能强，支持过滤 | 需要独立部署 | 生产环境 |
| Weaviate | 多模态支持 | 配置复杂 | 大规模检索 |

---

## 小结

Markdown 渲染正常即代表笔记系统配置正确。你可以：

1. 在 `notes/` 目录下新建 `.md` 文件
2. 在文件顶部添加 YAML front matter（标题、日期、标签）
3. 在 `notes/index.json` 注册一条记录

刷新首页即可看到新笔记出现在卡片列表中。
