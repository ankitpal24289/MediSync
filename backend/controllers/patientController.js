import Patient from '../models/Patient.js';
import User from '../models/User.js';

/**
 * @desc    Get current patient profile
 * @route   GET /api/patients/profile
 * @access  Private (Patient only)
 */
export const getPatientProfile = async (req, res, next) => {
  try {
    let patient = await Patient.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone avatar isVerified'
    );

    // If patient record does not exist yet for this user, create it
    if (!patient) {
      patient = await Patient.create({ user: req.user._id });
      patient = await patient.populate('user', 'name email phone avatar isVerified');
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current patient profile
 * @route   PUT /api/patients/profile
 * @access  Private (Patient only)
 */
export const updatePatientProfile = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      dateOfBirth,
      gender,
      bloodGroup,
      emergencyContact,
      allergies,
      medicalHistory,
      address,
    } = req.body;

    // Update user personal details if provided
    if (name || phone !== undefined) {
      const user = await User.findById(req.user._id);
      if (user) {
        if (name) user.name = name;
        if (phone !== undefined) user.phone = phone;
        await user.save();
      }
    }

    let patient = await Patient.findOne({ user: req.user._id });

    if (!patient) {
      patient = new Patient({ user: req.user._id });
    }

    if (dateOfBirth !== undefined) patient.dateOfBirth = dateOfBirth;
    if (gender !== undefined) patient.gender = gender;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (emergencyContact !== undefined) patient.emergencyContact = emergencyContact;
    if (allergies !== undefined) patient.allergies = Array.isArray(allergies) ? allergies : [allergies];
    if (medicalHistory !== undefined) patient.medicalHistory = Array.isArray(medicalHistory) ? medicalHistory : [medicalHistory];
    if (address !== undefined) patient.address = address;

    await patient.save();

    const populatedPatient = await Patient.findById(patient._id).populate(
      'user',
      'name email phone avatar isVerified'
    );

    res.status(200).json({
      success: true,
      message: 'Patient medical profile updated successfully',
      patient: populatedPatient,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all patients
 * @route   GET /api/patients
 * @access  Private (Admin only)
 */
export const getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find()
      .populate('user', 'name email phone avatar isActive isVerified createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get patient by ID
 * @route   GET /api/patients/:id
 * @access  Private (Admin, Doctor)
 */
export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'user',
      'name email phone avatar isVerified'
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found',
      });
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    next(error);
  }
};
