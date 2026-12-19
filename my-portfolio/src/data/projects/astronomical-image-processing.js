export default {
  id: "astronomical-image-processing",
  card: {
    categories: ["ml"],
    visual: "none",
    title: "Astronomical Denoising: What Went Wrong",
    tone: "copper",
    note: { en: "the one that went all black", de: "das mit den schwarzen Bildern" },
    kicker: { en: "LEARNING PROJECT · DEEP LEARNING (2024 – 2025)", de: "LERNPROJEKT · DEEP LEARNING (2024 – 2025)" },
    summary: {
      en: "My first end-to-end deep learning study. Looking back, the denoiser collapsed to an all-black output and the detection scores were random placeholders, so I treat it as a lesson in evaluation.",
      de: "Meine erste durchgängige Deep-Learning-Studie. Rückblickend lieferte der Denoiser nur schwarze Bilder und die Detektionswerte waren zufällige Platzhalter – heute ein Lehrstück über Evaluation."
    },
    chips: ["TensorFlow / Keras", "Autoencoder", "Evaluation"]
  },
  title: "Astronomical Denoising & Detection",
  subtitle: "Learning Project · Deep Learning (2024 – 2025)",
  tagline: "A convolutional autoencoder and a small YOLO-style detector for noisy telescope images. The headline results did not hold up: this page explains why, and what fixed the denoiser when I ran it again.",
  cover: { src: "projects/astronomical-image-processing/denoising-samples.jpg", width: 1400, height: 900, alt: "Three telescope images in five columns: noisy, non-local means, original autoencoder, residual U-Net, and clean. The original autoencoder’s column is completely black.", caption: "CAE is my original network: all black. Res-U-Net-16 is the rerun. Clean is the target." },
  brief: {
    problem: "Telescope images are noisy. I wanted to clean them up first, then detect objects in the cleaned images.",
    did: "I trained a denoiser and a small detector. Later I went back and checked my own results.",
    found: "The original numbers didn’t hold up: the denoiser output was black. A rerun with a better network fixed it and reached 30.68 dB. The detector is still unproven."
  },
  githubUrl: "https://github.com/adriennie/Astronomical-Image-Processing",
  tags: ["TensorFlow / Keras", "OpenCV", "Python", "Autoencoder"],
  artifacts: {
    type: "Original Artifacts",
    items: [
      "Training and evaluation notebook",
      "LaTeX manuscript (reports the original numbers)",
      "Figures, including the black denoised outputs"
    ],
    links: [
      { label: "Original notebook", url: "https://github.com/adriennie/Astronomical-Image-Processing/blob/66c9aa19ae7afff480e673f8be945a216aa11621/astronomical-image-processing-and-noise-reduction.ipynb" },
      { label: "Follow-up results (CSV)", url: "https://github.com/adriennie/Astronomical-Image-Processing/blob/main/results/results.csv" },
      { label: "Follow-up experiments", url: "https://github.com/adriennie/Astronomical-Image-Processing/blob/main/denoising_experiments.ipynb" }
    ]
  },
  bottlenecks: [
    {
      challenge: "The denoiser learned to output black",
      solution: "Validation loss stopped at 0.0112 within the first epochs and never moved. The images are mostly dark sky, so predicting near-zero everywhere already gives a low mean squared error. The paper's own figures show black \"denoised\" panels, and the difference image |clean − denoised| looks identical to the clean image."
    },
    {
      challenge: "The detection scores were not measured",
      solution: "The detector was trained on all-zero dummy labels, and the reported IoU values come from np.random.uniform(0.4, 0.8) in the notebook. The paper's 0.51 → 0.69 improvement, described as overlap with ground-truth boxes, therefore says nothing about detection."
    },
    {
      challenge: "The headline and baseline numbers were typed in",
      solution: "The notebook plots PSNR and SSIM per test image but never computes the 27.52 dB and 0.88 averages; those values, and every number for DnCNN, U-Net, YOLOv1, and a plain autoencoder, are entered by hand in the comparison chart. The paper says each baseline was tested on the same data, but the notebook never runs them, and two baseline IoU values differ between the chart and the paper. Per-image scores also stay high for a black output, because the images are mostly black."
    }
  ],
  evaluationNotes: "None of the original results should be read as evidence that the method works: the denoiser output collapsed to black, the IoU values were random placeholders, and the baseline numbers were hard-coded. The accompanying paper reports those same numbers. The project stays on this site as a learning project because finding these problems taught me more about evaluation than the original results would have.",
  readmeSections: [
    {
      title: "What was built",
      bullets: [
        "Images from the DeepSpaceYOLO dataset resized to 128 × 128, with synthetic Gaussian noise (σ = 0.2) added as input.",
        "A 49,731-parameter convolutional autoencoder (Conv2D / UpSampling2D, sigmoid output) trained with mean squared error for 20 epochs.",
        "A small CNN that predicts a 16 × 16 grid of box outputs, intended as a YOLO-style detector."
      ]
    },
    {
      title: "The rerun: what fixed the denoiser",
      intro: "In November 2026 I repeated the experiment with one seeded notebook that computes every number. The original network collapsed to black again. A small residual U-Net did not: it has skip connections, predicts the noise instead of the image, uses batch normalisation, and sees fresh noise in every batch. Mean scores over 852 test images:",
      table: {
        headers: ["Method", "PSNR (dB)", "SSIM"],
        rows: [
          ["Noisy input, untouched", "16.62", "0.108"],
          ["Original autoencoder (all black)", "21.96", "0.098"],
          ["Median filter", "24.86", "0.340"],
          ["Non-local means", "25.30", "0.517"],
          ["Residual U-Net, 119,267 parameters", "30.68", "0.710"]
        ]
      }
    },
    {
      title: "What I learned",
      bullets: [
        "Look at the outputs, not just the loss. A flat validation loss and black sample images were visible in the notebook all along.",
        "Pick metrics that a trivial baseline can't win. On mostly-dark images, PSNR rewards predicting darkness, so an all-zero and an identity baseline belong next to every score.",
        "Never let placeholder code produce reportable numbers. Random or dummy values should fail loudly or be labelled in the output itself.",
        "Every number in a table should come from a run that can be re-executed, with its seed and configuration recorded."
      ]
    },
    {
      title: "Next steps",
      bullets: [
        "Test the four changes one at a time. They were only evaluated together, so I can't yet say which one prevents the collapse.",
        "Repeat the follow-up across several seeds and noise levels. It is one saved run with synthetic noise.",
        "Replace the dummy labels with real annotations and report precision, recall, and IoU from actual detections."
      ]
    }
  ],
  architecture: `Original Two-Stage Pipeline:
├── Input: 128 × 128 DeepSpaceYOLO images with synthetic Gaussian noise (σ = 0.2)
├── Denoiser: Convolutional autoencoder trained with MSE; collapsed to near-black output
└── Detector: 16 × 16 grid CNN trained on all-zero dummy labels; never evaluated on real boxes`,
  stats: [{ label: "Denoiser after the rerun", value: "30.68 dB PSNR" }, { label: "Best classic filter, for comparison", value: "25.30 dB PSNR" }, { label: "Original denoiser", value: "All-black output" }],
  overview: "This was my first attempt at an end-to-end deep learning study: denoise noisy telescope images with a convolutional autoencoder, then detect objects in the cleaned images. I originally reported 27.52 dB PSNR, 0.88 SSIM, and a mean IoU rising from 0.51 to 0.69. Re-reading the notebook later, none of those numbers hold up: the denoiser produced near-black images, the IoU values were random, and the comparison baselines were typed in by hand. A seeded rerun later fixed the denoiser; the detector is still unproven.",
  keyModules: [
    { name: "Denoising Autoencoder", desc: "Encoder–decoder network trained with MSE. Its outputs collapsed to near-black, which mostly-dark images make look like a good score." },
    { name: "Grid Detector", desc: "Small CNN predicting a 16 × 16 grid of boxes, trained only on dummy all-zero targets." }
  ]
};
