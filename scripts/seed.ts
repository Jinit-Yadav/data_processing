import { connectToDatabase } from '@/lib/db';
import { ObjectId } from 'mongodb';

const SAMPLE_TESTS = [
  {
    title: 'GATE 2024 Full Mock Test 1',
    description: 'Complete GATE exam simulation with all sections',
    duration: 180,
    totalMarks: 100,
    subject: 'Computer Science',
    difficulty: 'medium',
    instructions:
      'This is a full-length GATE exam. You have 3 hours to complete 65 questions. Negative marking applies.',
    sections: [
      {
        name: 'General Aptitude',
        questionCount: 10,
        timeAllotted: 15,
      },
      {
        name: 'Technical',
        questionCount: 55,
        timeAllotted: 165,
      },
    ],
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const SAMPLE_QUESTIONS = [
  {
    sectionId: 'general-aptitude',
    questionNumber: 1,
    question: 'What is the value of 2 + 2?',
    type: 'single',
    options: [
      { label: 'A', value: '3' },
      { label: 'B', value: '4' },
      { label: 'C', value: '5' },
      { label: 'D', value: '6' },
    ],
    correctAnswer: '4',
    marks: 1,
    explanation: '2 + 2 = 4',
    subject: 'Aptitude',
    difficulty: 'easy',
    createdAt: new Date(),
  },
  {
    sectionId: 'general-aptitude',
    questionNumber: 2,
    question: 'If a number is divisible by both 4 and 6, it must be divisible by:',
    type: 'single',
    options: [
      { label: 'A', value: '8' },
      { label: 'B', value: '12' },
      { label: 'C', value: '16' },
      { label: 'D', value: '24' },
    ],
    correctAnswer: '12',
    marks: 1,
    explanation:
      'LCM of 4 and 6 is 12. Any number divisible by both 4 and 6 must be divisible by 12.',
    subject: 'Aptitude',
    difficulty: 'medium',
    createdAt: new Date(),
  },
  {
    sectionId: 'technical',
    questionNumber: 1,
    question: 'Which data structure is used to implement a stack?',
    type: 'single',
    options: [
      { label: 'A', value: 'Queue' },
      { label: 'B', value: 'Array or Linked List' },
      { label: 'C', value: 'Tree' },
      { label: 'D', value: 'Graph' },
    ],
    correctAnswer: 'Array or Linked List',
    marks: 2,
    explanation:
      'A stack can be implemented using either an array or a linked list.',
    subject: 'Data Structures',
    difficulty: 'easy',
    createdAt: new Date(),
  },
  {
    sectionId: 'technical',
    questionNumber: 2,
    question: 'What is the time complexity of binary search?',
    type: 'single',
    options: [
      { label: 'A', value: 'O(n)' },
      { label: 'B', value: 'O(log n)' },
      { label: 'C', value: 'O(n^2)' },
      { label: 'D', value: 'O(1)' },
    ],
    correctAnswer: 'O(log n)',
    marks: 2,
    explanation: 'Binary search has logarithmic time complexity.',
    subject: 'Algorithms',
    difficulty: 'medium',
    createdAt: new Date(),
  },
];

async function seed() {
  try {
    const { db } = await connectToDatabase();

    console.log('Clearing existing data...');
    await db.collection('tests').deleteMany({});
    await db.collection('questions').deleteMany({});

    console.log('Seeding tests...');
    const testResult = await db.collection('tests').insertOne({
      ...SAMPLE_TESTS[0],
      _id: new ObjectId(),
      createdBy: new ObjectId(),
    });

    const testId = testResult.insertedId;

    console.log('Seeding questions...');
    const questionsWithTestId = SAMPLE_QUESTIONS.map((q) => ({
      ...q,
      _id: new ObjectId(),
      testId,
      createdAt: new Date(),
    }));

    await db.collection('questions').insertMany(questionsWithTestId);

    // Update test with question references
    const questionIds = questionsWithTestId.map((q) => q._id);
    await db
      .collection('tests')
      .updateOne({ _id: testId }, { $set: { questions: questionIds } });

    console.log('✅ Database seeded successfully!');
    console.log(`✅ Created 1 test with ${questionsWithTestId.length} questions`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
