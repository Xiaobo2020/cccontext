const { MilvusClient } = require("@zilliz/milvus2-sdk-node");
const http = require('http');

// Milvus Connection Config
const client = new MilvusClient({
  address: "localhost:19530",
});

// Function to poll Milvus health endpoint
function checkMilvusHealth(timeout = 90000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    console.log("Waiting for Milvus HTTP service to become healthy...");

    const poll = () => {
      if (Date.now() - startTime > timeout) {
        return reject(new Error(`Milvus health check timed out after ${timeout / 1000} seconds.`));
      }

      const req = http.get("http://localhost:9091/healthz", (res) => {
        if (res.statusCode === 200) {
          console.log("Milvus HTTP service is healthy!");
          resolve();
        } else {
          setTimeout(poll, 2000);
        }
      });

      req.on('error', (e) => {
        setTimeout(poll, 2000);
      });

      req.end();
    };

    poll();
  });
}

// Function to connect to Milvus gRPC with retry
async function connectToMilvusGRPC(retries = 5, delay = 2000) {
    for (let i = 0; i < retries; i++) {
        try {
            console.log(`Attempting to connect to Milvus gRPC server (attempt ${i + 1}/${retries})...`);
            const health = await client.checkHealth();
            console.log("Milvus gRPC server is healthy:", health);
            return; // Success
        } catch (error) {
            if (i === retries - 1) {
                console.error("Failed to connect to Milvus gRPC server after multiple retries.");
                throw error;
            }
            console.log(`gRPC connection failed. Retrying in ${delay / 1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}


async function main() {
  try {
    // 1. Wait for Milvus HTTP health check to pass
    await checkMilvusHealth();

    // 2. Connect to gRPC with retry logic
    await connectToMilvusGRPC(30, 3000);

    // 3. Check if collection "hello_milvus" exists
    const hasCollection = await client.hasCollection({
      collection_name: "hello_milvus",
    });
    console.log(`Does collection 'hello_milvus' exist: ${hasCollection.value}`);

  } catch (error) {
    console.error("An error occurred during the main process:", error);
  } finally {
    // 4. Close the connection
    console.log("Closing Milvus client connection.");
    await client.closeConnection();
  }
}

(async () => {
  await main();
})();
