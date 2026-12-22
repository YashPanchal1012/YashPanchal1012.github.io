// Every claim here is checked against the project's report, repository or confirmed notes.
// Paths are relative to the site root.

import {
  Binary,
  Bot,
  Box,
  Brain,
  Camera,
  Carrot,
  ChefHat,
  Combine,
  Dices,
  Eye,
  FileDiff,
  GalleryHorizontal,
  Hand,
  Image as ImageIcon,
  Images,
  Keyboard,
  ListChecks,
  Move,
  ScanEye,
  ScanText,
  Search,
  ShieldAlert,
  Smartphone,
  Tag,
  TrainTrack,
  TriangleAlert,
  WandSparkles,
  Webcam,
} from 'lucide-react';

const video = (name, caption) => ({
  type: 'video',
  src: `Videos/web/${name}.mp4`,
  poster: `images/web/posters/${name}.webp`,
  thumb: `images/web/thumbs/${name}.webp`,
  caption,
});

const image = (file, caption) => {
  const stem = file.replace(/\.[^.]+$/, '');
  return {
    type: 'image',
    src: `images/web/media/${stem}.webp`,
    full: `images/${file}`,
    thumb: `images/web/thumbs/${stem}.webp`,
    caption,
  };
};

const loop = (name, caption) => ({ ...video(name, caption), type: 'loop' });

export const projects = [
  {
    id: 'gesture-controlled-xts',
    title: 'Gesture-Controlled XTS System',
    context: 'Beckhoff Automation internship, summer 2026',
    summary:
      'Hand gestures steer four Beckhoff XTS movers through a MediaPipe hand-landmark model running inside TwinCAT 3.',
    simple:
      'At Beckhoff, I built a system that steers small carriers on a magnetic track with hand gestures. Point one finger and they follow your hand, open and close your hand to change the gaps between them, and hold up two to four fingers to send them to set spots.',
    steps: [[Hand, 'Show a hand gesture'], [Camera, 'The camera reads it'], [TrainTrack, 'The carriers move on the track']],
    tools: ['TwinCAT 3', 'MediaPipe', 'ONNX', 'Structured Text', 'TwinCAT Vision', 'TwinCAT Machine Learning Server', 'Beckhoff XTS'],
    built: [
      'I ran a MediaPipe hand-landmark model on the TwinCAT Machine Learning Server on one C6030 industrial PC, with TwinCAT Vision preparing each camera frame first.',
      'I wrote the gesture recognition in Structured Text, comparing fingertip and knuckle positions and scaling every test by hand size, so gestures read the same at any distance.',
      'One finger makes all four movers follow the hand as a train, finger spread sets their gap from 65 to 220 mm, and two to four fingers send them to fixed stations.',
      'I fixed deadlocks against the XTS collision avoidance by sorting the movers by track position before every move, so no mover is ever asked to pass another.',
      'I moved vision into its own slower PLC task and enabled TwinCAT Core Boost, so image processing no longer slows the 1 ms motion task.',
    ],
    links: {},
    card: 'images/web/cards/gesture-controlled-xts.webp',
    media: [
      video('xts-hardware', 'The setup at Beckhoff, with the camera on the desk and the XTS track on the bench.'),
      video('xts-tractor', 'Tractor Beam mode: the movers follow one finger as a train.'),
      video('xts-accordion', 'Accordion mode: opening and closing the hand changes the gaps.'),
      video('xts-gestures', 'Both modes, with the camera feed above the TwinCAT view.'),
      video('xts-vision', 'Gesture recognition alone, with landmarks drawn on the camera feed.'),
    ],
  },
  {
    id: 'discriminative-decision-vla',
    title: 'Discriminative Decision Layer for VLA Control',
    context: 'CSCI 5551 Intelligent Robotic Systems, team of two, fall 2026',
    summary:
      'Qwen3-VL-8B plans the task and a small classifier picks every move, finishing 15 of 15 simulated tasks where the VLM alone finished 3.',
    simple:
      'We built a simulated robot arm that follows typed instructions. A large AI model makes the plan and a small, fast model picks each move, and together they finished all 15 test tasks, against 3 for the large model alone.',
    steps: [[Keyboard, 'Type an instruction'], [ListChecks, 'A large model plans the task'], [Bot, 'A small model picks each move']],
    tools: ['Python', 'PyTorch', 'Qwen3-VL', 'SAM 2', 'Laya', 'robosuite', 'MuJoCo', 'Google Colab'],
    builtHeading: 'What we did',
    built: [
      'Qwen3-VL-8B plans the task and boxes each object in a cropped, enlarged overhead image, and SAM 2 turns each box into an outline that gives the object’s position and rotation.',
      'A planner checks the VLM’s plan before anything moves, rejects impossible steps and works out each drop spot with a 25 mm gap.',
      'Every cycle, Laya, a 395M-parameter ModernBERT classifier, scores nine fixed moves against a text record of the arm’s sensors, so it can never invent an action.',
      'We fine-tuned Laya on states labeled by a 20-line hand-written rule, with no hand labeling, on an 8 GB laptop GPU.',
      'A separate simulator check grades every task with the true object positions, and it caught 31 false successes across 216 logged episodes.',
    ],
    results: [
      { value: '15 of 15', label: 'tasks finished with Laya deciding, against 3 of 15 for the VLM alone' },
      { value: '61 ms', label: 'median per move decision, against 1.35 s for the VLM' },
      { value: '97.6%', label: 'agreement with the rule on 900 held-out examples, up from 23.8%' },
      { value: '38 s', label: 'per task, against 71 s for the VLM' },
    ],
    note: 'With 15 tasks per setup, the benchmark separates Laya from the VLM but not from the rule it learned from, and the VLM’s prompt was never tuned.',
    links: {
      code: 'https://github.com/YashPanchal1012/discriminative-decision-vla',
      docs: [{ label: 'Report', href: 'Documents/Discriminative Decision Layer Report (CSCI 5551).pdf' }],
    },
    card: 'images/web/cards/discriminative-decision-vla.webp',
    media: [
      video('vla-place-blue', '“Place the blue cube behind the green cube,” with Laya picking every move. Played at 2x.'),
      video('vla-pick-marker', '“Pick up the marker.” The first grasp misses, the VLM finds the marker again and the second try lifts it. Played at 2x.'),
      image('vla_pipeline.png', 'The pipeline. Learned models are blue and hand-written code is gray.'),
      image('vla_example_run.png', 'One full run seen from above, with all 15 moves matching the rule.'),
      image('vla_grounding.png', 'SAM 2 outlines from the VLM’s boxes, with each object’s position error.'),
      image('vla_laya_input.png', 'What Laya reads and the nine moves it scores.'),
      image('vla_live_results.png', 'Live results on the same 15 tasks per setup.'),
    ],
  },
  {
    id: 'apartment-reorganizer',
    title: 'Apartment Reorganizer',
    context: 'CSCI 5561 Computer Vision, team of three, fall 2026',
    summary:
      'A phone video of a room becomes a 3D Gaussian splat where real furniture can be moved around in a web browser.',
    simple:
      'Film a room with your phone, and our pipeline turns it into a 3D scene in a web browser, where furniture can be dragged to new spots without lifting anything. Distances in the scene came within 8% of the real room.',
    steps: [[Smartphone, 'Film the room'], [Box, 'Turn it into a 3D scene'], [Move, 'Move the furniture in a browser']],
    team: 'With Kanish Vuyyuru and Ethan Stephenson.',
    tools: ['Python', 'PyTorch', 'COLMAP', 'Brush', 'Segment Anything', 'LaMa', 'three.js', 'Spark'],
    builtHeading: 'What we did',
    built: [
      'We kept the sharpest frame from each of 180 stretches of a phone video, so motion blur does not reach COLMAP.',
      'A few clicks start Segment Anything, and votes across all views decide which Gaussians belong to the object.',
      'LaMa fills the hole as one texture on the surface below, so the fill matches from every view, and the shadow moves with the object.',
      'Splat-Nav’s ellipsoid test blocks any move that collides, and a support check keeps at least half the object on a surface.',
      'We built the web viewer with three.js and Spark, where objects can be dragged, lifted onto other surfaces and turned.',
    ],
    results: [
      { value: 'Within 8%', label: 'of real distances after moving the globe and the couch' },
      { value: '20.39 dB', label: 'held-out PSNR on the kitchen scene, and 20.76 dB on the living room' },
      { value: '40–45%', label: 'of Gaussians removed as floaters, for a 1.3 to 1.4 dB loss in PSNR' },
    ],
    note: 'Moved objects keep the lighting from their original spot, and building a room takes 48 to 55 minutes.',
    links: {
      demo: 'https://z.umn.edu/apt-reorg',
      code: 'https://github.com/YashPanchal1012/Apartment-Reorganizer',
      docs: [
        { label: 'Report', href: 'Documents/Apartment Reorganizer Report (CSCI 5561).pdf' },
        { label: 'Poster', href: 'Documents/Apartment Reorganizer Poster (CSCI 5561).pdf' },
      ],
    },
    card: 'images/web/cards/apartment-reorganizer.webp',
    media: [
      video('apartment-move-globe', 'Moving the globe in the viewer. The collision check stops it at the tin, it goes around, then turns in 15° steps.'),
      video('apartment-flythrough', 'A fly-through of the kitchen splat along the capture’s own camera path.'),
      image('apartment_viewer.jpg', 'The kitchen scene in the viewer, with the globe selected.'),
      image('apartment_living_room.jpg', 'The living room scene, with the small couch selected.'),
      image('apartment_couch_move.jpg', 'The couch moved in the viewer, left, and in the real room, right.'),
      image('apartment_inpainting.jpg', 'The spot under the globe before and after inpainting.'),
      image('apartment_pipeline.png', 'The pipeline, from phone video to the web viewer.'),
    ],
  },
  {
    id: 'vision-robotic-arm',
    title: 'Vision-Operated Robotic Arm',
    context: 'CSCI 4551 Introduction to Robotics, team of three, spring 2026',
    summary:
      'A webcam tracks a person’s arm and hand, and a simulated robot arm in Gazebo mirrors the motion through a ROS 2 pipeline.',
    simple:
      'A regular webcam watches your arm and hand, and a simulated robot arm copies your movements, down to closing its gripper when you make a fist.',
    steps: [[Webcam, 'A webcam watches you'], [ScanEye, 'Your arm and hand are tracked'], [Bot, 'The simulated arm copies you']],
    team: 'I led the team and built the perception and joint-angle math. Ethan Stephenson built the arm and the Gazebo world, and Lohit Datta Batchu built the ROS 2 node graph and joint command mapping.',
    tools: ['ROS 2', 'MediaPipe', 'OpenCV', 'Gazebo', 'URDF', 'Python'],
    built: [
      'I built the perception node with MediaPipe, tracking the shoulders, elbows, wrists, hips and 21 points per hand, and dropping low-visibility landmarks to cut jitter.',
      'I computed elbow flexion, shoulder lift and base pan from the angles and offsets between those landmarks.',
      'Four or more extended fingers open the gripper and a fist closes it, with a short hysteresis delay so it does not chatter.',
    ],
    results: [
      { value: '30 FPS', label: 'webcam input' },
      { value: '70–150 ms', label: 'pipeline latency per frame' },
      { value: '3 joints', label: 'shoulder pan, shoulder lift and elbow, plus a two-finger gripper' },
    ],
    note: 'Elbow and gripper control were reliable, while the base pan was hard to hold steady when also moving the elbow.',
    links: {
      code: 'https://github.com/YashPanchal1012/csci-4551-final-project',
      docs: [{ label: 'Report', href: 'Documents/VORA - Final Project Report (CSCI 4551).pdf' }],
    },
    card: 'images/web/cards/vision-robotic-arm.webp',
    media: [video('vora-demo', 'Arm and hand tracking, right, drives the simulated arm in Gazebo, left.')],
  },
  {
    id: 'flow-matching',
    title: 'Flow-Matching Generative Models',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'Flow-matching image generators written from scratch in PyTorch, scaled from a 2D toy distribution to MNIST digits and CIFAR-10 images.',
    simple:
      'I wrote a program from scratch that learns to create new images by shaping random noise into a picture, step by step. A separate digit reader recognized 89% of the handwritten digits it made.',
    steps: [[Dices, 'Start from random noise'], [WandSparkles, 'Shape it step by step'], [ImageIcon, 'Get a new image']],
    tools: ['Python', 'PyTorch', 'Gradio'],
    built: [
      'I checked velocity fields and sample paths on a 2D point cloud before moving to images.',
      'I verified a small U-Net by overfitting one batch of 16 MNIST digits, then scaled it to a residual U-Net with GroupNorm and zero-initialized blocks.',
      'Across 18 training trials, optimal transport pairing cut training loss from 0.1808 to 0.1291, and a wider network raised the recognition score from 76.9% to 85.4%.',
      'I trained the best setup for 500 epochs, about 4.5 hours on one GPU, then reused the network for CIFAR-10 color images and built a Gradio sampler.',
    ],
    results: [
      { value: '89.1%', label: 'of generated MNIST digits recognized by a pretrained classifier, up from 60.1%' },
      { value: '3.91M', label: 'parameters in the final U-Net' },
    ],
    links: {
      demo: 'https://yashpanchal1012-flow-matching.hf.space/',
      code: 'https://github.com/YashPanchal1012/Flow-Matching',
      docs: [{ label: 'Report', href: 'Documents/Flow Matching Technical Report.pdf' }],
    },
    card: 'images/web/cards/flow-matching.webp',
    media: [
      loop('flow-cifar', 'CIFAR-10 samples forming from noise over 50 steps.'),
      image('flow_matching_mnist_samples.png', '64 generated digits. Red borders mark samples the classifier scored at 0.99 or lower.'),
      image('flow_matching_cifar10.png', 'Generated CIFAR-10 samples after 300 epochs.'),
      image('flow_matching_architecture.png', 'The final residual U-Net.'),
      image('flow_matching_velocity_field.png', 'The learned 2D velocity field at t = 0, 0.5 and 1.'),
      image('flow_matching_sampler.png', 'The Gradio sampler.'),
    ],
  },
  {
    id: 'commit-message-consistency',
    title: 'Commit Message Consistency Checker',
    context: 'CSCI 4541 Introduction to NLP, team of three, fall 2026',
    summary:
      'A fine-tuned CodeBERT cross-encoder reads a commit message and its diff together and flags messages that do not match the code, reaching 0.99 AUROC.',
    simple:
      'When programmers save a code change, they add a short note about it, and a note that does not match can hide a risky edit. Our model reads both and caught 96% of the mismatches in our test set, though real mismatches are harder to catch than our shuffled ones.',
    steps: [[FileDiff, 'A code change and its note'], [ScanText, 'The model reads both'], [ShieldAlert, 'It flags notes that do not match']],
    team: 'Jason Jiang handled data collection and filtering, Samyak Sharda built the language model and its inputs, and I handled training, tuning and evaluation.',
    tools: ['Python', 'PyTorch', 'Hugging Face Transformers', 'CodeBERT', 'UniXcoder', 'scikit-learn', 'Gradio', 'Google Colab'],
    builtHeading: 'What we did',
    built: [
      'With no labeled data, we counted every real commit as consistent and shuffled messages across commits to make mismatches, using about 1.17 million CommitBench commits.',
      'A leak guard drops test pairs whose diff appears in training, and a harder test set only swaps messages between commits in the same language.',
      'Cosine similarity between separate CodeBERT embeddings could not tell matches from mismatches, so we fine-tuned CodeBERT as a cross-encoder that reads the message and diff together.',
      'Trimming each diff to its changed lines kept the median input at 114 tokens, under the 384-token limit.',
      'We trained on 40,000 pairs for two epochs on a free Colab T4 GPU and tuned the 0.29 threshold on validation data only.',
    ],
    results: [
      { value: '0.99', label: 'AUROC, against 0.92 for zero-shot UniXcoder and 0.55 for zero-shot CodeBERT' },
      { value: '0.98', label: 'AUROC on the harder same-language test set' },
      { value: '0.94', label: 'F1 on both test sets' },
    ],
    note: 'Shuffled messages are easier to catch than real mismatches, so these scores are best read as an upper bound.',
    links: {
      docs: [{ label: 'Report', href: 'Documents/Commit Message Consistency Report (CSCI 4541).pdf' }],
    },
    card: 'images/web/cards/commit-message-consistency.webp',
    media: [
      video('commit-demo', 'The demo app on a real Flask commit: its own message matches, a wrong one is flagged.'),
      image('commit_example.png', 'The report’s login example scored by the model, once with a wrong message and once with a right one.'),
      image('commit_auroc.png', 'AUROC on both test sets.'),
      image('commit_pipeline.png', 'The pipeline, with counts from the final run.'),
      image('commit_roc_pr.png', 'ROC and precision-recall curves.'),
    ],
  },
  {
    id: '3d-scene-reconstruction',
    title: '3D Scene Reconstruction and Gaussian Splatting',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'A coffee table rebuilt in 3D from 38 phone photos with two-view geometry, COLMAP and Gaussian splatting, then rendered from new viewpoints.',
    simple:
      'I rebuilt my coffee table in 3D from 38 phone photos, so the computer can show it from angles I never photographed. I checked the result against four photos I kept out of training.',
    steps: [[Images, 'Take 38 photos'], [Box, 'Rebuild the scene in 3D'], [Eye, 'See it from new angles']],
    tools: ['Python', 'OpenCV', 'PyCOLMAP', 'Brush', 'SciPy', 'NumPy'],
    built: [
      'I wrote linear triangulation with SVD and tested it on a synthetic scene first, where the largest 3D error was 1.0 × 10⁻¹⁴ m.',
      'On a real photo pair, SIFT matching and 5-point RANSAC gave 50 points at 0.367 px RMS error, and Levenberg-Marquardt refinement cut that to 0.338 px.',
      'Bundle adjustment refined the focal length from my 1,109 px estimate to 1,229.93 px.',
      'I trained a Gaussian splat with Brush on an RTX 3070 laptop GPU, and a second one with four photos held out to score unseen views.',
    ],
    results: [
      { value: '25.74 dB', label: 'mean PSNR on four held-out photos' },
      { value: '15,129', label: 'sparse 3D points, with all 38 photos registered' },
      { value: '190,356', label: 'Gaussians after 10,000 steps in about 4 minutes' },
    ],
    note: 'The weakest areas were the scene edges, which few cameras covered, and the glass jar and shiny keys, whose reflections changed between photos.',
    links: {
      code: 'https://github.com/YashPanchal1012/3D-Reconstruction',
      docs: [{ label: 'Report', href: 'Documents/3D Scene Reconstruction Report (CSCI 5561).pdf' }],
    },
    card: 'images/web/cards/3d-scene-reconstruction.webp',
    media: [
      video('splat-flythrough', 'A fly-through of the held-out splat along the path the photos were taken from.'),
      image('splat_novel_view.png', 'A splat render in the Brush viewer.'),
      image('splat_held_out_evaluation.jpg', 'Held-out photos next to renders from the same camera poses.'),
      image('colmap_sparse_model.png', 'The COLMAP model, with the ring of 38 camera poses.'),
      image('splat_training_progression.png', 'One held-out view at 1,000, 5,000 and 10,000 steps.'),
      image('splat_viewpoint_comparison.png', 'A view near a training pose, a good new view and a poor one.'),
      image('two_view_pointcloud.png', 'Two-view reconstruction, with one outlier from a false match.'),
      image('reprojection_panel.png', 'Observed keypoints and reprojected points on both photos.'),
    ],
  },
  {
    id: 'panoramic-image-stitching',
    title: 'Panoramic Image Stitching',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'An image stitching pipeline with hand-written matching, homography estimation and RANSAC, plus feather blending, gain compensation and cylindrical panoramas.',
    simple:
      'Take a few overlapping photos while turning in place, and this program joins them into one wide panorama. I wrote the matching and alignment math myself.',
    steps: [[Images, 'Take overlapping photos'], [Combine, 'Line them up'], [GalleryHorizontal, 'Get one wide panorama']],
    tools: ['Python', 'NumPy', 'OpenCV'],
    built: [
      'I matched SIFT descriptors with Lowe’s ratio test at 0.7, stricter than the usual 0.8, so fewer but more reliable matches reach RANSAC.',
      'I wrote the normalized DLT for homographies and checked it on synthetic points to about 10⁻¹³ px error.',
      'I wrote RANSAC with a 5 px inlier threshold that stops early once it is 99% confident.',
      'I added feather blending, least-squares gain matching and cylindrical projection for wide views.',
    ],
    results: [
      { value: '0.87 px', label: 'mean inlier error with RANSAC, against 536 px for least squares' },
      { value: '287', label: 'RANSAC iterations with adaptive stopping, instead of 1,000' },
    ],
    note: 'On one pair, adaptive stopping quit after 16 iterations and kept 573 fewer inliers than the full run.',
    links: {
      code: 'https://github.com/YashPanchal1012/Panoramic-Image-Stitching',
      docs: [{ label: 'Report', href: 'Documents/Panoramic Image Stitching Report.pdf' }],
    },
    card: 'images/web/cards/panoramic-image-stitching.webp',
    media: [
      image('panorama_cylindrical.png', 'Flat and cylindrical panoramas from three photos taken while turning in place.'),
      image('panorama_ransac_matches.jpg', 'RANSAC inliers in green and outliers in red.'),
      image('panorama_least_squares_vs_ransac.png', 'Least squares distorts the panorama, while RANSAC aligns it.'),
      image('panorama_stitched.jpg', 'Two lab photos aligned with RANSAC.'),
      image('panorama_feather_blend.png', 'Feather weights, plain overwrite and the feathered result.'),
    ],
  },
  {
    id: 'traffic-sign-recognition',
    title: 'Traffic Sign Recognition on GTSRB',
    context: 'CSCI 4521 capstone project',
    summary:
      'Frozen DINOv2 features with a small classifier reached 76.6% on 43 sign classes, against 48.5% for a zero-shot vision-language model.',
    simple:
      'I compared two ways to name a traffic sign from a small photo, across 43 kinds of signs. A small add-on trained on a large image model got 76.6% right, and an AI chat model with no extra training got 48.5%.',
    steps: [[TriangleAlert, 'A small photo of a sign'], [Brain, 'A model looks at it'], [Tag, 'It names 1 of 43 signs']],
    tools: ['Python', 'PyTorch', 'DINOv2', 'Qwen3-VL', 'Hugging Face Transformers'],
    built: [
      'I trained a three-layer MLP on 1,024-dimensional embeddings from a frozen DINOv2-large model, with dropout and early stopping.',
      'I prompted Qwen3-VL 2B zero-shot with the list of 43 labels, which stopped it from describing signs instead of naming them.',
      'I compared both models with confusion matrices and studied their most common mistakes.',
    ],
    results: [
      { value: '76.6%', label: 'test accuracy for DINOv2 with the MLP, on all 12,630 test images' },
      { value: '48.5%', label: 'zero-shot accuracy for Qwen3-VL 2B, on a 200-image sample' },
    ],
    note: 'Most MLP mistakes were between speed limits such as 50 and 70 km/h, where the red ring outweighs the digits at low resolution.',
    links: {
      docs: [
        { label: 'Report', href: 'Documents/Final Project - GTSRB.pdf' },
        { label: 'Poster', href: 'Documents/Final Project Poster - GTSRB.pdf' },
      ],
    },
    card: 'images/web/cards/traffic-sign-recognition.webp',
    media: [
      image('gtsrb_accuracy_chart.png', 'Accuracy and macro F1 for both approaches.'),
      image('MLP_misclassifcations.png', 'MLP mistakes, mostly similar speed limits and mirrored arrows.'),
      image('gtsrb_qwen_misclassifications.png', 'Qwen3-VL mistakes, more scattered, including left and right arrows.'),
    ],
  },
  {
    id: 'semantic-image-search',
    title: 'Semantic Image Search',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'Search a photo collection by typing a description or dropping in another photo, using CLIP embeddings and cosine similarity.',
    simple:
      'Type a description or drop in a photo, and this app finds the closest matches in a photo collection. I tested it on 20 of my own photos to see where it works and where it fails.',
    steps: [[Search, 'Type words or drop in a photo'], [Binary, 'Turn both into numbers'], [Images, 'Get the closest photos']],
    tools: ['Python', 'PyTorch', 'OpenAI CLIP', 'Gradio'],
    built: [
      'I encoded each photo with CLIP ViT-B/32 into a 512-dimensional vector, 14 ms for all 20 photos.',
      'Queries are embedded the same way and ranked by cosine similarity in one matrix multiply.',
      'I built the Gradio interface with text and image queries, a top-k slider and the score under each result.',
      '“An image with pink object” returned flamingos ahead of a pink camera, which suggests CLIP weighs the color more than the noun.',
    ],
    links: {
      demo: 'https://yashpanchal1012-semantic-image-search.hf.space/',
      code: 'https://github.com/YashPanchal1012/Semantic-Image-Search',
      docs: [{ label: 'Report', href: 'Documents/Semantic Image Search Report.pdf' }],
    },
    card: 'images/web/cards/semantic-image-search.webp',
    media: [video('search-demo', 'Searching with text queries in the Gradio app.')],
  },
  {
    id: 'recipe-hub',
    title: 'Recipe Hub',
    summary:
      'A Django recipe site that searches by name or by the ingredients you have, built on recipes imported from TheMealDB and Spoonacular.',
    simple:
      'A recipe website where you search by dish name, or pick the ingredients you have and see the recipes that use all of them.',
    steps: [[Carrot, 'Pick your ingredients'], [Search, 'Search the recipes'], [ChefHat, 'See recipes that use them']],
    tools: ['Python', 'Django', 'SQLite', 'React', 'Bootstrap', 'Vercel'],
    built: [
      'I wrote Django commands that import recipes from TheMealDB and Spoonacular into SQLite and remove incomplete and duplicate entries.',
      'I built the pages with Django templates and Bootstrap, with React for the paged catalog and the ingredient picker.',
      'I deployed it on Vercel, with WhiteNoise serving the static files.',
    ],
    links: {
      demo: 'https://recipe-hub-virid.vercel.app/',
      code: 'https://github.com/YashPanchal1012/recipe_hub',
    },
    card: 'images/web/cards/recipe-hub.webp',
    media: [video('recipe-demo', 'Browsing the catalog, filtering by ingredients and opening a recipe.')],
  },
];
