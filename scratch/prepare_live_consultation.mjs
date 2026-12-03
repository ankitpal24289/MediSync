import mongoose from 'mongoose';

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/medisync');

  const appt = await mongoose.connection.db.collection('appointments').findOne({ consultationType: 'online' });
  if (appt) {
    await mongoose.connection.db.collection('appointments').updateOne(
      { _id: appt._id },
      { $set: { status: 'confirmed', prescriptionNotes: '', consultationNotes: '', date: '2026-10-03' } }
    );
    console.log('LIVE CONSULTATION READY AT ID:', appt._id.toString());
  } else {
    console.log('No online appointment found');
  }

  await mongoose.disconnect();
}

main();
