# 使用 Docker 快速在本地启动 Milvus

使用 Docker Compose 是在本地启动 Milvus 最快速、最推荐的方式。Milvus 官方提供了 `docker-compose` 的配置，可以一键启动 Milvus 及其所需的所有依赖（如 etcd 和 MinIO）。

### 为什么使用 Docker Compose？

Milvus 独立部署（Standalone）模式包含三个核心组件：
1.  **Milvus 服务**: 核心的向量数据库服务。
2.  **etcd**: 用于存储 Milvus 内部的元数据。
3.  **MinIO**: 用于存储日志、索引等大数据文件。

`docker-compose` 会自动为你管理这三个服务的容器，包括它们的网络连接和数据存储，大大简化了部署过程。

---

### 快速启动步骤

你只需要执行两个命令就可以启动 Milvus。

#### 第 1 步：下载 `docker-compose.yml` 配置文件

首先，需要获取官方的配置文件。打开你的终端，执行以下命令：

```bash
wget https://github.com/milvus-io/milvus/releases/download/v2.4.4/milvus-standalone-docker-compose.yml -O docker-compose.yml
```

*   **命令解释**:
    *   `wget` 是一个下载文件的命令。
    *   这个 URL 指向 Milvus v2.4.4 版本的独立部署配置文件。这是一个稳定且推荐的版本。
    *   `-O docker-compose.yml` 将下载的文件重命名为 `docker-compose.yml`，这是 `docker-compose` 命令默认识别的文件名。

#### 第 2 步：启动 Milvus 服务

在存放 `docker-compose.yml` 文件的目录下，执行以下命令：

```bash
docker-compose up -d
```

*   **命令解释**:
    *   `docker-compose up` 会根据 `docker-compose.yml` 文件的定义，创建并启动所有服务。
    *   `-d` (detached mode) 参数表示在后台运行容器。这样你的终端就不会被日志占用了。

执行此命令后，Docker 会开始拉取所需的三个镜像（`milvusdb/milvus`, `minio/minio`, `etcd`)，这可能需要几分钟时间，具体取决于你的网络速度。拉取完成后，容器会自动启动。

---

### 如何验证 Milvus 是否成功启动？

你可以通过以下命令检查容器的运行状态：

```bash
docker ps
```

如果你看到类似下面的三个容器都在运行（`STATUS` 为 `Up ...`），那就说明 Milvus 已经成功启动了：

```
               NAMES                            STATUS
milvus-standalone-1   ...   Up 2 minutes (healthy) ...
milvus-minio-1        ...   Up 2 minutes (healthy) ...
milvus-etcd-1         ...   Up 2 minutes (healthy) ...
```

---

### 如何连接到 Milvus？

一旦 Milvus 启动，你就可以通过 SDK 连接到它了。

*   **默认地址**: `localhost`
*   **默认端口**: `19530`

这是一个基于 **Node.js** 的连接测试代码。首先，你需要安装 Milvus 的 Node.js SDK：

```bash
npm install @zilliz/milvus2-sdk-node
```

然后，可以使用下面的代码进行测试：

```javascript
const { MilvusClient } = require("@zilliz/milvus2-sdk-node");

// Milvus 连接配置
const client = new MilvusClient({
  address: "localhost:19530",
});

async function main() {
  try {
    // 1. 检查 Milvus 服务健康状态
    const health = await client.checkHealth();
    console.log("Milvus server health:", health);

    // 2. 检查是否存在名为 "hello_milvus" 的 collection
    const hasCollection = await client.hasCollection({
      collection_name: "hello_milvus",
    });
    console.log(`Does collection 'hello_milvus' exist: ${hasCollection.value}`);

  } catch (error) {
    console.error("An error occurred:", error);
  } finally {
    // 3. 关闭连接
    client.close();
  }
}

main();
```

### 如何停止和清理？

当你不需要使用 Milvus 时，可以使用以下命令来停止并移除所有相关的容器和网络：

```bash
docker-compose down
```

如果你还想删除存储在本地的数据卷（**注意：这会删除所有数据**），可以执行：

```bash
docker-compose down -v
```
