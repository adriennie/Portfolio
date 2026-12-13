export default {
  id: "vllm-pagedattention-benchmark",
  card: {
    categories: ["llm"],
    visual: "throughput",
    tone: "amber",
    note: { en: "two baselines, two very different answers", de: "zwei Vergleiche, zwei sehr verschiedene Antworten" },
    kicker: { en: "INFERENCE OPTIMIZATION (2026)", de: "INFERENZOPTIMIERUNG (2026)" },
    summary: {
      en: "At batch 32, vLLM measured 5.06x the Transformers row and 1.43x a separate generate() row.",
      de: "Bei Batch 32 erreichte vLLM das 5,06-Fache des Transformers-Laufs und das 1,43-Fache eines separaten generate()-Laufs."
    },
    chips: ["vLLM", "PyTorch", "Tesla T4"]
  },
  title: "vLLM vs Hugging Face",
  subtitle: "Empirical Inference Benchmarking · NVIDIA Tesla T4 (2026)",
  tagline: "A reproducible notebook suite comparing vLLM PagedAttention with two Hugging Face inference paths across batch sizes, throughput, request rate, and recorded runtime conditions.",
  githubUrl: "https://github.com/adriennie/vllm-pagedattention-benchmark",
  tags: ["vLLM", "PyTorch", "CUDA", "NVIDIA T4", "Qwen 2.5"],
  artifacts: {
    type: "Open Science Artifacts",
    items: [
      "final_vllm_vs_hf_benchmark.csv",
      "results/run_metadata.csv",
      "vllm_vs_hf_final_comparison.png"
    ],
    links: [
      { label: "Combined results CSV", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/final_vllm_vs_hf_benchmark.csv" },
      { label: "Run metadata", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/results/run_metadata.csv" },
      { label: "Benchmark notebook", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/vllm_vs_hf_benchmark.ipynb" },
      { label: "Repository README", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/readme.md" }
    ]
  },
  bottlenecks: [
    {
      challenge: "KV-Cache Memory Fragmentation",
      solution: "PagedAttention maps logical KV-cache blocks to physical GPU blocks rather than requiring one contiguous cache allocation per sequence. This project compares the runtimes, but does not isolate the effect of PagedAttention from scheduling, kernels, and other runtime differences."
    },
    {
      challenge: "Throughput Bottlenecks under Concurrency",
      solution: "The experiment varies request batch size and records aggregate throughput, request rate, and aggregate seconds per generated token per request. It does not measure TTFT, TPOT, or tail-latency percentiles, so these figures should not be read as a production serving latency evaluation."
    }
  ],
  evaluationNotes: "At batch 32, the combined CSV records 877.69 tok/s for vLLM, 173.45 tok/s for the Hugging Face Transformers row (5.06x), and 613.65 tok/s for a separate Hugging Face generate() row (1.43x). These are distinct benchmark paths/runs. The vLLM PyTorch VRAM counters are 0.0 and mean unrecorded memory, not zero usage. Runtime versions and run conditions were not pinned; treat results as notebook measurements, not a controlled serving benchmark.",
  readmeSections: [
    {
      title: "Benchmark results",
      intro: "Checked-in combined CSV values from the Tesla T4 notebook comparison. The two Hugging Face rows are separate paths/runs; the 5.06x and 1.43x batch-32 comparisons use different baselines.",
      image: { src: "https://raw.githubusercontent.com/adriennie/vllm-pagedattention-benchmark/main/vllm_vs_hf_final_comparison.png", alt: "Repository chart comparing vLLM and Hugging Face throughput and memory counters across batch sizes", caption: "Repository plot. The vLLM VRAM counters show zero because memory was not captured; they do not indicate zero GPU memory use." },
      table: {
        headers: ["Batch", "HF Transformers tok/s", "vLLM tok/s", "vLLM / Transformers", "HF generate() tok/s", "vLLM / generate()"],
        rows: [["1", "18.77", "30.05", "1.60x", "19.72", "1.52x"], ["2", "18.19", "50.13", "2.76x", "42.87", "1.17x"], ["4", "36.04", "116.06", "3.22x", "83.91", "1.38x"], ["8", "61.42", "226.98", "3.70x", "163.31", "1.39x"], ["16", "107.00", "270.61", "2.53x", "325.02", "0.83x"], ["32", "173.45", "877.69", "5.06x", "613.65", "1.43x"]]
      }
    },
    {
      title: "Workload and environment",
      bullets: ["Model: Qwen/Qwen2.5-1.5B-Instruct, FP16; batch sizes 1, 2, 4, 8, 16, and 32; up to 128 new tokens with greedy decoding.", "The vLLM notebook uses Engine V0, a 16-token cache block, eager execution, a 2,048-token context limit, and 0.80 GPU memory utilization.", "Recorded run metadata: Python 3.13.15, PyTorch 2.11.0+cu128, CUDA 12.8, NVIDIA Tesla T4. These are observed runtime versions, not pinned requirements."]
    },
    {
      title: "Other recorded metrics and memory notes",
      bullets: ["The CSV also records aggregate request rate and aggregate seconds per generated token per request. The latter is not a per-token latency distribution and does not include TTFT, TPOT, or P95/P99.", "Hugging Face Transformers peak allocated VRAM ranges from 3.47 GB to 3.80 GB across the listed batches. vLLM's CSV allocator counters are 0.0 for every batch and are not a valid memory measurement.", "A common device-level memory measurement is needed for a meaningful GPU memory comparison."]
    },
    {
      title: "Interpretation and limits",
      bullets: ["These are aggregate notebook measurements, not results from a controlled serving benchmark. The recorded seconds/token/request metric is not per-token latency and does not include TTFT, TPOT, or P95/P99.", "Hugging Face results vary by benchmark path: the second batch-32 row is 613.65 tok/s, so the comparison to vLLM is 1.43x, not 5.06x.", "The vLLM VRAM values are recorded as 0.0 by PyTorch allocator counters and must be treated as missing, not real device memory use. A common device-level measurement is needed for memory comparison.", "The test does not isolate PagedAttention from scheduling, kernels, and other runtime differences."]
    }
  ],
  architecture: `Pipeline & Execution Flow:
├── Base Model: Qwen/Qwen2.5-1.5B-Instruct (FP16)
├── Runtime Comparison: Hugging Face Transformers (generate()) vs. vLLM (LLM.generate())
└── Hardware: Google Colab & Kaggle notebooks on NVIDIA Tesla T4 GPUs`,
  stats: [
    { label: "Max Speedup vs. HF Transformers", value: "5.06x Throughput" },
    { label: "Peak Generation", value: "877.69 tok/s (Batch 32)" },
    { label: "Hardware", value: "NVIDIA Tesla T4 (FP16)" }
  ],
  overview: "This suite makes the comparison legible instead of collapsing it into one speedup claim: the same Qwen2.5-1.5B-Instruct workload is replayed across batch sizes 1–32 on a Tesla T4, with separate rows for Transformers and generate(). At batch 32, vLLM reaches 877.69 tok/s; the comparison depends on which Hugging Face path is used.",
  keyModules: [
    { name: "Hugging Face Path", desc: "PyTorch model executed via model.generate() with standard KV memory allocation." },
    { name: "vLLM Path", desc: "vLLM engine utilizing block-managed KV memory with continuous batching." }
  ]
};
