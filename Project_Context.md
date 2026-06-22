# PROJECT BRIEF: Hunristan AI Judge System

## 1. Overview
Hunristan is a competitive coding platform for students. The "AI Judge" is a fine-tuned Llama-3 model responsible for grading student submissions. It doesn't just check if the code works; it analyzes the logic, efficiency, and code quality.

## 2. The Task
Your goal is to generate a high-quality training dataset for this model. The model must learn how to "Think" like a senior developer before providing a grade.

## 3. Data Format (STRICT)
Each training sample must be a single line in JSONL format with the following structure:
- **Role 'system'**: Defines the AI as the Official Judge.
- **Role 'user'**: Contains the Problem Description, Language, and Submitted Code.
- **Role 'assistant'**: Contains a JSON object with:
  - `thought`: (CRITICAL) A 2-4 sentence internal monologue where the model traces the logic and identifies bugs.
  - `status`: "Pass" or "Fail".
  - `time_complexity`: Big-O notation (e.g., O(N)).
  - `space_complexity`: Big-O notation (e.g., O(1)).
  - `feedback`: Professional, constructive advice for the student.
  - `score`: An integer from 0 to 100.

## 4. The 5 Variant Strategy
For every problem, you must generate 5 distinct versions:
1. **CORRECT**: The gold standard solution.
2. **SYNTAX ERROR**: Common mistakes (missing semicolons, mismatched brackets).
3. **LOGIC ERROR**: The most important type. Code that looks correct but fails on edge cases or has a subtle bug (off-by-one, etc.).
4. **INEFFICIENT**: Code that works but uses a brute-force approach (O(n^2)) instead of the optimal way.
5. **WRONG APPROACH**: Code that solves a different problem or is completely unrelated.

## 5. Tone and Quality
The feedback should be encouraging but technically precise. Use terms like "Memory Leak," "Time Limit Exceeded," and "Pointer Arithmetic" where appropriate.
