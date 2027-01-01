export const profile = {
  name: 'Thadchai Suksaran',
  nickname: 'Thadzy',
  statement: 'I learn hard things by building them, and I show the honest process.',
  intro:
    'I am a third-year Robotics and Automation Engineering student at the Institute of Field Robotics in Bangkok. I work on walking robots, computer vision, and the software people use to run them.',
  about: [
    'Robotics is where I start, not a limit. The topic can change over the years, but the promise stays the same: real work, clear explanations and honest failures.',
    'That is why the main projects here include a section on what did not work. A result means more when you can see where it stops.',
  ],
  email: 'Thadzy025@gmail.com',
  location: 'Bangkok, Thailand',
  links: [
    { label: 'GitHub', url: 'https://github.com/Thadzy' },
    { label: 'Instagram', url: 'https://www.instagram.com/thadzylabs' },
    { label: 'X', url: 'https://x.com/thadzy_' },
  ],
}

export const now = {
  date: 'December 2026',
  items: [
    'Writing the handover report for the next hexapod team',
    'Reading papers on moving control policies from simulation to real robots',
    'Learning deep reinforcement learning with small MuJoCo experiments',
  ],
}

export type Experience = {
  title: string
  place: string
  dates: string
  year: number
  text: string
  project?: string
}

export const education: Experience = {
  title: 'Bachelor of Engineering, Robotics and Automation Engineering',
  place: "Institute of Field Robotics, King Mongkut's University of Technology Thonburi",
  dates: '2024 to 2028 (expected)',
  year: 2024,
  text: 'Grade point average 3.11 out of 4.00.',
}

export const work: Experience[] = [
  {
    title: 'Team Lead, Low-Level Locomotion',
    place: 'Physical AI course, Institute of Field Robotics',
    dates: 'August 2026 to today',
    year: 2026,
    text: 'Leading a six-member team that builds a walking hexapod robot, and responsible for its gait and motion control.',
    project: 'hexapod-locomotion',
  },
  {
    title: 'Co-Founder and Computer Vision Engineer',
    place: 'Albert Innovation',
    dates: '2025 to March 2026',
    year: 2025,
    text: 'Co-developed two computer vision products: HelmetSense for traffic safety and NPKSense for fertilizer analysis.',
    project: 'npksense',
  },
  {
    title: 'AI and Software Intern',
    place: 'V89 Technology',
    dates: 'June to October 2024',
    year: 2024,
    text: 'Developed activity-monitoring software for security cameras, and connected large language models with text recognition and fast text-to-speech.',
  },
  {
    title: 'SuperAI Engineer Season 4, reached level 3',
    place: 'National artificial intelligence training programme',
    dates: 'January to October 2024',
    year: 2024,
    text: 'Took part in more than six hackathons on computer vision, language and biosignals, including liver disease and forest classification, questions about tables, legal text and brain signals.',
  },
]

export const competitions: Experience[] = [
  {
    title: 'Top 10, JUMP Thailand 2026',
    place: 'With NumPath AI',
    dates: '2026',
    year: 2026,
    text: 'Product and AI Lead in a team of five.',
    project: 'numpath-ai',
  },
  {
    title: 'ABU Robocon 2026',
    place: 'Vision',
    dates: '2026',
    year: 2026,
    text: 'Depth camera processing to find a grid and the blocks inside it.',
    project: 'robocon-2026-depth-grid',
  },
  {
    title: 'ABU Robocon 2025',
    place: 'Vision, depth and angle estimation',
    dates: '2025',
    year: 2025,
    text: 'Hoop detection that gave the robot distance and angle.',
    project: 'robocon-2025-hoop-detection',
  },
  {
    title: 'First prize, CAi Hackathon 2023',
    place: 'With I Can See Your Voice',
    dates: 'December 2023',
    year: 2023,
    text: 'Team prize of 20,000 baht for a detector of voices made by artificial intelligence.',
    project: 'i-can-see-your-voice',
  },
  {
    title: 'NASA Space Apps Challenge 2023',
    place: 'With a website about the EMIT mission',
    dates: '2023',
    year: 2023,
    text: 'Explained to the public how a space instrument maps dust and finds methane.',
    project: 'nasa-space-apps-emit',
  },
]

export const publications = [
  {
    title: 'AMRF: A Software Architecture for Autonomous Mobile Robot Fleet Management in Warehouse Environments',
    venue: 'IAIT 2026, ACM conference paper',
    role: 'Co-author',
    authors:
      'Norawit Nangsue, Tammarat Shubanchong, Teerapat Kasemvesaruchawut, Bhirabhat Klomjit, Thadchai Suksaran, Wuttichai Visarnkuna',
    status: 'Published',
    url: 'https://doi.org/10.1145/3816713.3819506',
  },
  {
    title:
      'From Actuator Limits to Walking Speed: Bottom-Up Limit Propagation for a Hexapod Robot with a Central Pattern Generator',
    venue: 'IS-PAIR 2027, extended abstract',
    role: 'First author of ten',
    authors: '',
    status: 'Submitted in December 2026, under review',
    url: '',
  },
]

export const skills = [
  {
    name: 'Robotics and control',
    items: ['ROS 2', 'Isaac Sim', 'Inverse kinematics', 'PID and motor control', 'CAN bus', 'STM32', 'ESP32', 'Arduino', 'Intel RealSense', 'SolidWorks'],
  },
  {
    name: 'AI and computer vision',
    items: ['YOLO', 'OpenCV', 'NVIDIA Jetson', 'Text recognition', 'Depth perception', 'Language model integration', 'Google Earth Engine', 'Satellite time series analysis'],
  },
  {
    name: 'Software',
    items: ['React', 'React Flow', 'Zustand', 'GraphQL', 'FastAPI', 'Supabase', 'PostgreSQL', 'Docker', 'Nginx', 'Git'],
  },
  { name: 'Programming languages', items: ['Python', 'C', 'C++', 'TypeScript', 'JavaScript', 'C#'] },
]
