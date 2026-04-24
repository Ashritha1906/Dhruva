import chromadb
from chromadb.utils import embedding_functions
import os

CHROMA_PATH = "./test_chroma_db"
try:
    print("Initializing ChromaDB PersistentClient...")
    client = chromadb.PersistentClient(path=CHROMA_PATH)
    print("Success.")
    
    print("Setting up EmbeddingFunction...")
    ef = embedding_functions.DefaultEmbeddingFunction()
    print("Success.")
    
    print("Getting or creating collection...")
    collection = client.get_or_create_collection(name="test_collection", embedding_function=ef)
    print(f"Success. Collection count: {collection.count()}")
    
except Exception as e:
    print(f"FAILED: {e}")
    import traceback
    traceback.print_exc()
finally:
    if os.path.exists(CHROMA_PATH):
        import shutil
        # shutil.rmtree(CHROMA_PATH) # Keep it for now to see if it was created
