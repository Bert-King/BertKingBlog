---
category: mobile
---

<!--
 * @Author: BertKing
 * @version: 
 * @Date: 2022-02-26 12:02:39
 * @LastEditors: BertKing
 * @LastEditTime: 2022-04-19 11:19:30
 * @FilePath: /BertKingBlog/my-blog/blog/SharedPerferences源码分析.md
 * @Description: 
-->
<!--
 * @Author: BertKing
 * @version: 
 * @Date: 2022-02-26 12:02:39
 * @LastEditors: BertKing
 * @LastEditTime: 2022-02-26 12:03:42
 * @FilePath: /BertKingBlog/my-blog/blog/SharedPerferences源码分析.md
 * @Description: 
-->
[SharedPerferences](https://developer.android.com/training/data-storage/shared-preferences?hl=zh-cn)是Android开发中经常使用的一种轻量级存储方式。本着『知其然知其所以然』的宗旨，我们来探讨一下SharedPerferences的实现过程。

### 1. 基本知识
1. SharedPerferences是以Key-Value(键值对)的形式进行存储的;
2. 其最终存储在xml文件上;
3. SharedPerferences是**线程安全**的，但不是进程安全的(MODE_MULTI_PROCESS是个鸡肋。)

