import asyncio
import os
from expert_query import generate_answer # Assuming execution context allows this import
import traceback

async def run_test():
    # Mock data to simulate the results from the hybrid search.
    # The structure is (title, section, content, json_data)
    mock_results = [
        ("The Rapid Fat Loss Handbook", "Chapter 3", "Calorie cycling is a method where you alternate between high-calorie and low-calorie days. Lyle McDonald often discusses this in his RFL protocols.", "{}"),
    ]
    test_query = "What is calorie cycling according to Lyle McDonald?"
    
    print(f"Executing AI logic test for query: '{test_query}'")
    
    if not os.getenv("ANTHROPIC_API_KEY"):
        print("\nWARNING: ANTHROPIC_API_KEY is not set. The test may fail due to API access issues.")
        
    try:
        answer = generate_answer(test_query, mock_results)
        print("\nAI Logic Test SUCCESSFUL. Answer received:")
        print("--------------------------------------------------")
        print(answer)
        print("--------------------------------------------------")
    except Exception as e:
        print("\nAI Logic Test FAILED. Exception caught:")
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Detail: {e}")
        print(traceback.format_exc())
        
if __name__ == "__main__":
    asyncio.run(run_test())