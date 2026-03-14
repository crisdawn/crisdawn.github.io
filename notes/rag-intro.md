---
title: "RAG 系统入门：从原理到实践"
date: "2026-03-10"
tags: [AI, RAG, LLM]
author: 段忆冰
---

## 什么是 RAG？

RAG（Retrieval-Augmented Generation，检索增强生成）是一种将**外部知识检索**与**大语言模型生成**相结合的技术方案。

核心思路：

> 与其把所有知识都塞进模型权重，不如在推理时**动态检索**相关上下文，再交给 LLM 生成答案。

---

## RAG 工作流程

```
用户提问
   ↓
Query Embedding（将问题转为向量）
   ↓
向量检索（从知识库中找 Top-K 相关文档）
   ↓
（可选）Reranking（精排）
   ↓
构造 Prompt（问题 + 检索到的上下文）
   ↓
LLM 生成答案
   ↓
返回结果
```

---

## 关键组件

### 1. 文档切分（Chunking）

将长文档切成固定大小的片段，常见策略：

| 策略 | 说明 |
|------|------|
| 固定长度 | 按 token 数切分，简单但可能截断语义 |
| 语义切分 | 按段落 / 句子边界切分，语义完整 |
| 递归切分 | LangChain 默认，分级尝试切分 |

**经验值**：Chunk Size 500–1000 tokens，Overlap 50–100 tokens。

### 2. Embedding 模型

- OpenAI `text-embedding-3-small`：性价比高，推荐首选
- `BAAI/bge-m3`：开源多语言，中文效果好

### 3. 向量数据库

```python
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings

# 构建索引
vectorstore = Chroma.from_documents(
    documents=chunks,
    embedding=OpenAIEmbeddings(),
    persist_directory="./chroma_db"
)

# 检索
results = vectorstore.similarity_search(query, k=5)
```

---

## 常见优化方向

1. **HyDE**：先让 LLM 生成假设答案，再用假设答案检索
2. **Multi-Query**：将原始问题改写为多个子问题，分别检索后合并
3. **Reranker**：用 cross-encoder 模型对检索结果精排（推荐 `bge-reranker-v2`）
4. **Parent-Child Chunk**：检索细粒度 chunk，但返回其父级大段落给 LLM

---

## 小结

RAG 是目前让 LLM 具备**私有知识**最实用的方案，相比 Fine-tuning：

- 无需重新训练，知识更新成本低
- 可追溯来源，减少幻觉
- 工程实现门槛相对较低

下一篇笔记将介绍如何用 LangChain + FastAPI 搭建一个完整的 RAG 服务。
