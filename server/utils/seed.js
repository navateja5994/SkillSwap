const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Skill = require('../models/Skill');
const Connection = require('../models/Connection');
const Session = require('../models/Session');
const Review = require('../models/Review');

const seedSkills = [
  { name: 'React', category: 'Programming', description: 'Modern UI building with React hooks and components', icon: 'Code' },
  { name: 'Node.js', category: 'Programming', description: 'Server-side JavaScript runtime with Express', icon: 'Server' },
  { name: 'Java', category: 'Programming', description: 'Object-oriented programming and Spring Boot backend', icon: 'FileCode' },
  { name: 'Python', category: 'Programming', description: 'Versatile language for backend, AI, and scripting', icon: 'Terminal' },
  { name: 'MongoDB', category: 'Data & AI', description: 'NoSQL document database design and aggregation', icon: 'Database' },
  { name: 'Machine Learning', category: 'Data & AI', description: 'Predictive modeling, neural networks, PyTorch', icon: 'Brain' },
  { name: 'UI/UX Design', category: 'Design', description: 'User interface prototyping in Figma & design systems', icon: 'Figma' },
  { name: 'Cybersecurity', category: 'Programming', description: 'Ethical hacking, network security, penetration testing', icon: 'Shield' },
  { name: 'Graphic Design', category: 'Design', description: 'Illustrator, Photoshop, branding and typography', icon: 'Palette' },
  { name: 'Digital Marketing', category: 'Marketing', description: 'SEO, Content strategy, PPC, and brand positioning', icon: 'TrendingUp' },
  { name: 'Spanish Language', category: 'Languages', description: 'Conversational Spanish for travel and business', icon: 'Globe' }
];

const seedUsers = [
  {
    name: 'John Doe',
    username: 'johndoe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Full Stack Developer. I love teaching web development and learning new technologies.',
    location: 'New York, USA',
    profession: 'Senior Web Engineer',
    education: 'B.S. Computer Science, NYU',
    availability: 'Evenings & Weekends',
    rating: 4.8,
    reviewCount: 12,
    completedSessionsCount: 25,
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    skillsToTeach: [
      { name: 'React', level: 'Expert', yearsExperience: 5 },
      { name: 'Node.js', level: 'Advanced', yearsExperience: 4 },
      { name: 'Java', level: 'Advanced', yearsExperience: 3 },
      { name: 'MongoDB', level: 'Intermediate', yearsExperience: 2 }
    ],
    skillsToLearn: [
      { name: 'Python', desiredLevel: 'Beginner' },
      { name: 'Machine Learning', desiredLevel: 'Beginner' },
      { name: 'Cybersecurity', desiredLevel: 'Intermediate' }
    ]
  },
  {
    name: 'Sarah Jenkins',
    username: 'sarahj',
    email: 'sarah@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Data Scientist & Python specialist. Eager to master frontend UI/UX design.',
    location: 'San Francisco, USA',
    profession: 'Data Analyst',
    education: 'M.S. Data Analytics, Stanford',
    availability: 'Flexible / Remote',
    rating: 4.9,
    reviewCount: 18,
    completedSessionsCount: 30,
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    skillsToTeach: [
      { name: 'Python', level: 'Expert', yearsExperience: 6 },
      { name: 'Machine Learning', level: 'Advanced', yearsExperience: 4 }
    ],
    skillsToLearn: [
      { name: 'React', desiredLevel: 'Intermediate' },
      { name: 'UI/UX Design', desiredLevel: 'Beginner' }
    ]
  },
  {
    name: 'Navateja K',
    username: 'navateja',
    email: 'navateja@example.com',
    password: 'password123',
    role: 'admin',
    bio: 'Platform Creator & Full Stack Architect. Excited to swap skills with community members!',
    location: 'Hyderabad, India',
    profession: 'Lead Developer',
    education: 'B.Tech IT',
    availability: 'Weekends',
    rating: 5.0,
    reviewCount: 8,
    completedSessionsCount: 15,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    skillsToTeach: [
      { name: 'Java', level: 'Expert', yearsExperience: 4 },
      { name: 'React', level: 'Expert', yearsExperience: 4 },
      { name: 'Node.js', level: 'Advanced', yearsExperience: 3 }
    ],
    skillsToLearn: [
      { name: 'Machine Learning', desiredLevel: 'Intermediate' },
      { name: 'Cybersecurity', desiredLevel: 'Beginner' }
    ]
  },
  {
    name: 'Alex Rivera',
    username: 'arivera',
    email: 'alex@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Product Designer & UX Strategist. Teaching Figma design while learning backend Node.js.',
    location: 'London, UK',
    profession: 'UX Architect',
    education: 'Royal College of Art',
    availability: 'Evenings',
    rating: 4.7,
    reviewCount: 10,
    completedSessionsCount: 14,
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    skillsToTeach: [
      { name: 'UI/UX Design', level: 'Expert', yearsExperience: 5 },
      { name: 'Graphic Design', level: 'Advanced', yearsExperience: 4 }
    ],
    skillsToLearn: [
      { name: 'Node.js', desiredLevel: 'Beginner' },
      { name: 'React', desiredLevel: 'Beginner' }
    ]
  }
];

const seedData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already contains records. Skipping auto-seed.');
      return;
    }

    console.log('Seeding initial SkillSwap skills & demo accounts...');

    await Skill.deleteMany({});
    await Skill.insertMany(seedSkills);

    for (const u of seedUsers) {
      await User.create(u);
    }

    const john = await User.findOne({ email: 'john@example.com' });
    const sarah = await User.findOne({ email: 'sarah@example.com' });

    if (john && sarah) {
      // Create seed connection between John and Sarah
      const conn = await Connection.create({
        sender: john._id,
        receiver: sarah._id,
        message: "Hi Sarah! I saw you teach Python and want to learn React. Let's SkillSwap!",
        skillsOffered: ['React'],
        skillsRequested: ['Python'],
        status: 'accepted'
      });

      // Create seed completed session
      const session = await Session.create({
        teacher: john._id,
        learner: sarah._id,
        skill: 'React',
        date: new Date(Date.now() - 86400000 * 3),
        time: '6:00 PM',
        duration: 60,
        meetingLink: 'https://meet.jit.si/skillswap-react-intro',
        notes: 'Covered JSX basics and React hooks state management.',
        status: 'completed'
      });

      // Create seed review
      await Review.create({
        reviewer: sarah._id,
        reviewedUser: john._id,
        session: session._id,
        rating: 5,
        comment: 'John explained React components and hooks extremely clearly! High recommendation!'
      });
    }

    console.log('SkillSwap database successfully seeded with initial demo data!');
  } catch (error) {
    console.error('Seed Error:', error.message);
  }
};

module.exports = seedData;
