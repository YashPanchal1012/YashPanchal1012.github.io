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
      'At Beckhoff, I built a system where you steer small carriers on a magnetic track just by showing your hand to a camera. Point one finger and the carriers follow your hand along the track. Open or close your hand and the gaps between them grow or shrink, and two, three or four fingers send them to set spots.',
    steps: [[Hand, 'Show a hand gesture'], [Camera, 'The camera reads it'], [TrainTrack, 'The carriers move on the track']],
    overview:
      'Beckhoff XTS is a linear transport system where independent carriers, called movers, ride a magnetic track under PLC control. During my internship, I built a TwinCAT 3 program that lets hand gestures control four movers on a 4,000 mm loop. It runs on a single C6030 industrial PC and covers the whole chain, from camera frames to gesture recognition to motion commands.',
    tools: ['TwinCAT 3', 'MediaPipe', 'ONNX', 'Structured Text', 'TwinCAT Vision', 'TwinCAT Machine Learning Server', 'Beckhoff XTS'],
    built: [
      'I brought a MediaPipe hand-landmark model in ONNX format into TwinCAT through the Machine Learning Manager and ran inference on the TwinCAT Machine Learning Server. Before inference, TwinCAT Vision converts each frame from the camera’s Bayer pattern to RGB, resizes it to the model input and normalizes it.',
      'I wrote the gesture recognition in Structured Text. It checks which fingers are raised by comparing fingertip and knuckle positions, and it scales every distance test by the size of the hand so that gestures read the same at any distance from the camera.',
      'I mapped each gesture to a mover behavior. One finger starts Tractor Beam mode, where all four movers follow the hand along the track as a tight train. An open hand or a fist starts Accordion mode, where finger spread sets the gap between movers from 65 to 220 mm. Two, three or four fingers send the movers to fixed stations.',
      'I calibrated the camera window and low-pass filtered the hand position, so that a small wrist movement covers the full 1,000 mm working zone without passing camera jitter to the movers.',
      'When movers ended up out of order, shortest-path moves deadlocked against the XTS collision avoidance. I fixed this by sorting the movers by track position before every move and assigning targets from left to right, so that no mover is ever asked to pass another.',
      'Running vision in the same 1 ms task as the motion control slowed the whole system down. I moved vision and inference into their own slower PLC task and enabled TwinCAT Core Boost, so that heavy image processing no longer competes with the motion task.',
    ],
    links: {},
    card: 'images/web/cards/gesture-controlled-xts.webp',
    media: [
      video('xts-hardware', 'The setup at Beckhoff, with the camera on the desk and the XTS track on the bench.'),
      video('xts-tractor', 'Tractor Beam mode: one finger, and the four movers follow the hand as a train.'),
      video('xts-accordion', 'Accordion mode: opening and closing the hand changes the gap between movers.'),
      video('xts-gestures', 'Both modes in one take, with the camera feed above the XTS view in TwinCAT.'),
      video('xts-vision', 'Gesture recognition on its own, with landmarks and the detected gesture drawn on the camera feed.'),
    ],
  },
  {
    id: 'discriminative-decision-vla',
    title: 'Discriminative Decision Layer for VLA Control',
    context: 'CSCI 5551 Intelligent Robotic Systems, team of two, fall 2026',
    summary:
      'Qwen3-VL-8B plans the task and a small classifier picks every move, finishing 15 of 15 simulated tasks where the VLM alone finished 3.',
    simple:
      'We built a simulated robot arm that follows typed instructions such as “place the blue cube behind the green cube.” A large AI model reads the instruction and makes a plan, and a much smaller, faster model picks each small move of the arm. Working this way, the arm finished all 15 test tasks, while the large model doing everything alone finished 3.',
    steps: [[Keyboard, 'Type an instruction'], [ListChecks, 'A large model plans the task'], [Bot, 'A small model picks each move']],
    overview:
      'Vision-language-action models such as RT-2 and OpenVLA write every robot action token by token with a model of billions of parameters, so each decision is slow and nothing stops the model from writing an action the arm cannot do. We split the work instead. Qwen3-VL-8B reads the instruction, plans the task and finds the objects, and Laya, a 395M-parameter ModernBERT classifier, picks each move from a fixed list of nine in a single forward pass, so it can never invent an action. The arm is an SO-101 simulated in robosuite and MuJoCo, and it only uses what a real arm would have: two camera images, joint angles, jaw angle and servo load.',
    tools: ['Python', 'PyTorch', 'Qwen3-VL', 'SAM 2', 'Laya', 'robosuite', 'MuJoCo', 'Google Colab'],
    builtHeading: 'What we did',
    built: [
      'We find objects in the overhead camera. Each object is only 10 to 20 pixels wide in the full frame, so the image is cropped to the table and enlarged first. Qwen3-VL-8B draws a box around each object, SAM 2 turns each box into an outline, and the outline’s center and angle give the object’s position and rotation on the table. We never ask the VLM for angles, because it guesses them instead of measuring them.',
      'The VLM writes a short JSON plan of PICK and PLACE skills, and a planner checks it before anything moves. It rejects plans that name an unknown object, hold two objects at once or place something that was never picked up, and it works out each drop spot with a 25 mm gap from the reference object. When a spot is out of reach and the pulled-back spot would land on another object, the planner refuses the task.',
      'Every cycle, the decision layer writes the arm’s sensor readings and the last object positions into a short text record, and Laya scores nine moves against it: forward, back, left, right, up, down, close, open and done. A move goes at most 6 cm with open jaws or 12 cm while carrying, so a wrong choice costs a short detour instead of a crash. A guard refuses done until the plan is finished and reads the grip from servo load, because a thin pen closes the jaws to almost the same angle as nothing at all.',
      'We fine-tuned Laya without labeling a single example by hand. A 20-line hand-written rule knows the right move for any state, so a script draws random states, writes each one as Laya’s record and labels it with the rule’s move. A full fine-tune only fit on our 8 GB laptop GPU at one example per batch, with gradients accumulated over 16 steps.',
      'The wording of the options mattered as much as the training. Laya fits every option into 192 tokens, and each option had to reuse the words of the record. Our first checkpoint never chose up, because the up option shared no words with record lines like “closed on the red cube.” After we rewrote it, the next checkpoint got 92 of 100 up examples right.',
      'Carried cubes kept slipping out of the jaws. Measuring the contacts showed that MuJoCo collides each mesh as its convex hull, so the jaws only touched the cube along its top edge. Flat collision pads on the finger faces took drops from 17 to 0 in an 18-task batch.',
      'We never let the robot grade itself. A task only counts when a separate simulator check passes, using the true object positions the robot never sees. Going back through 216 logged episodes, that check caught 31 false successes the robot had reported.',
    ],
    results: [
      { value: '15 of 15', label: 'live tasks finished with Laya deciding, against 3 of 15 with the VLM picking every move' },
      { value: '61 ms', label: 'median wait per move decision, against 1.35 s for the VLM' },
      { value: '97.6%', label: 'agreement with the rule on 900 held-out examples after fine-tuning, up from 23.8%' },
      { value: '38 s', label: 'per task with Laya deciding, against 71 s with the VLM' },
    ],
    note: 'With 15 tasks per setup, the benchmark clearly separates the VLM from Laya, but it cannot separate Laya from the rule it learned from, and Laya cannot beat that rule yet. The VLM’s prompt was also never tuned, so worked examples or letting it reason before answering might close part of the gap.',
    links: {
      code: 'https://github.com/YashPanchal1012/discriminative-decision-vla',
      docs: [{ label: 'Report', href: 'Documents/Discriminative Decision Layer Report (CSCI 5551).pdf' }],
    },
    card: 'images/web/cards/discriminative-decision-vla.webp',
    media: [
      video('vla-place-blue', '“Place the blue cube behind the green cube,” with Laya picking every move. The VLM is called once to plan and once to check the placement. Played at 2x.'),
      video('vla-pick-marker', '“Pick up the marker.” The first grasp closes on nothing, the VLM finds the marker again 3.6 mm off, and the second try lifts it. Played at 2x.'),
      image('vla_pipeline.png', 'The pipeline. Learned models are blue and hand-written code is gray. The VLM runs on a Colab GPU and everything else runs on the laptop.'),
      image('vla_example_run.png', 'One full run with Laya deciding, seen from above. All 15 of its moves matched the rule, and the task took 44 s.'),
      image('vla_grounding.png', 'SAM 2 outlines from the VLM’s boxes, labeled with each object’s position error. The soda can’s outline spilled onto the table, which is why its error is the largest.'),
      image('vla_laya_input.png', 'What Laya reads and the nine moves it scores. Here it picked down with 99.5% confidence in 43 ms.'),
      image('vla_live_results.png', 'Live results on the same 15 tasks per setup, with Qwen3-VL-8B on Colab.'),
    ],
  },
  {
    id: 'apartment-reorganizer',
    title: 'Apartment Reorganizer',
    context: 'CSCI 5561 Computer Vision, team of three, fall 2026',
    summary:
      'A phone video of a room becomes a 3D Gaussian splat where real furniture can be selected with a few clicks and moved around in a web browser.',
    simple:
      'Film a room with your phone, and our pipeline turns the video into a 3D scene you can look around in a web browser. We pick out pieces of furniture with a few clicks, and then anyone can drag them to new spots to see how the room would look, without lifting anything. The spot each one leaves is filled in, and distances in the scene came within 8% of the real room.',
    steps: [[Smartphone, 'Film the room'], [Box, 'Turn it into a 3D scene'], [Move, 'Move the furniture in a browser']],
    overview:
      'Trying a new furniture layout can mean carrying a couch to a new corner only to find it does not fit. We turn a phone video of a room into a 3D Gaussian splat, separate real objects from the scene with a few clicks, fill in the spots they leave behind and let anyone move those objects in a browser. The segmentation and inpainting follow Point’n Move. On top of that, we built the collision check, the support planes, the moving shadows and the web viewer. I worked on it with Kanish Vuyyuru and Ethan Stephenson.',
    tools: ['Python', 'PyTorch', 'COLMAP', 'Brush', 'Segment Anything', 'LaMa', 'three.js', 'Spark'],
    builtHeading: 'What we did',
    built: [
      'We filmed each room as one slow phone video instead of separate photos, then kept the sharpest frame from each of 180 equal stretches of the video, scored by the variance of the Laplacian, so that motion blur does not reach COLMAP.',
      'COLMAP found the camera poses on the full-resolution frames, which gave finer matches, and Brush trained the splat for 15,000 steps on downsampled copies to save time. We then removed floating Gaussians that were faint or seen in too few training photos, which dropped 40 to 45% of them for a 1.3 to 1.4 dB loss in PSNR.',
      'To select an object, the user clicks 2 to 5 points on it in one frame and Segment Anything turns the clicks into a mask. The mask is carried from view to view, forward and then backward, and a Gaussian joins the object when at least 60% of its votes land inside the masks. Point’n Move leans on the first view that sees each Gaussian, so we summed votes across all views instead, which lets a few bad masks be outvoted.',
      'After the object is removed, LaMa fills the hole and the fill is fine-tuned into new Gaussians. We paint the fill once as a texture on the surface under the object, so that the wood grain matches from every view, and we segment the object’s shadow too, so that it leaves the old spot and moves with the object.',
      'Each object gets a support plane, fit with RANSAC and refined with least squares, and 24 bounding ellipsoids for Splat-Nav’s ellipsoid collision test. A move is allowed only if its path does not collide and at least half the object still stands on a surface.',
      'To check the moves against reality, we made the same move in the real room and in the viewer and compared distance ratios to a fixed reference. The rendered ratios were within 5.4% of the real ones for the globe and 7.7% for the couch.',
    ],
    results: [
      { value: 'Within 8%', label: 'of real distances after moving the globe and the couch' },
      { value: '20.39 dB', label: 'held-out PSNR on the kitchen scene, and 20.76 dB on the living room' },
      { value: '40–45%', label: 'of Gaussians removed as floaters, for a 1.3 to 1.4 dB loss in PSNR' },
    ],
    note: 'Moved objects keep the lighting from their original spot, so they can look out of place. Leftover floaters can make the collision check stick when nothing is in the way, and building a room takes 48 to 55 minutes.',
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
      image('apartment_viewer.jpg', 'The viewer on the kitchen table scene. The globe is selected and shows the arrows for moving it.'),
      image('apartment_living_room.jpg', 'The living room scene, built from a daytime video and 57 night photos, with the small couch selected.'),
      image('apartment_couch_move.jpg', 'The small couch moved in the viewer on the left, and the same move made in the real room on the right.'),
      image('apartment_inpainting.jpg', 'The spot under the globe before and after inpainting. Only a faint circle remains where the base stood.'),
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
      'A regular webcam watches your arm and hand, and a robot arm in a computer simulation copies your movements. Bend your elbow and the robot bends its elbow, and make a fist and its gripper closes. I led our team of three and wrote the part that tracks your arm and turns it into joint angles.',
    steps: [[Webcam, 'A webcam watches you'], [ScanEye, 'Your arm and hand are tracked'], [Bot, 'The simulated arm copies you']],
    overview:
      'Controlling a multi-joint arm with a keyboard or a controller is hard because the operator has to manage every joint separately. Our system uses an ordinary webcam instead: it tracks the operator’s arm and hand and mirrors them on a simulated arm in Gazebo. I led our three-person team and built the perception and joint-angle math. Ethan Stephenson built the URDF arm and the Gazebo world, and Lohit Datta Batchu built the ROS 2 node graph and the joint command mapping.',
    tools: ['ROS 2', 'MediaPipe', 'OpenCV', 'Gazebo', 'URDF', 'Python'],
    built: [
      'I built the perception node with MediaPipe. The Pose Landmarker tracks the shoulders, elbows, wrists and hips in 30 FPS webcam frames, the Hand Landmarker tracks 21 points per hand, and landmarks below a visibility threshold are dropped to cut jitter.',
      'I computed the joint angles from those landmarks. Elbow flexion comes from the dot product and arc cosine of the vectors that meet at the elbow, shoulder lift from the hip, shoulder and elbow, and base pan from the horizontal offset between wrist and elbow.',
      'I used the hand for the gripper. Four or more extended fingers open it, a fist closes it, and a short hysteresis delay keeps it from chattering between states.',
    ],
    results: [
      { value: '30 FPS', label: 'webcam input' },
      { value: '70–150 ms', label: 'total pipeline latency per frame' },
      { value: '3 joints', label: 'shoulder pan, shoulder lift and elbow, plus a two-finger gripper' },
    ],
    note: 'Elbow and gripper control were reliable. The base pan was hard to hold steady while also moving the elbow, which points toward inverse kinematics instead of one-to-one joint mapping.',
    links: {
      code: 'https://github.com/YashPanchal1012/csci-4551-final-project',
      docs: [{ label: 'Report', href: 'Documents/VORA - Final Project Report (CSCI 4551).pdf' }],
    },
    card: 'images/web/cards/vision-robotic-arm.webp',
    media: [video('vora-demo', 'Arm and hand tracking on the right drives the simulated arm in Gazebo on the left.')],
  },
  {
    id: 'flow-matching',
    title: 'Flow-Matching Generative Models',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'Flow-matching image generators written from scratch in PyTorch, scaled from a 2D toy distribution to MNIST digits and CIFAR-10 images.',
    simple:
      'I wrote a program from scratch that learns to create new images. It starts from random noise and shapes it, step by step, into a picture like the ones it learned from. On handwritten digits, a separate digit-reading program recognized 89% of the digits it made, and I then trained it on small color photos too.',
    steps: [[Dices, 'Start from random noise'], [WandSparkles, 'Shape it step by step'], [ImageIcon, 'Get a new image']],
    overview:
      'Flow matching trains a network to predict the velocity that carries random noise toward real data, and generating an image means integrating that velocity from noise to a finished sample. I implemented it from scratch, scaled it from a 2D point distribution to handwritten digits and color images, and tuned the model over 18 training trials.',
    tools: ['Python', 'PyTorch', 'Gradio'],
    built: [
      'I started with a small MLP on a 2D point cloud shaped like a dog’s face, so that I could check velocity fields and sample paths before moving to images.',
      'I verified a small U-Net by overfitting a single batch of 16 MNIST digits, then scaled it to a 3.91M-parameter residual U-Net with GroupNorm, a 32-dimensional sinusoidal time embedding and a zero-initialized second convolution in each block, so that every block starts as an identity.',
      'I ran 18 training trials to see what actually mattered. Pairing noise and images with optimal transport straightened the flow paths and cut training loss from 0.1808 to 0.1291, and widening the network from 16 to 64 base channels raised the recognition score from 76.9% to 85.4%.',
      'I trained the best configuration for 500 epochs, about 4.5 hours on one GPU, and sampled with a second-order Heun solver.',
      'I adapted the same network to CIFAR-10 color images by changing only the channel counts and image size, and built a Gradio app for sampling images and viewing flow trajectories.',
    ],
    results: [
      { value: '89.1%', label: 'of generated MNIST digits recognized by a pretrained classifier, up from 60.1% at baseline' },
      { value: '3.91M', label: 'parameters in the final U-Net' },
      { value: '18', label: 'training trials' },
    ],
    links: {
      demo: 'https://yashpanchal1012-flow-matching.hf.space/',
      code: 'https://github.com/YashPanchal1012/Flow-Matching',
      docs: [{ label: 'Report', href: 'Documents/Flow Matching Technical Report.pdf' }],
    },
    card: 'images/web/cards/flow-matching.webp',
    media: [
      loop('flow-cifar', 'CIFAR-10 samples forming from noise over 50 Heun steps.'),
      image('flow_matching_mnist_samples.png', '64 digits from the final model. Red borders mark samples the classifier scored at 0.99 confidence or lower.'),
      image('flow_matching_cifar10.png', 'Generated CIFAR-10 samples after 300 epochs, using 50 Heun steps.'),
      image('flow_matching_architecture.png', 'The final residual GroupNorm U-Net, 3.91M parameters.'),
      image('flow_matching_velocity_field.png', 'The learned 2D velocity field at t = 0, 0.5 and 1.'),
      image('flow_matching_sampler.png', 'The Gradio sampler, with controls for seed, step count, solver and noise.'),
    ],
  },
  {
    id: 'commit-message-consistency',
    title: 'Commit Message Consistency Checker',
    context: 'CSCI 4541 Introduction to NLP, team of three, fall 2026',
    summary:
      'A fine-tuned CodeBERT cross-encoder reads a commit message and its diff together and flags messages that do not match the code, reaching 0.99 AUROC.',
    simple:
      'When programmers save a change to their code, they add a short note saying what changed. If the note does not match the change, a risky edit can slip past reviewers. We trained an AI model to read the note and the code change together and flag notes that do not match. It caught 96% of the mismatches in our test set, though we made those mismatches by shuffling notes between changes, and real mismatches are harder to catch.',
    steps: [[FileDiff, 'A code change and its note'], [ScanText, 'The model reads both'], [ShieldAlert, 'It flags notes that do not match']],
    overview:
      'Reviewers often read a commit message before the diff, and anyone going through git log later may read only the message. A message like “quick fix for documentation” on a change to the login code lets a risky change slip through. We turned this into a binary classification task that decides whether a message matches its diff. Jason Jiang handled data collection and filtering, Samyak Sharda built the language model and its inputs, and I handled training, tuning and evaluation.',
    tools: ['Python', 'PyTorch', 'Hugging Face Transformers', 'CodeBERT', 'UniXcoder', 'scikit-learn', 'Gradio', 'Google Colab'],
    builtHeading: 'What we did',
    built: [
      'No dataset labels whether a message matches its diff, so we made weak labels. Every real commit counts as consistent, and shuffling messages across the dataset makes an inconsistent copy of each one. About 1,500 filtered commits from repositories such as Flask, Requests and FastAPI were not enough, so we added the roughly 1.17 million commits of the CommitBench training split.',
      'Every diff appears twice, once with each label, so a leak guard drops validation and test pairs whose diff also shows up in training. We also built a harder test set that only swaps messages between commits whose first changed file has the same extension, so that the model cannot score well just by spotting a change of language.',
      'Our first try embedded the message and the diff separately and compared them with cosine similarity. It gave a similarity of 0.93 to a message claiming to solve the Riemann hypothesis on a database change, so we fine-tuned CodeBERT as a cross-encoder instead, which reads both at once and lets attention compare each word of the message with each changed line.',
      'Each diff is trimmed to its changed files and its added and removed lines, and the message is capped at 64 tokens, so only the diff is ever truncated. That kept the median input at 114 tokens, well under the 384-token limit.',
      'We trained on 40,000 pairs for two epochs on a free Colab T4 GPU, with AdamW at a learning rate of 2e-5 and a batch size of 16. A 200-pair sanity run first checked that the pipeline could learn at all, and the 0.29 decision threshold was tuned on the validation set only.',
      'The model’s most confident false alarm was a real message whose diff only changed the version file, so the modules it named were not in the code the model saw. Some misses were swapped messages vague enough to fit the new diff, which our labels still count as mismatches.',
    ],
    results: [
      { value: '0.99', label: 'AUROC on random swaps, against 0.92 for zero-shot UniXcoder and 0.55 for zero-shot CodeBERT' },
      { value: '0.98', label: 'AUROC on the harder same-language swaps' },
      { value: '0.94', label: 'F1 on both test sets at the tuned threshold' },
    ],
    note: 'Shuffled messages are much easier to catch than real, subtle mismatches, and we had no hand-labeled real mismatches to test on, so these scores are best read as an upper bound.',
    links: {
      docs: [{ label: 'Report', href: 'Documents/Commit Message Consistency Report (CSCI 4541).pdf' }],
    },
    card: 'images/web/cards/commit-message-consistency.webp',
    media: [
      image('commit_auroc.png', 'AUROC on both test sets. The fine-tuned model barely drops on same-language swaps.'),
      image('commit_pipeline.png', 'The pipeline, with the counts from our final run.'),
      image('commit_roc_pr.png', 'ROC and precision-recall curves on the random swaps test set.'),
    ],
  },
  {
    id: '3d-scene-reconstruction',
    title: '3D Scene Reconstruction and Gaussian Splatting',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'A coffee table rebuilt in 3D from 38 phone photos with two-view geometry, COLMAP and Gaussian splatting, then rendered from new viewpoints.',
    simple:
      'I took 38 phone photos of my coffee table from all around it and rebuilt the scene in 3D on a computer. The computer can then show the table from angles I never photographed. To check the result, I kept four photos out of training and compared them with the computer’s own views from the same spots.',
    steps: [[Images, 'Take 38 photos'], [Box, 'Rebuild the scene in 3D'], [Eye, 'See it from new angles']],
    overview:
      'I photographed my coffee table from 38 angles with an iPhone and rebuilt the scene in three stages. I started with two-view reconstruction using my own triangulation code, scaled up to structure from motion across all photos with COLMAP, and finished with 3D Gaussian splatting to render views the camera never took.',
    tools: ['Python', 'OpenCV', 'PyCOLMAP', 'Brush', 'SciPy', 'NumPy'],
    built: [
      'I estimated the camera intrinsics with PyCOLMAP across all 38 photos. Bundle adjustment refined the focal length to 1,229.93 px from a 1,109 px starting guess that I calculated from the lens specs.',
      'For the two-view stage, I matched SIFT features with Lowe’s ratio test, estimated the essential matrix with 5-point RANSAC and recovered the relative pose, keeping only points in front of both cameras.',
      'I wrote linear triangulation with SVD and verified it on a synthetic scene first, where the largest 3D error was 1.0 × 10⁻¹⁴ m. On the real photo pair, all 50 points passed the depth and reprojection checks with 0.367 px RMS error.',
      'I refined each point with Levenberg-Marquardt in SciPy. RMS error dropped 7.9% to 0.338 px, but no point moved more than 0.04% of the baseline, which showed the linear solution was already close to optimal.',
      'I ran incremental structure from motion on all 38 photos and trained a Gaussian splat with Brush on an RTX 3070 laptop GPU. To measure quality on unseen views, I trained a second model with four photos held out and compared its renders against those photos.',
    ],
    results: [
      { value: '25.74 dB', label: 'mean PSNR on four held-out photos' },
      { value: '15,129', label: 'sparse 3D points, with all 38 photos registered' },
      { value: '190,356', label: 'Gaussians after 10,000 steps in about 4 minutes' },
      { value: '0.338 px', label: 'two-view RMS reprojection error after refinement' },
    ],
    note: 'The weakest areas were the edges of the scene, the glass candle jar and the shiny keys, where few cameras had coverage or reflections changed between photos.',
    links: {
      code: 'https://github.com/YashPanchal1012/3D-Reconstruction',
      docs: [{ label: 'Report', href: 'Documents/3D Scene Reconstruction Report (CSCI 5561).pdf' }],
    },
    card: 'images/web/cards/3d-scene-reconstruction.webp',
    media: [
      image('splat_novel_view.png', 'A Gaussian splat render in the Brush viewer.'),
      image('splat_held_out_evaluation.jpg', 'Held-out photos next to splat renders from the same camera poses, with detail crops.'),
      image('colmap_sparse_model.png', 'The COLMAP sparse model, with 15,129 points and the ring of 38 camera poses.'),
      image('splat_training_progression.png', 'One held-out view at 1,000, 5,000 and 10,000 training steps.'),
      image('splat_viewpoint_comparison.png', 'A render near a training pose, a good novel view and a poor one from a steep angle.'),
      image('two_view_pointcloud.png', 'Two-view reconstruction: 49 points on the brochures and one far outlier from a false SIFT match.'),
      image('reprojection_panel.png', 'Observed SIFT keypoints and reprojected 3D points on both photos.'),
    ],
  },
  {
    id: 'panoramic-image-stitching',
    title: 'Panoramic Image Stitching',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'An image stitching pipeline with hand-written matching, homography estimation and RANSAC, plus feather blending, gain compensation and cylindrical panoramas.',
    simple:
      'Take a few overlapping photos while turning in place, and this program joins them into one wide panorama. It finds the same spots in neighboring photos, works out how to bend each photo so it lines up with the next, and blends the seams. I wrote the matching and alignment math myself instead of using ready-made functions.',
    steps: [[Images, 'Take overlapping photos'], [Combine, 'Line them up'], [GalleryHorizontal, 'Get one wide panorama']],
    overview:
      'I built an image stitching pipeline where OpenCV only detects SIFT keypoints and samples pixels. I wrote the descriptor matching, homography estimation and RANSAC myself, then added blending, exposure correction and cylindrical projection for wide scenes.',
    tools: ['Python', 'NumPy', 'OpenCV'],
    built: [
      'I matched SIFT descriptors by nearest neighbor and kept a match only if it passed Lowe’s ratio test at 0.7. That is stricter than the usual 0.8, so fewer but more reliable matches reach RANSAC.',
      'I implemented the normalized DLT for homographies and checked it against a known homography on synthetic points, where it recovered the mapping to about 10⁻¹³ px error.',
      'I wrote RANSAC with a 5 px inlier threshold and a final refit on all inliers, then made it adaptive. It updates the required number of iterations from the best inlier ratio so far and stops once it reaches 99% confidence.',
      'I warped images by inverse mapping with bilinear sampling, blended overlaps with distance-based feathering and matched exposures with a least-squares gain. For three photos taken while turning in place, I projected each onto a cylinder to keep the wide view from stretching.',
    ],
    results: [
      { value: '0.87 px', label: 'mean inlier error with RANSAC, against 536 px for least squares on all matches' },
      { value: '287', label: 'RANSAC iterations with adaptive stopping, instead of a fixed 1,000' },
    ],
    note: 'Adaptive stopping has a cost. On the second image pair it stopped after 16 iterations and kept 573 fewer inliers than the full run.',
    links: {
      code: 'https://github.com/YashPanchal1012/Panoramic-Image-Stitching',
      docs: [{ label: 'Report', href: 'Documents/Panoramic Image Stitching Report.pdf' }],
    },
    card: 'images/web/cards/panoramic-image-stitching.webp',
    media: [
      image('panorama_cylindrical.png', 'Flat and cylindrical panoramas from three photos taken while turning in place.'),
      image('panorama_ransac_matches.jpg', 'RANSAC inliers in green and outliers in red.'),
      image('panorama_least_squares_vs_ransac.png', 'Least squares on all matches distorts the panorama, while RANSAC aligns it.'),
      image('panorama_stitched.jpg', 'Two lab photos aligned with the RANSAC homography.'),
      image('panorama_feather_blend.png', 'Feather weights, overwrite compositing and the feathered result.'),
    ],
  },
  {
    id: 'traffic-sign-recognition',
    title: 'Traffic Sign Recognition on GTSRB',
    context: 'CSCI 4521 capstone project',
    summary:
      'Frozen DINOv2 features with a small classifier reached 76.6% on 43 sign classes, against 48.5% for a zero-shot vision-language model.',
    simple:
      'I compared two ways to get a computer to name a traffic sign from a small photo, across 43 kinds of signs. Training a small add-on on top of a large image model got 76.6% right. Asking an AI chat model that can see images, with no extra training, got 48.5% right.',
    steps: [[TriangleAlert, 'A small photo of a sign'], [Brain, 'A model looks at it'], [Tag, 'It names 1 of 43 signs']],
    overview:
      'I compared two ways to use foundation models for traffic sign classification on GTSRB, which has 43 classes and about 40,000 images. One trains a small classifier on frozen DINOv2 features. The other prompts a vision-language model zero-shot with the list of class names.',
    tools: ['Python', 'PyTorch', 'DINOv2', 'Qwen3-VL', 'Hugging Face Transformers'],
    built: [
      'I extracted 1,024-dimensional CLS embeddings from a frozen DINOv2-large model and trained a three-layer PyTorch MLP on them, with dropout and early stopping on validation loss.',
      'I prompted Qwen3-VL 2B zero-shot with the exact list of 43 labels and parsed its answers with regular expressions. Giving it the label list was the biggest fix, because without it the model described the sign instead of naming it.',
      'I compared both models with confusion matrices and studied their most common mistakes.',
    ],
    results: [
      { value: '76.6%', label: 'test accuracy for DINOv2 with the MLP, on all 12,630 test images' },
      { value: '48.5%', label: 'zero-shot accuracy for Qwen3-VL 2B, on a 200-image sample' },
    ],
    note: 'Most MLP mistakes were between speed limits such as 50 and 70 km/h. At GTSRB’s low resolution, the global embedding is dominated by the red ring rather than the digits inside it, so my next step would be augmentation that focuses on the center of the sign.',
    links: {
      docs: [
        { label: 'Report', href: 'Documents/Final Project - GTSRB.pdf' },
        { label: 'Poster', href: 'Documents/Final Project Poster - GTSRB.pdf' },
      ],
    },
    card: 'images/web/cards/traffic-sign-recognition.webp',
    media: [
      image('gtsrb_accuracy_chart.png', 'Accuracy and macro F1 for both approaches. DINOv2 with the MLP was scored on the full test set, Qwen3-VL on a 200-image sample.'),
      image('MLP_misclassifcations.png', 'Common MLP mistakes, mostly between similar speed limits and mirrored arrows.'),
      image('gtsrb_qwen_misclassifications.png', 'Common Qwen3-VL mistakes, which are more scattered and include confusing left and right arrows.'),
    ],
  },
  {
    id: 'semantic-image-search',
    title: 'Semantic Image Search',
    context: 'CSCI 5561 Computer Vision, fall 2026',
    summary:
      'Search a photo collection by typing a description or dropping in another photo, using CLIP embeddings and cosine similarity.',
    simple:
      'Type a description such as “an image with an exit sign,” or drop in another photo, and this app finds the closest matches in a photo collection. It turns photos and words into lists of numbers that land close together when they mean the same thing. I tested it on 20 of my own photos to see where it works and where it fails.',
    steps: [[Search, 'Type words or drop in a photo'], [Binary, 'Turn both into numbers'], [Images, 'Get the closest photos']],
    overview:
      'I built a search app over my own photos with CLIP, which places images and text in the same embedding space, so that a typed description or another image can find matching photos. I tested it on 20 iPhone photos chosen to range from easy to hard, from single clear objects to cluttered scenes and small text.',
    tools: ['Python', 'PyTorch', 'OpenAI CLIP', 'Gradio'],
    built: [
      'I encoded each photo with CLIP ViT-B/32 into a normalized 512-dimensional vector. The 20-photo collection encodes in 14 ms.',
      'A text query is tokenized and embedded the same way, scored against every photo with a single matrix multiply and ranked by cosine similarity.',
      'I built the interface in Gradio with text and image queries, a top-k slider and the similarity score under each result.',
      'I tested where CLIP breaks. A small exit sign ranked fourth for “an image with an exit sign”, and “an image with pink object” returned flamingos ahead of a pink camera, which suggests CLIP weighs the color more than the noun that follows it.',
    ],
    links: {
      demo: 'https://yashpanchal1012-semantic-image-search.hf.space/',
      code: 'https://github.com/YashPanchal1012/Semantic-Image-Search',
      docs: [{ label: 'Report', href: 'Documents/Semantic Image Search Report.pdf' }],
    },
    card: 'images/web/cards/semantic-image-search.webp',
    media: [video('search-demo', 'Searching the collection with text queries in the Gradio app.')],
  },
  {
    id: 'recipe-hub',
    title: 'Recipe Hub',
    summary:
      'A Django recipe site that searches by name or by the ingredients you have, built on recipes imported from TheMealDB and Spoonacular.',
    simple:
      'A recipe website where you can search for a dish by name, or pick the ingredients you have and see the recipes that use all of them. I filled it with recipes from two online recipe databases and cleaned out broken and duplicate entries.',
    steps: [[Carrot, 'Pick your ingredients'], [Search, 'Search the recipes'], [ChefHat, 'See recipes that use them']],
    overview:
      'Recipe Hub lets you search recipes by name, browse a catalog of random recipes, or pick the ingredients you have and see only the recipes that use all of them.',
    tools: ['Python', 'Django', 'SQLite', 'React', 'Bootstrap', 'Vercel'],
    built: [
      'I wrote Django management commands that import recipes from TheMealDB and the Spoonacular API into SQLite, with ingredients stored in their own table and linked to recipes.',
      'I added a cleanup command that removes recipes missing a title, instructions, image or ingredients, and drops invalid and duplicate entries.',
      'I built the pages with Django templates and Bootstrap, and used React components for the paged recipe catalog and the ingredient picker.',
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
