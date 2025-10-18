import { MilvusVectorDatabase } from '@zilliz/claude-context-core'
import { VectorDocument } from '../core/src/vectordb/types';

// --- Configuration ---
const MILVUS_ADDRESS = '127.0.0.1:19530'; // Default Milvus Lite address
const COLLECTION_NAME = `test_collection_${Date.now()}`;
const VECTOR_DIMENSION = 8; // Example dimension

/**
 * A simple delay function.
 * @param ms - The number of milliseconds to wait.
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generates a random vector of a given dimension.
 * @param dim - The dimension of the vector.
 * @returns An array of random numbers.
 */
function generateRandomVector(dim: number): number[] {
  return Array.from({ length: dim }, () => Math.random());
}

/**
 * Main test function to validate Milvus Lite integration.
 */
async function runTest() {
  console.log("🚀 Starting Milvus Lite integration test...");

  const db = new MilvusVectorDatabase({
    address: MILVUS_ADDRESS,
  });

  try {
    // --- 1. Cleanup: Ensure collection does not exist ---
    console.log(`[1/6] Checking for existing collection '${COLLECTION_NAME}'...`);
    if (await db.hasCollection(COLLECTION_NAME)) {
      console.log(`  - Collection found. Dropping it for a clean test run.`);
      await db.dropCollection(COLLECTION_NAME);
      console.log(`  - Collection '${COLLECTION_NAME}' dropped.`);
    } else {
      console.log(`  - Collection does not exist. Good to go.`);
    }

    // --- 2. Create Collection ---
    console.log(`\n[2/6] Creating collection '${COLLECTION_NAME}' with dimension ${VECTOR_DIMENSION}...`);
    await db.createCollection(COLLECTION_NAME, VECTOR_DIMENSION);
    console.log(`  - Collection created successfully.`);

    // --- 3. Insert Data ---
    console.log(`\n[3/6] Preparing and inserting 3 documents...`);
    const documents: VectorDocument[] = [
      {
        id: 'doc1',
        vector: generateRandomVector(VECTOR_DIMENSION),
        content: 'This is the first document.',
        relativePath: 'src/doc1.txt',
        startLine: 1,
        endLine: 5,
        fileExtension: '.txt',
        metadata: { author: 'claude' },
      },
      {
        id: 'doc2',
        vector: generateRandomVector(VECTOR_DIMENSION),
        content: 'This is the second document, related to the first.',
        relativePath: 'src/doc2.txt',
        startLine: 1,
        endLine: 10,
        fileExtension: '.txt',
        metadata: { author: 'claude' },
      },
      {
        id: 'doc3',
        vector: generateRandomVector(VECTOR_DIMENSION),
        content: 'A third, unrelated document.',
        relativePath: 'src/doc3.md',
        startLine: 1,
        endLine: 8,
        fileExtension: '.md',
        metadata: { author: 'assistant' },
      },
    ];
    await db.insert(COLLECTION_NAME, documents);
    console.log(`  - 3 documents inserted.`);

    // Give Milvus a moment to index the new data. In a real app, you might check flush state.
    console.log(`  - Waiting 2 seconds for indexing...`);
    await delay(2000);

    // --- 4. Search ---
    console.log(`\n[4/6] Performing a search...`);
    const queryVector = documents[0].vector; // Search for vectors similar to the first document
    const searchResults = await db.search(COLLECTION_NAME, queryVector, { topK: 2 });

    console.log(`  - Search complete. Found ${searchResults.length} results.`);

    // --- 5. Validate Results ---
    console.log(`\n[5/6] Validating search results...`);
    if (searchResults.length > 0 && searchResults[0].document.id === 'doc1') {
      console.log(`  ✅ Test PASSED: The most similar document is 'doc1' as expected.`);
    } else {
      console.error(`  ❌ Test FAILED: Expected 'doc1' to be the top result, but got '${searchResults[0]?.document.id}'.`);
      console.error('  - Full search results:', JSON.stringify(searchResults, null, 2));
    }

  } catch (error) {
    console.error("\n💥 An error occurred during the test:", error);
  } finally {
    // --- 6. Final Cleanup ---
    console.log(`\n[6/6] Cleaning up...`);
    if (await db.hasCollection(COLLECTION_NAME)) {
      await db.dropCollection(COLLECTION_NAME);
      console.log(`  - Dropped collection '${COLLECTION_NAME}'.`);
    }
    console.log("\n✅ Test finished.");
  }
}

// --- Run the test ---
runTest();
