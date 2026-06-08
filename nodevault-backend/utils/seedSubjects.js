const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Subject = require('../models/Subject');

dotenv.config();

const subjects = [
  { semester: 1, code: 'BE24101', name: 'Biological Science for Engineers', credits: 2.0, type: 'Lecture' },
  { semester: 1, code: 'CS24101', name: 'Programming for Problem Solving', credits: 4.0, type: 'Lecture' },
  { semester: 1, code: 'CS24102', name: 'Programming for Problem Solving Lab', credits: 1.0, type: 'Sessional' },
  { semester: 1, code: 'EE24101', name: 'Basics of Electrical Engineering', credits: 3.0, type: 'Lecture' },
  { semester: 1, code: 'EE24102', name: 'Electrical Engineering Lab', credits: 1.0, type: 'Sessional' },
  { semester: 1, code: 'HS24131', name: 'Communication Skill - I', credits: 1.5, type: 'Sessional' },
  { semester: 1, code: 'MA24101', name: 'Mathematics-I', credits: 4.0, type: 'Lecture' },
  { semester: 1, code: 'PH24101', name: 'Physics', credits: 4.0, type: 'Lecture' },
  { semester: 1, code: 'PH24102', name: 'Physics Lab', credits: 1.0, type: 'Sessional' },
  { semester: 1, code: 'MC24103', name: 'PT and Games', credits: 1.0, type: 'Sessional' },
  { semester: 2, code: 'MC24102', name: 'NSS', credits: 1.0, type: 'Sessional/Elective' },
  { semester: 2, code: 'CE24101', name: 'Environmental Science', credits: 2.0, type: 'Lecture' },
  { semester: 2, code: 'CH24101', name: 'Chemistry', credits: 4.0, type: 'Lecture' },
  { semester: 2, code: 'CH24102', name: 'Chemistry Lab', credits: 1.0, type: 'Sessional' },
  { semester: 2, code: 'EC24101', name: 'Basic Electronics', credits: 3.0, type: 'Lecture' },
  { semester: 2, code: 'EC24102', name: 'Basic Electronics Lab', credits: 1.0, type: 'Sessional' },
  { semester: 2, code: 'MA24101', name: 'Mathematics-I', credits: 4.0, type: 'Lecture' },
  { semester: 2, code: 'ME24101', name: 'Basics of Mechanical Engineering', credits: 3.0, type: 'Lecture' },
  { semester: 2, code: 'ME24102', name: 'Engineering Graphics', credits: 2.0, type: 'Sessional' },
  { semester: 2, code: 'PE24102', name: 'Workshop Practice', credits: 1.0, type: 'Sessional' }
];

const seedSubjects = async () => {
  const count = await Subject.countDocuments();
  if (count > 0) return { inserted: 0 };
  await Subject.insertMany(subjects);
  return { inserted: subjects.length };
};

if (require.main === module) {
  (async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const result = await seedSubjects();
    process.stdout.write(`Seeded ${result.inserted} subjects\n`);
    await mongoose.disconnect();
  })().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
}

module.exports = { seedSubjects, subjects };
