import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Specialization from '../models/Specialization.js';
import { connectDB } from '../config/db.js';

dotenv.config();

export const seedDemoUsers = async () => {
  try {
    console.log('[MediSync Seed] Checking existing demo dataset...');

    // 1. Seed Specializations
    const initialSpecs = [
      {
        name: 'Cardiology',
        description: 'Heart and cardiovascular health, hypertension, and preventive cardiac wellness.',
        iconName: 'HeartPulse',
        commonKeywords: ['heart', 'chest pain', 'blood pressure', 'hypertension', 'palpitations', 'cardiac', 'cholesterol'],
      },
      {
        name: 'Dermatology',
        description: 'Skin, hair, nails, acne treatment, eczema, and skin cancer screenings.',
        iconName: 'Sparkles',
        commonKeywords: ['skin', 'rash', 'acne', 'itching', 'hair loss', 'mole', 'eczema', 'allergy'],
      },
      {
        name: 'Pediatrics',
        description: 'Infant, child, and adolescent healthcare, growth milestones, and pediatric immunology.',
        iconName: 'Baby',
        commonKeywords: ['child', 'baby', 'fever', 'vaccine', 'pediatric', 'cough', 'growth', 'milestones'],
      },
      {
        name: 'Neurology',
        description: 'Brain, spinal cord, migraine headaches, nerve disorders, and cognitive health.',
        iconName: 'Brain',
        commonKeywords: ['headache', 'migraine', 'dizziness', 'seizure', 'numbness', 'memory', 'nerve', 'tremor'],
      },
      {
        name: 'Orthopedics',
        description: 'Bones, joints, ligaments, sports injuries, fractures, and spine rehabilitation.',
        iconName: 'Bone',
        commonKeywords: ['joint', 'bone', 'knee pain', 'back pain', 'fracture', 'arthritis', 'spine', 'shoulder'],
      },
      {
        name: 'General Physician',
        description: 'Primary care, fever, viral infections, preventive annual health checkups, and wellness.',
        iconName: 'Stethoscope',
        commonKeywords: ['fever', 'cold', 'flu', 'weakness', 'fatigue', 'stomach ache', 'vomiting', 'general checkup'],
      },
      {
        name: 'ENT',
        description: 'Ear, nose, throat, sinusitis, hearing difficulties, and tonsillitis.',
        iconName: 'Ear',
        commonKeywords: ['ear pain', 'throat', 'sinus', 'tonsil', 'hearing', 'nasal', 'voice'],
      },
      {
        name: 'Psychiatry',
        description: 'Mental health, anxiety, depression, stress management, and emotional well-being.',
        iconName: 'Smile',
        commonKeywords: ['anxiety', 'depression', 'stress', 'insomnia', 'sleep', 'panic', 'mood'],
      },
      {
        name: 'Ophthalmology',
        description: 'Eye care, vision testing, cataracts, glaucoma, and ocular health.',
        iconName: 'Eye',
        commonKeywords: ['eye', 'vision', 'blur', 'glasses', 'cataract', 'redness', 'dry eyes'],
      },
    ];

    for (const spec of initialSpecs) {
      const exists = await Specialization.findOne({ name: spec.name });
      if (!exists) {
        await Specialization.create(spec);
      }
    }
    console.log('[MediSync Seed] ✓ Seeded medical specializations.');

    // 2. Seed Admin
    const adminExists = await User.findOne({ email: 'admin@medisync.com' });
    if (!adminExists) {
      await User.create({
        name: 'MediSync System Administrator',
        email: 'admin@medisync.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '+1-800-555-0199',
        isVerified: true,
      });
      console.log('[MediSync Seed] ✓ Seeded Admin account: admin@medisync.com');
    }

    // 3. Seed Demo Patient
    const patientExists = await User.findOne({ email: 'patient@medisync.com' });
    if (!patientExists) {
      const patientUser = await User.create({
        name: 'John Doe',
        email: 'patient@medisync.com',
        password: 'Patient@123',
        role: 'patient',
        phone: '+1-555-0178',
        isVerified: true,
      });

      await Patient.create({
        user: patientUser._id,
        dateOfBirth: new Date('1992-06-15'),
        gender: 'male',
        bloodGroup: 'O+',
        emergencyContact: {
          name: 'Jane Doe',
          phone: '+1-555-0190',
          relation: 'Spouse',
        },
        allergies: ['Penicillin'],
        medicalHistory: ['Mild seasonal allergies', 'Hypertension stage 1'],
        address: {
          street: '124 Elm Street',
          city: 'Metropolis',
          state: 'NY',
          pincode: '10002',
        },
      });
      console.log('[MediSync Seed] ✓ Seeded Patient account: patient@medisync.com');
    }

    // 4. Seed Multi-Specialty Doctors
    const doctorsSeedData = [
      {
        email: 'doctor@medisync.com',
        name: 'Dr. Sarah Jenkins',
        password: 'Doctor@123',
        phone: '+1-555-0144',
        specialization: 'Cardiology',
        qualifications: ['MBBS', 'MD - Cardiology', 'FACC'],
        experienceYears: 12,
        licenseNumber: 'MED-NY-89421',
        bio: 'Senior consultant cardiologist specializing in cardiovascular wellness, hypertension management, and preventive heart care with over 12 years of clinical practice.',
        clinicName: 'MediSync Heart & Vascular Clinic',
        clinicAddress: {
          street: '450 Wellness Blvd, Suite 300',
          city: 'Metropolis',
          state: 'NY',
          pincode: '10001',
        },
        consultationFeeOnline: 600,
        consultationFeeOffline: 800,
        appointmentDurationMinutes: 30,
        isApproved: true,
        status: 'approved',
        ratingAvg: 4.9,
        totalReviews: 48,
      },
      {
        email: 'dr.vance@medisync.com',
        name: 'Dr. Marcus Vance',
        password: 'Doctor@123',
        phone: '+1-555-0211',
        specialization: 'Dermatology',
        qualifications: ['MBBS', 'MD - Dermatology', 'FAAD'],
        experienceYears: 9,
        licenseNumber: 'MED-NY-44829',
        bio: 'Board-certified dermatologist focusing on holistic skincare, acute acne therapies, and laser cosmetic treatments.',
        clinicName: 'Metropolis Skin & Laser Center',
        clinicAddress: {
          street: '88 Park Avenue, Suite 12',
          city: 'Metropolis',
          state: 'NY',
          pincode: '10016',
        },
        consultationFeeOnline: 450,
        consultationFeeOffline: 550,
        appointmentDurationMinutes: 20,
        isApproved: true,
        status: 'approved',
        ratingAvg: 4.8,
        totalReviews: 36,
      },
      {
        email: 'dr.sharma@medisync.com',
        name: 'Dr. Priya Sharma',
        password: 'Doctor@123',
        phone: '+1-555-0322',
        specialization: 'Pediatrics',
        qualifications: ['MBBS', 'MD - Pediatrics', 'DNB'],
        experienceYears: 14,
        licenseNumber: 'MED-NY-77190',
        bio: 'Compassionate pediatrician dedicated to newborn care, child developmental screening, and pediatric infectious conditions.',
        clinicName: 'Little Smiles Pediatric Clinic',
        clinicAddress: {
          street: '12 Blossom Way',
          city: 'Central City',
          state: 'NY',
          pincode: '10022',
        },
        consultationFeeOnline: 400,
        consultationFeeOffline: 500,
        appointmentDurationMinutes: 20,
        isApproved: true,
        status: 'approved',
        ratingAvg: 4.9,
        totalReviews: 62,
      },
      {
        email: 'dr.kim@medisync.com',
        name: 'Dr. David Kim',
        password: 'Doctor@123',
        phone: '+1-555-0433',
        specialization: 'Neurology',
        qualifications: ['MBBS', 'DM - Neurology'],
        experienceYears: 16,
        licenseNumber: 'MED-NY-99120',
        bio: 'Specialist in migraine diagnosis, neuromuscular disorders, cognitive neurology, and stroke prevention.',
        clinicName: 'NeuroSync Institute',
        clinicAddress: {
          street: '700 Health Campus Drive',
          city: 'Metropolis',
          state: 'NY',
          pincode: '10034',
        },
        consultationFeeOnline: 750,
        consultationFeeOffline: 950,
        appointmentDurationMinutes: 30,
        isApproved: true,
        status: 'approved',
        ratingAvg: 5.0,
        totalReviews: 29,
      },
      {
        email: 'dr.miller@medisync.com',
        name: 'Dr. Robert Miller',
        password: 'Doctor@123',
        phone: '+1-555-0544',
        specialization: 'General Physician',
        qualifications: ['MBBS', 'MD - Internal Medicine'],
        experienceYears: 8,
        licenseNumber: 'MED-NY-33012',
        bio: 'Primary care physician providing compassionate general healthcare, chronic illness management, and lifestyle medicine.',
        clinicName: 'City General Medical Care',
        clinicAddress: {
          street: '210 Hudson Street',
          city: 'Central City',
          state: 'NY',
          pincode: '10013',
        },
        consultationFeeOnline: 350,
        consultationFeeOffline: 450,
        appointmentDurationMinutes: 15,
        isApproved: true,
        status: 'approved',
        ratingAvg: 4.6,
        totalReviews: 41,
      },
      {
        email: 'dr.turner@medisync.com',
        name: 'Dr. Alex Turner',
        password: 'Doctor@123',
        phone: '+1-555-0655',
        specialization: 'ENT',
        qualifications: ['MBBS', 'MS - ENT'],
        experienceYears: 6,
        licenseNumber: 'MED-NY-11099',
        bio: 'Otolaryngologist specializing in sinus procedures, hearing assessment, and allergic rhinitis treatments.',
        clinicName: 'Turner Ear & Sinus Center',
        clinicAddress: {
          street: '55 River Road',
          city: 'Metropolis',
          state: 'NY',
          pincode: '10040',
        },
        consultationFeeOnline: 500,
        consultationFeeOffline: 600,
        appointmentDurationMinutes: 30,
        isApproved: false, // Pending verification for testing Admin approval!
        status: 'pending',
        ratingAvg: 0,
        totalReviews: 0,
      },
    ];

    for (const doc of doctorsSeedData) {
      const userExists = await User.findOne({ email: doc.email });
      if (!userExists) {
        const docUser = await User.create({
          name: doc.name,
          email: doc.email,
          password: doc.password,
          role: 'doctor',
          phone: doc.phone,
          isVerified: doc.isApproved,
        });

        await Doctor.create({
          user: docUser._id,
          specialization: doc.specialization,
          qualifications: doc.qualifications,
          experienceYears: doc.experienceYears,
          licenseNumber: doc.licenseNumber,
          bio: doc.bio,
          clinicName: doc.clinicName,
          clinicAddress: doc.clinicAddress,
          consultationFeeOnline: doc.consultationFeeOnline,
          consultationFeeOffline: doc.consultationFeeOffline,
          appointmentDurationMinutes: doc.appointmentDurationMinutes,
          isApproved: doc.isApproved,
          status: doc.status,
          ratingAvg: doc.ratingAvg,
          totalReviews: doc.totalReviews,
        });
        console.log(`[MediSync Seed] ✓ Seeded Doctor account: ${doc.email} (${doc.specialization} - Status: ${doc.status})`);
      }
    }

    console.log('[MediSync Seed] Seed verification complete.');
  } catch (error) {
    console.error('[MediSync Seed Error]:', error.message);
  }
};

if (process.argv[1]?.endsWith('seedData.js')) {
  (async () => {
    await connectDB();
    await seedDemoUsers();
    process.exit(0);
  })();
}
