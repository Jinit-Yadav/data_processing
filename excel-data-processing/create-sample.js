const XLSX = require('xlsx');
const path = require('path');

// Create sample data
const data = [
  {
    'Sr No': 1,
    'Elector Name': 'John Doe',
    'Relative Name': 'Jane Doe',
    'Address': '123 Main St',
    'School  /  College': 'Harvard University',
    'Age': 25,
    'Gender': 'M',
    'Epic  No': 'ABC123',
    'Is Photo': 'Yes'
  },
  {
    'Sr No': 2,
    'Elector Name': 'Alice Smith',
    'Relative Name': 'Bob Smith',
    'Address': '456 Oak Ave',
    'School  /  College': 'MIT',
    'Age': 28,
    'Gender': 'F',
    'Epic  No': 'DEF456',
    'Is Photo': 'No'
  },
  {
    'Sr No': 3,
    'Elector Name': 'Charlie Brown',
    'Relative Name': 'Diana Brown',
    'Address': '789 Pine Rd',
    'School  /  College': 'Stanford University',
    'Age': 22,
    'Gender': 'M',
    'Epic  No': 'GHI789',
    'Is Photo': 'Yes'
  },
  {
    'Sr No': 4,
    'Elector Name': 'Emma Wilson',
    'Relative Name': 'Frank Wilson',
    'Address': '321 Elm St',
    'School  /  College': 'Harvard University',
    'Age': 26,
    'Gender': 'F',
    'Epic  No': 'JKL012',
    'Is Photo': 'Yes'
  },
  {
    'Sr No': 5,
    'Elector Name': 'Grace Lee',
    'Relative Name': 'Henry Lee',
    'Address': '654 Maple Dr',
    'School  /  College': 'Berkeley',
    'Age': 24,
    'Gender': 'F',
    'Epic  No': 'MNO345',
    'Is Photo': 'No'
  }
];

const ws = XLSX.utils.json_to_sheet(data);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Electors');
const filePath = path.join(__dirname, 'public', 'sample_electors.xlsx');
XLSX.writeFile(wb, filePath);
console.log('Sample Excel file created: ' + filePath);
