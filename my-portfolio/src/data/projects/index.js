// One file per project. The order here is the order on the site.
// See "Add a project" in the README for the fields each file needs.
import sibDoc from './sib-doc.js';
import sentinel from './sentinel.js';
import logTriage from './log-triage.js';
import vllmPagedattentionBenchmark from './vllm-pagedattention-benchmark.js';
import vllmLoraExtension from './vllm-lora-extension.js';
import ecoshare from './ecoshare.js';
import swasthya from './swasthya.js';
import astronomicalImageProcessing from './astronomical-image-processing.js';

export const projects = [
  sibDoc,
  sentinel,
  logTriage,
  vllmPagedattentionBenchmark,
  vllmLoraExtension,
  ecoshare,
  swasthya,
  astronomicalImageProcessing,
];

// The few projects shown on the home page. The "All projects" page shows every one.
export const featuredProjects = [sibDoc, sentinel, logTriage, vllmPagedattentionBenchmark];

// The filters on the "All projects" page. A project lists its own in card.categories.
export const categories = [
  { id: 'llm', en: 'LLM systems', de: 'LLM-Systeme' },
  { id: 'ml', en: 'Applied ML', de: 'Angewandtes ML' },
  { id: 'products', en: 'Products', de: 'Produkte' },
];
