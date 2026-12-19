export default {
  id: "vllm-pagedattention-benchmark",
  card: {
    categories: ["llm"],
    visual: "throughput",
    tone: "gold",
    note: { en: "faster at 32, slower at 4 and 16", de: "schneller bei 32, langsamer bei 4 und 16" },
    kicker: { en: "INFERENCE OPTIMIZATION (2026)", de: "INFERENZOPTIMIERUNG (2026)" },
    summary: {
      en: "In a single session, vLLM reached 3.0× the throughput of Hugging Face at batch 32, but was slower at batches 4 and 16.",
      de: "In einer einzigen Sitzung erreichte vLLM bei Batch 32 den 3,0-fachen Durchsatz von Hugging Face, war bei Batch 4 und 16 aber langsamer."
    },
    chips: ["vLLM", "PyTorch", "Tesla T4"]
  },
  title: "vLLM vs Hugging Face",
  subtitle: "Empirical Inference Benchmarking · NVIDIA Tesla T4 (2026)",
  tagline: "A reproducible notebook suite comparing vLLM PagedAttention with Hugging Face across batch sizes: one single-session comparison with recorded versions, plus earlier exploratory runs.",
  brief: {
    problem: "vLLM is built to generate text faster than Hugging Face. I wanted to know how much faster, and whether that always holds.",
    did: "I ran the same model through both on one Tesla T4, in one session, at four batch sizes.",
    found: "vLLM was 3.0× as fast at batch 32, but slower at 4 and 16. Earlier runs gave anything from 1.43× to 5.06×, so the baseline matters."
  },
  githubUrl: "https://github.com/adriennie/vllm-pagedattention-benchmark",
  tags: ["vLLM", "PyTorch", "CUDA", "NVIDIA T4", "Qwen 2.5"],
  artifacts: {
    type: "Open Science Artifacts",
    items: [
      "phase 2-results/final_vlm_vs_hf_benchmark.csv",
      "final_vllm_vs_hf_benchmark.csv",
      "results/run_metadata.csv",
      "vllm_vs_hf_final_comparison.png"
    ],
    links: [
      { label: "Single-session results CSV", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/phase%202-results/final_vlm_vs_hf_benchmark.csv" },
      { label: "Earlier runs CSV", url: "https://github.com/adriennie/vllm-pagedattention-benchmark/blob/main/final_vllm_vs_hf_benchmark.csv" },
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
  evaluationNotes: "In the single-session run at batch 32, vLLM recorded 858.60 tok/s against 286.29 for Hugging Face (3.0x). Hugging Face also counted the prompt there; counting only new tokens on both sides gives 3.56x. There is one run per batch size. Earlier, the combined CSV recorded 877.69 tok/s for vLLM, 173.45 tok/s for the Hugging Face Transformers row (5.06x), and 613.65 tok/s for a separate Hugging Face generate() row (1.43x). Those were separate sessions without pinned versions, and their vLLM VRAM counters of 0.0 mean unrecorded memory, not zero usage; treat results as notebook measurements, not a controlled serving benchmark.",
  readmeSections: [
    {
      title: "Single-session results",
      intro: "Both runtimes ran in one session on a Tesla T4 with recorded package versions and up to 64 new tokens per request. The recorded Hugging Face figures also count the prompt, so the last two columns recalculate them with new tokens only.",
      table: {
        headers: ["Batch", "HF tok/s (recorded)", "vLLM tok/s", "vLLM / HF", "HF tok/s (new tokens)", "vLLM / HF (new tokens)"],
        rows: [["1", "9.33", "11.97", "1.28x", "7.86", "1.52x"], ["4", "99.64", "54.89", "0.55x", "83.91", "0.65x"], ["16", "403.23", "236.68", "0.59x", "339.56", "0.70x"], ["32", "286.29", "858.60", "3.00x", "241.09", "3.56x"]]
      }
    },
    {
      title: "Earlier runs",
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
  architecture: `How one measurement runs:
├── Prompt: One prompt is repeated to fill batches of 1, 4, 16, and 32
├── Generate: Hugging Face generate() runs first, then vLLM, in the same session on a Tesla T4
├── Measure: Time, tokens, and GPU memory on the device are recorded for each batch
└── Compare: Tokens per second, as recorded and with new tokens only`,
  stats: [
    { label: "Speed at batch 32", value: "3.0x Hugging Face" },
    { label: "Fastest run", value: "858.60 tok/s" },
    { label: "Batches 4 and 16", value: "Slower (0.55x, 0.59x)" }
  ],
  overview: "This suite makes the comparison legible instead of collapsing it into one speedup claim: Qwen2.5-1.5B-Instruct runs at batch sizes from 1 to 32 on a Tesla T4. In a single session, vLLM reaches 858.60 tok/s at batch 32 against 286.29 for Hugging Face, but it is slower at batches 4 and 16. Earlier runs from separate sessions gave anything from 1.43x to 5.06x at batch 32, depending on the Hugging Face run.",
  keyModules: [
    { name: "Hugging Face Path", desc: "PyTorch model executed via model.generate() with standard KV memory allocation." },
    { name: "vLLM Path", desc: "vLLM engine utilizing block-managed KV memory with continuous batching." }
  ]
};
