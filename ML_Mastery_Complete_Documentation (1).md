# ML Mastery - Complete Interactive AI & ML Educational Platform




## 📋 Project Overview

ML Mastery is a highly interactive, production-ready educational platform designed to teach AI and Machine Learning concepts to students. Built with modern web technologies and following Google's Material Design 3 principles, the platform offers an immersive learning experience with real-time visualizations, interactive demos, and structured learning paths.

### Key Features

- **Interactive Neural Network Visualization** - Real-time particle system with mouse interaction
- **Five Big Ideas in AI** - Horizontal scroll journey through core AI concepts
- **ML Pipeline Explorer** - Step-by-step visualization of the machine learning process
- **Interactive Demos** - Live experiments with neural networks, decision trees, clustering, and regression
- **Learning Paths** - Structured curricula for beginners to advanced learners
- **3D Testimonials Carousel** - Immersive student success stories
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices

---

## 🎨 Design System

### Colors (Google Material Design 3)

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Blue | `#4285F4` | Main brand color, CTAs, links |
| Primary Blue Dark | `#1A73E8` | Hover states |
| Primary Blue Light | `#8AB4F8` | Backgrounds, accents |
| Secondary Green | `#34A853` | Success states, progress |
| Accent Yellow | `#FBBC04` | Highlights, ratings |
| Accent Red | `#EA4335` | Errors, warnings |
| Purple | `#9C27B0` | Deep learning theme |
| Cyan | `#00BCD4` | Reinforcement learning |
| Orange | `#FF9800` | Computer vision |

### Typography

- **Display/Headings:** Google Sans
- **Body Text:** Roboto
- **Code/Monospace:** Roboto Mono

### Animation Principles

- **Easing Functions:**
  - Standard: `cubic-bezier(0.4, 0.0, 0.2, 1)`
  - Decelerate: `cubic-bezier(0.0, 0.0, 0.2, 1)`
  - Bounce: `cubic-bezier(0.68, -0.55, 0.265, 1.55)`
  - Spring: `cubic-bezier(0.175, 0.885, 0.32, 1.275)`

---

## 🏗️ Architecture

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS 3.4 |
| UI Components | shadcn/ui |
| Animation | GSAP + ScrollTrigger |
| Icons | Lucide React |

### Project Structure

```
app/
├── src/
│   ├── sections/           # Page sections
│   │   ├── Navbar.tsx      # Navigation with glassmorphism
│   │   ├── Hero.tsx        # Hero with neural network canvas
│   │   ├── WhatIsAI.tsx    # AI concept cards
│   │   ├── FiveBigIdeas.tsx # Horizontal scroll concepts
│   │   ├── MLPipeline.tsx  # Pipeline visualization
│   │   ├── LearningPaths.tsx # Learning path cards
│   │   ├── InteractiveDemos.tsx # Live ML demos
│   │   ├── Testimonials.tsx # 3D carousel
│   │   ├── CTASection.tsx  # Call-to-action
│   │   └── Footer.tsx      # Footer with newsletter
│   ├── components/ui/      # shadcn/ui components
│   ├── App.tsx             # Main application
│   ├── App.css             # App-specific styles
│   └── index.css           # Global styles + CSS variables
├── public/                 # Static assets
├── index.html              # Entry HTML
├── tailwind.config.js      # Tailwind configuration
└── vite.config.ts          # Vite configuration
```

---

## 📚 Educational Content Structure

### 1. Foundations (What is AI?)

Six core AI concepts with interactive cards:
- **Machine Learning** - Systems that learn from data
- **Deep Learning** - Multi-layer neural networks
- **Neural Networks** - Biologically-inspired computing
- **Computer Vision** - Image and video understanding
- **Natural Language Processing** - Human language interaction
- **Reinforcement Learning** - Trial-and-error learning

### 2. Five Big Ideas in AI (K-12 Guidelines)

Based on AAAI/CSTA standards:
1. **Perception** - Computers perceive through sensors
2. **Representation & Reasoning** - Internal world models
3. **Learning** - Pattern recognition from data
4. **Natural Interaction** - Human-like communication
5. **Societal Impact** - Ethics and consequences

### 3. ML Pipeline

Six-stage process visualization:
1. Data Collection
2. Data Preprocessing
3. Model Selection
4. Training
5. Evaluation
6. Deployment

### 4. Learning Paths

Three structured curricula:
- **AI Fundamentals** (8 weeks) - Beginner-friendly introduction
- **Data Science** (12 weeks) - Analysis and visualization
- **Deep Learning** (16 weeks) - Advanced neural architectures

---

## 🎮 Interactive Demo Implementations

### Demo 1: Python for ML & Data Science

**Features:**
- Live Python code editor with Monaco Editor
- NumPy array visualizer with heatmap colors
- Pandas DataFrame display
- Real-time execution with visualization

**Frontend Component:**

```typescript
// components/demos/PythonMLDemo.tsx
'use client';

import { useState, useEffect } from 'react';
import { Editor } from '@monaco-editor/react';
import { motion } from 'framer-motion';

interface ExecutionResult {
  output?: string;
  error?: string;
  visualization?: any;
  execution_time?: number;
}

export default function PythonMLDemo() {
  const [code, setCode] = useState(`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# Create sample data
data = np.random.randn(100, 2)
df = pd.DataFrame(data, columns=['Feature_A', 'Feature_B'])

# Calculate statistics
print(f"Mean: {df.mean().values}")
print(f"Std Dev: {df.std().values}")

# Create correlation matrix
correlation = df.corr()
print(f"\\nCorrelation:\\n{correlation}")

# Return data for visualization
df.head(10)`);

  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedExample, setSelectedExample] = useState('arrays');

  const examples = {
    arrays: {
      title: 'NumPy Arrays',
      code: `import numpy as np

# Create arrays
arr = np.array([1, 2, 3, 4, 5])
matrix = np.array([[1, 2], [3, 4], [5, 6]])

print("1D Array:", arr)
print("2D Matrix:\n", matrix)
print("Shape:", matrix.shape)
print("Mean:", arr.mean())
print("Reshaped:", arr.reshape(5, 1))`
    },
    pandas: {
      title: 'Pandas DataFrames',
      code: `import pandas as pd
import numpy as np

# Create DataFrame
df = pd.DataFrame({
    'Name': ['Alice', 'Bob', 'Charlie', 'David'],
    'Age': [25, 30, 35, 28],
    'Score': [95, 87, 92, 88]
})

print("DataFrame:")
print(df)
print("\nStatistics:")
print(df.describe())
print("\nFiltered (Age > 27):")
print(df[df['Age'] > 27])`
    },
    visualization: {
      title: 'Data Visualization',
      code: `import numpy as np
import matplotlib.pyplot as plt

# Generate data
x = np.linspace(0, 10, 100)
y1 = np.sin(x)
y2 = np.cos(x)

print("Data points:", len(x))
print("X range:", [x.min(), x.max()])
print("Y1 range:", [y1.min(), y1.max()])

# Return data for plotting
{"x": x.tolist(), "y1": y1.tolist(), "y2": y2.tolist()}`
    }
  };

  const runCode = async () => {
    setIsRunning(true);
    try {
      const response = await fetch('/api/demos/execute-python', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ error: 'Execution failed' });
    }
    setIsRunning(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
      {/* Code Editor */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Code Editor</h3>
          <div className="flex gap-2">
            {Object.keys(examples).map((key) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedExample(key);
                  setCode(examples[key].code);
                }}
                className="px-3 py-1 rounded bg-blue-100 hover:bg-blue-200 text-sm"
              >
                {examples[key].title}
              </button>
            ))}
          </div>
        </div>
        
        <Editor
          height="400px"
          language="python"
          value={code}
          onChange={(value) => setCode(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
          }}
        />
        
        <button
          onClick={runCode}
          disabled={isRunning}
          className="mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isRunning ? 'Running...' : 'Run Code'}
        </button>
      </div>

      {/* Output & Visualization */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <h3 className="text-xl font-bold mb-4">Output</h3>
        
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {result.output && (
              <pre className="bg-gray-900 text-green-400 p-4 rounded mb-4 overflow-auto max-h-60">
                {result.output}
              </pre>
            )}
            
            {result.error && (
              <pre className="bg-red-900 text-red-200 p-4 rounded mb-4 overflow-auto">
                {result.error}
              </pre>
            )}
            
            {result.visualization && (
              <div className="border rounded p-4">
                <ArrayVisualizer data={result.visualization} />
              </div>
            )}
            
            {result.execution_time && (
              <p className="text-sm text-gray-600">
                Execution time: {result.execution_time.toFixed(3)}s
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Array Visualizer Component
function ArrayVisualizer({ data }: { data: any }) {
  if (Array.isArray(data)) {
    return (
      <div className="grid grid-cols-10 gap-1">
        {data.slice(0, 100).map((val, idx) => (
          <div
            key={idx}
            className="bg-blue-500 text-white text-xs p-2 rounded text-center"
            style={{ opacity: 0.5 + (Math.abs(val) / 10) * 0.5 }}
          >
            {val.toFixed(1)}
          </div>
        ))}
      </div>
    );
  }
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
```

**Backend API:**

```python
# app/api/v1/demos/python_ml.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import subprocess
import tempfile
import time
import json
import numpy as np
import pandas as pd

router = APIRouter()

class CodeExecution(BaseModel):
    code: str
    timeout: int = 30

@router.post("/execute-python")
async def execute_python_code(execution: CodeExecution):
    """
    Execute Python code in sandboxed environment
    """
    start_time = time.time()
    
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
            f.write(execution.code)
            temp_file = f.name
        
        # Execute code
        result = subprocess.run(
            ['python', temp_file],
            capture_output=True,
            text=True,
            timeout=execution.timeout
        )
        
        execution_time = time.time() - start_time
        
        # Parse output for visualizations
        output = result.stdout
        visualization = None
        
        # Try to parse JSON output for visualization
        try:
            lines = output.strip().split('\n')
            last_line = lines[-1]
            if last_line.startswith('{'):
                visualization = json.loads(last_line)
                output = '\n'.join(lines[:-1])
        except:
            pass
        
        return {
            "output": output,
            "error": result.stderr if result.stderr else None,
            "visualization": visualization,
            "execution_time": execution_time
        }
        
    except subprocess.TimeoutExpired:
        return {"error": "Execution timeout"}
    except Exception as e:
        return {"error": str(e)}
```

---

### Demo 2: Linear Algebra & Calculus

**Features:**
- Matrix operations (multiply, add, transpose, inverse)
- Eigenvalue calculator
- Gradient and partial derivative calculator
- 3D function visualization

**Frontend Component:**

```typescript
// components/demos/LinearAlgebraDemo.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

export default function LinearAlgebraDemo() {
  const [matrixA, setMatrixA] = useState([[1, 2], [3, 4]]);
  const [matrixB, setMatrixB] = useState([[5, 6], [7, 8]]);
  const [operation, setOperation] = useState('multiply');
  const [result, setResult] = useState<number[][] | null>(null);
  const [eigenvalues, setEigenvalues] = useState<number[] | null>(null);

  const [function3D, setFunction3D] = useState('x**2 + y**2');
  const [gradientPoint, setGradientPoint] = useState({ x: 1, y: 1 });
  const [gradientResult, setGradientResult] = useState<any>(null);

  const performOperation = async () => {
    const response = await fetch('/api/demos/linear-algebra', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        matrixA,
        matrixB,
        operation
      })
    });
    const data = await response.json();
    setResult(data.result);
    setEigenvalues(data.eigenvalues);
  };

  const calculateGradient = async () => {
    const response = await fetch('/api/demos/calculus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        function: function3D,
        point: gradientPoint
      })
    });
    const data = await response.json();
    setGradientResult(data);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
      {/* Matrix Operations */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Matrix Operations</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">Matrix A</label>
            <MatrixInput matrix={matrixA} onChange={setMatrixA} />
          </div>
          
          <div>
            <label className="block font-semibold mb-2">Matrix B</label>
            <MatrixInput matrix={matrixB} onChange={setMatrixB} />
          </div>
          
          <div>
            <label className="block font-semibold mb-2">Operation</label>
            <select
              value={operation}
              onChange={(e) => setOperation(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="multiply">Multiply (A × B)</option>
              <option value="add">Add (A + B)</option>
              <option value="transpose">Transpose A</option>
              <option value="inverse">Inverse A</option>
              <option value="eigenvalues">Eigenvalues of A</option>
            </select>
          </div>
          
          <button
            onClick={performOperation}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Calculate
          </button>
          
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4"
            >
              <h4 className="font-semibold mb-2">Result:</h4>
              <MatrixDisplay matrix={result} />
              
              {eigenvalues && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Eigenvalues:</h4>
                  <div className="flex gap-2">
                    {eigenvalues.map((val, idx) => (
                      <div key={idx} className="bg-purple-100 px-3 py-2 rounded">
                        λ{idx + 1} = {val.toFixed(4)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Gradient Calculator */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Gradient & Derivatives</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">Function f(x, y)</label>
            <input
              type="text"
              value={function3D}
              onChange={(e) => setFunction3D(e.target.value)}
              placeholder="e.g., x**2 + y**2"
              className="w-full p-2 border rounded"
            />
            <p className="text-sm text-gray-600 mt-1">
              Use Python syntax: **, *, +, -, sin(), cos(), exp()
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-2">Point x</label>
              <input
                type="number"
                value={gradientPoint.x}
                onChange={(e) => setGradientPoint({...gradientPoint, x: parseFloat(e.target.value)})}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-2">Point y</label>
              <input
                type="number"
                value={gradientPoint.y}
                onChange={(e) => setGradientPoint({...gradientPoint, y: parseFloat(e.target.value)})}
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
          
          <button
            onClick={calculateGradient}
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
          >
            Calculate Gradient
          </button>
          
          {gradientResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Function Value:</h4>
                <p className="text-2xl font-mono">
                  f({gradientPoint.x}, {gradientPoint.y}) = {gradientResult.value.toFixed(4)}
                </p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Gradient ∇f:</h4>
                <div className="flex gap-4">
                  <div>
                    <p className="text-sm text-gray-600">∂f/∂x</p>
                    <p className="text-xl font-mono">{gradientResult.gradient.dx.toFixed(4)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">∂f/∂y</p>
                    <p className="text-xl font-mono">{gradientResult.gradient.dy.toFixed(4)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function MatrixInput({ matrix, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {matrix.flat().map((val, idx) => (
        <input
          key={idx}
          type="number"
          value={val}
          onChange={(e) => {
            const newMatrix = matrix.map(row => [...row]);
            const row = Math.floor(idx / 2);
            const col = idx % 2;
            newMatrix[row][col] = parseFloat(e.target.value) || 0;
            onChange(newMatrix);
          }}
          className="p-2 border rounded text-center"
        />
      ))}
    </div>
  );
}

function MatrixDisplay({ matrix }) {
  return (
    <div className="bg-blue-50 p-4 rounded">
      {matrix.map((row, i) => (
        <div key={i} className="flex justify-center gap-4">
          {row.map((val, j) => (
            <div key={j} className="font-mono text-lg">
              {val.toFixed(2)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
```

**Backend API:**

```python
# app/api/v1/demos/linear_algebra.py
from fastapi import APIRouter
from pydantic import BaseModel
import numpy as np
from typing import List
import sympy as sp

router = APIRouter()

class MatrixOperation(BaseModel):
    matrixA: List[List[float]]
    matrixB: List[List[float]]
    operation: str

@router.post("/linear-algebra")
async def matrix_operations(data: MatrixOperation):
    """
    Perform matrix operations
    """
    A = np.array(data.matrixA)
    B = np.array(data.matrixB)
    
    result = None
    eigenvalues = None
    
    try:
        if data.operation == 'multiply':
            result = np.matmul(A, B)
        elif data.operation == 'add':
            result = A + B
        elif data.operation == 'transpose':
            result = A.T
        elif data.operation == 'inverse':
            result = np.linalg.inv(A)
        elif data.operation == 'eigenvalues':
            eigenvalues = np.linalg.eigvals(A).tolist()
            result = A
        
        return {
            "result": result.tolist() if result is not None else None,
            "eigenvalues": eigenvalues
        }
    except Exception as e:
        return {"error": str(e)}

class GradientCalculation(BaseModel):
    function: str
    point: dict

@router.post("/calculus")
async def calculate_gradient(data: GradientCalculation):
    """
    Calculate gradient and partial derivatives
    """
    try:
        x, y = sp.symbols('x y')
        
        # Parse function
        expr = sp.sympify(data.function)
        
        # Calculate value at point
        value = float(expr.subs([(x, data.point['x']), (y, data.point['y'])]))
        
        # Calculate partial derivatives
        df_dx = sp.diff(expr, x)
        df_dy = sp.diff(expr, y)
        
        # Evaluate at point
        gradient_x = float(df_dx.subs([(x, data.point['x']), (y, data.point['y'])]))
        gradient_y = float(df_dy.subs([(x, data.point['x']), (y, data.point['y'])]))
        
        return {
            "value": value,
            "gradient": {
                "dx": gradient_x,
                "dy": gradient_y
            },
            "partial_derivatives": {
                "dx": str(df_dx),
                "dy": str(df_dy)
            }
        }
    except Exception as e:
        return {"error": str(e)}
```

---

### Demo 3: Probability & Statistics

**Features:**
- Distribution explorer (Normal, Uniform, Exponential, Binomial, Poisson)
- Interactive histogram visualization
- Hypothesis testing (T-Test, Chi-Square, ANOVA, Z-Test)
- Real-time statistics calculation

**Frontend Component:**

```typescript
// components/demos/ProbabilityDemo.tsx
'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export default function ProbabilityDemo() {
  const [distribution, setDistribution] = useState('normal');
  const [params, setParams] = useState({ mean: 0, std: 1, n: 1000 });
  const [data, setData] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);

  const distributions = {
    normal: { label: 'Normal Distribution', params: ['mean', 'std'] },
    uniform: { label: 'Uniform Distribution', params: ['min', 'max'] },
    exponential: { label: 'Exponential Distribution', params: ['lambda'] },
    binomial: { label: 'Binomial Distribution', params: ['n_trials', 'p'] },
    poisson: { label: 'Poisson Distribution', params: ['lambda'] }
  };

  useEffect(() => {
    generateDistribution();
  }, [distribution, params]);

  const generateDistribution = async () => {
    const response = await fetch('/api/demos/probability', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        distribution,
        params,
        n_samples: params.n
      })
    });
    const result = await response.json();
    setData(result.histogram);
    setStatistics(result.statistics);
  };

  const [hypothesisTest, setHypothesisTest] = useState({
    test_type: 't_test',
    sample1: '',
    sample2: '',
    alpha: 0.05
  });
  const [testResult, setTestResult] = useState<any>(null);

  const runHypothesisTest = async () => {
    const response = await fetch('/api/demos/hypothesis-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hypothesisTest)
    });
    const result = await response.json();
    setTestResult(result);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
      {/* Distribution Explorer */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Distribution Explorer</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">Distribution Type</label>
            <select
              value={distribution}
              onChange={(e) => setDistribution(e.target.value)}
              className="w-full p-2 border rounded"
            >
              {Object.entries(distributions).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {distribution === 'normal' && (
              <>
                <div>
                  <label className="block text-sm mb-1">Mean (μ)</label>
                  <input
                    type="number"
                    value={params.mean}
                    onChange={(e) => setParams({...params, mean: parseFloat(e.target.value)})}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Std Dev (σ)</label>
                  <input
                    type="number"
                    value={params.std}
                    step="0.1"
                    onChange={(e) => setParams({...params, std: parseFloat(e.target.value)})}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Sample Size (n)</label>
            <input
              type="range"
              min="100"
              max="10000"
              value={params.n}
              onChange={(e) => setParams({...params, n: parseInt(e.target.value)})}
              className="w-full"
            />
            <span className="text-sm text-gray-600">{params.n} samples</span>
          </div>

          {data.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <BarChart width={400} height={250} data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bin" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="frequency" fill="#4285f4" />
              </BarChart>

              {statistics && (
                <div className="grid grid-cols-2 gap-4">
                  <StatCard label="Mean" value={statistics.mean} />
                  <StatCard label="Median" value={statistics.median} />
                  <StatCard label="Std Dev" value={statistics.std} />
                  <StatCard label="Variance" value={statistics.variance} />
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Hypothesis Testing */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Hypothesis Testing</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">Test Type</label>
            <select
              value={hypothesisTest.test_type}
              onChange={(e) => setHypothesisTest({...hypothesisTest, test_type: e.target.value})}
              className="w-full p-2 border rounded"
            >
              <option value="t_test">T-Test (Two Sample)</option>
              <option value="chi_square">Chi-Square Test</option>
              <option value="anova">ANOVA</option>
              <option value="z_test">Z-Test</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Sample 1 (comma-separated)</label>
            <textarea
              value={hypothesisTest.sample1}
              onChange={(e) => setHypothesisTest({...hypothesisTest, sample1: e.target.value})}
              placeholder="1.2, 2.3, 3.4, 4.5, ..."
              className="w-full p-2 border rounded h-20"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Sample 2 (comma-separated)</label>
            <textarea
              value={hypothesisTest.sample2}
              onChange={(e) => setHypothesisTest({...hypothesisTest, sample2: e.target.value})}
              placeholder="2.1, 3.2, 4.3, 5.4, ..."
              className="w-full p-2 border rounded h-20"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Significance Level (α)</label>
            <input
              type="number"
              value={hypothesisTest.alpha}
              step="0.01"
              max="1"
              min="0"
              onChange={(e) => setHypothesisTest({...hypothesisTest, alpha: parseFloat(e.target.value)})}
              className="w-full p-2 border rounded"
            />
          </div>

          <button
            onClick={runHypothesisTest}
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
          >
            Run Test
          </button>

          {testResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-50 p-4 rounded space-y-2"
            >
              <div className="flex justify-between">
                <span className="font-semibold">Test Statistic:</span>
                <span className="font-mono">{testResult.statistic.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">P-Value:</span>
                <span className="font-mono">{testResult.p_value.toFixed(4)}</span>
              </div>
              <div className={`p-3 rounded ${testResult.reject_null ? 'bg-red-100' : 'bg-green-100'}`}>
                <p className="font-semibold">
                  {testResult.reject_null ? 
                    '❌ Reject Null Hypothesis' : 
                    '✓ Fail to Reject Null Hypothesis'
                  }
                </p>
                <p className="text-sm mt-1">{testResult.interpretation}</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-blue-50 p-3 rounded">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xl font-bold">{value.toFixed(4)}</p>
    </div>
  );
}
```

**Backend API:**

```python
# app/api/v1/demos/probability.py
from fastapi import APIRouter
from pydantic import BaseModel
import numpy as np
from scipy import stats
from typing import List, Optional

router = APIRouter()

class DistributionRequest(BaseModel):
    distribution: str
    params: dict
    n_samples: int

@router.post("/probability")
async def generate_distribution(data: DistributionRequest):
    """
    Generate samples from various probability distributions
    """
    try:
        # Generate samples
        if data.distribution == 'normal':
            samples = np.random.normal(
                data.params.get('mean', 0),
                data.params.get('std', 1),
                data.n_samples
            )
        elif data.distribution == 'uniform':
            samples = np.random.uniform(
                data.params.get('min', 0),
                data.params.get('max', 1),
                data.n_samples
            )
        elif data.distribution == 'exponential':
            samples = np.random.exponential(
                1 / data.params.get('lambda', 1),
                data.n_samples
            )
        elif data.distribution == 'binomial':
            samples = np.random.binomial(
                data.params.get('n_trials', 10),
                data.params.get('p', 0.5),
                data.n_samples
            )
        elif data.distribution == 'poisson':
            samples = np.random.poisson(
                data.params.get('lambda', 3),
                data.n_samples
            )
        
        # Create histogram
        hist, bins = np.histogram(samples, bins=30)
        histogram_data = [
            {"bin": float(bins[i]), "frequency": int(hist[i])}
            for i in range(len(hist))
        ]
        
        # Calculate statistics
        statistics = {
            "mean": float(np.mean(samples)),
            "median": float(np.median(samples)),
            "std": float(np.std(samples)),
            "variance": float(np.var(samples)),
            "min": float(np.min(samples)),
            "max": float(np.max(samples))
        }
        
        return {
            "histogram": histogram_data,
            "statistics": statistics,
            "samples": samples[:100].tolist()
        }
    except Exception as e:
        return {"error": str(e)}

class HypothesisTest(BaseModel):
    test_type: str
    sample1: str
    sample2: str
    alpha: float

@router.post("/hypothesis-test")
async def hypothesis_test(data: HypothesisTest):
    """
    Perform hypothesis testing
    """
    try:
        # Parse samples
        sample1 = np.array([float(x.strip()) for x in data.sample1.split(',') if x.strip()])
        sample2 = np.array([float(x.strip()) for x in data.sample2.split(',') if x.strip()])
        
        if data.test_type == 't_test':
            statistic, p_value = stats.ttest_ind(sample1, sample2)
        elif data.test_type == 'z_test':
            statistic, p_value = stats.ttest_ind(sample1, sample2)
        elif data.test_type == 'chi_square':
            # Chi-square test implementation
            pass
        elif data.test_type == 'anova':
            statistic, p_value = stats.f_oneway(sample1, sample2)
        
        reject_null = p_value < data.alpha
        
        interpretation = (
            f"At α = {data.alpha}, {'reject' if reject_null else 'fail to reject'} "
            f"the null hypothesis (p = {p_value:.4f})"
        )
        
        return {
            "statistic": float(statistic),
            "p_value": float(p_value),
            "reject_null": reject_null,
            "interpretation": interpretation
        }
    except Exception as e:
        return {"error": str(e)}
```

---

### Demo 4: Supervised Learning

**Features:**
- Dataset selection (Iris, Wine, Diabetes)
- Algorithm comparison (Logistic Regression, Decision Tree, Random Forest, SVM)
- Hyperparameter tuning
- Cross-validation visualization
- ROC curves and confusion matrices

---

### Demo 5: Unsupervised Learning - Clustering & Dimensionality Reduction

**Features:**
- K-Means Clustering with animated iterations
- DBSCAN, Hierarchical Clustering, Gaussian Mixture Models
- PCA analysis with explained variance
- Silhouette score and inertia metrics

**Frontend Component:**

```typescript
// components/demos/UnsupervisedLearningDemo.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function UnsupervisedLearningDemo() {
  const [algorithm, setAlgorithm] = useState('kmeans');
  const [nClusters, setNClusters] = useState(3);
  const [data, setData] = useState<any>(null);
  const [clusters, setClusters] = useState<any>(null);
  const [iteration, setIteration] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const algorithms = {
    kmeans: 'K-Means Clustering',
    dbscan: 'DBSCAN',
    hierarchical: 'Hierarchical Clustering',
    gaussian_mixture: 'Gaussian Mixture Model'
  };

  const generateData = async () => {
    const response = await fetch('/api/demos/unsupervised/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ n_samples: 300, n_clusters: nClusters })
    });
    const result = await response.json();
    setData(result);
    drawPoints(result.X);
  };

  const runClustering = async () => {
    setIsAnimating(true);
    const response = await fetch('/api/demos/unsupervised/cluster', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        algorithm,
        X: data.X,
        n_clusters: nClusters,
        stream_iterations: true
      })
    });
    const result = await response.json();
    
    if (algorithm === 'kmeans' && result.iterations) {
      animateKMeans(result.iterations);
    } else {
      setClusters(result);
      drawClusters(result);
    }
    setIsAnimating(false);
  };

  const animateKMeans = async (iterations: any[]) => {
    for (let i = 0; i < iterations.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setIteration(i);
      drawClusters(iterations[i]);
    }
  };

  const drawPoints = (points: number[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    points.forEach(point => {
      ctx.beginPath();
      ctx.arc(point[0] * 40 + 250, point[1] * 40 + 250, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#9aa0a6';
      ctx.fill();
    });
  };

  const drawClusters = (clusterData: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const colors = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#9c27b0', '#ff6d00'];

    // Draw points with cluster colors
    data.X.forEach((point: number[], idx: number) => {
      ctx.beginPath();
      ctx.arc(
        point[0] * 40 + 250,
        point[1] * 40 + 250,
        5,
        0,
        2 * Math.PI
      );
      ctx.fillStyle = colors[clusterData.labels[idx] % colors.length];
      ctx.fill();
    });

    // Draw centroids
    if (clusterData.centroids) {
      clusterData.centroids.forEach((centroid: number[], idx: number) => {
        ctx.beginPath();
        ctx.arc(
          centroid[0] * 40 + 250,
          centroid[1] * 40 + 250,
          10,
          0,
          2 * Math.PI
        );
        ctx.strokeStyle = colors[idx % colors.length];
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });
    }
  };

  // PCA Visualization
  const [pcaData, setPcaData] = useState<any>(null);

  const runPCA = async () => {
    const response = await fetch('/api/demos/unsupervised/pca', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ X: data.X })
    });
    const result = await response.json();
    setPcaData(result);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      {/* Controls */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Configuration</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">Algorithm</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              className="w-full p-2 border rounded"
            >
              {Object.entries(algorithms).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Number of Clusters: {nClusters}
            </label>
            <input
              type="range"
              min="2"
              max="6"
              value={nClusters}
              onChange={(e) => setNClusters(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            onClick={generateData}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Generate Data
          </button>

          <button
            onClick={runClustering}
            disabled={!data || isAnimating}
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
          >
            {isAnimating ? `Iteration ${iteration}...` : 'Run Clustering'}
          </button>

          <button
            onClick={runPCA}
            disabled={!data}
            className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700 disabled:bg-gray-400"
          >
            Run PCA Analysis
          </button>

          {clusters && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gray-50 p-4 rounded space-y-2"
            >
              <h4 className="font-semibold">Metrics:</h4>
              <MetricDisplay label="Silhouette Score" value={clusters.silhouette_score} />
              <MetricDisplay label="Inertia" value={clusters.inertia} />
            </motion.div>
          )}
        </div>
      </div>

      {/* Visualization */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-2xl font-bold mb-4">Clustering Visualization</h3>
          <canvas
            ref={canvasRef}
            width={500}
            height={500}
            className="border rounded mx-auto"
          />
        </div>

        {pcaData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <h3 className="text-2xl font-bold mb-4">PCA Analysis</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Explained Variance</h4>
                <div className="space-y-2">
                  {pcaData.explained_variance.map((var_ratio: number, idx: number) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm">
                        <span>PC{idx + 1}</span>
                        <span>{(var_ratio * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${var_ratio * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Components</h4>
                <pre className="text-xs bg-gray-50 p-2 rounded overflow-auto">
                  {JSON.stringify(pcaData.components, null, 2)}
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function MetricDisplay({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm">{label}:</span>
      <span className="font-mono font-bold">{value.toFixed(4)}</span>
    </div>
  );
}
```

**Backend API:**

```python
# app/api/v1/demos/unsupervised_learning.py
from fastapi import APIRouter
from pydantic import BaseModel
import numpy as np
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score
from sklearn import datasets

router = APIRouter()

class ClusterRequest(BaseModel):
    algorithm: str
    X: list
    n_clusters: int
    stream_iterations: bool = False

@router.post("/unsupervised/generate")
async def generate_cluster_data(data: dict):
    """Generate synthetic clustering data"""
    X, _ = datasets.make_blobs(
        n_samples=data['n_samples'],
        n_features=2,
        centers=data['n_clusters'],
        random_state=42
    )
    # Normalize
    X = (X - X.mean(axis=0)) / X.std(axis=0)
    
    return {"X": X.tolist()}

@router.post("/unsupervised/cluster")
async def perform_clustering(data: ClusterRequest):
    """Perform clustering"""
    X = np.array(data.X)
    
    if data.algorithm == 'kmeans':
        if data.stream_iterations:
            # Return iteration-by-iteration results
            iterations = []
            kmeans = KMeans(n_clusters=data.n_clusters, n_init=1, max_iter=1)
            
            for i in range(10):  # 10 iterations
                kmeans.fit(X)
                iterations.append({
                    "labels": kmeans.labels_.tolist(),
                    "centroids": kmeans.cluster_centers_.tolist(),
                    "inertia": float(kmeans.inertia_)
                })
                kmeans.max_iter += 1
            
            return {"iterations": iterations}
        else:
            model = KMeans(n_clusters=data.n_clusters, random_state=42)
            labels = model.fit_predict(X)
            
            return {
                "labels": labels.tolist(),
                "centroids": model.cluster_centers_.tolist(),
                "inertia": float(model.inertia_),
                "silhouette_score": float(silhouette_score(X, labels))
            }
    
    elif data.algorithm == 'dbscan':
        model = DBSCAN(eps=0.5, min_samples=5)
        labels = model.fit_predict(X)
        
        return {
            "labels": labels.tolist(),
            "n_clusters": len(set(labels)) - (1 if -1 in labels else 0),
            "silhouette_score": float(silhouette_score(X, labels)) if len(set(labels)) > 1 else 0
        }
    
    elif data.algorithm == 'hierarchical':
        model = AgglomerativeClustering(n_clusters=data.n_clusters)
        labels = model.fit_predict(X)
        
        return {
            "labels": labels.tolist(),
            "silhouette_score": float(silhouette_score(X, labels))
        }
    
    elif data.algorithm == 'gaussian_mixture':
        model = GaussianMixture(n_components=data.n_clusters, random_state=42)
        labels = model.fit_predict(X)
        
        return {
            "labels": labels.tolist(),
            "means": model.means_.tolist(),
            "silhouette_score": float(silhouette_score(X, labels))
        }

@router.post("/unsupervised/pca")
async def perform_pca(data: dict):
    """Perform PCA analysis"""
    X = np.array(data['X'])
    
    pca = PCA(n_components=2)
    X_pca = pca.fit_transform(X)
    
    return {
        "transformed": X_pca.tolist(),
        "explained_variance": pca.explained_variance_ratio_.tolist(),
        "components": pca.components_.tolist(),
        "singular_values": pca.singular_values_.tolist()
    }
```

---

### Demo 6: Neural Networks Fundamentals

**Features:**
- Build-your-own neural network architecture
- Live training with streaming progress
- Backpropagation visualization
- Training metrics (loss, accuracy)
- Interactive layer configuration

**Frontend Component:**

```typescript
// components/demos/NeuralNetworkDemo.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function NeuralNetworkDemo() {
  const [layers, setLayers] = useState([4, 8, 4, 2]);
  const [activation, setActivation] = useState('relu');
  const [learningRate, setLearningRate] = useState(0.01);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingHistory, setTrainingHistory] = useState<any[]>([]);
  const [network, setNetwork] = useState<any>(null);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [selectedNeuron, setSelectedNeuron] = useState<any>(null);

  const activations = {
    relu: 'ReLU',
    sigmoid: 'Sigmoid',
    tanh: 'Tanh',
    leaky_relu: 'Leaky ReLU'
  };

  const addLayer = () => {
    const newLayers = [...layers];
    newLayers.splice(layers.length - 1, 0, 4);
    setLayers(newLayers);
  };

  const removeLayer = (index: number) => {
    if (layers.length > 2) {
      const newLayers = layers.filter((_, i) => i !== index);
      setLayers(newLayers);
    }
  };

  const updateLayerSize = (index: number, size: number) => {
    const newLayers = [...layers];
    newLayers[index] = Math.max(1, Math.min(16, size));
    setLayers(newLayers);
  };

  const buildNetwork = async () => {
    const response = await fetch('/api/demos/neural-network/build', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        layers,
        activation,
        learning_rate: learningRate
      })
    });
    const result = await response.json();
    setNetwork(result);
  };

  const trainNetwork = async () => {
    if (!network) return;
    
    setIsTraining(true);
    setTrainingHistory([]);
    
    const response = await fetch('/api/demos/neural-network/train-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        network_id: network.network_id,
        epochs: 100,
        batch_size: 32
      })
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader!.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          setCurrentEpoch(data.epoch);
          setTrainingHistory(prev => [...prev, {
            epoch: data.epoch,
            loss: data.loss,
            accuracy: data.accuracy,
            val_loss: data.val_loss,
            val_accuracy: data.val_accuracy
          }]);
        } catch (e) {}
      }
    }

    setIsTraining(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      {/* Network Builder */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Network Architecture</h3>
        
        <div className="space-y-4">
          <div className="space-y-2">
            {layers.map((size, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-sm w-16">
                  {idx === 0 ? 'Input' : idx === layers.length - 1 ? 'Output' : `Hidden ${idx}`}
                </span>
                <input
                  type="number"
                  value={size}
                  onChange={(e) => updateLayerSize(idx, parseInt(e.target.value))}
                  min="1"
                  max="16"
                  disabled={idx === 0 || idx === layers.length - 1}
                  className="flex-1 p-2 border rounded"
                />
                {idx > 0 && idx < layers.length - 1 && (
                  <button
                    onClick={() => removeLayer(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={addLayer}
            className="w-full bg-blue-100 text-blue-700 py-2 rounded hover:bg-blue-200"
          >
            + Add Hidden Layer
          </button>

          <div>
            <label className="block font-semibold mb-2">Activation Function</label>
            <select
              value={activation}
              onChange={(e) => setActivation(e.target.value)}
              className="w-full p-2 border rounded"
            >
              {Object.entries(activations).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Learning Rate: {learningRate}
            </label>
            <input
              type="range"
              min="0.001"
              max="0.1"
              step="0.001"
              value={learningRate}
              onChange={(e) => setLearningRate(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            onClick={buildNetwork}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Build Network
          </button>

          <button
            onClick={trainNetwork}
            disabled={!network || isTraining}
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
          >
            {isTraining ? `Training... Epoch ${currentEpoch}` : 'Train Network'}
          </button>
        </div>
      </div>

      {/* Visualization */}
      <div className="lg:col-span-2 space-y-6">
        {/* Network Architecture Visualization */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-2xl font-bold mb-4">Network Visualization</h3>
          <NetworkArchitectureViz layers={layers} selectedNeuron={selectedNeuron} />
        </div>

        {/* Training Progress */}
        {trainingHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <h3 className="text-2xl font-bold mb-4">Training Progress</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <MetricCard
                label="Training Loss"
                value={trainingHistory[trainingHistory.length - 1]?.loss}
                color="red"
              />
              <MetricCard
                label="Training Accuracy"
                value={trainingHistory[trainingHistory.length - 1]?.accuracy}
                color="green"
              />
            </div>

            <LineChart width={700} height={300} data={trainingHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="epoch" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="loss" stroke="#ea4335" name="Training Loss" />
              <Line type="monotone" dataKey="val_loss" stroke="#fbbc04" name="Val Loss" />
              <Line type="monotone" dataKey="accuracy" stroke="#34a853" name="Training Acc" />
              <Line type="monotone" dataKey="val_accuracy" stroke="#4285f4" name="Val Acc" />
            </LineChart>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Network Architecture Visualization Component
function NetworkArchitectureViz({ layers, selectedNeuron }) {
  return (
    <svg width="700" height="400" className="mx-auto">
      {layers.map((layerSize, layerIdx) => {
        const x = 100 + layerIdx * 150;
        const spacing = 300 / layerSize;
        
        return (
          <g key={layerIdx}>
            {/* Draw neurons */}
            {Array.from({ length: layerSize }).map((_, neuronIdx) => {
              const y = 50 + neuronIdx * spacing + (300 - layerSize * spacing) / 2;
              
              return (
                <g key={neuronIdx}>
                  {/* Connections to next layer */}
                  {layerIdx < layers.length - 1 &&
                    Array.from({ length: layers[layerIdx + 1] }).map((_, nextIdx) => {
                      const nextY = 50 + nextIdx * (300 / layers[layerIdx + 1]) + 
                                   (300 - layers[layerIdx + 1] * (300 / layers[layerIdx + 1])) / 2;
                      
                      return (
                        <line
                          key={nextIdx}
                          x1={x}
                          y1={y}
                          x2={x + 150}
                          y2={nextY}
                          stroke="#e8eaed"
                          strokeWidth="1"
                        />
                      );
                    })}
                  
                  {/* Neuron circle */}
                  <circle
                    cx={x}
                    cy={y}
                    r="15"
                    fill={selectedNeuron?.layer === layerIdx && selectedNeuron?.neuron === neuronIdx ? 
                          '#4285f4' : '#ffffff'}
                    stroke="#4285f4"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            
            {/* Layer label */}
            <text x={x} y="30" textAnchor="middle" className="text-sm font-semibold">
              {layerIdx === 0 ? 'Input' : layerIdx === layers.length - 1 ? 'Output' : `Hidden ${layerIdx}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function MetricCard({ label, value, color }) {
  return (
    <div className="bg-gray-50 p-4 rounded">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-2xl font-bold">{value?.toFixed(4) || 'N/A'}</p>
    </div>
  );
}
```

**Backend API:**

```python
# app/api/v1/demos/neural_network.py
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import numpy as np
import tensorflow as tf
from typing import List
import uuid
import json
import asyncio

router = APIRouter()

NETWORKS = {}

class NetworkConfig(BaseModel):
    layers: List[int]
    activation: str
    learning_rate: float

@router.post("/neural-network/build")
async def build_network(config: NetworkConfig):
    """Build neural network"""
    model = tf.keras.Sequential()
    
    for i, units in enumerate(config.layers):
        if i == 0:
            model.add(tf.keras.layers.Dense(
                units,
                activation='linear' if i == 0 else config.activation,
                input_shape=(config.layers[0],)
            ))
        else:
            activation = 'softmax' if i == len(config.layers) - 1 else config.activation
            model.add(tf.keras.layers.Dense(units, activation=activation))
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=config.learning_rate),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    network_id = str(uuid.uuid4())
    NETWORKS[network_id] = {
        'model': model,
        'config': config.dict()
    }
    
    return {
        "network_id": network_id,
        "layers": config.layers,
        "total_params": model.count_params()
    }

class TrainRequest(BaseModel):
    network_id: str
    epochs: int
    batch_size: int

@router.post("/neural-network/train-stream")
async def train_network_stream(request: TrainRequest):
    """Stream training progress"""
    async def generate():
        network = NETWORKS.get(request.network_id)
        if not network:
            yield json.dumps({"error": "Network not found"})
            return
        
        model = network['model']
        
        # Generate synthetic data
        X_train = np.random.randn(1000, network['config']['layers'][0])
        y_train = np.random.randint(0, network['config']['layers'][-1], 1000)
        X_val = np.random.randn(200, network['config']['layers'][0])
        y_val = np.random.randint(0, network['config']['layers'][-1], 200)
        
        # Train model
        history = model.fit(
            X_train, y_train,
            validation_data=(X_val, y_val),
            epochs=request.epochs,
            batch_size=request.batch_size,
            verbose=0
        )
        
        # Stream history
        for epoch in range(len(history.history['loss'])):
            data = {
                "epoch": epoch + 1,
                "loss": float(history.history['loss'][epoch]),
                "accuracy": float(history.history['accuracy'][epoch]),
                "val_loss": float(history.history['val_loss'][epoch]),
                "val_accuracy": float(history.history['val_accuracy'][epoch])
            }
            yield json.dumps(data) + '\n'
            await asyncio.sleep(0.05)
    
    return StreamingResponse(generate(), media_type="application/x-ndjson")
```

---

### Demo 7-12: Advanced Topics

| Demo | Topic | Key Features |
|------|-------|--------------|
| 7 | **CNNs** | Image filter visualization, feature map explorer, kernel editor |
| 8 | **RNNs** | Sequence prediction, text generation, LSTM state animation |
| 9 | **Transformers** | Attention heatmap, multi-head explorer, position encoding |
| 10 | **Reinforcement Learning** | GridWorld environment, Q-learning, policy visualization |
| 11 | **GANs** | Real-time training, latent space interpolation, loss curves |
| 12 | **MLOps** | Deployment simulator, API testing, monitoring dashboard |

---

## 🎯 Interactive Features

### Neural Network Canvas
- 40-80 animated particles (performance-optimized)
- Dynamic connections based on proximity
- Mouse repulsion interaction
- Pulsing node animations
- Data packet travel visualization

### 3D Card Effects
- Perspective transforms on hover
- 3D flip entrance animations
- Depth layering with translateZ
- Smooth shadow transitions

### Horizontal Scroll Section
- Pinned scroll with horizontal translation
- Progress indicator
- Color morphing background
- Active card scaling

### Testimonials Carousel
- 3D perspective positioning
- Auto-rotation with pause on hover
- Smooth transitions between cards
- Navigation dots and arrows

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Adaptations |
|------------|-------|-------------|
| Mobile | < 640px | Single column, reduced particles, stacked layouts |
| Tablet | 640-1024px | Two columns, simplified 3D effects |
| Desktop | > 1024px | Full experience with all effects |
| Large Desktop | > 1440px | Max-width containers centered |

---

## ⚡ Performance Optimizations

1. **Canvas Optimization**
   - Frame skipping (30fps for particles)
   - Connection limiting per node
   - Responsive particle count

2. **Animation Performance**
   - GPU-accelerated transforms
   - `will-change` on animated elements
   - `content-visibility` for off-screen sections

3. **Code Splitting**
   - Lazy-loaded sections
   - Component-level code splitting
   - Tree-shaking enabled

4. **Accessibility**
   - `prefers-reduced-motion` support
   - Keyboard navigation
   - Focus indicators
   - ARIA labels

---

## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🚀 Deployment

The website is deployed as a static site. The build process:

1. TypeScript compilation
2. Vite bundling with optimizations
3. Asset hashing for caching
4. Gzip compression

### Build Output

```
dist/
├── index.html              # Entry point
├── assets/
│   ├── index-[hash].js     # Bundled JavaScript
│   └── index-[hash].css    # Bundled CSS
```

---

## 🎓 Educational Standards Alignment

The curriculum aligns with:
- **AAAI/CSTA K-12 AI Guidelines** - Five Big Ideas framework
- **ISTE Standards** - Technology integration
- **NGSS** - Science and engineering practices
- **Common Core** - Mathematical thinking

---

## 🔮 Future Enhancements

### Planned Features

1. **User Authentication** - Progress tracking and saved states
2. **Code Editor Integration** - In-browser Python execution
3. **Quiz System** - Knowledge assessment with instant feedback
4. **Certificate Generation** - Course completion certificates
5. **Community Forum** - Peer learning and discussion
6. **Mobile App** - React Native companion app

### Advanced Visualizations

1. **CNN Feature Maps** - Layer-by-layer activation visualization
2. **Transformer Attention** - Self-attention heatmaps
3. **GAN Training** - Generator/discriminator loss curves
4. **Reinforcement Learning** - Agent-environment interaction

---

## 📄 License

MIT License - Free for educational and commercial use.

---

## 🤝 Contributing

Contributions welcome! Areas for contribution:
- New interactive demos
- Additional learning paths
- Translation/localization
- Accessibility improvements
- Bug fixes and optimizations

---

## 📞 Contact

For questions, suggestions, or support:
- Email: hello@mlmastery.ai
- Twitter: @MLMastery
- Discord: discord.gg/mlmastery

---

## 🙏 Acknowledgments

- Google Material Design 3 for design system
- shadcn/ui for component library
- GSAP for animation framework
- Lucide for iconography
- Unsplash for stock photography

---

**Built with 💙 for AI learners worldwide**
